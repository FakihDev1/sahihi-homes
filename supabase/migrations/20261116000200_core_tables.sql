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
