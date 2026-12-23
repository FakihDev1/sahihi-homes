-- =============================================================================
-- Sahihi Homes — 0004: RBAC helpers, guard triggers & Row-Level Security
-- =============================================================================
-- Principles
--   * Every table has RLS enabled. The anon/authenticated roles never bypass it.
--   * Privileged state transitions (verify, publish, mark paid) happen ONLY inside
--     SECURITY DEFINER functions that check roles explicitly — never via raw UPDATEs.
--   * Guard triggers stop clients from writing privileged columns directly.
-- =============================================================================

-- ---------------------------------------------------------------------------
-- Helper functions (SECURITY DEFINER so they can read user_roles under RLS)
-- ---------------------------------------------------------------------------
create or replace function public.has_role(r public.app_role)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.user_roles ur where ur.user_id = auth.uid() and ur.role = r
  );
$$;

create or replace function public.has_any_role(rs public.app_role[])
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.user_roles ur where ur.user_id = auth.uid() and ur.role = any (rs)
  );
$$;

create or replace function public.is_staff()
returns boolean language sql stable security definer set search_path = '' as $$
  select public.has_any_role(array['auditor', 'admin']::public.app_role[]);
$$;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select public.has_role('admin');
$$;

create or replace function public.is_org_member(org uuid, min_role public.org_role default 'agent')
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.organization_members m
    where m.organization_id = org
      and m.user_id = auth.uid()
      and case min_role
            when 'owner'   then m.role = 'owner'
            when 'manager' then m.role in ('owner', 'manager')
            else true
          end
  );
$$;

create or replace function public.can_manage_listing(lid uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.listings l
    where l.id = lid
      and (
        l.owner_id = auth.uid()
        or (l.organization_id is not null and public.is_org_member(l.organization_id))
        or public.is_staff()
      )
  );
$$;

-- Safe text->uuid cast for storage path parsing
create or replace function public.try_uuid(t text)
returns uuid language plpgsql immutable as $$
begin
  return t::uuid;
exception when others then
  return null;
end $$;

-- True when the statement comes straight from the Data API (not from a SECURITY
-- DEFINER function, which runs as the function owner).
create or replace function public.is_api_request()
returns boolean language sql stable as $$
  select current_user in ('anon', 'authenticated');
$$;

-- ---------------------------------------------------------------------------
-- New user bootstrap: profile + default roles
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  account_type text := coalesce(new.raw_user_meta_data ->> 'account_type', 'buyer');
begin
  insert into public.profiles (id, full_name, phone, whatsapp)
  values (
    new.id,
    nullif(new.raw_user_meta_data ->> 'full_name', ''),
    coalesce(new.phone, nullif(new.raw_user_meta_data ->> 'phone', '')),
    nullif(new.raw_user_meta_data ->> 'whatsapp', '')
  );

  insert into public.user_roles (user_id, role) values (new.id, 'buyer');

  -- Users may self-select seller/broker at sign-up. Auditor/admin are NEVER self-assigned.
  if account_type in ('seller', 'broker') then
    insert into public.user_roles (user_id, role) values (new.id, account_type::public.app_role)
    on conflict do nothing;
  end if;

  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Upgrade an existing buyer account to seller (self-service)
create or replace function public.become_seller()
returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'Not authenticated' using errcode = '42501'; end if;
  insert into public.user_roles (user_id, role) values (auth.uid(), 'seller') on conflict do nothing;
end $$;

-- ---------------------------------------------------------------------------
-- Supabase Auth "Custom Access Token" hook — embeds roles + org ids in the JWT
-- so the UI / middleware can branch without a DB round-trip.
-- Enable in Dashboard > Authentication > Hooks (or config.toml locally).
-- RLS NEVER trusts these claims; it always reads user_roles.
-- ---------------------------------------------------------------------------
create or replace function public.custom_access_token_hook(event jsonb)
returns jsonb language plpgsql stable as $$
declare
  claims jsonb := coalesce(event -> 'claims', '{}'::jsonb);
  uid uuid := (event ->> 'user_id')::uuid;
  roles jsonb;
  orgs jsonb;
begin
  select coalesce(jsonb_agg(role order by role), '["buyer"]'::jsonb) into roles
  from public.user_roles where user_id = uid;

  select coalesce(jsonb_agg(organization_id), '[]'::jsonb) into orgs
  from public.organization_members where user_id = uid;

  claims := jsonb_set(claims, '{app_metadata}', coalesce(claims -> 'app_metadata', '{}'::jsonb));
  claims := jsonb_set(claims, '{app_metadata,roles}', roles);
  claims := jsonb_set(claims, '{app_metadata,org_ids}', orgs);
  return jsonb_set(event, '{claims}', claims);
end $$;

grant usage on schema public to supabase_auth_admin;
grant execute on function public.custom_access_token_hook(jsonb) to supabase_auth_admin;
revoke execute on function public.custom_access_token_hook(jsonb) from authenticated, anon, public;
grant select on table public.user_roles, public.organization_members to supabase_auth_admin;

-- ---------------------------------------------------------------------------
-- Organization bootstrap: creator becomes owner
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_organization()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.created_by is not null then
    insert into public.organization_members (organization_id, user_id, role)
    values (new.id, new.created_by, 'owner') on conflict do nothing;
  end if;
  return new;
end $$;

create trigger organizations_bootstrap after insert on public.organizations
  for each row execute function public.handle_new_organization();

create or replace function public.organizations_guard()
returns trigger language plpgsql set search_path = public as $$
begin
  if public.is_api_request() and not public.is_admin() then
    if tg_op = 'INSERT' then
      new.created_by := auth.uid();
      new.is_verified_partner := false;
      new.plan_code := 'free';
      if new.type = 'internal' then new.type := 'agency'; end if;
    else
      new.is_verified_partner := old.is_verified_partner;
      new.plan_code := old.plan_code;
      new.created_by := old.created_by;
      new.type := case when new.type = 'internal' then old.type else new.type end;
    end if;
  end if;
  return new;
end $$;

create trigger organizations_guard_trg before insert or update on public.organizations
  for each row execute function public.organizations_guard();

-- ---------------------------------------------------------------------------
-- Profiles guard: identity_verified is auditor-controlled
-- ---------------------------------------------------------------------------
create or replace function public.profiles_guard()
returns trigger language plpgsql set search_path = public as $$
begin
  if public.is_api_request() and not public.is_staff() then
    new.identity_verified := old.identity_verified;
  end if;
  return new;
end $$;

create trigger profiles_guard_trg before update on public.profiles
  for each row execute function public.profiles_guard();

-- ---------------------------------------------------------------------------
-- Listings guard: clients cannot self-verify, self-publish or self-boost
-- ---------------------------------------------------------------------------
create or replace function public.listings_guard()
returns trigger language plpgsql set search_path = public as $$
begin
  if not public.is_api_request() or public.is_staff() then
    return new;  -- trusted path (definer functions / service role / staff)
  end if;

  if tg_op = 'INSERT' then
    new.owner_id            := auth.uid();
    new.tier                := 'partner_marketplace';
    new.verification_status := 'unverified';
    new.status              := 'draft';
    new.boost_score         := 0;
    new.featured_until      := null;
    new.view_count          := 0;
    new.published_at        := null;
    new.verified_at         := null;
    new.verified_by         := null;
    return new;
  end if;

  -- UPDATE by owner / org member
  new.owner_id            := old.owner_id;
  new.tier                := old.tier;
  new.verification_status := old.verification_status;
  new.boost_score         := old.boost_score;
  new.featured_until      := old.featured_until;
  new.view_count          := old.view_count;
  new.published_at        := old.published_at;
  new.verified_at         := old.verified_at;
  new.verified_by         := old.verified_by;
  new.reference_code      := old.reference_code;

  if new.status is distinct from old.status then
    if not (
      (new.status = 'draft'    and old.status in ('draft', 'rejected', 'pending_review', 'pending_payment'))
      or (new.status = 'archived')
      or (new.status in ('under_offer', 'sold', 'rented') and old.status in ('published', 'under_offer'))
      or (new.status = 'published' and old.status = 'under_offer')
    ) then
      raise exception 'Status change % -> % is not allowed', old.status, new.status
        using errcode = '42501', hint = 'Use submit_listing_for_review() or contact Sahihi support.';
    end if;
  end if;

  -- Audited facts are locked: changing them would invalidate the audit.
  if old.verification_status = 'audited' and (
       new.location        is distinct from old.location
    or new.parcel_boundary is distinct from old.parcel_boundary
    or new.land_area_sqm   is distinct from old.land_area_sqm
    or new.category        is distinct from old.category
    or new.tenure          is distinct from old.tenure
  ) then
    raise exception 'Audited property facts cannot be edited. Request a re-audit.'
      using errcode = '42501';
  end if;

  return new;
end $$;

create trigger listings_guard_trg before insert or update on public.listings
  for each row execute function public.listings_guard();

-- Land records are frozen after audit (except by staff)
create or replace function public.land_records_guard()
returns trigger language plpgsql set search_path = public as $$
begin
  if public.is_api_request() and not public.is_staff() and exists (
    select 1 from public.listings l where l.id = new.listing_id and l.verification_status in ('in_review', 'audited')
  ) then
    raise exception 'Land records are locked while under audit or after verification.' using errcode = '42501';
  end if;
  return new;
end $$;

create trigger land_records_guard_trg before insert or update on public.land_records
  for each row execute function public.land_records_guard();

-- Documents: only staff can set review fields
create or replace function public.listing_documents_guard()
returns trigger language plpgsql set search_path = public as $$
begin
  if public.is_api_request() and not public.is_staff() then
    if tg_op = 'INSERT' then
      new.review_status := 'pending';
      new.reviewer_notes := null;
      new.reviewed_by := null;
      new.reviewed_at := null;
      new.uploaded_by := auth.uid();
    end if;
  end if;
  return new;
end $$;

create trigger listing_documents_guard_trg before insert on public.listing_documents
  for each row execute function public.listing_documents_guard();

create or replace function public.identity_verifications_guard()
returns trigger language plpgsql set search_path = public as $$
begin
  if public.is_api_request() and not public.is_staff() then
    new.user_id := auth.uid();
    new.status := 'pending';
    new.reviewer_notes := null;
    new.reviewed_by := null;
    new.reviewed_at := null;
  end if;
  return new;
end $$;

create trigger identity_verifications_guard_trg before insert on public.identity_verifications
  for each row execute function public.identity_verifications_guard();

-- =============================================================================
-- Row-Level Security
-- =============================================================================
alter table public.profiles               enable row level security;
alter table public.user_roles             enable row level security;
alter table public.plans                  enable row level security;
alter table public.organizations          enable row level security;
alter table public.organization_members   enable row level security;
alter table public.locations              enable row level security;
alter table public.fx_rates               enable row level security;
alter table public.listings               enable row level security;
alter table public.land_records           enable row level security;
alter table public.listing_media          enable row level security;
alter table public.listing_documents      enable row level security;
alter table public.identity_verifications enable row level security;
alter table public.leads                  enable row level security;
alter table public.saved_listings         enable row level security;
alter table public.audit_log              enable row level security;
alter table public.products               enable row level security;
alter table public.orders                 enable row level security;
alter table public.payments               enable row level security;
alter table public.payment_webhook_events enable row level security;
alter table public.verification_requests  enable row level security;
alter table public.verification_events    enable row level security;

-- profiles --------------------------------------------------------------------
create policy "profiles: read own or staff" on public.profiles
  for select to authenticated using (id = (select auth.uid()) or (select public.is_staff()));
create policy "profiles: update own" on public.profiles
  for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy "profiles: staff update" on public.profiles
  for update to authenticated using ((select public.is_staff()));

-- user_roles ------------------------------------------------------------------
create policy "user_roles: read own or admin" on public.user_roles
  for select to authenticated using (user_id = (select auth.uid()) or (select public.is_admin()));
create policy "user_roles: admin manage" on public.user_roles
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- reference data ----------------------------------------------------------------
create policy "plans: public read" on public.plans for select to anon, authenticated using (is_active or (select public.is_admin()));
create policy "plans: admin manage" on public.plans for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "locations: public read" on public.locations for select to anon, authenticated using (true);
create policy "locations: admin manage" on public.locations for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "fx: public read" on public.fx_rates for select to anon, authenticated using (true);
create policy "fx: admin manage" on public.fx_rates for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

create policy "products: public read" on public.products for select to anon, authenticated using (is_active or (select public.is_admin()));
create policy "products: admin manage" on public.products for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- organizations ------------------------------------------------------------------
create policy "orgs: public read" on public.organizations for select to anon, authenticated using (true);
create policy "orgs: create" on public.organizations
  for insert to authenticated
  with check ((select public.has_any_role(array['broker', 'seller', 'admin']::public.app_role[])));
create policy "orgs: managers update" on public.organizations
  for update to authenticated
  using (public.is_org_member(id, 'manager') or (select public.is_admin()))
  with check (public.is_org_member(id, 'manager') or (select public.is_admin()));
create policy "orgs: admin delete" on public.organizations for delete to authenticated using ((select public.is_admin()));

create policy "org_members: read" on public.organization_members
  for select to authenticated
  using (user_id = (select auth.uid()) or public.is_org_member(organization_id) or (select public.is_staff()));
create policy "org_members: managers manage" on public.organization_members
  for all to authenticated
  using (public.is_org_member(organization_id, 'manager') or (select public.is_admin()))
  with check (
    (public.is_org_member(organization_id, 'manager') and role <> 'owner')
    or public.is_org_member(organization_id, 'owner')
    or (select public.is_admin())
  );

-- listings ----------------------------------------------------------------------
create policy "listings: public read published" on public.listings
  for select to anon, authenticated
  using (deleted_at is null and status in ('published', 'under_offer', 'sold', 'rented'));

create policy "listings: managers read own" on public.listings
  for select to authenticated
  using (
    owner_id = (select auth.uid())
    or (organization_id is not null and public.is_org_member(organization_id))
    or (select public.is_staff())
  );

create policy "listings: sellers create" on public.listings
  for insert to authenticated
  with check (
    (select public.has_any_role(array['seller', 'broker', 'admin']::public.app_role[]))
    and (organization_id is null or public.is_org_member(organization_id))
  );

create policy "listings: managers update" on public.listings
  for update to authenticated
  using (
    owner_id = (select auth.uid())
    or (organization_id is not null and public.is_org_member(organization_id))
    or (select public.is_staff())
  )
  with check (organization_id is null or public.is_org_member(organization_id) or (select public.is_staff()));

create policy "listings: delete drafts" on public.listings
  for delete to authenticated
  using ((owner_id = (select auth.uid()) and status = 'draft') or (select public.is_admin()));

-- land_records (private) -----------------------------------------------------------
create policy "land_records: managers all" on public.land_records
  for all to authenticated
  using (public.can_manage_listing(listing_id))
  with check (public.can_manage_listing(listing_id));

-- listing_media ----------------------------------------------------------------------
-- Visible whenever the parent listing is visible (listings RLS is applied in the subquery).
create policy "media: read with listing" on public.listing_media
  for select to anon, authenticated
  using (exists (select 1 from public.listings l where l.id = listing_id));
create policy "media: managers write" on public.listing_media
  for insert to authenticated with check (public.can_manage_listing(listing_id));
create policy "media: managers update" on public.listing_media
  for update to authenticated using (public.can_manage_listing(listing_id)) with check (public.can_manage_listing(listing_id));
create policy "media: managers delete" on public.listing_media
  for delete to authenticated using (public.can_manage_listing(listing_id));

-- listing_documents (private) ---------------------------------------------------------
create policy "documents: managers read" on public.listing_documents
  for select to authenticated using (public.can_manage_listing(listing_id));
create policy "documents: managers upload" on public.listing_documents
  for insert to authenticated with check (public.can_manage_listing(listing_id));
create policy "documents: staff review" on public.listing_documents
  for update to authenticated using ((select public.is_staff())) with check ((select public.is_staff()));
create policy "documents: delete pending" on public.listing_documents
  for delete to authenticated
  using ((public.can_manage_listing(listing_id) and review_status = 'pending') or (select public.is_admin()));

-- identity_verifications (private) -----------------------------------------------------
create policy "kyc: read own or staff" on public.identity_verifications
  for select to authenticated using (user_id = (select auth.uid()) or (select public.is_staff()));
create policy "kyc: submit own" on public.identity_verifications
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "kyc: staff review" on public.identity_verifications
  for update to authenticated using ((select public.is_staff())) with check ((select public.is_staff()));

-- leads ---------------------------------------------------------------------------------
create policy "leads: anyone can enquire on visible listings" on public.leads
  for insert to anon, authenticated
  with check (exists (select 1 from public.listings l where l.id = listing_id));
create policy "leads: managers read" on public.leads
  for select to authenticated using (public.can_manage_listing(listing_id));

-- saved_listings -------------------------------------------------------------------------
create policy "saved: own" on public.saved_listings
  for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- audit_log --------------------------------------------------------------------------------
create policy "audit: admin read" on public.audit_log for select to authenticated using ((select public.is_admin()));

-- orders / payments (writes only via definer functions or service role) -------------------
create policy "orders: read own or staff" on public.orders
  for select to authenticated using (user_id = (select auth.uid()) or (select public.is_staff()));
create policy "payments: read own or staff" on public.payments
  for select to authenticated
  using (
    exists (select 1 from public.orders o where o.id = order_id and o.user_id = (select auth.uid()))
    or (select public.is_staff())
  );
-- payment_webhook_events: no policies => service role only.

-- verification ---------------------------------------------------------------------------
create policy "verification: read own or staff" on public.verification_requests
  for select to authenticated
  using (requested_by = (select auth.uid()) or public.can_manage_listing(listing_id));
create policy "verification events: read with request" on public.verification_events
  for select to authenticated
  using (exists (select 1 from public.verification_requests r where r.id = request_id));

-- The auth hook runs as supabase_auth_admin, which is subject to RLS.
create policy "auth hook: read roles" on public.user_roles
  for select to supabase_auth_admin using (true);
create policy "auth hook: read memberships" on public.organization_members
  for select to supabase_auth_admin using (true);

-- Lock down direct table writes for tables only mutated by definer functions.
revoke insert, update, delete on public.orders, public.payments, public.payment_webhook_events,
  public.verification_requests, public.verification_events, public.audit_log
  from anon, authenticated;
