import { Suspense } from "react";
import { DiscoveryView } from "@/components/discovery-view";
import { HomeHero } from "@/components/home-hero";
import { HomeHowItWorks } from "@/components/home-how-it-works";
import { getFeaturedLocations, searchListings } from "@/lib/repository";
import type {
  CurrencyCode,
  ListingTier,
  PropertyCategory,
  SearchFilters,
  TenureType,
} from "@/lib/types";

type RawSearchParams = Promise<{
  [key: string]: string | string[] | undefined;
}>;

function firstParam(val: string | string[] | undefined): string | undefined {
  return Array.isArray(val) ? val[0] : val;
}

export default function HomePage({
  searchParams,
}: {
  searchParams: RawSearchParams;
}) {
  return (
    <div className="space-y-10 pb-12">
      <Suspense fallback={<div className="h-[390px] bg-[#0B1E3B]" />}>
        <HeroLoader searchParams={searchParams} />
      </Suspense>

      <Suspense
        fallback={
          <div className="mx-auto max-w-7xl px-4 sm:px-6 space-y-6">
            <div className="h-14 rounded-xl bg-[#EFECE6] animate-pulse" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-80 rounded-xl bg-[#EFECE6] animate-pulse"
                />
              ))}
            </div>
          </div>
        }
      >
        <DiscoveryEngineSection searchParams={searchParams} />
      </Suspense>

      <HomeHowItWorks />
    </div>
  );
}

async function HeroLoader({
  searchParams,
}: {
  searchParams: RawSearchParams;
}) {
  const params = await searchParams;
  return (
    <HomeHero
      activeLocation={firstParam(params.location) ?? ""}
      activeQuery={firstParam(params.q) ?? ""}
      activeCategory={firstParam(params.category) ?? ""}
      activeTier={firstParam(params.tier) ?? ""}
    />
  );
}

async function DiscoveryEngineSection({
  searchParams,
}: {
  searchParams: RawSearchParams;
}) {
  const params = await searchParams;

  const categoryParam = firstParam(params.category) as
    | PropertyCategory
    | undefined;
  const locationParam = firstParam(params.location);
  const tierParam = firstParam(params.tier) as ListingTier | undefined;
  const tenureParam = firstParam(params.tenure) as TenureType | undefined;
  const maxPriceParam = firstParam(params.maxPriceUsd);
  const minLeaseParam = firstParam(params.minLeaseYears);
  const utilitiesParam = firstParam(params.utilities) === "1";
  const qParam = firstParam(params.q);
  const sortParam = firstParam(params.sort) as SearchFilters["sort"] | undefined;
  const currencyParam = (firstParam(params.currency) as CurrencyCode) || "TZS";

  const filters: SearchFilters = {
    category:
      categoryParam &&
        ["land", "villa", "residential", "commercial"].includes(categoryParam)
        ? categoryParam
        : undefined,
    location: locationParam || undefined,
    tier:
      tierParam &&
        ["direct_verified", "partner_marketplace"].includes(tierParam)
        ? tierParam
        : undefined,
    verifiedOnly: tierParam === "direct_verified",
    utilitiesOnly: utilitiesParam,
    tenure: tenureParam || undefined,
    maxPriceUsd: maxPriceParam ? Number(maxPriceParam) : undefined,
    minLeaseYears: minLeaseParam ? Number(minLeaseParam) : undefined,
    q: qParam || undefined,
    sort: sortParam || "relevance",
  };

  const [{ items, total }, locations] = await Promise.all([
    searchListings(filters),
    getFeaturedLocations(),
  ]);

  return (
    <DiscoveryView
      items={items}
      total={total}
      locations={locations}
      categoryParam={categoryParam}
      locationParam={locationParam}
      tierParam={tierParam}
      tenureParam={tenureParam}
      maxPriceParam={maxPriceParam}
      minLeaseParam={minLeaseParam}
      utilitiesParam={utilitiesParam}
      qParam={qParam}
      sortParam={sortParam}
      currencyParam={currencyParam}
    />
  );
}
