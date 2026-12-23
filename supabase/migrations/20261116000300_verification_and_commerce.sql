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
