"use client";

import Image from "next/image";
import Link from "next/link";
import { Search } from "lucide-react";
import { CATEGORY_LABELS } from "@/lib/format";
import type { PropertyCategory } from "@/lib/types";

const QUICK_VILLAGES = [
  { label: "Paje", slug: "paje" },
  { label: "Nungwi", slug: "nungwi" },
  { label: "Stone Town", slug: "stone-town" },
  { label: "Jambiani", slug: "jambiani" },
  { label: "Fumba", slug: "fumba" },
  { label: "Kendwa", slug: "kendwa" },
] as const;

export function HomeHero({
  activeLocation,
  activeQuery,
  activeCategory,
  activeTier,
}: {
  activeLocation: string;
  activeQuery: string;
  activeCategory: string;
  activeTier: string;
}) {
  return (
    <section className="bg-[#0F294E] border-b border-[#C49A45]/30">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 sm:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left: Editorial Copy + Seamless Search Bar */}
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-3">
              <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-white leading-[1.08]">
                Property in Zanzibar,
                <br />
                <span className="text-[#E6C57B]">properly verified.</span>
              </h1>
              <p className="text-sm sm:text-base text-slate-300 max-w-xl leading-relaxed">
                Land, villas, and commercial buildings across Unguja &amp; Pemba
                with audited title deeds, Sheha letters, and registered survey
                boundaries.
              </p>
            </div>

            {/* Single Seamless Search Bar */}
            <form
              action="/"
              method="GET"
              className="rounded-lg bg-white p-1.5 shadow-xl max-w-2xl"
            >
              {activeLocation && (
                <input type="hidden" name="location" value={activeLocation} />
              )}
              {activeTier && (
                <input type="hidden" name="tier" value={activeTier} />
              )}
              <div className="flex flex-col sm:flex-row sm:items-center divide-y sm:divide-y-0 sm:divide-x divide-[#E6E0D6]">
                <div className="flex-1 flex items-center pl-3 pr-2 py-1">
                  <Search className="size-4 text-slate-400 shrink-0 mr-2.5" />
                  <input
                    type="text"
                    name="q"
                    defaultValue={activeQuery}
                    placeholder="Area, village or ref (e.g. Paje, Nungwi)..."
                    className="h-9 w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
                  />
                </div>

                <div className="sm:w-44 px-2 py-1">
                  <select
                    name="category"
                    defaultValue={activeCategory}
                    aria-label="Property Type"
                    className="h-9 w-full bg-transparent text-sm text-slate-700 font-medium focus:outline-none cursor-pointer"
                  >
                    <option value="">All Property Types</option>
                    {(Object.keys(CATEGORY_LABELS) as PropertyCategory[]).map(
                      (cat) => (
                        <option key={cat} value={cat}>
                          {CATEGORY_LABELS[cat]}
                        </option>
                      )
                    )}
                  </select>
                </div>

                <div className="pt-1.5 sm:pt-0 sm:pl-2">
                  <button
                    type="submit"
                    className="h-10 w-full sm:w-auto px-6 rounded-md bg-[#0F294E] hover:bg-[#0A1D38] text-white text-sm font-semibold transition-colors cursor-pointer"
                  >
                    Search
                  </button>
                </div>
              </div>
            </form>

            {/* Understated Editorial Area Links */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-300">
              <span className="text-slate-400 font-medium">Popular:</span>
              {QUICK_VILLAGES.map((village) => {
                const isActive = activeLocation === village.slug;
                const nextHref = isActive ? "/" : `/?location=${village.slug}`;
                return (
                  <Link
                    key={village.slug}
                    href={nextHref}
                    aria-pressed={isActive}
                    className={`pb-0.5 transition-colors border-b ${
                      isActive
                        ? "text-[#F4D58D] border-[#C49A45] font-semibold"
                        : "text-white/90 border-transparent hover:text-white hover:border-white/50"
                    }`}
                  >
                    {village.label}
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Right: Crisp Framed Zanzibar Architectural Photograph */}
          <div className="lg:col-span-5">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-white/15 shadow-2xl bg-[#0A1D38]">
              <Image
                src="/hero-zanzibar.jpg"
                alt="Coral-stone Swahili coastal villa terrace overlooking turquoise water and a wooden dhow in Zanzibar"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/55 via-black/15 to-transparent px-4 py-3">
                <span className="text-[11px] font-medium tracking-wide text-white/90">
                  Unguja Coast, Zanzibar
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
