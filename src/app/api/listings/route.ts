import { NextResponse } from "next/server";
import { getListingBySlug, searchListings } from "@/lib/repository";
import type { PropertyCategory, SearchFilters } from "@/lib/types";

/**
 * Read-only public listings API used by the Sahihi Homes mobile app
 * (while the app is running against the demo store / before direct Supabase use).
 *
 *   GET /api/listings                      -> list (supports ?q=&category=&location=&verified=1)
 *   GET /api/listings?slug=<listing-slug>  -> single listing detail
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  const slug = searchParams.get("slug");
  if (slug) {
    const listing = await getListingBySlug(slug);
    if (!listing) {
      return NextResponse.json({ ok: false, error: "Not found" }, { status: 404 });
    }
    return NextResponse.json({ ok: true, listing });
  }

  const category = searchParams.get("category") as PropertyCategory | null;
  const filters: SearchFilters = {
    q: searchParams.get("q") || undefined,
    location: searchParams.get("location") || undefined,
    category:
      category && ["land", "villa", "residential", "commercial"].includes(category)
        ? category
        : undefined,
    verifiedOnly: searchParams.get("verified") === "1",
    sort: "relevance",
  };

  const { items, total } = await searchListings(filters);
  return NextResponse.json({ ok: true, total, items });
}
