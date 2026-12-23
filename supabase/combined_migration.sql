-- >>> 20261116000100_extensions_and_types.sql
-- =============================================================================
-- Sahihi Homes — 0001: Extensions & enumerated types
-- =============================================================================

create extension if not exists postgis  with schema extensions;
create extension if not exists pg_trgm  with schema extensions;

-- ---------------------------------------------------------------------------
-- Identity & tenancy
-- ---------------------------------------------------------------------------
create type public.app_role as enum ('buyer', 'seller', 'broker', 'auditor', 'admin');
create type public.org_role as enum ('owner', 'manager', 'agent');
create type public.org_type as enum ('agency', 'developer', 'individual', 'internal');

-- ---------------------------------------------------------------------------
-- Property domain (aligned with the Sahihi Homes blueprint)
-- ---------------------------------------------------------------------------
create type public.property_category as enum ('land', 'villa', 'residential', 'commercial');
create type public.listing_purpose  as enum ('sale', 'rent', 'lease');

-- Two-tier trust architecture
create type public.listing_tier as enum ('direct_verified', 'partner_marketplace');

create type public.listing_status as enum (
  'draft',            -- seller still editing
  'pending_payment',  -- seller chose Verified package, awaiting mobile-money confirmation
  'pending_review',   -- awaiting moderation / audit
  'published',
  'under_offer',
  'sold',
  'rented',
  'archived',
  'rejected'
);

-- Blueprint: pending / audited / rejected — extended with workflow states.
create type public.verification_status as enum (
  'unverified',   -- partner marketplace listing, no audit purchased
  'pending',      -- package paid, waiting for an auditor
  'in_review',    -- auditor assigned, site visit / doc checks in progress
  'needs_info',   -- auditor requested more documents from the seller
  'audited',      -- passed: is_verified = true
  'rejected'
);

-- Tanzanian land tenure (Mainland: Land Act 1999 / Village Land Act; Zanzibar: Land Tenure Act 1992)
create type public.tenure_type as enum (
  'granted_right_of_occupancy',   -- Mainland CRO / Certificate of Title (33/66/99 yrs)
  'customary_right_of_occupancy', -- Mainland CCRO (village land)
  'zanzibar_lease',               -- Zanzibar Commission for Lands lease (up to 99 yrs)
  'leasehold',
  'sublease',
  'residential_licence',
  'unregistered',
  'other'
);

create type public.zone as enum ('unguja', 'pemba', 'mainland');

create type public.media_kind   as enum ('photo', 'hdr_photo', 'drone_photo', 'drone_video', 'video', 'tour_360', 'floor_plan');
create type public.media_status as enum ('uploaded', 'processing', 'ready', 'failed');

create type public.document_type as enum (
  'title_deed',
  'right_of_occupancy',
  'survey_plan',
  'sheha_letter',
  'sale_agreement',
  'zipa_approval',
  'land_commission_approval',
  'building_permit',
  'zoning_certificate',
  'tax_clearance',
  'other'
);
create type public.document_review_status as enum ('pending', 'accepted', 'rejected');

-- Seller KYC (Zan ID for Zanzibar, NIDA for Mainland, passport for foreign owners)
create type public.identity_document_type as enum ('zan_id', 'nida', 'passport', 'tin', 'brela_certificate', 'driving_licence');

-- ---------------------------------------------------------------------------
-- Commerce
-- ---------------------------------------------------------------------------
create type public.currency_code    as enum ('TZS', 'USD');
create type public.order_status     as enum ('pending', 'paid', 'failed', 'cancelled', 'refunded');
create type public.payment_status   as enum ('initiated', 'pending', 'succeeded', 'failed', 'cancelled', 'refunded');
create type public.payment_provider as enum ('azampay', 'flutterwave', 'manual');
create type public.payment_channel  as enum ('mpesa', 'tigo_pesa', 'airtel_money', 'halopesa', 'azampesa', 'card', 'bank_transfer', 'other');
create type public.lead_channel     as enum ('whatsapp', 'phone', 'form', 'email');


-- >>> 20261116000200_core_tables.sql
-- =============================================================================
-- Sahihi Homes — 0002: Core tables (identity, tenancy, geography, listings)
-- =============================================================================

-- Generic updated_at trigger ---------------------------------------------------
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

-- ---------------------------------------------------------------------------
-- Profiles (1:1 with auth.users)
-- ---------------------------------------------------------------------------
create table public.profiles (
  id                  uuid primary key references auth.users (id) on delete cascade,
  full_name           text,
  phone               text,
  whatsapp            text,
  avatar_url          text,
  preferred_locale    text not null default 'en' check (preferred_locale in ('en', 'sw')),
  preferred_currency  public.currency_code not null default 'USD',
  identity_verified   boolean not null default false,  -- set by auditors after KYC
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);
create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Global RBAC (a user may hold several roles)
-- ---------------------------------------------------------------------------
create table public.user_roles (
  user_id     uuid not null references auth.users (id) on delete cascade,
  role        public.app_role not null,
  granted_by  uuid references auth.users (id) on delete set null,
  created_at  timestamptz not null default now(),
  primary key (user_id, role)
);

-- ---------------------------------------------------------------------------
-- SaaS plans (commercialisation: broker subscriptions, listing quotas)
-- ---------------------------------------------------------------------------
create table public.plans (
  code                  text primary key,
  name                  text not null,
  monthly_price_tzs     integer not null default 0 check (monthly_price_tzs >= 0),
  active_listing_limit  integer,             -- null = unlimited
  features              jsonb not null default '{}'::jsonb,
  is_active             boolean not null default true,
  created_at            timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Organizations = tenants (agencies, developers). Listings can belong to one.
-- ---------------------------------------------------------------------------
create table public.organizations (
  id                    uuid primary key default gen_random_uuid(),
  name                  text not null check (char_length(name) between 2 and 120),
  slug                  text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  type                  public.org_type not null default 'agency',
  plan_code             text not null default 'free' references public.plans (code),
  email                 text,
  phone                 text,
  whatsapp              text,
  website               text,
  logo_url              text,
  description           text,
  license_number        text,                -- brokerage / BRELA registration
  is_verified_partner   boolean not null default false,
  created_by            uuid references auth.users (id) on delete set null,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);
create trigger organizations_updated_at before update on public.organizations
  for each row execute function public.set_updated_at();

create table public.organization_members (
  organization_id  uuid not null references public.organizations (id) on delete cascade,
  user_id          uuid not null references auth.users (id) on delete cascade,
  role             public.org_role not null default 'agent',
  created_at       timestamptz not null default now(),
  primary key (organization_id, user_id)
);
create index organization_members_user_idx on public.organization_members (user_id);

-- ---------------------------------------------------------------------------
-- Location hierarchy: country > zone > region > district > area (village)
-- ---------------------------------------------------------------------------
create table public.locations (
  id           uuid primary key default gen_random_uuid(),
  parent_id    uuid references public.locations (id) on delete restrict,
  name         text not null,
  slug         text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  kind         text not null check (kind in ('country', 'zone', 'region', 'district', 'area')),
  zone         public.zone,
  centroid     extensions.geography(point, 4326),
  seo_title    text,
  seo_description text,
  is_featured  boolean not null default false,
  sort_order   integer not null default 0
);
create index locations_parent_idx on public.locations (parent_id);

-- ---------------------------------------------------------------------------
-- FX rates for price normalisation (USD is the canonical search currency)
-- ---------------------------------------------------------------------------
create table public.fx_rates (
  currency    public.currency_code primary key,
  per_usd     numeric(14, 4) not null check (per_usd > 0),  -- units of currency per 1 USD
  updated_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Listings (public-facing facts). Sensitive legal refs live in land_records.
-- ---------------------------------------------------------------------------
create table public.listings (
  id                     uuid primary key default gen_random_uuid(),
  slug                   text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  reference_code         text not null unique
                           default ('SH-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8))),
  owner_id               uuid not null default auth.uid() references auth.users (id) on delete restrict,
  organization_id        uuid references public.organizations (id) on delete set null,

  tier                   public.listing_tier not null default 'partner_marketplace',
  status                 public.listing_status not null default 'draft',
  verification_status    public.verification_status not null default 'unverified',
  is_verified            boolean generated always as (verification_status = 'audited') stored,

  category               public.property_category not null,
  purpose                public.listing_purpose not null default 'sale',
  title                  text not null check (char_length(title) between 10 and 140),
  description            text not null default '' check (char_length(description) <= 10000),

  price_amount           numeric(15, 2) not null check (price_amount >= 0),
  price_currency         public.currency_code not null default 'USD',
  price_usd              numeric(15, 2),  -- maintained by trigger from fx_rates
  price_period           text not null default 'total' check (price_period in ('total', 'month', 'year', 'night')),
  is_price_negotiable    boolean not null default false,

  location_id            uuid references public.locations (id) on delete set null,
  area_name              text,            -- village / mtaa / shehia display name
  address_line           text,
  location               extensions.geography(point, 4326),
  parcel_boundary        extensions.geography(multipolygon, 4326),
  location_precision     text not null default 'approximate' check (location_precision in ('exact', 'approximate')),

  land_area_sqm          numeric(12, 2) check (land_area_sqm > 0),
  building_area_sqm      numeric(12, 2) check (building_area_sqm > 0),
  bedrooms               smallint check (bedrooms between 0 and 100),
  bathrooms              smallint check (bathrooms between 0 and 100),
  zoning_type            text check (zoning_type in ('residential', 'commercial', 'tourism', 'agricultural', 'mixed_use', 'industrial', 'institutional')),
  tenure                 public.tenure_type,
  lease_term_years       smallint check (lease_term_years between 1 and 99),
  lease_years_remaining  smallint check (lease_years_remaining between 0 and 99),
  foreigner_eligible     boolean,         -- e.g. ZIPA / TIC eligible for foreign investors
  features               text[] not null default '{}',

  contact_name           text,
  contact_whatsapp       text check (contact_whatsapp is null or contact_whatsapp ~ '^\+?[0-9]{9,15}$'),
  contact_phone          text,

  boost_score            integer not null default 0,   -- priority placement (Verified package)
  featured_until         timestamptz,
  meta_data              jsonb not null default '{}'::jsonb,
  view_count             integer not null default 0,

  search_vector          tsvector generated always as (
                           setweight(to_tsvector('simple', coalesce(title, '')), 'A') ||
                           setweight(to_tsvector('simple', coalesce(area_name, '')), 'A') ||
                           setweight(to_tsvector('simple', coalesce(description, '')), 'C')
                         ) stored,

  published_at           timestamptz,
  verified_at            timestamptz,
  verified_by            uuid references auth.users (id) on delete set null,
  created_at             timestamptz not null default now(),
  updated_at             timestamptz not null default now(),
  deleted_at             timestamptz
);

create index listings_owner_idx        on public.listings (owner_id);
create index listings_org_idx          on public.listings (organization_id);
create index listings_location_idx     on public.listings (location_id);
create index listings_public_idx       on public.listings (status, category, purpose) where deleted_at is null;
create index listings_rank_idx         on public.listings (is_verified desc, boost_score desc, published_at desc) where status = 'published' and deleted_at is null;
create index listings_price_usd_idx    on public.listings (price_usd);
create index listings_geo_idx          on public.listings using gist (location);
create index listings_parcel_idx       on public.listings using gist (parcel_boundary);
create index listings_search_idx       on public.listings using gin (search_vector);
create index listings_title_trgm_idx   on public.listings using gin (title extensions.gin_trgm_ops);

create trigger listings_updated_at before update on public.listings
  for each row execute function public.set_updated_at();

-- Normalise price to USD for cross-currency filtering
create or replace function public.listings_normalise_price()
returns trigger language plpgsql set search_path = public as $$
declare
  rate numeric;
begin
  if new.price_currency = 'USD' then
    new.price_usd := new.price_amount;
  else
    select per_usd into rate from public.fx_rates where currency = new.price_currency;
    new.price_usd := case when rate is null then null else round(new.price_amount / rate, 2) end;
  end if;
  return new;
end $$;

create trigger listings_price_normalise
  before insert or update of price_amount, price_currency on public.listings
  for each row execute function public.listings_normalise_price();

-- ---------------------------------------------------------------------------
-- Land records — LARIS / ZanLIS aligned legal identifiers. PRIVATE (owner + staff).
-- ---------------------------------------------------------------------------
create table public.land_records (
  listing_id                 uuid primary key references public.listings (id) on delete cascade,
  title_deed_number          text,   -- Certificate of Title / CRO number
  right_of_occupancy_number  text,
  sheha_letter_ref           text,   -- Zanzibar Sheha (ward) introduction letter
  shehia                     text,
  survey_plan_ref            text,   -- Registered / Survey Plan number
  plot_number                text,
  block_number               text,
  land_use                   text,
  ward                       text,
  district                   text,
  region                     text,
  registered_owner_name      text,
  laris_parcel_id            text,   -- Mainland LARIS integration key (future)
  zanlis_parcel_id           text,   -- Zanzibar Land Information System key (future)
  encumbrances               text,
  notes                      text,
  updated_at                 timestamptz not null default now()
);
create index land_records_title_idx  on public.land_records (lower(title_deed_number)) where title_deed_number is not null;
create index land_records_survey_idx on public.land_records (lower(survey_plan_ref))   where survey_plan_ref is not null;
create trigger land_records_updated_at before update on public.land_records
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Media (public bucket: listing-media)
-- ---------------------------------------------------------------------------
create table public.listing_media (
  id                 uuid primary key default gen_random_uuid(),
  listing_id         uuid not null references public.listings (id) on delete cascade,
  kind               public.media_kind not null default 'photo',
  storage_path       text not null unique,       -- "<listing_id>/<uuid>.webp"
  mime_type          text,
  width              integer,
  height             integer,
  bytes              bigint,
  duration_seconds   numeric(8, 2),
  alt_text           text,
  position           integer not null default 0,
  is_cover           boolean not null default false,
  is_professional    boolean not null default false,  -- shot by Sahihi media team
  processing_status  public.media_status not null default 'uploaded',
  variants           jsonb not null default '{}'::jsonb, -- e.g. {"hls": "...", "poster": "..."}
  uploaded_by        uuid default auth.uid() references auth.users (id) on delete set null,
  created_at         timestamptz not null default now()
);
create index listing_media_listing_idx on public.listing_media (listing_id, position);
create unique index listing_media_one_cover on public.listing_media (listing_id) where is_cover;

-- ---------------------------------------------------------------------------
-- Legal documents (private bucket: listing-documents)
-- ---------------------------------------------------------------------------
create table public.listing_documents (
  id                uuid primary key default gen_random_uuid(),
  listing_id        uuid not null references public.listings (id) on delete cascade,
  doc_type          public.document_type not null,
  storage_path      text not null unique,
  file_name         text,
  mime_type         text,
  bytes             bigint,
  reference_number  text,
  issued_by         text,
  issued_on         date,
  review_status     public.document_review_status not null default 'pending',
  reviewer_notes    text,
  reviewed_by       uuid references auth.users (id) on delete set null,
  reviewed_at       timestamptz,
  uploaded_by       uuid default auth.uid() references auth.users (id) on delete set null,
  created_at        timestamptz not null default now()
);
create index listing_documents_listing_idx on public.listing_documents (listing_id);

-- ---------------------------------------------------------------------------
-- Seller identity verification (KYC) — Zan ID / NIDA / passport
-- ---------------------------------------------------------------------------
create table public.identity_verifications (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null default auth.uid() references auth.users (id) on delete cascade,
  document_type   public.identity_document_type not null,
  document_number text not null,
  full_name       text not null,
  storage_path    text,     -- private bucket: identity-documents/<user_id>/...
  status          public.document_review_status not null default 'pending',
  reviewer_notes  text,
  reviewed_by     uuid references auth.users (id) on delete set null,
  reviewed_at     timestamptz,
  created_at      timestamptz not null default now()
);
create index identity_verifications_user_idx on public.identity_verifications (user_id);

-- ---------------------------------------------------------------------------
-- Leads (WhatsApp clicks, calls, enquiry forms) — basis for broker analytics
-- ---------------------------------------------------------------------------
create table public.leads (
  id           uuid primary key default gen_random_uuid(),
  listing_id   uuid not null references public.listings (id) on delete cascade,
  channel      public.lead_channel not null,
  user_id      uuid default auth.uid() references auth.users (id) on delete set null,
  name         text check (char_length(name) <= 120),
  phone        text check (char_length(phone) <= 32),
  email        text check (char_length(email) <= 200),
  message      text check (char_length(message) <= 2000),
  source_page  text,
  utm          jsonb not null default '{}'::jsonb,
  created_at   timestamptz not null default now()
);
create index leads_listing_idx on public.leads (listing_id, created_at desc);

create table public.saved_listings (
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  listing_id  uuid not null references public.listings (id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (user_id, listing_id)
);

-- ---------------------------------------------------------------------------
-- Append-only audit log for privileged actions (compliance / disputes)
-- ---------------------------------------------------------------------------
create table public.audit_log (
  id          bigint generated always as identity primary key,
  actor_id    uuid references auth.users (id) on delete set null,
  action      text not null,
  entity      text not null,
  entity_id   text,
  data        jsonb not null default '{}'::jsonb,
  created_at  timestamptz not null default now()
);
create index audit_log_entity_idx on public.audit_log (entity, entity_id);


-- >>> 20261116000300_verification_and_commerce.sql
-- =============================================================================
-- Sahihi Homes — 0003: Verification workflow & commerce
-- =============================================================================

-- Sellable products (the flagship 200,000 TZS Verified & Media Package lives here,
-- so pricing can change without a deploy).
create table public.products (
  code          text primary key,
  name          text not null,
  description   text,
  price_amount  integer not null check (price_amount >= 0),
  currency      public.currency_code not null default 'TZS',
  boost_days    integer not null default 30,
  is_active     boolean not null default true,
  metadata      jsonb not null default '{}'::jsonb,
  created_at    timestamptz not null default now()
);

create table public.orders (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users (id) on delete restrict,
  listing_id    uuid references public.listings (id) on delete set null,
  product_code  text not null references public.products (code),
  amount        integer not null check (amount >= 0),
  currency      public.currency_code not null,
  status        public.order_status not null default 'pending',
  paid_at       timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index orders_user_idx    on public.orders (user_id, created_at desc);
create index orders_listing_idx on public.orders (listing_id);
create trigger orders_updated_at before update on public.orders
  for each row execute function public.set_updated_at();

create table public.payments (
  id                  uuid primary key default gen_random_uuid(),
  order_id            uuid not null references public.orders (id) on delete restrict,
  provider            public.payment_provider not null,
  channel             public.payment_channel,
  status              public.payment_status not null default 'initiated',
  amount              integer not null check (amount >= 0),
  currency            public.currency_code not null,
  msisdn              text,
  external_id         text not null unique,   -- our reference sent to the gateway
  provider_reference  text,                   -- gateway transaction id
  failure_reason      text,
  checkout_url        text,                   -- hosted checkout (Flutterwave)
  raw_response        jsonb not null default '{}'::jsonb,
  completed_at        timestamptz,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);
create index payments_order_idx on public.payments (order_id);
create index payments_provider_ref_idx on public.payments (provider, provider_reference);
create trigger payments_updated_at before update on public.payments
  for each row execute function public.set_updated_at();

-- Raw webhook journal: idempotency + forensic trail. Service-role only.
create table public.payment_webhook_events (
  id               uuid primary key default gen_random_uuid(),
  provider         public.payment_provider not null,
  event_key        text not null,
  payload          jsonb not null,
  signature_valid  boolean not null default false,
  processed_at     timestamptz,
  error            text,
  received_at      timestamptz not null default now(),
  unique (provider, event_key)
);

-- ---------------------------------------------------------------------------
-- Verification requests (the auditor queue)
-- ---------------------------------------------------------------------------
create table public.verification_requests (
  id                       uuid primary key default gen_random_uuid(),
  listing_id               uuid not null references public.listings (id) on delete cascade,
  requested_by             uuid not null references auth.users (id) on delete restrict,
  order_id                 uuid references public.orders (id) on delete set null,
  status                   public.verification_status not null default 'pending',
  assigned_to              uuid references auth.users (id) on delete set null,
  -- {"title_deed": true, "survey_plan": true, "sheha_letter": true, "site_visit": true,
  --  "boundary_confirmed": true, "seller_identity": true, "media_shoot": true}
  checklist                jsonb not null default '{}'::jsonb,
  media_shoot_scheduled_at timestamptz,
  decision_notes           text,
  submitted_at             timestamptz not null default now(),
  decided_at               timestamptz,
  decided_by               uuid references auth.users (id) on delete set null,
  created_at               timestamptz not null default now(),
  updated_at               timestamptz not null default now()
);
create index verification_requests_queue_idx on public.verification_requests (status, submitted_at);
create unique index verification_requests_one_open
  on public.verification_requests (listing_id)
  where status in ('pending', 'in_review', 'needs_info');
create trigger verification_requests_updated_at before update on public.verification_requests
  for each row execute function public.set_updated_at();

create table public.verification_events (
  id           bigint generated always as identity primary key,
  request_id   uuid not null references public.verification_requests (id) on delete cascade,
  actor_id     uuid references auth.users (id) on delete set null,
  from_status  public.verification_status,
  to_status    public.verification_status,
  note         text,
  created_at   timestamptz not null default now()
);
create index verification_events_request_idx on public.verification_events (request_id, created_at);


-- >>> 20261116000400_rbac_and_rls.sql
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


-- >>> 20261116000500_workflow_functions.sql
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


-- >>> 20261116000600_storage.sql
-- =============================================================================
-- Sahihi Homes — 0006: Storage buckets & policies
-- Path conventions:
--   listing-media/<listing_id>/<uuid>.<ext>          (public CDN)
--   listing-documents/<listing_id>/<uuid>.<ext>      (private — signed URLs only)
--   identity-documents/<user_id>/<uuid>.<ext>        (private — KYC)
--   branding/<organization_id>/<file>                (public — agency logos)
-- =============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('listing-media', 'listing-media', true, 524288000,  -- 500 MB (drone video)
     array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'video/mp4', 'video/quicktime', 'video/webm']),
  ('listing-documents', 'listing-documents', false, 20971520,  -- 20 MB
     array['application/pdf', 'image/jpeg', 'image/png', 'image/webp']),
  ('identity-documents', 'identity-documents', false, 10485760,
     array['application/pdf', 'image/jpeg', 'image/png', 'image/webp']),
  ('branding', 'branding', true, 2097152,
     array['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- listing-media ------------------------------------------------------------------
create policy "listing-media: public read" on storage.objects
  for select to anon, authenticated using (bucket_id = 'listing-media');

create policy "listing-media: managers upload" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'listing-media'
    and public.can_manage_listing(public.try_uuid((storage.foldername(name))[1]))
  );

create policy "listing-media: managers update" on storage.objects
  for update to authenticated
  using (bucket_id = 'listing-media' and public.can_manage_listing(public.try_uuid((storage.foldername(name))[1])));

create policy "listing-media: managers delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'listing-media' and public.can_manage_listing(public.try_uuid((storage.foldername(name))[1])));

-- listing-documents (private) ------------------------------------------------------
create policy "listing-documents: managers read" on storage.objects
  for select to authenticated
  using (bucket_id = 'listing-documents' and public.can_manage_listing(public.try_uuid((storage.foldername(name))[1])));

create policy "listing-documents: managers upload" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'listing-documents' and public.can_manage_listing(public.try_uuid((storage.foldername(name))[1])));

create policy "listing-documents: admin delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'listing-documents' and (select public.is_admin()));

-- identity-documents (private) -------------------------------------------------------
create policy "identity-documents: owner or staff read" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'identity-documents'
    and ((storage.foldername(name))[1] = (select auth.uid())::text or (select public.is_staff()))
  );

create policy "identity-documents: owner upload" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'identity-documents' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- branding ----------------------------------------------------------------------------
create policy "branding: public read" on storage.objects
  for select to anon, authenticated using (bucket_id = 'branding');

create policy "branding: org managers write" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'branding' and public.is_org_member(public.try_uuid((storage.foldername(name))[1]), 'manager'));

create policy "branding: org managers update" on storage.objects
  for update to authenticated
  using (bucket_id = 'branding' and public.is_org_member(public.try_uuid((storage.foldername(name))[1]), 'manager'));


-- >>> 20261116000700_search.sql
-- =============================================================================
-- Sahihi Homes — 0007: Search & discovery RPCs (SECURITY INVOKER => RLS applies)
-- =============================================================================

create or replace function public.search_listings(
  p_category       public.property_category default null,
  p_purpose        public.listing_purpose   default null,
  p_location_slug  text                     default null,  -- includes all descendant locations
  p_min_price_usd  numeric                  default null,
  p_max_price_usd  numeric                  default null,
  p_tenure         public.tenure_type       default null,
  p_min_bedrooms   integer                  default null,
  p_min_lease_years integer                 default null,
  p_verified_only  boolean                  default false,
  p_query          text                     default null,
  p_bbox           double precision[]       default null,  -- [west, south, east, north]
  p_sort           text                     default 'relevance', -- relevance | newest | price_asc | price_desc
  p_limit          integer                  default 24,
  p_offset         integer                  default 0
)
returns table (
  id uuid, slug text, reference_code text, title text,
  category public.property_category, purpose public.listing_purpose,
  tier public.listing_tier, status public.listing_status, is_verified boolean,
  price_amount numeric, price_currency public.currency_code, price_usd numeric, price_period text,
  area_name text, location_name text, location_slug text, zone public.zone,
  land_area_sqm numeric, building_area_sqm numeric, bedrooms smallint, bathrooms smallint,
  tenure public.tenure_type, lease_years_remaining smallint,
  lat double precision, lng double precision, boundary jsonb,
  cover_path text, contact_whatsapp text, is_featured boolean,
  published_at timestamptz, total_count bigint
)
language sql stable security invoker set search_path = public, extensions as $$
  with recursive loc_tree as (
    select l.id from public.locations l where p_location_slug is not null and l.slug = p_location_slug
    union all
    select c.id from public.locations c join loc_tree t on c.parent_id = t.id
  ),
  q as (
    select case when nullif(trim(p_query), '') is null then null
                else websearch_to_tsquery('simple', p_query) end as tsq
  ),
  filtered as (
    select li.*
    from public.listings li, q
    where li.deleted_at is null
      and li.status in ('published', 'under_offer')
      and (p_category is null or li.category = p_category)
      and (p_purpose is null or li.purpose = p_purpose)
      and (p_location_slug is null or li.location_id in (select id from loc_tree))
      and (p_min_price_usd is null or li.price_usd >= p_min_price_usd)
      and (p_max_price_usd is null or li.price_usd <= p_max_price_usd)
      and (p_tenure is null or li.tenure = p_tenure)
      and (p_min_bedrooms is null or li.bedrooms >= p_min_bedrooms)
      and (p_min_lease_years is null or li.lease_years_remaining >= p_min_lease_years)
      and (not coalesce(p_verified_only, false) or li.is_verified)
      and (q.tsq is null or li.search_vector @@ q.tsq or li.title ilike '%' || p_query || '%')
      and (p_bbox is null or array_length(p_bbox, 1) <> 4 or
           li.location && st_makeenvelope(p_bbox[1], p_bbox[2], p_bbox[3], p_bbox[4], 4326)::geography)
  )
  select
    f.id, f.slug, f.reference_code, f.title, f.category, f.purpose, f.tier, f.status, f.is_verified,
    f.price_amount, f.price_currency, f.price_usd, f.price_period,
    f.area_name, loc.name, loc.slug, loc.zone,
    f.land_area_sqm, f.building_area_sqm, f.bedrooms, f.bathrooms,
    f.tenure, f.lease_years_remaining,
    st_y(f.location::geometry), st_x(f.location::geometry),
    case when f.parcel_boundary is null then null else st_asgeojson(f.parcel_boundary, 6)::jsonb end,
    (select m.storage_path from public.listing_media m
      where m.listing_id = f.id and m.kind in ('photo', 'hdr_photo', 'drone_photo')
      order by m.is_cover desc, m.position asc limit 1),
    coalesce(f.contact_whatsapp, org.whatsapp),
    (f.featured_until is not null and f.featured_until > now()),
    f.published_at,
    count(*) over ()
  from filtered f
  left join public.locations loc on loc.id = f.location_id
  left join public.organizations org on org.id = f.organization_id
  order by
    case when p_sort = 'relevance' then (f.featured_until is not null and f.featured_until > now()) end desc nulls last,
    case when p_sort = 'relevance' then f.is_verified end desc nulls last,
    case when p_sort = 'relevance' then f.boost_score end desc nulls last,
    case when p_sort = 'price_asc'  then f.price_usd end asc nulls last,
    case when p_sort = 'price_desc' then f.price_usd end desc nulls last,
    f.published_at desc nulls last
  limit least(greatest(p_limit, 1), 100)
  offset greatest(p_offset, 0);
$$;

-- listing_documents RLS hides rows from the public, so expose accepted doc types via definer helper
create or replace function public.listing_verified_document_types(p_listing_id uuid)
returns public.document_type[] language sql stable security definer set search_path = '' as $$
  select coalesce(array_agg(distinct d.doc_type), '{}')
  from public.listing_documents d
  join public.listings l on l.id = d.listing_id
  where d.listing_id = p_listing_id and d.review_status = 'accepted'
    and l.is_verified and l.status in ('published', 'under_offer', 'sold', 'rented') and l.deleted_at is null;
$$;

-- Facet counts for the location landing pages / filters
create or replace function public.location_listing_counts()
returns table (slug text, name text, zone public.zone, kind text, listing_count bigint)
language sql stable security invoker set search_path = public as $$
  select loc.slug, loc.name, loc.zone, loc.kind, count(li.id)
  from public.locations loc
  left join public.listings li on li.location_id = loc.id
       and li.status = 'published' and li.deleted_at is null
  where loc.kind in ('region', 'district', 'area')
  group by loc.id
  order by loc.sort_order, loc.name;
$$;

-- Full listing payload for the detail page (public fields only)
create or replace function public.get_listing_by_slug(p_slug text)
returns jsonb language sql stable security invoker set search_path = public, extensions as $$
  select base || jsonb_build_object('verified_documents', to_jsonb(public.listing_verified_document_types((base ->> 'id')::uuid)))
  from (
    select jsonb_build_object(
      'id', l.id, 'slug', l.slug, 'reference_code', l.reference_code,
      'title', l.title, 'description', l.description,
      'category', l.category, 'purpose', l.purpose, 'tier', l.tier, 'status', l.status,
      'verification_status', l.verification_status, 'is_verified', l.is_verified, 'verified_at', l.verified_at,
      'price_amount', l.price_amount, 'price_currency', l.price_currency, 'price_usd', l.price_usd,
      'price_period', l.price_period, 'is_price_negotiable', l.is_price_negotiable,
      'area_name', l.area_name, 'address_line', l.address_line,
      'location_precision', l.location_precision,
      'lat', st_y(l.location::geometry), 'lng', st_x(l.location::geometry),
      'boundary', case when l.parcel_boundary is null then null else st_asgeojson(l.parcel_boundary, 6)::jsonb end,
      'land_area_sqm', l.land_area_sqm, 'building_area_sqm', l.building_area_sqm,
      'bedrooms', l.bedrooms, 'bathrooms', l.bathrooms, 'zoning_type', l.zoning_type,
      'tenure', l.tenure, 'lease_term_years', l.lease_term_years, 'lease_years_remaining', l.lease_years_remaining,
      'foreigner_eligible', l.foreigner_eligible, 'features', to_jsonb(l.features),
      'contact_name', coalesce(l.contact_name, o.name),
      'contact_whatsapp', coalesce(l.contact_whatsapp, o.whatsapp),
      'contact_phone', coalesce(l.contact_phone, o.phone),
      'published_at', l.published_at, 'updated_at', l.updated_at,
      'location', case when loc.id is null then null else jsonb_build_object(
          'name', loc.name, 'slug', loc.slug, 'zone', loc.zone,
          'parent', (select jsonb_build_object('name', p.name, 'slug', p.slug) from public.locations p where p.id = loc.parent_id)) end,
      'organization', case when o.id is null then null else jsonb_build_object(
          'name', o.name, 'slug', o.slug, 'logo_url', o.logo_url, 'is_verified_partner', o.is_verified_partner) end,
      'media', coalesce((
          select jsonb_agg(jsonb_build_object(
            'id', m.id, 'kind', m.kind, 'storage_path', m.storage_path, 'width', m.width, 'height', m.height,
            'alt_text', m.alt_text, 'is_professional', m.is_professional, 'variants', m.variants)
            order by m.is_cover desc, m.position)
          from public.listing_media m where m.listing_id = l.id and m.processing_status <> 'failed'), '[]'::jsonb)
    ) as base
    from public.listings l
    left join public.locations loc on loc.id = l.location_id
    left join public.organizations o on o.id = l.organization_id
    where l.slug = p_slug and l.deleted_at is null
  ) s;
$$;

-- Slugs for sitemap generation
create or replace function public.sitemap_listings()
returns table (slug text, updated_at timestamptz)
language sql stable security invoker set search_path = public as $$
  select slug, updated_at from public.listings
  where status in ('published', 'under_offer') and deleted_at is null
  order by updated_at desc limit 45000;
$$;


-- >>> 20261116000800_reference_data.sql
-- =============================================================================
-- Sahihi Homes — 0008: Reference data (required in every environment)
-- =============================================================================

insert into public.fx_rates (currency, per_usd) values ('USD', 1), ('TZS', 2450)
on conflict (currency) do nothing;

-- Flagship concierge product -----------------------------------------------------
insert into public.products (code, name, description, price_amount, currency, boost_days, metadata) values
  ('VERIFIED_MEDIA_PACKAGE', 'Verified & Media Package',
   'Legal & document audit (title deed, survey plan, Sheha letter, zoning), professional HDR photography, 4K drone footage, 360° walkthrough, verified badge and priority placement.',
   200000, 'TZS', 30,
   '{"deliverables": ["document_audit", "site_visit", "hdr_photography", "drone_4k", "tour_360", "verified_badge", "priority_placement", "social_distribution"]}')
on conflict (code) do nothing;

-- SaaS plans (commercialisation runway) -------------------------------------------
insert into public.plans (code, name, monthly_price_tzs, active_listing_limit, features) values
  ('free',       'Starter',      0,       5,    '{"lead_inbox": true}'),
  ('agency',     'Agency',       150000,  50,   '{"lead_inbox": true, "team_seats": 5, "analytics": true}'),
  ('enterprise', 'Enterprise',   0,       null, '{"lead_inbox": true, "team_seats": null, "analytics": true, "api_access": true, "custom": true}')
on conflict (code) do nothing;

-- Location hierarchy ----------------------------------------------------------------
-- Coordinates are approximate area centroids (WGS84).
with country as (
  insert into public.locations (name, slug, kind, centroid, sort_order)
  values ('Tanzania', 'tanzania', 'country', 'SRID=4326;POINT(35.0 -6.4)', 0)
  on conflict (slug) do update set name = excluded.name
  returning id
),
zanzibar as (
  insert into public.locations (parent_id, name, slug, kind, zone, centroid, is_featured, sort_order,
                                seo_title, seo_description)
  select id, 'Zanzibar', 'zanzibar', 'zone', 'unguja', 'SRID=4326;POINT(39.33 -6.10)', true, 1,
         'Verified property for sale in Zanzibar',
         'Audited land, villas and commercial property across Unguja and Pemba — title deeds, Sheha letters and survey plans checked.'
  from country
  on conflict (slug) do update set name = excluded.name
  returning id
),
mainland as (
  insert into public.locations (parent_id, name, slug, kind, zone, centroid, is_featured, sort_order,
                                seo_title, seo_description)
  select id, 'Mainland Tanzania', 'mainland', 'zone', 'mainland', 'SRID=4326;POINT(35.0 -6.4)', true, 2,
         'Verified property for sale in Mainland Tanzania',
         'Audited plots, homes and commercial property in Dar es Salaam, Arusha, Bagamoyo and beyond.'
  from country
  on conflict (slug) do update set name = excluded.name
  returning id
)
insert into public.locations (parent_id, name, slug, kind, zone, centroid, is_featured, sort_order)
select z.id, v.name, v.slug, 'area', 'unguja'::public.zone, v.geo::extensions.geography, v.featured, v.ord
from zanzibar z, (values
  ('Stone Town', 'stone-town', 'SRID=4326;POINT(39.1880 -6.1630)', true, 10),
  ('Paje',       'paje',       'SRID=4326;POINT(39.5350 -6.2650)', true, 11),
  ('Jambiani',   'jambiani',   'SRID=4326;POINT(39.5480 -6.3170)', true, 12),
  ('Nungwi',     'nungwi',     'SRID=4326;POINT(39.2970 -5.7260)', true, 13),
  ('Kendwa',     'kendwa',     'SRID=4326;POINT(39.2930 -5.7520)', false, 14),
  ('Matemwe',    'matemwe',    'SRID=4326;POINT(39.3480 -5.8680)', false, 15),
  ('Kiwengwa',      'kiwengwa',      'SRID=4326;POINT(39.3800 -5.9900)', false, 16),
  ('Michamvi',      'michamvi',      'SRID=4326;POINT(39.4900 -6.1700)', false, 17),
  ('Fumba',         'fumba',         'SRID=4326;POINT(39.2900 -6.3100)', true, 18),
  ('Bwejuu',        'bwejuu',        'SRID=4326;POINT(39.5320 -6.2350)', false, 19),
  ('Kizimkazi',     'kizimkazi',     'SRID=4326;POINT(39.4660 -6.4340)', true, 20),
  ('Makunduchi',    'makunduchi',    'SRID=4326;POINT(39.5460 -6.4170)', false, 21),
  ('Fuoni',         'fuoni',         'SRID=4326;POINT(39.2450 -6.2080)', true, 22),
  ('Tunguu',        'tunguu',        'SRID=4326;POINT(39.3220 -6.2240)', true, 23),
  ('Kiembe Samaki', 'kiembe-samaki', 'SRID=4326;POINT(39.2180 -6.2120)', true, 24),
  ('Chukwani',      'chukwani',      'SRID=4326;POINT(39.2080 -6.2350)', false, 25),
  ('Mbweni',        'mbweni',        'SRID=4326;POINT(39.2050 -6.2210)', false, 26),
  ('Bububu',        'bububu',        'SRID=4326;POINT(39.2220 -6.1050)', false, 27)
) as v(name, slug, geo, featured, ord)
union all
select m.id, v.name, v.slug, 'region', 'mainland'::public.zone, v.geo::extensions.geography, v.featured, v.ord
from mainland m, (values
  ('Dar es Salaam', 'dar-es-salaam', 'SRID=4326;POINT(39.2083 -6.7924)', true, 20),
  ('Arusha',        'arusha',        'SRID=4326;POINT(36.6830 -3.3869)', false, 21),
  ('Bagamoyo',      'bagamoyo',      'SRID=4326;POINT(38.9040 -6.4420)', false, 22)
) as v(name, slug, geo, featured, ord)
on conflict (slug) do nothing;

insert into public.locations (parent_id, name, slug, kind, zone, centroid, sort_order)
select d.id, v.name, v.slug, 'area', 'mainland', v.geo::extensions.geography, v.ord
from public.locations d, (values
  ('Masaki',      'masaki',      'SRID=4326;POINT(39.2800 -6.7480)', 30),
  ('Oyster Bay',  'oyster-bay',  'SRID=4326;POINT(39.2870 -6.7700)', 31),
  ('Mbezi Beach', 'mbezi-beach', 'SRID=4326;POINT(39.2200 -6.7100)', 32),
  ('Kigamboni',   'kigamboni',   'SRID=4326;POINT(39.3200 -6.8600)', 33)
) as v(name, slug, geo, ord)
where d.slug = 'dar-es-salaam'
on conflict (slug) do nothing;

-- Pemba island zone (inventory to follow)
insert into public.locations (parent_id, name, slug, kind, zone, centroid, sort_order)
select id, 'Pemba', 'pemba', 'region', 'pemba', 'SRID=4326;POINT(39.7600 -5.2000)', 19
from public.locations where slug = 'zanzibar'
on conflict (slug) do nothing;


-- >>> 20261117000100_offers_and_tracker.sql
-- =============================================================================
-- Sahihi Homes — 0009: Property Offers, Government Handler Handoff & Tracker
-- =============================================================================

create type public.offer_status as enum ('pending', 'accepted', 'rejected', 'withdrawn');
create type public.milestone_status as enum ('upcoming', 'in_progress', 'completed');

-- ---------------------------------------------------------------------------
-- Incoming buyer / investor offers on a listing
-- ---------------------------------------------------------------------------
create table public.property_offers (
  id              uuid primary key default gen_random_uuid(),
  property_id     uuid not null references public.listings (id) on delete cascade,
  buyer_id        uuid references public.profiles (id) on delete set null,
  buyer_name      text not null,
  buyer_email     text,
  buyer_phone     text,
  buyer_kyc_ref   text,                 -- Zan ID / NIDA / Passport ref for transfer packet
  offer_amount    numeric(15, 2) not null check (offer_amount > 0),
  offer_currency  public.currency_code not null default 'USD',
  deposit_percent smallint not null default 10 check (deposit_percent between 5 and 100),
  financing_type  text not null default 'cash' check (financing_type in ('cash', 'mortgage', 'installment')),
  terms_summary   text,
  status          public.offer_status not null default 'pending',
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create index property_offers_property_idx on public.property_offers (property_id, status, offer_amount desc);
create trigger property_offers_updated_at before update on public.property_offers
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Automated Government Handler Handoff Packet metadata
-- ---------------------------------------------------------------------------
create table public.transfer_handoffs (
  id                  uuid primary key default gen_random_uuid(),
  property_id         uuid not null unique references public.listings (id) on delete cascade,
  accepted_offer_id   uuid not null references public.property_offers (id) on delete restrict,
  handler_agency      text not null,    -- e.g. 'Zanzibar Commission for Lands (ZanLIS)' or 'Ministry of Lands (LARIS)'
  handler_reference   text not null unique,
  packet_storage_path text not null,    -- private bucket: transaction-packets/<property_id>/<offer_id>.json
  packet_checksum     text,
  dispatched_at       timestamptz not null default now(),
  created_at          timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- 5-step Transaction Progress Tracker (shared by Seller, Buyer & Ops)
-- ---------------------------------------------------------------------------
create table public.transaction_tracker (
  id                uuid primary key default gen_random_uuid(),
  property_id       uuid not null references public.listings (id) on delete cascade,
  accepted_offer_id uuid not null references public.property_offers (id) on delete cascade,
  step_name         text not null,
  step_order        int not null,
  status            public.milestone_status not null default 'upcoming',
  notes             text,
  updated_by        uuid references auth.users (id) on delete set null,
  updated_at        timestamptz not null default now(),
  unique (property_id, step_order)
);
create index transaction_tracker_property_idx on public.transaction_tracker (property_id, step_order);

-- Private storage bucket for encrypted transfer handoff packets
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('transaction-packets', 'transaction-packets', false, 52428800, array['application/json', 'application/pdf', 'application/zip'])
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- RLS Policies
-- ---------------------------------------------------------------------------
alter table public.property_offers     enable row level security;
alter table public.transfer_handoffs   enable row level security;
alter table public.transaction_tracker enable row level security;

create policy "offers: buyer or listing manager read" on public.property_offers
  for select to authenticated
  using (buyer_id = (select auth.uid()) or public.can_manage_listing(property_id));

create policy "offers: authenticated buyer submit" on public.property_offers
  for insert to authenticated
  with check (buyer_id = (select auth.uid()));

create policy "handoffs: parties read" on public.transfer_handoffs
  for select to authenticated
  using (
    public.can_manage_listing(property_id)
    or exists (
      select 1 from public.property_offers o
      where o.id = accepted_offer_id and o.buyer_id = (select auth.uid())
    )
  );

create policy "tracker: parties read" on public.transaction_tracker
  for select to authenticated
  using (
    public.can_manage_listing(property_id)
    or exists (
      select 1 from public.property_offers o
      where o.id = accepted_offer_id and o.buyer_id = (select auth.uid())
    )
  );

-- ---------------------------------------------------------------------------
-- SECURITY DEFINER: Seller accepts an offer -> rejects competing offers ->
-- generates Government Handler Handoff -> seeds 5-step Transaction Tracker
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

-- ---------------------------------------------------------------------------
-- Staff / Handler: advance a milestone in the Transaction Progress Tracker
-- ---------------------------------------------------------------------------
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

  if p_step_order = 5 and p_status = 'completed' then
    update public.listings set status = 'sold', updated_at = now() where id = p_property_id;
  end if;
end $$;


-- >>> 20261118000100_security_hardening.sql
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


