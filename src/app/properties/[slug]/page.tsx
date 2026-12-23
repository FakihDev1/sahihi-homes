import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  BadgeCheck,
  BedDouble,
  CalendarClock,
  CheckCircle2,
  Compass,
  FileCheck2,
  MapPin,
  Maximize2,
  MessageCircle,
  Phone,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { MakeOfferDialog } from "@/components/make-offer-dialog";
import { PropertyMap } from "@/components/property-map";
import { TransactionTracker } from "@/components/transaction-tracker";
import { Button } from "@/components/ui/button";
import {
  buildWhatsAppUrl,
  CATEGORY_LABELS,
  DOCUMENT_LABELS,
  formatDualPrice,
  TENURE_LABELS,
  VERIFICATION_BADGE_META,
} from "@/lib/format";
import { getSessionUser } from "@/lib/auth";
import {
  getListingBySlug,
  getTransactionByPropertyId,
} from "@/lib/repository";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const listing = await getListingBySlug(slug);
  if (!listing) {
    return { title: "Property Not Found" };
  }
  const prices = formatDualPrice(
    listing.price_amount,
    listing.price_currency,
    listing.price_currency
  );
  return {
    title: `${listing.title} — ${prices.primary} (${listing.area_name})`,
    description: `${
      listing.is_verified ? "Direct Verified by Sahihi Homes. " : ""
    }${listing.description.slice(0, 155)}`,
    openGraph: {
      title: listing.title,
      description: listing.description.slice(0, 160),
      images: [{ url: listing.cover_url }],
    },
  };
}

export default function PropertyDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 space-y-6">
          <div className="h-96 rounded-2xl bg-slate-200/70 animate-pulse" />
          <div className="h-64 rounded-2xl bg-slate-200/70 animate-pulse" />
        </div>
      }
    >
      <PropertyDetailContent params={params} />
    </Suspense>
  );
}

async function PropertyDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const listing = await getListingBySlug(slug);

  if (!listing) {
    notFound();
  }

  const sessionUser = await getSessionUser();
  const transaction = sessionUser
    ? await getTransactionByPropertyId(listing.id)
    : null;

  const prices = formatDualPrice(
    listing.price_amount,
    listing.price_currency,
    listing.price_currency
  );
  const whatsappUrl = buildWhatsAppUrl(listing);
  const badgeMeta = VERIFICATION_BADGE_META[listing.verification_status];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    name: listing.title,
    description: listing.description,
    identifier: listing.reference_code,
    url: `https://sahihihomes.co.tz/properties/${listing.slug}`,
    image: listing.media.map((m) => m.url),
    offers: {
      "@type": "Offer",
      price: listing.price_amount,
      priceCurrency: listing.price_currency,
      availability: "https://schema.org/InStock",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: listing.lat,
      longitude: listing.lng,
    },
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 space-y-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      {/* Breadcrumb Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-emerald-800"
        >
          <ArrowLeft className="size-3.5" />
          Back to Search &amp; Discovery
        </Link>
        <div className="flex items-center gap-2 text-xs">
          <span className="rounded-md bg-slate-200/80 px-2.5 py-1 font-mono font-semibold text-slate-800">
            Ref: {listing.reference_code}
          </span>
          <span className="rounded-md bg-emerald-50 border border-emerald-200 px-2.5 py-1 font-medium text-emerald-900">
            {CATEGORY_LABELS[listing.category]}
          </span>
        </div>
      </div>

      {/* Hero Media Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 relative aspect-[16/10] overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
          <Image
            src={listing.cover_url}
            alt={listing.title}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 66vw"
            className="object-cover"
          />
          <div className="absolute top-4 left-4 flex flex-wrap gap-2">
            {listing.is_verified ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-950/95 px-3.5 py-1.5 text-xs font-semibold text-white shadow-md">
                <BadgeCheck className="size-4 text-amber-400" />
                Direct Verified by Sahihi Auditors
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-900/90 px-3.5 py-1.5 text-xs font-semibold text-white">
                <ShieldAlert className="size-4 text-amber-300" />
                Partner Marketplace Listing
              </span>
            )}
            {listing.foreigner_eligible && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-3 py-1.5 text-xs font-bold text-slate-950">
                <Sparkles className="size-3.5" />
                ZIPA / Foreign Investor Eligible
              </span>
            )}
          </div>
        </div>

        {/* Right Column: Concierge Conversion & Trust Summary */}
        <div className="lg:col-span-4 flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
          <div className="space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-800">
              <MapPin className="size-4 shrink-0" />
              <span>
                {listing.area_name}, {listing.location_name} (
                {listing.zone === "mainland" ? "Mainland Tanzania" : "Zanzibar"})
              </span>
            </div>

            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 leading-snug">
              {listing.title}
            </h1>

            <div className="pt-1 border-t border-slate-100">
              <div className="text-2xl sm:text-3xl font-bold text-slate-950">
                {prices.primary}
              </div>
              <div className="text-xs text-slate-500 mt-0.5">
                Equivalent: <strong>{prices.secondary}</strong>{" "}
                {listing.is_price_negotiable && "• Open to Offers"}
              </div>
            </div>

            {/* Key Specs Pills */}
            <div className="grid grid-cols-2 gap-2.5 pt-2">
              {listing.land_area_sqm && (
                <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-2.5">
                  <div className="text-[11px] text-slate-500 flex items-center gap-1">
                    <Maximize2 className="size-3" /> Land Parcel Area
                  </div>
                  <div className="font-bold text-sm text-slate-900">
                    {listing.land_area_sqm.toLocaleString()} m²
                  </div>
                </div>
              )}
              {listing.building_area_sqm && (
                <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-2.5">
                  <div className="text-[11px] text-slate-500 flex items-center gap-1">
                    <Maximize2 className="size-3" /> Built Area
                  </div>
                  <div className="font-bold text-sm text-slate-900">
                    {listing.building_area_sqm.toLocaleString()} m²
                  </div>
                </div>
              )}
              {listing.bedrooms && (
                <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-2.5">
                  <div className="text-[11px] text-slate-500 flex items-center gap-1">
                    <BedDouble className="size-3" /> Bedrooms / Baths
                  </div>
                  <div className="font-bold text-sm text-slate-900">
                    {listing.bedrooms} BD / {listing.bathrooms ?? 0} BA
                  </div>
                </div>
              )}
              {listing.lease_years_remaining && (
                <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-2.5">
                  <div className="text-[11px] text-slate-500 flex items-center gap-1">
                    <CalendarClock className="size-3" /> Unexpired Term
                  </div>
                  <div className="font-bold text-sm text-slate-900">
                    {listing.lease_years_remaining} Years Left
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Direct WhatsApp Conversion CTA */}
          <div className="space-y-2.5 pt-3 border-t border-slate-100">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] hover:bg-[#1ebe5d] px-4 py-3 text-sm font-bold text-white shadow-sm transition-colors"
            >
              <MessageCircle className="size-4 fill-white" />
              Chat on WhatsApp ({listing.contact_name})
            </a>

            <MakeOfferDialog
              propertyId={listing.id}
              propertyTitle={listing.title}
              askingAmount={listing.price_amount}
              askingCurrency={listing.price_currency}
            />

            <a
              href={`tel:${listing.contact_phone.replace(/\s+/g, "")}`}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 px-4 py-2.5 text-xs font-semibold text-slate-800 transition-colors"
            >
              <Phone className="size-3.5 text-emerald-700" />
              Call Concierge: {listing.contact_phone}
            </a>

            {!listing.is_verified && (
              <Button
                variant="outline"
                size="sm"
                className="w-full border-amber-300 bg-amber-50/70 text-amber-950 hover:bg-amber-100"
                render={<Link href="/sell" />}
              >
                Request 200,000 TZS Document &amp; Beacon Audit
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Live Transaction Progress Tracker (shown when an offer is accepted) */}
      {transaction && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-lg text-slate-900">
              Live Title Transfer &amp; Registry Tracker
            </h2>
            <Link
              href="/seller"
              className="text-xs font-semibold text-teal-800 hover:underline"
            >
              Open Seller Portal →
            </Link>
          </div>
          <TransactionTracker transaction={transaction} />
        </section>
      )}

      {/* Main Details + Verification Dossier */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-6">
          {/* Verification Audit Dossier Box */}
          <div
            className={`rounded-2xl border p-6 space-y-4 ${
              listing.is_verified
                ? "border-emerald-300 bg-emerald-50/50"
                : "border-amber-300 bg-amber-50/40"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {listing.is_verified ? (
                  <ShieldCheck className="size-5 text-emerald-800" />
                ) : (
                  <ShieldAlert className="size-5 text-amber-700" />
                )}
                <h2 className="font-bold text-base text-slate-900">
                  Sahihi Legal &amp; Spatial Audit Dossier — {badgeMeta.label}
                </h2>
              </div>
              {listing.verified_at && (
                <span className="text-xs text-emerald-800 font-medium">
                  Audited on{" "}
                  {new Date(listing.verified_at).toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
              )}
            </div>

            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              {badgeMeta.description}
            </p>

            {listing.verified_documents.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                {listing.verified_documents.map((docType) => (
                  <div
                    key={docType}
                    className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-emerald-950 shadow-2xs"
                  >
                    <FileCheck2 className="size-4 text-emerald-700 shrink-0" />
                    <span>{DOCUMENT_LABELS[docType]}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-xs text-amber-900 font-medium">
                No legal documents have been audited by Sahihi Homes yet. Ask our
                concierge team to run a Title Deed, Survey Plan &amp; Sheha
                Letter check before paying any deposit.
              </div>
            )}
          </div>

          {/* Property Overview */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
            <h2 className="font-bold text-lg text-slate-900">
              Property &amp; Tenure Overview
            </h2>
            <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
              {listing.description}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-slate-100 text-xs">
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-500">Tenure Classification:</span>
                <span className="font-semibold text-slate-900">
                  {TENURE_LABELS[listing.tenure]}
                </span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-500">Zoning Designation:</span>
                <span className="font-semibold text-slate-900 capitalize">
                  {listing.zoning_type ?? "Residential / Mixed"}
                </span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-500">Coordinate Precision:</span>
                <span className="font-semibold text-slate-900 capitalize">
                  {listing.location_precision} (WGS84 / PostGIS)
                </span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-500">Foreign Buyer (ZIPA/TIC):</span>
                <span className="font-semibold text-slate-900">
                  {listing.foreigner_eligible
                    ? "Eligible (ZIPA / Condominium / Diaspora)"
                    : "Citizen Tenure (Diaspora Card, Local Co. or JV)"}
                </span>
              </div>
            </div>

            {/* Contextual Foreign & Diaspora Buyer Pathway Callout */}
            <div className="rounded-xl border border-[#C49A45]/35 bg-[#FEF7E6]/60 p-4 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#0F294E]">
                  Foreign &amp; Diaspora Buyer Eligibility
                </span>
                <Link
                  href="/foreign-buyers"
                  className="text-xs font-semibold text-[#9F792C] hover:underline"
                >
                  Read Legal Pathways →
                </Link>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">
                {listing.foreigner_eligible
                  ? "Suitable for foreign buyers via the Zanzibar Condominium Act (ZIPA 99-yr renewable lease, residency permit eligible at $100k+), Tanzania Diaspora Card, or a locally registered company."
                  : "Held under standard local tenure. Non-citizens typically acquire via Tanzania Diaspora Status/Card, a locally registered company, Joint Venture (JV), or approved long-term sub-lease."}
              </p>
            </div>

            {listing.features.length > 0 && (
              <div className="pt-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
                  Audited Features &amp; Infrastructure
                </h3>
                <div className="flex flex-wrap gap-2">
                  {listing.features.map((feat) => (
                    <span
                      key={feat}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-800"
                    >
                      <CheckCircle2 className="size-3.5 text-emerald-700" />
                      {feat}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: PostGIS Parcel Map */}
        <div className="lg:col-span-4 space-y-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                <Compass className="size-4 text-emerald-700" />
                PostGIS Survey Boundary
              </div>
              <span className="font-mono text-[11px] text-slate-500">
                {listing.lat.toFixed(4)}, {listing.lng.toFixed(4)}
              </span>
            </div>
            <PropertyMap
              listings={[listing]}
              center={[listing.lat, listing.lng]}
              zoom={16}
              heightClassName="h-[320px]"
            />
            <p className="text-[11px] text-slate-500 leading-relaxed">
              {listing.boundary
                ? "Green polygon shows the surveyed parcel boundary stored in PostGIS (GEOGRAPHY MULTIPOLYGON, SRID 4326)."
                : "Approximate village pin shown. Upgrade to Direct Verified for GPS beacon boundary mapping."}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
