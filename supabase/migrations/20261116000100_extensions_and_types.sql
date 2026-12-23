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
