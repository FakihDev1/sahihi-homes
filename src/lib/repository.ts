import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { env, isSupabaseConfigured } from "@/lib/env";
import { convertCurrency } from "@/lib/format";
import {
  createSupabasePublicCacheClient,
  createSupabaseServerClient,
} from "@/lib/supabase/server";
import {
  mockAcceptOffer,
  mockAdvanceNextMilestone,
  mockCreateListing,
  mockDecideVerification,
  mockGetListingBySlug,
  mockGetLocationsWithCounts,
  mockGetOffersForProperty,
  mockGetSellerListings,
  mockGetSellerOffers,
  mockGetTransactionByPropertyId,
  mockGetTransactions,
  mockGetVerificationQueue,
  mockImportPartnerListings,
  mockPublishDraftListing,
  mockSearchListings,
  mockSubmitOffer,
  SEED_LOCATIONS,
  type CreateListingInput,
  type PartnerFeedItem,
} from "./mock-store";
import type {
  AuditChecklist,
  CurrencyCode,
  ListingDetail,
  ListingDocumentItem,
  ListingSummary,
  LocationNode,
  PropertyOffer,
  PropertyTransactionOverview,
  SearchFilters,
  TransactionMilestone,
  TransferHandoff,
  VerificationQueueItem,
} from "./types";

function storageUrl(path: string | null | undefined): string {
  if (!path) {
    return "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1400&q=80";
  }
  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }
  return `${env.supabaseUrl}/storage/v1/object/public/listing-media/${path.replace(/^listing-media\//, "")}`;
}

async function withTimeout<T>(promise: PromiseLike<T>, ms = 3500): Promise<T | null> {
  return Promise.race([
    Promise.resolve(promise),
    new Promise<null>((resolve) => setTimeout(() => resolve(null), ms)),
  ]);
}

function mapListingRowToSummary(row: Record<string, unknown>): ListingSummary {
  const loc = (row.locations as Record<string, unknown> | null) ?? null;
  const mediaList = Array.isArray(row.listing_media)
    ? (row.listing_media as Array<Record<string, unknown>>)
    : [];
  const coverMedia =
    mediaList.find((m) => m.is_cover) ?? mediaList[0] ?? undefined;
  const currency = (row.price_currency as CurrencyCode) ?? "TZS";
  const amount = Number(row.price_amount ?? 0);
  const priceUsd = row.price_usd
    ? Number(row.price_usd)
    : convertCurrency(amount, currency, "USD");
  const meta = (row.meta_data as Record<string, unknown> | null) ?? null;

  return {
    id: String(row.id),
    slug: String(row.slug),
    reference_code: String(row.reference_code ?? "SH-ZNZ"),
    title: String(row.title ?? "Untitled Property"),
    category: (row.category as ListingSummary["category"]) ?? "land",
    purpose: (row.purpose as ListingSummary["purpose"]) ?? "sale",
    tier: (row.tier as ListingSummary["tier"]) ?? "partner_marketplace",
    status: (row.status as ListingSummary["status"]) ?? "draft",
    verification_status:
      (row.verification_status as ListingSummary["verification_status"]) ??
      (row.is_verified ? "audited" : "unverified"),
    is_verified: Boolean(row.is_verified),
    price_amount: amount,
    price_currency: currency,
    price_usd: priceUsd,
    price_period:
      (row.price_period as ListingSummary["price_period"]) ?? "total",
    is_price_negotiable: Boolean(row.is_price_negotiable ?? true),
    area_name: String(row.area_name ?? loc?.name ?? "Zanzibar"),
    location_name: String(
      row.location_name ?? loc?.name ?? row.area_name ?? "Zanzibar"
    ),
    location_slug: String(row.location_slug ?? loc?.slug ?? "zanzibar"),
    zone: ((row.zone ?? loc?.zone) as ListingSummary["zone"]) ?? "unguja",
    land_area_sqm: row.land_area_sqm ? Number(row.land_area_sqm) : null,
    building_area_sqm: row.building_area_sqm
      ? Number(row.building_area_sqm)
      : null,
    bedrooms: row.bedrooms != null ? Number(row.bedrooms) : null,
    bathrooms: row.bathrooms != null ? Number(row.bathrooms) : null,
    tenure: (row.tenure as ListingSummary["tenure"]) ?? "zanzibar_lease",
    lease_years_remaining:
      row.lease_years_remaining != null
        ? Number(row.lease_years_remaining)
        : null,
    foreigner_eligible: Boolean(row.foreigner_eligible ?? true),
    lat: Number(row.lat ?? -6.163),
    lng: Number(row.lng ?? 39.188),
    boundary: (row.boundary as ListingSummary["boundary"]) ?? null,
    cover_url: storageUrl(
      (row.cover_path as string | null) ??
      (coverMedia?.storage_path as string | null)
    ),
    contact_name: String(row.contact_name ?? "Sahihi Concierge Desk"),
    contact_whatsapp: String(row.contact_whatsapp ?? "+255777123456"),
    contact_phone: String(
      row.contact_phone ?? row.contact_whatsapp ?? "+255777123456"
    ),
    media_requested: Boolean(meta?.media_requested),
    is_featured: Boolean(row.is_featured ?? row.is_verified),
    boost_score: row.is_verified ? 100 : 0,
    published_at: String(
      row.published_at ?? row.created_at ?? new Date().toISOString()
    ),
    verified_at: row.verified_at ? String(row.verified_at) : null,
    features: Array.isArray(row.features)
      ? row.features.map((f) => String(f))
      : [],
  };
}

function mapOfferRow(
  row: Record<string, unknown>,
  listing?: Record<string, unknown> | null
): PropertyOffer {
  const currency = (row.offer_currency as CurrencyCode) ?? "USD";
  const amount = Number(row.offer_amount ?? 0);
  return {
    id: String(row.id),
    property_id: String(row.property_id),
    property_title: String(listing?.title ?? "Zanzibar Property"),
    property_ref: String(listing?.reference_code ?? "SH-ZNZ"),
    property_slug: String(listing?.slug ?? ""),
    property_area: String(listing?.area_name ?? "Zanzibar"),
    buyer_id: row.buyer_id ? String(row.buyer_id) : null,
    buyer_name: String(row.buyer_name ?? "Buyer"),
    buyer_email: row.buyer_email ? String(row.buyer_email) : null,
    buyer_phone: row.buyer_phone ? String(row.buyer_phone) : null,
    buyer_kyc_ref: row.buyer_kyc_ref ? String(row.buyer_kyc_ref) : null,
    offer_amount: amount,
    offer_currency: currency,
    offer_usd: convertCurrency(amount, currency, "USD"),
    deposit_percent: Number(row.deposit_percent ?? 10),
    financing_type:
      (row.financing_type as PropertyOffer["financing_type"]) ?? "cash",
    terms_summary: String(row.terms_summary ?? ""),
    status: (row.status as PropertyOffer["status"]) ?? "pending",
    created_at: String(row.created_at ?? new Date().toISOString()),
  };
}

export async function searchListings(
  filters: SearchFilters = {}
): Promise<{ items: ListingSummary[]; total: number }> {
  "use cache";
  cacheLife("minutes");
  cacheTag("listings");

  if (!isSupabaseConfigured()) {
    return mockSearchListings(filters);
  }

  const supabase = createSupabasePublicCacheClient();
  if (!supabase) {
    return { items: [], total: 0 };
  }

  try {
    const rpcResult = await withTimeout(
      supabase.rpc("search_listings", {
        p_category: filters.category ?? null,
        p_purpose: filters.purpose ?? null,
        p_location_slug: filters.location ?? null,
        p_min_price_usd: filters.minPriceUsd ?? null,
        p_max_price_usd: filters.maxPriceUsd ?? null,
        p_tenure: filters.tenure ?? null,
        p_min_bedrooms: filters.minBedrooms ?? null,
        p_min_lease_years: filters.minLeaseYears ?? null,
        p_verified_only:
          filters.verifiedOnly || filters.tier === "direct_verified",
        p_query: filters.q ?? null,
        p_bbox: null,
        p_sort: filters.sort ?? "relevance",
        p_limit: 24,
        p_offset: 0,
      })
    );

    if (!rpcResult || rpcResult.error || !rpcResult.data || rpcResult.data.length === 0) {
      return { items: [], total: 0 };
    }
    const data = rpcResult.data;

    let items: ListingSummary[] = data.map((row: Record<string, unknown>) =>
      mapListingRowToSummary(row)
    );

    if (filters.tier === "partner_marketplace") {
      items = items.filter((item) => item.tier === "partner_marketplace");
    }

    const total = Number(data[0]?.total_count ?? items.length);
    return { items, total };
  } catch {
    return { items: [], total: 0 };
  }
}

export async function getListingBySlug(
  slug: string
): Promise<ListingDetail | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("listings", `listing:${slug}`);

  if (!isSupabaseConfigured()) {
    return mockGetListingBySlug(slug);
  }

  const supabase = createSupabasePublicCacheClient();
  if (!supabase) {
    return null;
  }

  try {
    const { data, error } = await supabase.rpc("get_listing_by_slug", {
      p_slug: slug,
    });
    if (error || !data) {
      return null;
    }
    const raw = data as Record<string, unknown>;
    const mediaArr = Array.isArray(raw.media) ? raw.media : [];
    const coverPath = (mediaArr[0] as Record<string, unknown> | undefined)
      ?.storage_path as string | undefined;
    const locObj = (raw.location as Record<string, unknown> | null) ?? null;

    return {
      id: String(raw.id),
      slug: String(raw.slug),
      reference_code: String(raw.reference_code),
      title: String(raw.title),
      description: String(raw.description ?? ""),
      category: raw.category as ListingDetail["category"],
      purpose: raw.purpose as ListingDetail["purpose"],
      tier: raw.tier as ListingDetail["tier"],
      status: raw.status as ListingDetail["status"],
      verification_status:
        raw.verification_status as ListingDetail["verification_status"],
      is_verified: Boolean(raw.is_verified),
      price_amount: Number(raw.price_amount),
      price_currency: raw.price_currency as ListingDetail["price_currency"],
      price_usd: Number(raw.price_usd ?? raw.price_amount),
      price_period:
        (raw.price_period as ListingDetail["price_period"]) ?? "total",
      is_price_negotiable: Boolean(raw.is_price_negotiable),
      area_name: String(raw.area_name ?? locObj?.name ?? "Zanzibar"),
      location_name: String(locObj?.name ?? raw.area_name ?? "Zanzibar"),
      location_slug: String(locObj?.slug ?? "zanzibar"),
      zone: (locObj?.zone as ListingDetail["zone"]) ?? "unguja",
      address_line: raw.address_line ? String(raw.address_line) : null,
      location_precision:
        (raw.location_precision as ListingDetail["location_precision"]) ??
        "exact",
      land_area_sqm: raw.land_area_sqm ? Number(raw.land_area_sqm) : null,
      building_area_sqm: raw.building_area_sqm
        ? Number(raw.building_area_sqm)
        : null,
      bedrooms: raw.bedrooms != null ? Number(raw.bedrooms) : null,
      bathrooms: raw.bathrooms != null ? Number(raw.bathrooms) : null,
      zoning_type: raw.zoning_type ? String(raw.zoning_type) : null,
      tenure: (raw.tenure as ListingDetail["tenure"]) ?? "zanzibar_lease",
      lease_term_years: raw.lease_term_years
        ? Number(raw.lease_term_years)
        : null,
      lease_years_remaining: raw.lease_years_remaining
        ? Number(raw.lease_years_remaining)
        : null,
      foreigner_eligible: Boolean(raw.foreigner_eligible),
      lat: Number(raw.lat ?? -6.163),
      lng: Number(raw.lng ?? 39.188),
      boundary: (raw.boundary as ListingDetail["boundary"]) ?? null,
      cover_url: storageUrl(coverPath),
      contact_name: String(raw.contact_name ?? "Sahihi Concierge Desk"),
      contact_whatsapp: String(raw.contact_whatsapp ?? "+255777123456"),
      contact_phone: String(
        raw.contact_phone ?? raw.contact_whatsapp ?? "+255777123456"
      ),
      is_featured: Boolean(raw.is_verified),
      boost_score: raw.is_verified ? 100 : 0,
      published_at: String(raw.published_at ?? new Date().toISOString()),
      verified_at: raw.verified_at ? String(raw.verified_at) : null,
      features: Array.isArray(raw.features)
        ? raw.features.map((f) => String(f))
        : [],
      media: mediaArr.map((m: Record<string, unknown>, idx: number) => ({
        id: String(m.id ?? `m-${idx}`),
        kind: (m.kind as ListingDetail["media"][number]["kind"]) ?? "photo",
        url: storageUrl(String(m.storage_path ?? "")),
        storage_path: String(m.storage_path ?? ""),
        alt_text: String(m.alt_text ?? raw.title),
        is_cover: idx === 0,
        is_professional: Boolean(m.is_professional),
      })),
      verified_documents: Array.isArray(raw.verified_documents)
        ? (raw.verified_documents as ListingDetail["verified_documents"])
        : [],
      organization:
        (raw.organization as ListingDetail["organization"]) ?? null,
    };
  } catch {
    return null;
  }
}

export async function getFeaturedLocations(): Promise<LocationNode[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("locations", "listings");

  if (!isSupabaseConfigured()) {
    return mockGetLocationsWithCounts();
  }

  const supabase = createSupabasePublicCacheClient();
  if (!supabase) {
    return [];
  }

  try {
    const queryResult = await withTimeout(
      supabase
        .from("locations")
        .select("id, name, slug, kind, zone, is_featured, sort_order")
        .in("zone", ["unguja", "pemba"])
        .eq("kind", "area")
        .order("sort_order", { ascending: true })
    );

    if (!queryResult || queryResult.error || !queryResult.data) {
      return SEED_LOCATIONS.filter((l) => l.kind === "area");
    }
    const data = queryResult.data;

    return data.map((row) => ({
      id: String(row.id),
      name: String(row.name),
      slug: String(row.slug),
      kind: row.kind as LocationNode["kind"],
      zone: row.zone as LocationNode["zone"],
      lat: -6.163,
      lng: 39.188,
      is_featured: Boolean(row.is_featured),
    }));
  } catch {
    return [];
  }
}

export async function getVerificationQueue(): Promise<VerificationQueueItem[]> {
  if (!isSupabaseConfigured()) {
    return mockGetVerificationQueue();
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return [];
  }

  try {
    const { data: requests, error } = await supabase
      .from("verification_requests")
      .select(
        `
        id,
        listing_id,
        status,
        submitted_at,
        assigned_to,
        checklist,
        decision_notes,
        decided_at,
        listings (
          *,
          locations (name, slug, zone),
          listing_media (id, kind, storage_path, alt_text, is_cover, is_professional)
        )
      `
      )
      .order("submitted_at", { ascending: false });

    if (error || !requests || requests.length === 0) {
      return [];
    }

    const listingIds = requests.map((r) => String(r.listing_id));
    const ownerIds = Array.from(
      new Set(
        requests
          .map((r) => {
            const l = r.listings as unknown as Record<string, unknown> | null;
            return l?.owner_id ? String(l.owner_id) : null;
          })
          .filter((id): id is string => Boolean(id))
      )
    );

    const [{ data: landRows }, { data: docRows }, { data: kycRows }, dupResults] =
      await Promise.all([
        supabase.from("land_records").select("*").in("listing_id", listingIds),
        supabase
          .from("listing_documents")
          .select("*")
          .in("listing_id", listingIds),
        ownerIds.length > 0
          ? supabase
              .from("identity_verifications")
              .select("*")
              .in("user_id", ownerIds)
              .order("created_at", { ascending: false })
          : Promise.resolve({ data: [] as Record<string, unknown>[] }),
        Promise.all(
          listingIds.map(async (lid) => {
            const { data } = await supabase.rpc("find_duplicate_land_refs", {
              p_listing_id: lid,
            });
            return [lid, Array.isArray(data) ? data : []] as const;
          })
        ),
      ]);

    const kycByUser = new Map<string, Record<string, unknown>>();
    for (const row of kycRows ?? []) {
      const uid = String(row.user_id);
      if (!kycByUser.has(uid)) {
        kycByUser.set(uid, row as Record<string, unknown>);
      }
    }

    const dupsByListing = new Map<
      string,
      VerificationQueueItem["duplicate_signals"]
    >();
    for (const [lid, rows] of dupResults) {
      dupsByListing.set(
        lid,
        rows.map((d: Record<string, unknown>) => ({
          listing_id: String(d.listing_id),
          slug: String(d.slug),
          title: String(d.title),
          status: (d.status as ListingSummary["status"]) ?? "draft",
          matched_on:
            d.matched_on === "survey_plan_ref"
              ? "survey_plan_ref"
              : "title_deed_number",
        }))
      );
    }

    const landByListing = new Map<string, Record<string, unknown>>();
    for (const row of landRows ?? []) {
      landByListing.set(String(row.listing_id), row as Record<string, unknown>);
    }

    const docsByListing = new Map<string, ListingDocumentItem[]>();
    for (const row of docRows ?? []) {
      const lid = String(row.listing_id);
      const list = docsByListing.get(lid) ?? [];
      list.push({
        id: String(row.id),
        listing_id: lid,
        doc_type: row.doc_type as ListingDocumentItem["doc_type"],
        file_name: String(row.file_name ?? "document.pdf"),
        storage_path: String(row.storage_path ?? ""),
        reference_number: row.reference_number
          ? String(row.reference_number)
          : null,
        issued_by: row.issued_by ? String(row.issued_by) : null,
        issued_on: row.issued_on ? String(row.issued_on) : null,
        review_status:
          (row.review_status as ListingDocumentItem["review_status"]) ??
          "pending",
        reviewer_notes: row.reviewer_notes ? String(row.reviewer_notes) : null,
        created_at: String(row.created_at ?? new Date().toISOString()),
      });
      docsByListing.set(lid, list);
    }

    return requests
      .filter((r) => r.listings)
      .map((req) => {
        const listingRow = req.listings as unknown as Record<string, unknown>;
        const summary = mapListingRowToSummary(listingRow);
        const mediaRows = Array.isArray(listingRow.listing_media)
          ? (listingRow.listing_media as Array<Record<string, unknown>>)
          : [];
        const land = landByListing.get(String(req.listing_id));
        const rawChecklist =
          (req.checklist as Partial<AuditChecklist> | null) ?? {};

        const detail: ListingDetail = {
          ...summary,
          description: String(listingRow.description ?? ""),
          address_line: listingRow.address_line
            ? String(listingRow.address_line)
            : null,
          location_precision:
            (listingRow.location_precision as ListingDetail["location_precision"]) ??
            "exact",
          zoning_type: listingRow.zoning_type
            ? String(listingRow.zoning_type)
            : null,
          lease_term_years: listingRow.lease_term_years
            ? Number(listingRow.lease_term_years)
            : null,
          media: mediaRows.map((m, idx) => ({
            id: String(m.id ?? `m-${idx}`),
            kind:
              (m.kind as ListingDetail["media"][number]["kind"]) ?? "photo",
            url: storageUrl(String(m.storage_path ?? "")),
            storage_path: String(m.storage_path ?? ""),
            alt_text: String(m.alt_text ?? summary.title),
            is_cover: Boolean(m.is_cover ?? idx === 0),
            is_professional: Boolean(m.is_professional),
          })),
          verified_documents: (docsByListing.get(summary.id) ?? [])
            .filter((d) => d.review_status === "accepted")
            .map((d) => d.doc_type),
        };

        return {
          id: String(req.id),
          listing_id: String(req.listing_id),
          status: req.status as VerificationQueueItem["status"],
          submitted_at: String(req.submitted_at ?? new Date().toISOString()),
          assigned_to: req.assigned_to ? String(req.assigned_to) : null,
          checklist: {
            title_deed: Boolean(rawChecklist.title_deed),
            survey_plan: Boolean(rawChecklist.survey_plan),
            sheha_letter: Boolean(rawChecklist.sheha_letter),
            site_visit: Boolean(rawChecklist.site_visit),
            boundary_confirmed: Boolean(rawChecklist.boundary_confirmed),
            seller_identity: Boolean(rawChecklist.seller_identity),
            media_shoot: Boolean(rawChecklist.media_shoot),
          },
          decision_notes: req.decision_notes
            ? String(req.decision_notes)
            : null,
          decided_at: req.decided_at ? String(req.decided_at) : null,
          listing: detail,
          land_record: {
            listing_id: summary.id,
            title_deed_number: land?.title_deed_number
              ? String(land.title_deed_number)
              : null,
            right_of_occupancy_number: land?.right_of_occupancy_number
              ? String(land.right_of_occupancy_number)
              : null,
            sheha_letter_ref: land?.sheha_letter_ref
              ? String(land.sheha_letter_ref)
              : null,
            shehia: land?.shehia ? String(land.shehia) : summary.area_name,
            survey_plan_ref: land?.survey_plan_ref
              ? String(land.survey_plan_ref)
              : null,
            plot_number: land?.plot_number ? String(land.plot_number) : null,
            block_number: land?.block_number ? String(land.block_number) : null,
            land_use: land?.land_use ? String(land.land_use) : null,
            ward: land?.ward ? String(land.ward) : null,
            district: land?.district ? String(land.district) : null,
            region: land?.region ? String(land.region) : null,
            registered_owner_name: land?.registered_owner_name
              ? String(land.registered_owner_name)
              : summary.contact_name,
            laris_parcel_id: land?.laris_parcel_id
              ? String(land.laris_parcel_id)
              : null,
            zanlis_parcel_id: land?.zanlis_parcel_id
              ? String(land.zanlis_parcel_id)
              : null,
            encumbrances: land?.encumbrances ? String(land.encumbrances) : null,
            notes: land?.notes ? String(land.notes) : null,
          },
          documents: docsByListing.get(summary.id) ?? [],
          seller_kyc: (() => {
            const ownerId = listingRow.owner_id
              ? String(listingRow.owner_id)
              : "";
            const kyc = kycByUser.get(ownerId);
            if (!kyc) {
              return {
                document_type: "zan_id" as const,
                document_number: "Not submitted",
                full_name: summary.contact_name,
                verified: false,
              };
            }
            return {
              document_type:
                (kyc.document_type as VerificationQueueItem["seller_kyc"]["document_type"]) ??
                "zan_id",
              document_number: String(kyc.document_number ?? "Not submitted"),
              full_name: String(kyc.full_name ?? summary.contact_name),
              verified: kyc.status === "accepted",
            };
          })(),
          duplicate_signals: dupsByListing.get(summary.id) ?? [],
        };
      });
  } catch {
    return [];
  }
}

export async function createListing(input: CreateListingInput) {
  return mockCreateListing(input);
}

export async function getSellerListings(
  ownerId?: string,
  isAdmin = false
): Promise<ListingSummary[]> {
  if (!isSupabaseConfigured()) {
    return mockGetSellerListings();
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return [];
  }

  try {
    let query = supabase
      .from("listings")
      .select(
        "*, locations (name, slug, zone), listing_media (storage_path, is_cover, position)"
      )
      .order("created_at", { ascending: false });

    if (ownerId && !isAdmin) {
      query = query.eq("owner_id", ownerId);
    }

    const { data, error } = await query;
    if (error || !data) {
      return [];
    }

    return data.map((row) =>
      mapListingRowToSummary(row as unknown as Record<string, unknown>)
    );
  } catch {
    return [];
  }
}

export async function publishDraftListing(
  listingId: string,
  actor?: { id: string; isAdmin: boolean }
) {
  return mockPublishDraftListing(listingId, actor);
}

export async function decideVerificationItem(params: {
  requestId: string;
  decision: "audited" | "rejected" | "needs_info";
  checklist: AuditChecklist;
  notes: string;
}) {
  return mockDecideVerification(params);
}

export async function getSellerOffers(
  ownerId?: string,
  isAdmin = false
): Promise<PropertyOffer[]> {
  if (!isSupabaseConfigured()) {
    return mockGetSellerOffers();
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return [];
  }

  try {
    const { data, error } = await supabase
      .from("property_offers")
      .select(
        "*, listings (id, title, reference_code, slug, area_name, owner_id)"
      )
      .order("created_at", { ascending: false });

    if (error || !data) {
      return [];
    }

    return data
      .filter((row) => {
        if (!ownerId || isAdmin) return true;
        const listing = row.listings as unknown as Record<
          string,
          unknown
        > | null;
        return listing?.owner_id === ownerId;
      })
      .map((row) =>
        mapOfferRow(
          row as unknown as Record<string, unknown>,
          row.listings as unknown as Record<string, unknown> | null
        )
      );
  } catch {
    return [];
  }
}

export async function getOffersForProperty(
  propertyId: string
): Promise<PropertyOffer[]> {
  if (!isSupabaseConfigured()) {
    return mockGetOffersForProperty(propertyId);
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return [];
  }

  try {
    const { data, error } = await supabase
      .from("property_offers")
      .select("*, listings (id, title, reference_code, slug, area_name)")
      .eq("property_id", propertyId)
      .order("created_at", { ascending: false });

    if (error || !data) {
      return [];
    }

    return data.map((row) =>
      mapOfferRow(
        row as unknown as Record<string, unknown>,
        row.listings as unknown as Record<string, unknown> | null
      )
    );
  } catch {
    return [];
  }
}

export async function getTransactions(
  ownerId?: string,
  isAdmin = false
): Promise<PropertyTransactionOverview[]> {
  if (!isSupabaseConfigured()) {
    return mockGetTransactions();
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return [];
  }

  try {
    const { data: handoffs, error } = await supabase
      .from("transfer_handoffs")
      .select(
        `
        *,
        listings (*, locations (name, slug, zone), listing_media (storage_path, is_cover)),
        property_offers (*)
      `
      )
      .order("dispatched_at", { ascending: false });

    if (error || !handoffs || handoffs.length === 0) {
      return [];
    }

    const filtered = handoffs.filter((h) => {
      if (!ownerId || isAdmin) return true;
      const listing = h.listings as unknown as Record<string, unknown> | null;
      return listing?.owner_id === ownerId;
    });

    if (filtered.length === 0) {
      return [];
    }

    const propIds = filtered.map((h) => String(h.property_id));
    const { data: milestoneRows } = await supabase
      .from("transaction_tracker")
      .select("*")
      .in("property_id", propIds)
      .order("step_order", { ascending: true });

    const milestonesByProp = new Map<string, TransactionMilestone[]>();
    for (const m of milestoneRows ?? []) {
      const pid = String(m.property_id);
      const list = milestonesByProp.get(pid) ?? [];
      list.push({
        id: String(m.id),
        property_id: pid,
        accepted_offer_id: String(m.accepted_offer_id ?? ""),
        step_name: String(m.step_name),
        step_order: Number(m.step_order),
        status: m.status as TransactionMilestone["status"],
        notes: String(m.notes ?? ""),
        updated_at: String(m.updated_at ?? new Date().toISOString()),
      });
      milestonesByProp.set(pid, list);
    }

    return filtered
      .filter((h) => h.listings && h.property_offers)
      .map((h) => {
        const listingRow = h.listings as unknown as Record<string, unknown>;
        const offerRow = h.property_offers as unknown as Record<
          string,
          unknown
        >;
        const handoff: TransferHandoff = {
          id: String(h.id),
          property_id: String(h.property_id),
          accepted_offer_id: String(h.accepted_offer_id),
          handler_agency: String(
            h.handler_agency ?? "ZanLIS / Commission for Lands"
          ),
          handler_reference: String(h.handler_reference ?? ""),
          packet_storage_path: String(h.packet_storage_path ?? ""),
          bundled_documents: Array.isArray(h.bundled_documents)
            ? h.bundled_documents.map((d: unknown) => String(d))
            : [],
          dispatched_at: String(h.dispatched_at ?? new Date().toISOString()),
        };
        return {
          property: mapListingRowToSummary(listingRow),
          accepted_offer: mapOfferRow(offerRow, listingRow),
          handoff,
          milestones: milestonesByProp.get(String(h.property_id)) ?? [],
        };
      });
  } catch {
    return [];
  }
}

export async function getTransactionByPropertyId(
  propertyId: string
): Promise<PropertyTransactionOverview | null> {
  if (!isSupabaseConfigured()) {
    return mockGetTransactionByPropertyId(propertyId);
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return null;
  }

  try {
    const { data: handoffRow, error } = await supabase
      .from("transfer_handoffs")
      .select(
        `
        *,
        listings (*, locations (name, slug, zone), listing_media (storage_path, is_cover)),
        property_offers (*)
      `
      )
      .eq("property_id", propertyId)
      .maybeSingle();

    if (error || !handoffRow || !handoffRow.listings || !handoffRow.property_offers) {
      return null;
    }

    const { data: milestoneRows } = await supabase
      .from("transaction_tracker")
      .select("*")
      .eq("property_id", propertyId)
      .order("step_order", { ascending: true });

    const listingRow = handoffRow.listings as unknown as Record<
      string,
      unknown
    >;
    const offerRow = handoffRow.property_offers as unknown as Record<
      string,
      unknown
    >;

    return {
      property: mapListingRowToSummary(listingRow),
      accepted_offer: mapOfferRow(offerRow, listingRow),
      handoff: {
        id: String(handoffRow.id),
        property_id: String(handoffRow.property_id),
        accepted_offer_id: String(handoffRow.accepted_offer_id),
        handler_agency: String(
          handoffRow.handler_agency ?? "ZanLIS / Commission for Lands"
        ),
        handler_reference: String(handoffRow.handler_reference ?? ""),
        packet_storage_path: String(handoffRow.packet_storage_path ?? ""),
        bundled_documents: Array.isArray(handoffRow.bundled_documents)
          ? handoffRow.bundled_documents.map((d: unknown) => String(d))
          : [],
        dispatched_at: String(
          handoffRow.dispatched_at ?? new Date().toISOString()
        ),
      },
      milestones: (milestoneRows ?? []).map((m) => ({
        id: String(m.id),
        property_id: String(m.property_id),
        accepted_offer_id: String(m.accepted_offer_id ?? ""),
        step_name: String(m.step_name),
        step_order: Number(m.step_order),
        status: m.status as TransactionMilestone["status"],
        notes: String(m.notes ?? ""),
        updated_at: String(m.updated_at ?? new Date().toISOString()),
      })),
    };
  } catch {
    return null;
  }
}

export async function submitPropertyOffer(
  input: Parameters<typeof mockSubmitOffer>[0]
) {
  return mockSubmitOffer(input);
}

export async function acceptPropertyOffer(
  offerId: string,
  actor?: { id: string; isAdmin: boolean }
) {
  return mockAcceptOffer(offerId, actor);
}

export async function advanceTransactionMilestone(propertyId: string) {
  return mockAdvanceNextMilestone(propertyId);
}

export async function importPartnerListings(items: PartnerFeedItem[]) {
  return mockImportPartnerListings(items);
}

export { SEED_LOCATIONS };
