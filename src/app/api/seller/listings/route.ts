import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser, hasAnyRole } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/env";
import { createListing, publishDraftListing } from "@/lib/repository";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const fullListingSchema = z.object({
  title: z.string().min(10).max(140),
  description: z.string().min(20).max(10000),
  category: z.enum(["land", "villa", "residential", "commercial"]),
  purpose: z.enum(["sale", "rent", "lease"]).default("sale"),
  tierChoice: z.enum(["direct_verified", "partner_marketplace"]),
  priceAmount: z.coerce.number().positive(),
  priceCurrency: z.enum(["TZS", "USD"]),
  isNegotiable: z.boolean().default(true),
  locationSlug: z.string().min(2),
  areaName: z.string().min(2),
  addressLine: z.string().optional(),
  lat: z.coerce.number().min(-12).max(-0.9),
  lng: z.coerce.number().min(29).max(41),
  landAreaSqm: z.coerce.number().positive(),
  buildingAreaSqm: z.coerce.number().positive().nullable().optional(),
  bedrooms: z.coerce.number().int().min(0).max(50).nullable().optional(),
  bathrooms: z.coerce.number().int().min(0).max(50).nullable().optional(),
  zoningType: z.string().min(2),
  tenure: z.enum([
    "zanzibar_lease",
    "granted_right_of_occupancy",
    "customary_right_of_occupancy",
    "leasehold",
    "sublease",
    "residential_licence",
    "unregistered",
    "other",
  ]),
  leaseYearsRemaining: z.coerce.number().int().min(1).max(99).nullable().optional(),
  foreignerEligible: z.boolean().default(true),
  titleDeedNumber: z.string().optional(),
  shehaLetterRef: z.string().optional(),
  surveyPlanRef: z.string().optional(),
  larisParcelId: z.string().optional(),
  zanlisParcelId: z.string().optional(),
  sellerFullName: z.string().min(2),
  sellerIdType: z.enum([
    "zan_id",
    "nida",
    "passport",
    "tin",
    "brela_certificate",
    "driving_licence",
  ]),
  sellerIdNumber: z.string().min(4),
  contactWhatsapp: z.string().regex(/^\+?[0-9]{9,15}$/),
  contactPhone: z.string().optional(),
  coverUrl: z.string().optional(),
  saveAsDraft: z.literal(false).optional(),
});

const draftListingSchema = z.object({
  saveAsDraft: z.literal(true),
  title: z
    .string()
    .transform((v) => {
      const trimmed = v.trim();
      return trimmed.length >= 10
        ? trimmed.slice(0, 140)
        : `${trimmed || "Untitled"} — Zanzibar Draft`.slice(0, 140);
    })
    .default("Untitled Zanzibar Draft"),
  description: z.string().max(10000).default(""),
  category: z.enum(["land", "villa", "residential", "commercial"]).default("land"),
  purpose: z.enum(["sale", "rent", "lease"]).default("sale"),
  tierChoice: z.enum(["direct_verified", "partner_marketplace"]).default("partner_marketplace"),
  priceAmount: z.coerce.number().nonnegative().default(0),
  priceCurrency: z.enum(["TZS", "USD"]).default("TZS"),
  isNegotiable: z.boolean().default(true),
  locationSlug: z.string().default("paje"),
  areaName: z.string().default("Paje"),
  addressLine: z.string().optional(),
  lat: z.coerce.number().default(-6.2655),
  lng: z.coerce.number().default(39.5352),
  landAreaSqm: z.coerce.number().positive().default(1000),
  buildingAreaSqm: z.coerce.number().nullable().optional(),
  bedrooms: z.coerce.number().int().nullable().optional(),
  bathrooms: z.coerce.number().int().nullable().optional(),
  zoningType: z.string().default("residential"),
  tenure: z
    .enum([
      "zanzibar_lease",
      "granted_right_of_occupancy",
      "customary_right_of_occupancy",
      "leasehold",
      "sublease",
      "residential_licence",
      "unregistered",
      "other",
    ])
    .default("zanzibar_lease"),
  leaseYearsRemaining: z.coerce.number().int().nullable().optional(),
  foreignerEligible: z.boolean().default(true),
  titleDeedNumber: z.string().optional(),
  shehaLetterRef: z.string().optional(),
  surveyPlanRef: z.string().optional(),
  larisParcelId: z.string().optional(),
  zanlisParcelId: z.string().optional(),
  sellerFullName: z.string().default("Draft Owner"),
  sellerIdType: z
    .enum([
      "zan_id",
      "nida",
      "passport",
      "tin",
      "brela_certificate",
      "driving_licence",
    ])
    .default("zan_id"),
  sellerIdNumber: z.string().default(""),
  contactWhatsapp: z.string().default("+255777123456"),
  contactPhone: z.string().optional(),
  coverUrl: z.string().optional(),
});

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user || !hasAnyRole(user, ["seller", "broker", "admin"])) {
    return NextResponse.json(
      { ok: false, error: "Sign in as a Seller or Admin to list a property." },
      { status: 403 }
    );
  }

  const json = await request.json().catch(() => null);
  const isDraft = Boolean(json && json.saveAsDraft === true);
  const parsed = isDraft
    ? draftListingSchema.safeParse(json)
    : fullListingSchema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: "Validation failed",
        issues: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json(
        { ok: false, error: "Database client unavailable." },
        { status: 503 }
      );
    }

    const d = parsed.data;
    const { data: locRow } = await supabase
      .from("locations")
      .select("id")
      .eq("slug", d.locationSlug)
      .maybeSingle();

    const slugBase = d.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 56);
    const slug = `${slugBase || "zanzibar-property"}-${Date.now().toString(36).slice(-5)}`;

    const { data: inserted, error: insertErr } = await supabase
      .from("listings")
      .insert({
        slug,
        owner_id: user.id,
        category: d.category,
        purpose: d.purpose,
        title: d.title,
        description: d.description,
        price_amount: d.priceAmount,
        price_currency: d.priceCurrency,
        is_price_negotiable: d.isNegotiable,
        location_id: locRow?.id ?? null,
        area_name: d.areaName,
        address_line: d.addressLine ?? null,
        land_area_sqm: d.landAreaSqm,
        building_area_sqm: d.buildingAreaSqm ?? null,
        bedrooms: d.bedrooms ?? null,
        bathrooms: d.bathrooms ?? null,
        zoning_type: d.zoningType,
        tenure: d.tenure,
        lease_years_remaining: d.leaseYearsRemaining ?? null,
        foreigner_eligible: d.foreignerEligible,
        contact_name: d.sellerFullName,
        contact_whatsapp: d.contactWhatsapp,
        contact_phone: d.contactPhone ?? d.contactWhatsapp,
        meta_data: {
          media_requested: d.tierChoice === "direct_verified",
        },
      })
      .select("id, slug, reference_code, title, area_name, status, verification_status")
      .single();

    if (insertErr || !inserted) {
      return NextResponse.json(
        { ok: false, error: insertErr?.message ?? "Failed to create listing." },
        { status: 400 }
      );
    }

    // Set PostGIS coordinates
    const { error: geoErr } = await supabase.rpc("set_listing_geometry", {
      p_listing_id: inserted.id,
      p_lat: d.lat,
      p_lng: d.lng,
    });
    if (geoErr) {
      return NextResponse.json(
        { ok: false, error: `Failed to save coordinates: ${geoErr.message}` },
        { status: 400 }
      );
    }

    // Save private land record references (if any provided)
    if (d.titleDeedNumber || d.shehaLetterRef || d.surveyPlanRef) {
      const { error: landErr } = await supabase.from("land_records").upsert({
        listing_id: inserted.id,
        title_deed_number: d.titleDeedNumber || null,
        sheha_letter_ref: d.shehaLetterRef || null,
        survey_plan_ref: d.surveyPlanRef || null,
        laris_parcel_id: d.larisParcelId || null,
        zanlis_parcel_id: d.zanlisParcelId || null,
        registered_owner_name: d.sellerFullName,
        shehia: d.areaName,
      });
      if (landErr) {
        return NextResponse.json(
          { ok: false, error: `Failed to save land records: ${landErr.message}` },
          { status: 400 }
        );
      }
    }

    // Save seller KYC record (Zan ID / NIDA / Passport)
    if (d.sellerIdNumber) {
      const { error: kycErr } = await supabase
        .from("identity_verifications")
        .insert({
          user_id: user.id,
          document_type: d.sellerIdType,
          document_number: d.sellerIdNumber,
          full_name: d.sellerFullName,
        });
      if (kycErr) {
        return NextResponse.json(
          { ok: false, error: `Failed to save KYC verification: ${kycErr.message}` },
          { status: 400 }
        );
      }
    }

    revalidateTag("listings", "max");
    return NextResponse.json({
      ok: true,
      listing: {
        ...inserted,
        media_requested: d.tierChoice === "direct_verified",
      },
    });
  }

  const created = await createListing({
    ...parsed.data,
    ownerId: user.id,
  });
  revalidateTag("listings", "max");

  return NextResponse.json({ ok: true, listing: created.listing });
}

export async function PATCH(request: Request) {
  const user = await getSessionUser();
  if (!user || !hasAnyRole(user, ["seller", "broker", "admin"])) {
    return NextResponse.json(
      { ok: false, error: "Sign in as a Seller or Admin to publish drafts." },
      { status: 403 }
    );
  }

  const json = (await request.json().catch(() => null)) as {
    listingId?: string;
  } | null;
  if (!json?.listingId) {
    return NextResponse.json(
      { ok: false, error: "Missing listingId" },
      { status: 400 }
    );
  }

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json(
        { ok: false, error: "Database client unavailable." },
        { status: 503 }
      );
    }
    const { error } = await supabase.rpc("submit_listing_for_review", {
      p_listing_id: json.listingId,
    });
    if (error) {
      return NextResponse.json(
        { ok: false, error: error.message },
        { status: error.code === "42501" ? 403 : 400 }
      );
    }
    revalidateTag("listings", "max");
    return NextResponse.json({
      ok: true,
      listing: { id: json.listingId, status: "pending_review" },
    });
  }

  const res = await publishDraftListing(json.listingId, {
    id: user.id,
    isAdmin: hasAnyRole(user, ["admin"]),
  });
  if (!res.ok) {
    return NextResponse.json(
      { ok: false, error: res.error },
      { status: res.error?.includes("Not authorized") ? 403 : 400 }
    );
  }

  revalidateTag("listings", "max");
  return NextResponse.json({ ok: true, listing: res.listing });
}
