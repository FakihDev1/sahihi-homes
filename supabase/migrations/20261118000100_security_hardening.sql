-- =============================================================================
-- Sahihi Homes — 0010: Security Hardening (RLS, Guards, Function Grants, Storage)
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 1. Pin immutable search_path on utility & hook functions (Supabase linter)
-- ---------------------------------------------------------------------------
alter function public.set_updated_at() set search_path = '';
alter function public.try_uuid(text) set search_path = '';
alter function public.is_api_request() set search_path = '';
alter function public.custom_access_token_hook(jsonb) set search_path = '';

-- ---------------------------------------------------------------------------
-- 2. Guard property_offers: buyers cannot self-insert 'accepted' or target
--    unpublished/deleted listings
-- ---------------------------------------------------------------------------
create or replace function public.property_offers_guard()
returns trigger language plpgsql set search_path = '' as $$
begin
  if public.is_api_request() and not public.is_staff() then
    new.buyer_id := auth.uid();
    new.status   := 'pending';
  end if;
  return new;
end $$;

drop trigger if exists property_offers_guard_trg on public.property_offers;
create trigger property_offers_guard_trg
  before insert on public.property_offers
  for each row execute function public.property_offers_guard();

drop policy if exists "offers: authenticated buyer submit" on public.property_offers;
create policy "offers: authenticated buyer submit" on public.property_offers
  for insert to authenticated
  with check (
    buyer_id = (select auth.uid())
    and status = 'pending'
    and exists (
      select 1 from public.listings l
      where l.id = property_id
        and l.deleted_at is null
        and l.status = 'published'
    )
  );

-- Direct mutations on handoffs/tracker/offers are restricted to SECURITY DEFINER RPCs
revoke insert, update, delete on public.transfer_handoffs, public.transaction_tracker
  from anon, authenticated;
revoke update, delete on public.property_offers
  from anon, authenticated;

-- ---------------------------------------------------------------------------
-- 3. Fix organization_members policy: managers must NOT update/delete owners
-- ---------------------------------------------------------------------------
drop policy if exists "org_members: managers manage" on public.organization_members;

create policy "org_members: managers insert" on public.organization_members
  for insert to authenticated
  with check (
    (public.is_org_member(organization_id, 'manager') and role <> 'owner')
    or public.is_org_member(organization_id, 'owner')
    or (select public.is_admin())
  );

create policy "org_members: managers update" on public.organization_members
  for update to authenticated
  using (
    (public.is_org_member(organization_id, 'manager') and role <> 'owner')
    or public.is_org_member(organization_id, 'owner')
    or (select public.is_admin())
  )
  with check (
    (public.is_org_member(organization_id, 'manager') and role <> 'owner')
    or public.is_org_member(organization_id, 'owner')
    or (select public.is_admin())
  );

create policy "org_members: managers delete" on public.organization_members
  for delete to authenticated
  using (
    (public.is_org_member(organization_id, 'manager') and role <> 'owner')
    or public.is_org_member(organization_id, 'owner')
    or (select public.is_admin())
  );

-- ---------------------------------------------------------------------------
-- 4. Harden accept_property_offer & advance_transaction_milestone + grants
-- ---------------------------------------------------------------------------
create or replace function public.accept_property_offer(p_offer_id uuid)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_offer public.property_offers;
  v_listing public.listings;
  v_loc public.locations;
  v_handoff_id uuid;
  v_agency text;
  v_ref text;
  v_packet_path text;
begin
  select * into v_offer from public.property_offers where id = p_offer_id for update;
  if v_offer.id is null then
    raise exception 'Offer not found';
  end if;

  select * into v_listing from public.listings where id = v_offer.property_id for update;
  if v_listing.id is null or not public.can_manage_listing(v_listing.id) then
    raise exception 'Not authorized to accept offers on this property' using errcode = '42501';
  end if;

  if v_listing.deleted_at is not null or v_listing.status not in ('published', 'under_offer') then
    raise exception 'Listing is not eligible to accept offers (current: %)', v_listing.status using errcode = '22023';
  end if;

  if v_offer.status <> 'pending' then
    raise exception 'Only pending offers can be accepted' using errcode = '22023';
  end if;

  -- 1. Accept chosen offer & auto-reject competing pending offers
  update public.property_offers set status = 'accepted', updated_at = now() where id = v_offer.id;
  update public.property_offers set status = 'rejected', updated_at = now()
  where property_id = v_listing.id and id <> v_offer.id and status = 'pending';

  -- 2. Move listing to under_offer
  update public.listings set status = 'under_offer', updated_at = now() where id = v_listing.id;

  -- 3. Determine government registry handler (LARIS vs Zanzibar Commission for Lands)
  select * into v_loc from public.locations where id = v_listing.location_id;
  v_agency := case
    when v_loc.zone = 'mainland' then 'Ministry of Lands (LARIS Transfer Desk)'
    else 'Zanzibar Commission for Lands (ZanLIS Transfer Desk)'
  end;
  v_ref := 'TX-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8));
  v_packet_path := v_listing.id::text || '/' || v_offer.id::text || '-handoff-packet.json';

  insert into public.transfer_handoffs (
    property_id, accepted_offer_id, handler_agency, handler_reference, packet_storage_path
  ) values (
    v_listing.id, v_offer.id, v_agency, v_ref, v_packet_path
  )
  on conflict (property_id) do update set
    accepted_offer_id = excluded.accepted_offer_id,
    handler_agency = excluded.handler_agency,
    handler_reference = excluded.handler_reference,
    packet_storage_path = excluded.packet_storage_path,
    dispatched_at = now()
  returning id into v_handoff_id;

  -- 4. Seed the 5-step Transaction Progress Tracker
  delete from public.transaction_tracker where property_id = v_listing.id;
  insert into public.transaction_tracker (property_id, accepted_offer_id, step_name, step_order, status, notes) values
    (v_listing.id, v_offer.id, 'Offer Accepted', 1, 'completed', 'Binding offer accepted by seller; competing offers closed.'),
    (v_listing.id, v_offer.id, 'Legal & Title Audit Clearance', 2, 'in_progress', 'Bundling Title Deed, Survey Plan, Sheha Letter & Zan ID / NIDA credentials.'),
    (v_listing.id, v_offer.id, 'Submitted to Land Registry / Handlers', 3, 'upcoming', 'Routed to ' || v_agency || ' (' || v_ref || ').'),
    (v_listing.id, v_offer.id, 'Final Deed Transfer & Sign-off', 4, 'upcoming', 'Awaiting registry officer endorsement & stamp duty clearance.'),
    (v_listing.id, v_offer.id, 'Transaction Complete', 5, 'upcoming', 'Title deed transferred to buyer and escrow settled.');

  perform public.log_audit('offer.accepted', 'listing', v_listing.id::text,
    jsonb_build_object('offer_id', v_offer.id, 'handler_ref', v_ref, 'agency', v_agency));

  return v_handoff_id;
end $$;

create or replace function public.advance_transaction_milestone(
  p_property_id uuid,
  p_step_order int,
  p_status public.milestone_status,
  p_notes text default null
)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_staff() then
    raise exception 'Auditor or Admin role required' using errcode = '42501';
  end if;

  update public.transaction_tracker
  set status = p_status,
      notes = coalesce(nullif(trim(p_notes), ''), notes),
      updated_by = auth.uid(),
      updated_at = now()
  where property_id = p_property_id and step_order = p_step_order;

  if not found then
    raise exception 'Milestone step % not found for property', p_step_order using errcode = '22023';
  end if;

  if p_step_order = 5 and p_status = 'completed' then
    update public.listings set status = 'sold', updated_at = now() where id = p_property_id;
  end if;

  perform public.log_audit('transaction.milestone_updated', 'listing', p_property_id::text,
    jsonb_build_object('step_order', p_step_order, 'status', p_status));
end $$;

revoke execute on function public.accept_property_offer(uuid) from anon, public;
grant  execute on function public.accept_property_offer(uuid) to authenticated;

revoke execute on function public.advance_transaction_milestone(uuid, int, public.milestone_status, text) from anon, public;
grant  execute on function public.advance_transaction_milestone(uuid, int, public.milestone_status, text) to authenticated;

revoke execute on function public.find_duplicate_land_refs(uuid) from anon, public;
grant  execute on function public.find_duplicate_land_refs(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- 5. Storage hardening: disallow SVG XSS in branding; add transaction-packets RLS
-- ---------------------------------------------------------------------------
update storage.buckets
set allowed_mime_types = array['image/png', 'image/jpeg', 'image/webp']
where id = 'branding';

drop policy if exists "transaction-packets: parties read" on storage.objects;
create policy "transaction-packets: parties read" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'transaction-packets'
    and (
      public.can_manage_listing(public.try_uuid((storage.foldername(name))[1]))
      or exists (
        select 1
        from public.transfer_handoffs th
        join public.property_offers o on o.id = th.accepted_offer_id
        where th.property_id = public.try_uuid((storage.foldername(name))[1])
          and o.buyer_id = (select auth.uid())
      )
    )
  );

drop policy if exists "transaction-packets: staff write" on storage.objects;
create policy "transaction-packets: staff write" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'transaction-packets' and (select public.is_staff()));
