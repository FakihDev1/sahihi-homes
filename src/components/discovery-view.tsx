"use client";

import { useState } from "react";
import Link from "next/link";
import {
  BadgeCheck,
  MapPin,
  Plus,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { ListingCard } from "@/components/listing-card";
import { PropertyMap } from "@/components/property-map";
import { Button } from "@/components/ui/button";
import { TENURE_LABELS } from "@/lib/format";
import type {
  CurrencyCode,
  ListingSummary,
  ListingTier,
  LocationNode,
  PropertyCategory,
  SearchFilters,
  TenureType,
} from "@/lib/types";

export function DiscoveryView({
  items,
  total,
  locations,
  categoryParam,
  locationParam,
  tierParam,
  tenureParam,
  maxPriceParam,
  minLeaseParam,
  utilitiesParam,
  qParam,
  sortParam,
  currencyParam,
}: {
  items: ListingSummary[];
  total: number;
  locations: LocationNode[];
  categoryParam?: PropertyCategory;
  locationParam?: string;
  tierParam?: ListingTier;
  tenureParam?: TenureType;
  maxPriceParam?: string;
  minLeaseParam?: string;
  utilitiesParam: boolean;
  qParam?: string;
  sortParam?: SearchFilters["sort"];
  currencyParam: CurrencyCode;
}) {
  const [filtersOpen, setFiltersOpen] = useState(false);

  const activeFilterCount = [
    locationParam,
    tenureParam,
    maxPriceParam,
    minLeaseParam,
    utilitiesParam ? "1" : "",
    categoryParam,
    qParam,
  ].filter(Boolean).length;

  const hasAnyFilter = activeFilterCount > 0 || Boolean(tierParam);

  function buildUrl(overrides: Record<string, string | undefined>) {
    const params = new URLSearchParams();
    const merged: Record<string, string | undefined> = {
      location: locationParam,
      tier: tierParam,
      category: categoryParam,
      tenure: tenureParam,
      maxPriceUsd: maxPriceParam,
      minLeaseYears: minLeaseParam,
      utilities: utilitiesParam ? "1" : undefined,
      q: qParam,
      sort: sortParam,
      currency: currencyParam,
      ...overrides,
    };
    for (const [k, v] of Object.entries(merged)) {
      if (v) params.set(k, v);
    }
    const qs = params.toString();
    return qs ? `/?${qs}` : "/";
  }

  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 space-y-6">
      {/* Single Clean Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E6E0D6] pb-4">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-lg sm:text-xl font-bold text-[#0F294E] tracking-tight">
            {locationParam
              ? `Properties in ${
                  locations.find((l) => l.slug === locationParam)?.name ??
                  locationParam
                }`
              : "Zanzibar Properties"}
          </h2>
          <span className="text-xs font-medium text-slate-500">
            {total} {total === 1 ? "listing" : "listings"}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Verified Segmented Switch */}
          <div className="inline-flex items-center rounded-lg border border-[#E6E0D6] bg-white p-0.5 text-xs font-semibold">
            <Link
              href={buildUrl({ tier: undefined })}
              className={`rounded-md px-3 py-1.5 transition-colors ${
                !tierParam
                  ? "bg-[#0F294E] text-white"
                  : "text-slate-600 hover:text-[#0F294E]"
              }`}
            >
              All
            </Link>
            <Link
              href={buildUrl({ tier: "direct_verified" })}
              className={`inline-flex items-center gap-1 rounded-md px-3 py-1.5 transition-colors ${
                tierParam === "direct_verified"
                  ? "bg-[#0F294E] text-white"
                  : "text-slate-600 hover:text-[#0F294E]"
              }`}
            >
              <BadgeCheck className="size-3.5 text-[#C49A45]" />
              Direct Verified
            </Link>
          </div>

          {/* Currency Switch */}
          <div className="inline-flex items-center rounded-lg border border-[#E6E0D6] bg-white p-0.5 text-xs font-semibold">
            <Link
              href={buildUrl({ currency: "TZS" })}
              className={`rounded-md px-2.5 py-1.5 transition-colors ${
                currencyParam === "TZS"
                  ? "bg-[#FAF8F5] text-[#0F294E] shadow-2xs"
                  : "text-slate-500 hover:text-[#0F294E]"
              }`}
            >
              TZS
            </Link>
            <Link
              href={buildUrl({ currency: "USD" })}
              className={`rounded-md px-2.5 py-1.5 transition-colors ${
                currencyParam === "USD"
                  ? "bg-[#FAF8F5] text-[#0F294E] shadow-2xs"
                  : "text-slate-500 hover:text-[#0F294E]"
              }`}
            >
              USD
            </Link>
          </div>

          {/* Compact Filters Trigger */}
          <button
            type="button"
            onClick={() => setFiltersOpen((v) => !v)}
            aria-expanded={filtersOpen}
            className={`inline-flex items-center gap-1.5 h-8.5 rounded-lg border px-3 text-xs font-semibold transition-colors cursor-pointer ${
              filtersOpen || activeFilterCount > 0
                ? "border-[#0F294E] bg-[#0F294E]/5 text-[#0F294E]"
                : "border-[#E6E0D6] bg-white text-slate-700 hover:border-[#0F294E]/40"
            }`}
          >
            <SlidersHorizontal className="size-3.5" />
            Filters
            {activeFilterCount > 0 && (
              <span className="ml-0.5 inline-flex size-4 items-center justify-center rounded-full bg-[#0F294E] text-[10px] text-white">
                {activeFilterCount}
              </span>
            )}
          </button>

          {hasAnyFilter && (
            <Link
              href="/"
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-[#0F294E] px-1.5"
            >
              <X className="size-3.5" />
              Reset
            </Link>
          )}
        </div>
      </div>

      {/* Collapsible Filter Drawer (Only shown when clicked) */}
      {filtersOpen && (
        <form
          action="/"
          method="GET"
          className="rounded-xl border border-[#E6E0D6] bg-white p-4 shadow-xs space-y-4"
        >
          {qParam && <input type="hidden" name="q" value={qParam} />}
          {categoryParam && (
            <input type="hidden" name="category" value={categoryParam} />
          )}
          {tierParam && <input type="hidden" name="tier" value={tierParam} />}
          <input type="hidden" name="currency" value={currencyParam} />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <label className="space-y-1 text-xs font-medium text-slate-600">
              <span>Village / Area</span>
              <select
                name="location"
                defaultValue={locationParam ?? ""}
                className="h-9 w-full rounded-lg border border-[#E6E0D6] bg-[#FAF8F5] px-2.5 text-xs text-slate-900 focus:border-[#0F294E] focus:outline-none"
              >
                <option value="">All Villages</option>
                {locations.map((loc) => (
                  <option key={loc.slug} value={loc.slug}>
                    {loc.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1 text-xs font-medium text-slate-600">
              <span>Land Tenure</span>
              <select
                name="tenure"
                defaultValue={tenureParam ?? ""}
                className="h-9 w-full rounded-lg border border-[#E6E0D6] bg-[#FAF8F5] px-2.5 text-xs text-slate-900 focus:border-[#0F294E] focus:outline-none"
              >
                <option value="">Any Tenure</option>
                {(Object.keys(TENURE_LABELS) as TenureType[]).map((k) => (
                  <option key={k} value={k}>
                    {TENURE_LABELS[k]}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1 text-xs font-medium text-slate-600">
              <span>Max Price (USD)</span>
              <select
                name="maxPriceUsd"
                defaultValue={maxPriceParam ?? ""}
                className="h-9 w-full rounded-lg border border-[#E6E0D6] bg-[#FAF8F5] px-2.5 text-xs text-slate-900 focus:border-[#0F294E] focus:outline-none"
              >
                <option value="">No Maximum</option>
                <option value="150000">Up to $150,000</option>
                <option value="250000">Up to $250,000</option>
                <option value="500000">Up to $500,000</option>
                <option value="1000000">Up to $1,000,000</option>
              </select>
            </label>

            <label className="space-y-1 text-xs font-medium text-slate-600">
              <span>Lease Term</span>
              <select
                name="minLeaseYears"
                defaultValue={minLeaseParam ?? ""}
                className="h-9 w-full rounded-lg border border-[#E6E0D6] bg-[#FAF8F5] px-2.5 text-xs text-slate-900 focus:border-[#0F294E] focus:outline-none"
              >
                <option value="">Any Lease Term</option>
                <option value="50">50+ Years Left</option>
                <option value="75">75+ Years Left</option>
                <option value="90">90+ Years Left</option>
              </select>
            </label>

            <label className="space-y-1 text-xs font-medium text-slate-600">
              <span>Sort By</span>
              <select
                name="sort"
                defaultValue={sortParam ?? "relevance"}
                className="h-9 w-full rounded-lg border border-[#E6E0D6] bg-[#FAF8F5] px-2.5 text-xs text-slate-900 focus:border-[#0F294E] focus:outline-none"
              >
                <option value="relevance">Verified First</option>
                <option value="newest">Newest</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
              </select>
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#F0ECE4]">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                name="utilities"
                value="1"
                defaultChecked={utilitiesParam}
                className="size-3.5 accent-[#0F294E]"
              />
              Road access, water &amp; ZECO power confirmed
            </label>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setFiltersOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                className="bg-[#0F294E] hover:bg-[#0A1D38] text-white rounded-md px-4"
              >
                Apply Filters
              </Button>
            </div>
          </div>
        </form>
      )}

      {/* Listings Grid */}
      {items.length === 0 ? (
        <div className="rounded-xl border border-[#E6E0D6] bg-white px-6 py-14 text-center space-y-4">
          <MapPin className="size-6 text-[#C49A45] mx-auto" />
          <div className="space-y-1 max-w-md mx-auto">
            <h3 className="font-semibold text-base text-[#0F294E]">
              {hasAnyFilter
                ? "No properties match these filters"
                : "No published listings yet"}
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              {hasAnyFilter
                ? "Try clearing your village or price filters to view all Zanzibar listings."
                : "List your land parcel, villa, or commercial building for free. Our team audits Title Deeds, Sheha letters, and survey plans before publishing."}
            </p>
          </div>
          <div className="pt-1">
            {hasAnyFilter ? (
              <Button size="sm" variant="outline" render={<Link href="/" />}>
                Clear Filters
              </Button>
            ) : (
              <Button
                size="sm"
                className="bg-[#0F294E] hover:bg-[#0A1D38] text-white rounded-md"
                render={<Link href="/sell" />}
              >
                <Plus className="size-4 text-[#D4AD58]" />
                List a Property
              </Button>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((listing) => (
            <ListingCard
              key={listing.id}
              listing={listing}
              displayCurrency={currencyParam}
              locale="en"
            />
          ))}
        </div>
      )}

      {/* Clean Map View Section */}
      <div className="pt-4 space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-base font-bold text-[#0F294E] tracking-tight">
            Map &amp; Parcel Boundaries
          </h3>
          <span className="text-xs text-slate-500">
            Select any pin or gold parcel outline to inspect audit details
          </span>
        </div>
        <div className="overflow-hidden rounded-xl border border-[#E6E0D6] bg-white">
          <PropertyMap listings={items} heightClassName="h-[380px]" />
        </div>
      </div>
    </section>
  );
}
