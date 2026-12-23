-- =============================================================================
-- Sahihi Homes — Seed Data for Pilot Launch (Stone Town, Paje, Nungwi, Dar es Salaam)
-- =============================================================================
-- Note: In production, listings are created by authenticated sellers/brokers.
-- This seed script is safe to run in local/staging Supabase after creating a demo user,
-- or inspects the first user in auth.users if present.

do $$
declare
  v_owner uuid;
  v_loc_paje uuid;
  v_loc_stonetown uuid;
  v_loc_nungwi uuid;
  v_loc_masaki uuid;
  v_loc_fumba uuid;
  v_loc_jambiani uuid;
  v_listing_1 uuid;
  v_listing_2 uuid;
  v_listing_3 uuid;
  v_listing_4 uuid;
  v_listing_5 uuid;
  v_listing_6 uuid;
begin
  select id into v_owner from auth.users order by created_at asc limit 1;
  if v_owner is null then
    raise notice 'No auth.users rows found yet; skipping demo listing seed. Create a user first and re-run seed.sql.';
    return;
  end if;

  insert into public.user_roles (user_id, role) values
    (v_owner, 'seller'),
    (v_owner, 'broker'),
    (v_owner, 'auditor'),
    (v_owner, 'admin')
  on conflict do nothing;

  select id into v_loc_paje      from public.locations where slug = 'paje';
  select id into v_loc_stonetown from public.locations where slug = 'stone-town';
  select id into v_loc_nungwi    from public.locations where slug = 'nungwi';
  select id into v_loc_masaki    from public.locations where slug = 'masaki';
  select id into v_loc_fumba     from public.locations where slug = 'fumba';
  select id into v_loc_jambiani  from public.locations where slug = 'jambiani';

  -- 1. Paje beachfront plot (Direct Verified)
  insert into public.listings (
    slug, reference_code, owner_id, tier, status, verification_status,
    category, purpose, title, description,
    price_amount, price_currency, is_price_negotiable,
    location_id, area_name, address_line, location, parcel_boundary, location_precision,
    land_area_sqm, zoning_type, tenure, lease_term_years, lease_years_remaining, foreigner_eligible,
    features, contact_name, contact_whatsapp, contact_phone,
    boost_score, featured_until, published_at, verified_at, verified_by
  ) values (
    'paje-first-row-beachfront-parcel-2400sqm',
    'SH-ZNZ001',
    v_owner, 'direct_verified', 'published', 'audited',
    'land', 'sale',
    'Paje First-Row Oceanfront Parcel (2,400 m²) — ZIPA Eligible',
    'Rare first-row white-sand beachfront plot in Paje, South-East Unguja. Concrete beacon markers verified on-site by Sahihi Homes survey team against the Commission for Lands registered survey plan. Direct road access off Paje–Jambiani trunk road, three-phase TANESCO transformer within 120m, and freshwater borehole permit cleared.',
    441000000, 'TZS', true,
    v_loc_paje, 'Paje Kihesa', 'Beachfront Row, Paje South',
    extensions.st_GeogFromText('SRID=4326;POINT(39.5358 -6.2662)'),
    extensions.st_GeogFromText('SRID=4326;MULTIPOLYGON(((39.5354 -6.2659, 39.5362 -6.2659, 39.5362 -6.2665, 39.5354 -6.2665, 39.5354 -6.2659)))'),
    'exact',
    2400, 'tourism', 'zanzibar_lease', 99, 94, true,
    array['Direct Beachfront', 'Survey Beacons Verified', 'Sheha Letter Audited', 'ZIPA Investment Eligible', '4K Drone Media', 'Road & Power Access'],
    'Sahihi Concierge Desk', '+255777123456', '+255777123456',
    120, now() + interval '30 days', now() - interval '5 days', now() - interval '5 days', v_owner
  ) on conflict (slug) do nothing returning id into v_listing_1;

  if v_listing_1 is not null then
    insert into public.land_records (
      listing_id, title_deed_number, sheha_letter_ref, shehia, survey_plan_ref,
      plot_number, block_number, land_use, district, region, registered_owner_name, zanlis_parcel_id
    ) values (
      v_listing_1, 'ZNZ-CL-2021-08841', 'SH/PAJE/2026/114', 'Paje', 'SP/UNG/SOUTH/4412',
      'Plot 18', 'Block C', 'Tourism & Hospitality', 'Kusini', 'Unguja South', 'Salim M. Abdalla', 'ZANLIS-UNG-4412-18'
    ) on conflict do nothing;
  end if;

  -- 2. Nungwi luxury pool villa (Direct Verified)
  insert into public.listings (
    slug, reference_code, owner_id, tier, status, verification_status,
    category, purpose, title, description,
    price_amount, price_currency, is_price_negotiable,
    location_id, area_name, address_line, location, parcel_boundary, location_precision,
    land_area_sqm, building_area_sqm, bedrooms, bathrooms,
    zoning_type, tenure, lease_term_years, lease_years_remaining, foreigner_eligible,
    features, contact_name, contact_whatsapp, contact_phone,
    boost_score, featured_until, published_at, verified_at, verified_by
  ) values (
    'nungwi-coral-ridge-4br-infinity-villa',
    'SH-ZNZ002',
    v_owner, 'direct_verified', 'published', 'audited',
    'villa', 'sale',
    'Nungwi Coral Ridge 4-Bedroom Sunset Villa with Infinity Pool',
    'Architect-designed Swahili-modern coral stone villa set on a walled 1,150 m² garden plot 250m from Nungwi beach. Includes 14m saltwater infinity pool, solar hybrid 15kVA backup system, rooftop sunset bar, staff quarters, and full ZIPA condominium transfer documentation audited by Sahihi Homes.',
    385000, 'USD', false,
    v_loc_nungwi, 'Nungwi Mnarani', 'Coral Ridge Lane, Nungwi',
    extensions.st_GeogFromText('SRID=4326;POINT(39.2984 -5.7278)'),
    extensions.st_GeogFromText('SRID=4326;MULTIPOLYGON(((39.2981 -5.7275, 39.2987 -5.7275, 39.2987 -5.7281, 39.2981 -5.7281, 39.2981 -5.7275)))'),
    'exact',
    1150, 420, 4, 5,
    'residential', 'zanzibar_lease', 99, 91, true,
    array['Infinity Pool', 'Solar Hybrid 15kVA', 'HDR & 360 Walkthrough', 'Title & Transfer Audited', 'Turnkey Furnished', '250m to Beach'],
    'Sahihi Concierge Desk', '+255777123456', '+255777123456',
    110, now() + interval '25 days', now() - interval '3 days', now() - interval '3 days', v_owner
  ) on conflict (slug) do nothing returning id into v_listing_2;

  if v_listing_2 is not null then
    insert into public.land_records (
      listing_id, title_deed_number, sheha_letter_ref, shehia, survey_plan_ref,
      plot_number, block_number, land_use, district, region, registered_owner_name, zanlis_parcel_id
    ) values (
      v_listing_2, 'ZNZ-CL-2019-03190', 'SH/NUNGWI/2026/042', 'Nungwi', 'SP/UNG/NORTH/1920',
      'Plot 7', 'Block A', 'Residential Villa', 'Kaskazini A', 'Unguja North', 'Bahari Ridge Villas Ltd', 'ZANLIS-UNG-1920-07'
    ) on conflict do nothing;
  end if;

  -- 3. Stone Town heritage courtyard commercial/boutique building (Direct Verified)
  insert into public.listings (
    slug, reference_code, owner_id, tier, status, verification_status,
    category, purpose, title, description,
    price_amount, price_currency, is_price_negotiable,
    location_id, area_name, address_line, location, parcel_boundary, location_precision,
    land_area_sqm, building_area_sqm, bedrooms, bathrooms,
    zoning_type, tenure, lease_term_years, lease_years_remaining, foreigner_eligible,
    features, contact_name, contact_whatsapp, contact_phone,
    boost_score, featured_until, published_at, verified_at, verified_by
  ) values (
    'stone-town-shangani-restored-merchant-house',
    'SH-ZNZ003',
    v_owner, 'direct_verified', 'published', 'audited',
    'commercial', 'sale',
    'Stone Town Shangani Restored 8-Suite Boutique Merchant House',
    'Grade-II UNESCO conservation-compliant coral house in Shangani, 90 seconds from the Indian Ocean promenade. Structural survey, Stone Town Conservation & Development Authority (STCDA) restoration permit, and Zanzibar Commission for Lands lease audited.',
    620000, 'USD', true,
    v_loc_stonetown, 'Shangani', 'Kenyatta Road Precinct, Stone Town',
    extensions.st_GeogFromText('SRID=4326;POINT(39.1868 -6.1628)'),
    extensions.st_GeogFromText('SRID=4326;MULTIPOLYGON(((39.1866 -6.1626, 39.1870 -6.1626, 39.1870 -6.1630, 39.1866 -6.1630, 39.1866 -6.1626)))'),
    'exact',
    380, 790, 8, 9,
    'commercial', 'zanzibar_lease', 99, 78, true,
    array['STCDA Permit Verified', 'Central Courtyard', 'Rooftop Tea Terrace', '8 En-Suite Rooms', 'HDR & Drone Media'],
    'Sahihi Concierge Desk', '+255777123456', '+255777123456',
    105, now() + interval '20 days', now() - interval '7 days', now() - interval '7 days', v_owner
  ) on conflict (slug) do nothing returning id into v_listing_3;

  -- 4. Masaki Dar es Salaam executive residence (Direct Verified — Mainland LARIS)
  insert into public.listings (
    slug, reference_code, owner_id, tier, status, verification_status,
    category, purpose, title, description,
    price_amount, price_currency, is_price_negotiable,
    location_id, area_name, address_line, location, parcel_boundary, location_precision,
    land_area_sqm, building_area_sqm, bedrooms, bathrooms,
    zoning_type, tenure, lease_term_years, lease_years_remaining, foreigner_eligible,
    features, contact_name, contact_whatsapp, contact_phone,
    boost_score, featured_until, published_at, verified_at, verified_by
  ) values (
    'masaki-haile-selassie-5br-diplomatic-residence',
    'SH-DAR001',
    v_owner, 'direct_verified', 'published', 'audited',
    'residential', 'sale',
    'Masaki Peninsula 5-Bedroom Diplomatic Residence on 1,600 m²',
    'Detached contemporary ambassadorial residence in prime Masaki, Kinondoni District. Clean Mainland Certificate of Title (Granted Right of Occupancy) cross-checked against Ministry of Lands LARIS records, zero encumbrances, swimming pool, guardhouse, and standby generator.',
    1850000000, 'TZS', true,
    v_loc_masaki, 'Masaki Peninsula', 'Off Haile Selassie Road, Masaki',
    extensions.st_GeogFromText('SRID=4326;POINT(39.2795 -6.7492)'),
    extensions.st_GeogFromText('SRID=4326;MULTIPOLYGON(((39.2792 -6.7489, 39.2798 -6.7489, 39.2798 -6.7495, 39.2792 -6.7495, 39.2792 -6.7489)))'),
    'exact',
    1600, 580, 5, 6,
    'residential', 'granted_right_of_occupancy', 99, 82, false,
    array['LARIS Title Checked', 'Diplomatic Zone', 'Swimming Pool', 'Standby Generator', 'Staff Quarters'],
    'Sahihi Mainland Desk', '+255754987654', '+255754987654',
    100, now() + interval '28 days', now() - interval '2 days', now() - interval '2 days', v_owner
  ) on conflict (slug) do nothing returning id into v_listing_4;

  -- 5. Fumba Town Partner Marketplace townhouse
  insert into public.listings (
    slug, reference_code, owner_id, tier, status, verification_status,
    category, purpose, title, description,
    price_amount, price_currency, is_price_negotiable,
    location_id, area_name, address_line, location, location_precision,
    land_area_sqm, building_area_sqm, bedrooms, bathrooms,
    zoning_type, tenure, lease_term_years, lease_years_remaining, foreigner_eligible,
    features, contact_name, contact_whatsapp, contact_phone,
    boost_score, published_at
  ) values (
    'fumba-eco-town-2br-seafront-townhouse',
    'SH-ZNZ004',
    v_owner, 'partner_marketplace', 'published', 'unverified',
    'residential', 'sale',
    'Fumba Eco-Town 2-Bedroom Seafront Duplex Townhouse',
    'Partner broker listing in Fumba master-planned coastal community, 20 minutes south of Zanzibar International Airport. Gated 24/7 security, permaculture landscaping, and shared oceanfront club.',
    149000, 'USD', false,
    v_loc_fumba, 'Fumba Peninsula', 'Fumba Coastal Drive',
    extensions.st_GeogFromText('SRID=4326;POINT(39.2912 -6.3114)'),
    'approximate',
    220, 138, 2, 2,
    'residential', 'zanzibar_lease', 99, 93, true,
    array['Gated Community', 'ZIPA Eligible', '20 min to Airport', 'Oceanfront Club'],
    'Mwambao Realty Partners', '+255773221100', '+255773221100',
    0, now() - interval '6 days'
  ) on conflict (slug) do nothing returning id into v_listing_5;

  -- 6. Jambiani cliff plot awaiting Auditor verification (200,000 TZS package paid)
  insert into public.listings (
    slug, reference_code, owner_id, tier, status, verification_status,
    category, purpose, title, description,
    price_amount, price_currency, is_price_negotiable,
    location_id, area_name, address_line, location, parcel_boundary, location_precision,
    land_area_sqm, zoning_type, tenure, lease_term_years, lease_years_remaining, foreigner_eligible,
    features, contact_name, contact_whatsapp, contact_phone
  ) values (
    'jambiani-kibigija-coral-cliff-plot-1800sqm',
    'SH-ZNZ005',
    v_owner, 'partner_marketplace', 'pending_review', 'pending',
    'land', 'sale',
    'Jambiani Kibigija Elevated Coral Cliff Plot (1,800 m²)',
    'Elevated second-row plot with unobstructed turquoise lagoon views in Jambiani Kibigija. Seller has paid the 200,000 TZS Verified & Media Package and uploaded Sheha introduction letter, survey plan, and Zan ID.',
    225000000, 'TZS', true,
    v_loc_jambiani, 'Jambiani Kibigija', 'Kibigija South Road',
    extensions.st_GeogFromText('SRID=4326;POINT(39.5485 -6.3182)'),
    extensions.st_GeogFromText('SRID=4326;MULTIPOLYGON(((39.5482 -6.3179, 39.5488 -6.3179, 39.5488 -6.3185, 39.5482 -6.3185, 39.5482 -6.3179)))'),
    'exact',
    1800, 'tourism', 'zanzibar_lease', 99, 88, true,
    array['Lagoon View', 'Road Access', 'Beacons Installed'],
    'Hemed K. Juma', '+255778445566', '+255778445566'
  ) on conflict (slug) do nothing returning id into v_listing_6;
end $$;
