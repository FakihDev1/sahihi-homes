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
