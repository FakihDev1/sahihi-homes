-- =============================================================================
-- Sahihi Homes — 0005: Workflow functions (the only paths for privileged changes)
-- =============================================================================

create or replace function public.log_audit(p_action text, p_entity text, p_entity_id text, p_data jsonb default '{}'::jsonb)
returns void language sql security definer set search_path = '' as $$
  insert into public.audit_log (actor_id, action, entity, entity_id, data)
  values (auth.uid(), p_action, p_entity, p_entity_id, coalesce(p_data, '{}'::jsonb));
$$;
revoke execute on function public.log_audit(text, text, text, jsonb) from anon, authenticated, public;

-- ---------------------------------------------------------------------------
-- Seller: geometry setter (validated GeoJSON -> PostGIS)
-- ---------------------------------------------------------------------------
create or replace function public.set_listing_geometry(
  p_listing_id uuid,
  p_lat double precision,
  p_lng double precision,
  p_boundary jsonb default null   -- GeoJSON Polygon or MultiPolygon geometry
)
returns void language plpgsql security invoker set search_path = public, extensions as $$
declare
  geom geometry;
begin
  if p_lat is not null and (p_lat not between -12 and -0.9 or p_lng not between 29 and 41) then
    raise exception 'Coordinates must be within Tanzania' using errcode = '22023';
  end if;

  if p_boundary is not null then
    geom := st_setsrid(st_geomfromgeojson(p_boundary::text), 4326);
    if geometrytype(geom) not in ('POLYGON', 'MULTIPOLYGON') then
      raise exception 'Boundary must be a Polygon or MultiPolygon' using errcode = '22023';
    end if;
    if not st_isvalid(geom) then
      geom := st_makevalid(geom);
    end if;
    if st_area(geom::geography) > 50000000 then  -- 5,000 ha sanity cap
      raise exception 'Boundary area is implausibly large' using errcode = '22023';
    end if;
  end if;

  -- RLS on listings (invoker) ensures the caller can manage this listing.
  update public.listings set
    location = case when p_lat is null then location
                    else st_setsrid(st_makepoint(p_lng, p_lat), 4326)::geography end,
    parcel_boundary = case when p_boundary is null then parcel_boundary
                           else st_multi(geom)::geography end,
    land_area_sqm = case when p_boundary is not null and land_area_sqm is null
                         then round(st_area(geom::geography)::numeric, 2) else land_area_sqm end
  where id = p_listing_id;

  if not found then
    raise exception 'Listing not found or not editable' using errcode = '42501';
  end if;
end $$;

-- ---------------------------------------------------------------------------
-- Seller: submit a partner (free) listing for moderation
-- ---------------------------------------------------------------------------
create or replace function public.submit_listing_for_review(p_listing_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare
  l public.listings;
  media_count int;
begin
  select * into l from public.listings where id = p_listing_id for update;
  if l.id is null or not public.can_manage_listing(p_listing_id) then
    raise exception 'Listing not found' using errcode = '42501';
  end if;
  if l.status not in ('draft', 'rejected') then
    raise exception 'Only draft or rejected listings can be submitted (current: %)', l.status using errcode = '22023';
  end if;
  if l.location is null then
    raise exception 'Pin the property on the map before submitting' using errcode = '22023';
  end if;
  select count(*) into media_count from public.listing_media where listing_id = p_listing_id;
  if media_count = 0 then
    raise exception 'Add at least one photo before submitting' using errcode = '22023';
  end if;

  update public.listings set status = 'pending_review' where id = p_listing_id;
  perform public.log_audit('listing.submitted', 'listing', p_listing_id::text);
end $$;

-- ---------------------------------------------------------------------------
-- Seller: create (or reuse) an order for the Verified & Media Package
-- Price is always read from products — never from the client.
-- ---------------------------------------------------------------------------
create or replace function public.create_verification_order(p_listing_id uuid, p_product_code text default 'VERIFIED_MEDIA_PACKAGE')
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  l public.listings;
  p public.products;
  existing uuid;
  new_id uuid;
begin
  if auth.uid() is null then raise exception 'Not authenticated' using errcode = '42501'; end if;

  select * into l from public.listings where id = p_listing_id;
  if l.id is null or not public.can_manage_listing(p_listing_id) then
    raise exception 'Listing not found' using errcode = '42501';
  end if;
  if l.verification_status in ('pending', 'in_review', 'needs_info', 'audited') then
    raise exception 'This listing is already verified or in the audit queue' using errcode = '22023';
  end if;

  select * into p from public.products where code = p_product_code and is_active;
  if p.code is null then raise exception 'Product unavailable' using errcode = '22023'; end if;

  select id into existing from public.orders
  where listing_id = p_listing_id and user_id = auth.uid() and product_code = p.code and status = 'pending'
  order by created_at desc limit 1;

  if existing is not null then
    -- keep amount in sync with current price
    update public.orders set amount = p.price_amount, currency = p.currency where id = existing;
    return existing;
  end if;

  insert into public.orders (user_id, listing_id, product_code, amount, currency)
  values (auth.uid(), p_listing_id, p.code, p.price_amount, p.currency)
  returning id into new_id;

  if l.status in ('draft', 'rejected') then
    update public.listings set status = 'pending_payment' where id = p_listing_id;
  end if;

  perform public.log_audit('order.created', 'order', new_id::text, jsonb_build_object('listing_id', p_listing_id, 'amount', p.price_amount));
  return new_id;
end $$;

-- ---------------------------------------------------------------------------
-- Payment settlement — called ONLY by the server (service role) after a
-- verified gateway webhook. Idempotent.
-- ---------------------------------------------------------------------------
create or replace function public.settle_payment(
  p_payment_id uuid,
  p_status public.payment_status,
  p_provider_reference text default null,
  p_paid_amount integer default null,
  p_raw jsonb default '{}'::jsonb,
  p_failure_reason text default null
)
returns public.payment_status language plpgsql security definer set search_path = '' as $$
declare
  pay public.payments;
  ord public.orders;
  prod public.products;
  req_id uuid;
begin
  select * into pay from public.payments where id = p_payment_id for update;
  if pay.id is null then raise exception 'Payment not found'; end if;

  -- Idempotency: terminal states are final.
  if pay.status in ('succeeded', 'refunded') then
    return pay.status;
  end if;

  if p_status = 'succeeded' and p_paid_amount is not null and p_paid_amount < pay.amount then
    p_status := 'failed';
    p_failure_reason := format('Underpayment: expected %s, received %s', pay.amount, p_paid_amount);
  end if;

  update public.payments set
    status = p_status,
    provider_reference = coalesce(p_provider_reference, provider_reference),
    raw_response = raw_response || jsonb_build_object('settlement', p_raw),
    failure_reason = p_failure_reason,
    completed_at = case when p_status in ('succeeded', 'failed', 'cancelled') then now() else completed_at end
  where id = pay.id;

  select * into ord from public.orders where id = pay.order_id for update;

  if p_status = 'succeeded' then
    if ord.status <> 'paid' then
      update public.orders set status = 'paid', paid_at = now() where id = ord.id;

      select * into prod from public.products where code = ord.product_code;

      if ord.listing_id is not null then
        insert into public.verification_requests (listing_id, requested_by, order_id, status)
        values (ord.listing_id, ord.user_id, ord.id, 'pending')
        on conflict (listing_id) where status in ('pending', 'in_review', 'needs_info') do nothing
        returning id into req_id;

        update public.listings set
          verification_status = 'pending',
          status = case when status in ('draft', 'pending_payment', 'rejected') then 'pending_review'::public.listing_status else status end
        where id = ord.listing_id;

        if req_id is not null then
          insert into public.verification_events (request_id, actor_id, from_status, to_status, note)
          values (req_id, null, null, 'pending', 'Verified & Media Package paid via ' || pay.provider);
        end if;
      end if;
    end if;
  elsif p_status in ('failed', 'cancelled') then
    -- Leave the order pending so the seller can retry with another wallet.
    null;
  end if;

  insert into public.audit_log (actor_id, action, entity, entity_id, data)
  values (null, 'payment.' || p_status, 'payment', pay.id::text,
          jsonb_build_object('order_id', ord.id, 'provider', pay.provider, 'ref', p_provider_reference));

  return p_status;
end $$;
revoke execute on function public.settle_payment(uuid, public.payment_status, text, integer, jsonb, text) from anon, authenticated, public;
grant execute on function public.settle_payment(uuid, public.payment_status, text, integer, jsonb, text) to service_role;

-- ---------------------------------------------------------------------------
-- Auditor: claim a request from the queue
-- ---------------------------------------------------------------------------
create or replace function public.claim_verification_request(p_request_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare
  r public.verification_requests;
begin
  if not public.is_staff() then raise exception 'Auditor role required' using errcode = '42501'; end if;
  select * into r from public.verification_requests where id = p_request_id for update;
  if r.id is null then raise exception 'Request not found'; end if;
  if r.status not in ('pending', 'needs_info', 'in_review') then
    raise exception 'Request is already decided' using errcode = '22023';
  end if;

  update public.verification_requests set assigned_to = auth.uid(), status = 'in_review' where id = r.id;
  update public.listings set verification_status = 'in_review' where id = r.listing_id;
  insert into public.verification_events (request_id, actor_id, from_status, to_status, note)
  values (r.id, auth.uid(), r.status, 'in_review', 'Claimed by auditor');
end $$;

-- ---------------------------------------------------------------------------
-- Auditor: decide. 'audited' flips is_verified = true, promotes the listing to
-- the Direct Verified tier, publishes it and applies priority placement.
-- ---------------------------------------------------------------------------
create or replace function public.decide_verification(
  p_request_id uuid,
  p_decision public.verification_status,     -- 'audited' | 'rejected' | 'needs_info'
  p_notes text default null,
  p_checklist jsonb default null
)
returns void language plpgsql security definer set search_path = '' as $$
declare
  r public.verification_requests;
  boost_days int;
  required_keys text[] := array['title_deed', 'survey_plan', 'sheha_letter', 'site_visit', 'boundary_confirmed', 'seller_identity'];
  k text;
  final_checklist jsonb;
begin
  if not public.is_staff() then raise exception 'Auditor role required' using errcode = '42501'; end if;
  if p_decision not in ('audited', 'rejected', 'needs_info') then
    raise exception 'Invalid decision %', p_decision using errcode = '22023';
  end if;

  select * into r from public.verification_requests where id = p_request_id for update;
  if r.id is null then raise exception 'Request not found'; end if;
  if r.status in ('audited', 'rejected') then
    raise exception 'Request already decided' using errcode = '22023';
  end if;

  final_checklist := coalesce(p_checklist, r.checklist);

  if p_decision = 'audited' then
    foreach k in array required_keys loop
      if coalesce((final_checklist ->> k)::boolean, false) is not true then
        raise exception 'Checklist item "%" must be confirmed before approval', k using errcode = '22023';
      end if;
    end loop;
  end if;
  if p_decision in ('rejected', 'needs_info') and coalesce(trim(p_notes), '') = '' then
    raise exception 'Notes are required when rejecting or requesting information' using errcode = '22023';
  end if;

  update public.verification_requests set
    status = p_decision,
    checklist = final_checklist,
    decision_notes = p_notes,
    assigned_to = coalesce(assigned_to, auth.uid()),
    decided_at = case when p_decision in ('audited', 'rejected') then now() else null end,
    decided_by = case when p_decision in ('audited', 'rejected') then auth.uid() else null end
  where id = r.id;

  if p_decision = 'audited' then
    select coalesce(pr.boost_days, 30) into boost_days
    from public.orders o join public.products pr on pr.code = o.product_code
    where o.id = r.order_id;

    update public.listings set
      verification_status = 'audited',
      tier = 'direct_verified',
      status = case when status in ('pending_review', 'pending_payment', 'draft', 'rejected') then 'published'::public.listing_status else status end,
      published_at = coalesce(published_at, now()),
      verified_at = now(),
      verified_by = auth.uid(),
      boost_score = greatest(boost_score, 100),
      featured_until = greatest(coalesce(featured_until, now()), now()) + make_interval(days => coalesce(boost_days, 30))
    where id = r.listing_id;

    update public.listing_documents set review_status = 'accepted', reviewed_by = auth.uid(), reviewed_at = now()
    where listing_id = r.listing_id and review_status = 'pending';
  elsif p_decision = 'rejected' then
    update public.listings set verification_status = 'rejected' where id = r.listing_id;
  else
    update public.listings set verification_status = 'needs_info' where id = r.listing_id;
  end if;

  insert into public.verification_events (request_id, actor_id, from_status, to_status, note)
  values (r.id, auth.uid(), r.status, p_decision, p_notes);
  perform public.log_audit('verification.' || p_decision, 'listing', r.listing_id::text,
                           jsonb_build_object('request_id', r.id, 'checklist', final_checklist));
end $$;

-- Staff: revoke a verification (fraud discovered post-approval)
create or replace function public.revoke_verification(p_listing_id uuid, p_reason text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'Admin role required' using errcode = '42501'; end if;
  if coalesce(trim(p_reason), '') = '' then raise exception 'Reason required' using errcode = '22023'; end if;
  update public.listings set
    verification_status = 'rejected', tier = 'partner_marketplace', boost_score = 0,
    featured_until = null, status = 'archived'
  where id = p_listing_id;
  perform public.log_audit('verification.revoked', 'listing', p_listing_id::text, jsonb_build_object('reason', p_reason));
end $$;

-- ---------------------------------------------------------------------------
-- Moderation of free partner listings
-- ---------------------------------------------------------------------------
create or replace function public.moderate_listing(p_listing_id uuid, p_approve boolean, p_notes text default null)
returns void language plpgsql security definer set search_path = '' as $$
declare
  l public.listings;
begin
  if not public.is_staff() then raise exception 'Auditor role required' using errcode = '42501'; end if;
  select * into l from public.listings where id = p_listing_id for update;
  if l.id is null then raise exception 'Listing not found'; end if;
  if l.status <> 'pending_review' then
    raise exception 'Listing is not awaiting review' using errcode = '22023';
  end if;
  if l.verification_status in ('pending', 'in_review', 'needs_info') then
    raise exception 'Listing is in the paid audit queue — decide it there' using errcode = '22023';
  end if;
  if not p_approve and coalesce(trim(p_notes), '') = '' then
    raise exception 'A reason is required when rejecting' using errcode = '22023';
  end if;

  update public.listings set
    status = case when p_approve then 'published'::public.listing_status else 'rejected'::public.listing_status end,
    published_at = case when p_approve then coalesce(published_at, now()) else published_at end,
    meta_data = meta_data || jsonb_build_object('moderation_notes', p_notes)
  where id = p_listing_id;

  perform public.log_audit(case when p_approve then 'listing.approved' else 'listing.rejected' end,
                           'listing', p_listing_id::text, jsonb_build_object('notes', p_notes));
end $$;

-- ---------------------------------------------------------------------------
-- Fraud signal: other listings referencing the same title deed / survey plan
-- ---------------------------------------------------------------------------
create or replace function public.find_duplicate_land_refs(p_listing_id uuid)
returns table (listing_id uuid, slug text, title text, status public.listing_status, owner_id uuid, matched_on text)
language sql stable security definer set search_path = '' as $$
  with me as (select * from public.land_records where listing_id = p_listing_id)
  select l.id, l.slug, l.title, l.status, l.owner_id,
         case when lower(lr.title_deed_number) = lower(me.title_deed_number) then 'title_deed_number'
              else 'survey_plan_ref' end
  from me
  join public.land_records lr on lr.listing_id <> me.listing_id and (
       (me.title_deed_number is not null and lower(lr.title_deed_number) = lower(me.title_deed_number))
    or (me.survey_plan_ref  is not null and lower(lr.survey_plan_ref)  = lower(me.survey_plan_ref)))
  join public.listings l on l.id = lr.listing_id
  where public.is_staff() and l.deleted_at is null;
$$;

-- ---------------------------------------------------------------------------
-- Admin: role management
-- ---------------------------------------------------------------------------
create or replace function public.grant_role(p_user_id uuid, p_role public.app_role)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'Admin role required' using errcode = '42501'; end if;
  insert into public.user_roles (user_id, role, granted_by) values (p_user_id, p_role, auth.uid()) on conflict do nothing;
  perform public.log_audit('role.granted', 'user', p_user_id::text, jsonb_build_object('role', p_role));
end $$;

create or replace function public.revoke_role(p_user_id uuid, p_role public.app_role)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'Admin role required' using errcode = '42501'; end if;
  if p_user_id = auth.uid() and p_role = 'admin' then raise exception 'You cannot remove your own admin role'; end if;
  delete from public.user_roles where user_id = p_user_id and role = p_role;
  perform public.log_audit('role.revoked', 'user', p_user_id::text, jsonb_build_object('role', p_role));
end $$;

-- ---------------------------------------------------------------------------
-- Public: view counter (cheap, no PII)
-- ---------------------------------------------------------------------------
create or replace function public.increment_listing_view(p_listing_id uuid)
returns void language sql security definer set search_path = '' as $$
  update public.listings set view_count = view_count + 1
  where id = p_listing_id and status = 'published' and deleted_at is null;
$$;

-- Function execute grants -------------------------------------------------------
revoke execute on function public.claim_verification_request(uuid) from anon;
revoke execute on function public.decide_verification(uuid, public.verification_status, text, jsonb) from anon;
revoke execute on function public.revoke_verification(uuid, text) from anon;
revoke execute on function public.moderate_listing(uuid, boolean, text) from anon;
revoke execute on function public.grant_role(uuid, public.app_role) from anon;
revoke execute on function public.revoke_role(uuid, public.app_role) from anon;
revoke execute on function public.create_verification_order(uuid, text) from anon;
revoke execute on function public.submit_listing_for_review(uuid) from anon;
revoke execute on function public.become_seller() from anon;
