import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser, hasAnyRole } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/env";
import { importPartnerListings } from "@/lib/repository";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const safeHttpsUrl = z
  .string()
  .url()
  .refine((u) => u.startsWith("https://"), "Must be an https:// URL")
  .optional();

const importSchema = z.object({
  items: z
    .array(
      z.object({
        title: z.string().min(10).max(140),
        areaName: z.string().min(2).max(120),
        locationSlug: z.string().min(2).max(80),
        category: z.enum(["land", "villa", "residential", "commercial"]),
        priceAmount: z.coerce.number().positive(),
        priceCurrency: z.enum(["TZS", "USD"]),
        landAreaSqm: z.coerce.number().positive().optional(),
        bedrooms: z.coerce.number().int().min(0).max(100).optional(),
        sourcePortal: z.string().max(120).optional(),
        sourceUrl: safeHttpsUrl,
        coverUrl: safeHttpsUrl,
      })
    )
    .min(1)
    .max(50),
});

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user || !hasAnyRole(user, ["broker", "auditor", "admin"])) {
    return NextResponse.json(
      { ok: false, error: "Agent, Auditor, or Admin role required to import listings." },
      { status: 403 }
    );
  }

  const json = await request.json().catch(() => null);
  const parsed = importSchema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: "Invalid partner feed JSON payload.",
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

    const slugs = Array.from(
      new Set(parsed.data.items.map((item) => item.locationSlug))
    );
    const { data: locRows } = await supabase
      .from("locations")
      .select("id, slug")
      .in("slug", slugs);
    const locMap = new Map<string, string>(
      (locRows ?? []).map((r) => [String(r.slug), String(r.id)])
    );

    const created: Array<Record<string, unknown>> = [];
    for (const item of parsed.data.items) {
      const slugBase = item.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 52);
      const slug = `${slugBase || "partner-listing"}-${crypto
        .randomUUID()
        .slice(0, 6)}`;

      const { data: inserted, error } = await supabase
        .from("listings")
        .insert({
          slug,
          owner_id: user.id,
          category: item.category,
          purpose: "sale",
          title: item.title,
          description: `Partner marketplace listing imported from ${item.sourcePortal ?? "Partner Feed"}.`,
          price_amount: item.priceAmount,
          price_currency: item.priceCurrency,
          location_id: locMap.get(item.locationSlug) ?? null,
          area_name: item.areaName,
          land_area_sqm: item.landAreaSqm ?? null,
          bedrooms: item.bedrooms ?? null,
          meta_data: {
            source_portal: item.sourcePortal ?? null,
            source_url: item.sourceUrl ?? null,
          },
        })
        .select("id, slug, reference_code, title, status")
        .single();

      if (error || !inserted) {
        return NextResponse.json(
          {
            ok: false,
            error: `Import failed on "${item.title}": ${error?.message ?? "unknown error"}`,
            importedCount: created.length,
          },
          { status: 400 }
        );
      }

      if (item.coverUrl) {
        await supabase.from("listing_media").insert({
          listing_id: inserted.id,
          kind: "photo",
          storage_path: item.coverUrl,
          alt_text: item.title,
          is_cover: true,
          processing_status: "ready",
        });
      }

      created.push(inserted);
    }

    revalidateTag("listings", "max");
    return NextResponse.json({
      ok: true,
      importedCount: created.length,
      listings: created,
    });
  }

  const result = await importPartnerListings(parsed.data.items);
  revalidateTag("listings", "max");

  return NextResponse.json({
    ok: true,
    importedCount: result.importedCount,
    listings: result.listings,
  });
}
