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
