# Sahihi Homes — Verified Real Estate Marketplace (Zanzibar & Tanzania)

**Domains:** `sahihihomes.co.tz` (Local Trust / TZS) & `sahihihomes.com` (Global Diaspora & FDI / USD)  
**Brand Identity:** *Sahihi* (Swahili for *"Correct, Authentic"*)

Sahihi Homes is a high-trust, tech-enabled real estate marketplace for Zanzibar (Unguja & Pemba) and Mainland Tanzania. It solves the local property trust deficit by combining an open broker/owner marketplace with a flagship **200,000 TZS Verified & Media Concierge Package** (Title Deed / CRO audit, official Sheha introduction letter check, registered survey plan & GPS beacon verification, seller Zan ID / NIDA KYC, HDR photography, and 4K drone capture).

---

## Core Tech Stack

- **Frontend:** Next.js 16.4 (App Router, React Server Components, Cache Components + Partial Prefetching enabled for instant static shells and SEO discovery)
- **Styling:** Tailwind CSS v4 + Shadcn UI
- **Database & Spatial Engine:** Supabase PostgreSQL with **PostGIS** (`GEOGRAPHY(POINT, 4326)` pins + `GEOGRAPHY(MULTIPOLYGON, 4326)` surveyed parcel boundaries)
- **Authentication & Multi-Tenant RBAC:** Supabase Auth + Custom Access Token Hook + strict PostgreSQL Row-Level Security (`buyer`, `seller`, `broker`, `auditor`, `admin`)
- **Storage Buckets:**
  - `listing-media` (Public CDN — HDR photos, 4K drone imagery, 360° tours)
  - `listing-documents` (Private RLS — Title Deeds, Sheha Letters, Survey Plans)
  - `identity-documents` (Private RLS — Zanzibar Zan ID, Mainland NIDA, Passports)
  - `branding` (Public CDN — Partner brokerage logos)
- **Payments:** Handled manually for now. Sellers and buyers agree fees and deposits directly with the Sahihi team on WhatsApp; no online payment gateway is integrated yet.

---

## Key Modules Implemented

1. **Search & Spatial Discovery Engine (`src/app/page.tsx`)**
   - Filterable by property category (`Land & Plots`, `Villas & Coastal`, `Residential Homes`, `Commercial & Hospitality`), region/village (`Paje`, `Nungwi`, `Stone Town`, `Jambiani`, `Fumba`, `Masaki / Dar es Salaam`), trust tier (`Direct Verified` vs `Partner Marketplace`), land tenure (`Zanzibar Lease`, `Mainland CRO`, `CCRO`, `ZIPA Sub-Lease`), price, and unexpired lease years.
   - Interactive **Leaflet + PostGIS** map rendering geo-pins and surveyed parcel boundary polygons.
   - Direct **WhatsApp click-to-chat** conversion buttons (`https://wa.me/...`) pre-filled with property reference codes on every listing card and detail page.

2. **Two-Tiered Listing & Trust Architecture (`src/app/properties/[slug]/page.tsx`)**
   - **Tier 1 — Direct Verified (`is_verified = true`):** Displays the Sahihi Legal & Spatial Audit Dossier (accepted Title Deed, Sheha Letter, Survey Plan, and PostGIS boundary polygon) with priority search ranking (`boost_score`).
   - **Tier 2 — Partner Marketplace:** Open partner broker/owner inventory clearly labeled as unverified, with a 1-click prompt to order a 200,000 TZS Concierge Audit.
   - Embedded Schema.org `RealEstateListing` JSON-LD and dual-domain `hreflang` alternates (`sahihihomes.co.tz` / `sahihihomes.com`).

3. **Seller Intake & 200,000 TZS Verified Package Flow (`src/app/sell/page.tsx`)**
   - Validated multi-step submission form (**React Hook Form + Zod v4**) with interactive map click-to-pin coordinate selector.
   - Captures LARIS / ZanLIS land record identifiers (`title_deed_number`, `sheha_letter_ref`, `survey_plan_ref`) and seller KYC (`zan_id`, `nida`, `passport`).
   - Optional 200,000 TZS pro media upgrade: the seller ticks a box and the Sahihi team follows up on WhatsApp (`POST /api/seller/listings`).

4. **Admin & Auditor Verification Queue (`src/app/admin/verification/page.tsx`)**
   - Restricted dashboard for internal auditors (`public.is_staff()`) to inspect private land records and seller KYC identity.
   - **Automated Duplicate Title Deed / Survey Plan Fraud Detector** (`public.find_duplicate_land_refs`) that flags double-sold or disputed plots in red before approval.
   - Mandatory 6-point verification checklist enforced both in the UI and inside the PostgreSQL `SECURITY DEFINER` function `public.decide_verification()`, which toggles `is_verified = true` (`verification_status = 'audited'`) and promotes the property to `direct_verified`.

---

## Database Migrations (`supabase/migrations/`)

| Migration | Purpose |
| :--- | :--- |
| `20261116000100_extensions_and_types.sql` | Enables `postgis` & `pg_trgm`; defines enums (`property_category`, `verification_status`, `listing_tier`, `tenure_type`, `app_role`, etc.) |
| `20261116000200_core_tables.sql` | `profiles`, `user_roles`, `plans`, `organizations`, `locations`, `fx_rates`, `listings` (with generated `is_verified` & `search_vector`), `land_records` (LARIS/ZanLIS aligned), `listing_media`, `listing_documents`, `identity_verifications`, `leads`, `audit_log` |
| `20261116000300_verification_and_commerce.sql` | `products` (200,000 TZS package), `orders`, `payments`, `payment_webhook_events`, `verification_requests`, `verification_events` |
| `20261116000400_rbac_and_rls.sql` | RBAC helper functions, column-level guard triggers (preventing self-verification), Supabase Auth custom JWT hook, and full Row-Level Security policies |
| `20261116000500_workflow_functions.sql` | Privileged `SECURITY DEFINER` RPCs: `set_listing_geometry`, `create_verification_order`, `settle_payment`, `claim_verification_request`, `decide_verification`, `find_duplicate_land_refs` |
| `20261116000600_storage.sql` | Storage buckets (`listing-media`, `listing-documents`, `identity-documents`, `branding`) & path-scoped RLS policies |
| `20261116000700_search.sql` | Spatial + full-text search RPCs (`search_listings`, `get_listing_by_slug`, `location_listing_counts`, `sitemap_listings`) |
| `20261116000800_reference_data.sql` | Seeds FX rates, the `200,000 TZS` product, SaaS plans, and Zanzibar / Mainland Tanzania location centroids |

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. (Optional) Copy environment variables for live Supabase
cp .env.example .env.local

# 3. Start development server (runs with seeded Zanzibar & Dar es Salaam pilot data out of the box)
npm run dev
```
