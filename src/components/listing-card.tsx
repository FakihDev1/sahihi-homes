import Image from "next/image";
import Link from "next/link";
import {
  BadgeCheck,
  BedDouble,
  CalendarClock,
  MapPin,
  Maximize2,
  MessageCircle,
} from "lucide-react";
import {
  buildWhatsAppUrl,
  CATEGORY_LABELS,
  formatDualPrice,
} from "@/lib/format";
import { getDictionary, type Locale } from "@/lib/i18n";
import type { CurrencyCode, ListingSummary } from "@/lib/types";

export function ListingCard({
  listing,
  displayCurrency = "TZS",
  locale = "en",
}: {
  listing: ListingSummary;
  displayCurrency?: CurrencyCode;
  locale?: Locale;
}) {
  const t = getDictionary(locale);
  const prices = formatDualPrice(
    listing.price_amount,
    listing.price_currency,
    displayCurrency
  );
  const whatsappUrl = buildWhatsAppUrl(listing);

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-[#E6E0D6] bg-white shadow-2xs transition-all hover:shadow-md hover:border-[#C49A45]/60">
      {/* Crisp 16:10 Property Photo (Rightmove / OnTheMarket style) */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F3EFE8]">
        <Link href={`/properties/${listing.slug}`} className="block h-full w-full">
          <Image
            src={listing.cover_url}
            alt={listing.title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        </Link>

        {/* Single Clean Status Pill */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5">
          {listing.is_verified ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#0F294E]/95 border border-[#C49A45]/60 px-2.5 py-1 text-[11px] font-semibold text-white shadow-xs backdrop-blur-xs">
              <BadgeCheck className="size-3.5 text-[#D4AD58]" />
              {t.card.verifiedBadge}
            </span>
          ) : (
            <span className="inline-flex items-center rounded-full bg-slate-900/75 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-xs">
              {t.card.partnerBadge}
            </span>
          )}
          {listing.status === "under_offer" && (
            <span className="inline-flex items-center rounded-full bg-[#C49A45] px-2.5 py-1 text-[11px] font-bold text-white shadow-xs">
              {t.card.underOffer}
            </span>
          )}
        </div>

        <div className="absolute bottom-2.5 right-3">
          <span className="rounded-md bg-white/90 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-800 shadow-2xs">
            {listing.reference_code}
          </span>
        </div>
      </div>

      {/* Card Body — Price First (Rightmove Pattern) */}
      <div className="flex flex-1 flex-col justify-between p-5 gap-4">
        <div className="space-y-2">
          <div className="flex items-baseline justify-between gap-2">
            <div className="min-w-0">
              <span className="text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap">
                {prices.primary}
              </span>
              <span className="ml-1.5 text-xs font-medium text-slate-500 whitespace-nowrap">
                ({prices.secondary})
              </span>
            </div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 text-right shrink-0">
              {CATEGORY_LABELS[listing.category]}
            </span>
          </div>

          <Link
            href={`/properties/${listing.slug}`}
            className="block font-semibold text-sm sm:text-base leading-snug text-[#0F294E] group-hover:text-[#B68B36] transition-colors line-clamp-2"
          >
            {listing.title}
          </Link>

          <div className="flex items-center gap-1 text-xs text-slate-500">
            <MapPin className="size-3.5 text-slate-400 shrink-0" />
            <span>
              {listing.area_name}, {listing.location_name}
            </span>
          </div>

          {/* Clean Spec Row */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-xs text-slate-600">
            {listing.land_area_sqm && (
              <span className="inline-flex items-center gap-1">
                <Maximize2 className="size-3.5 text-slate-400" />
                {listing.land_area_sqm.toLocaleString()} m²
              </span>
            )}
            {listing.bedrooms && (
              <span className="inline-flex items-center gap-1">
                <BedDouble className="size-3.5 text-slate-400" />
                {listing.bedrooms} {t.card.beds}
              </span>
            )}
            {listing.lease_years_remaining && (
              <span className="inline-flex items-center gap-1">
                <CalendarClock className="size-3.5 text-slate-400" />
                {listing.lease_years_remaining} {t.card.yrs}
              </span>
            )}
          </div>
        </div>

        {/* Clean Footer */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
          <Link
            href={`/properties/${listing.slug}`}
            className="text-xs font-semibold text-[#0F294E] hover:text-[#B68B36] transition-colors"
          >
            {t.card.viewProperty}
          </Link>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#25D366] hover:bg-[#1ebe5d] px-3 py-1.5 text-xs font-semibold text-white transition-colors"
          >
            <MessageCircle className="size-3.5 fill-white" />
            {t.card.whatsapp}
          </a>
        </div>
      </div>
    </article>
  );
}
