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
