import type {
  CurrencyCode,
  DocumentType,
  ListingSummary,
  PropertyCategory,
  TenureType,
  VerificationStatus,
} from "./types";

export const FX_TZS_PER_USD = 2450;
export const VERIFIED_PACKAGE_PRICE_TZS = 200_000;
export const VERIFIED_PACKAGE_PRICE_USD = Math.round(
  VERIFIED_PACKAGE_PRICE_TZS / FX_TZS_PER_USD
);

export function convertCurrency(
  amount: number,
  from: CurrencyCode,
  to: CurrencyCode
): number {
  if (from === to) return amount;
  if (from === "USD" && to === "TZS") return Math.round(amount * FX_TZS_PER_USD);
  return Math.round(amount / FX_TZS_PER_USD);
}

export function formatMoney(
  amount: number,
  currency: CurrencyCode,
  options?: { compact?: boolean }
): string {
  if (currency === "TZS") {
    if (options?.compact && amount >= 1_000_000_000) {
      const billions = amount / 1_000_000_000;
      const formatted = billions.toFixed(billions >= 10 ? 1 : 2).replace(/\.?0+$/, "");
      return `TZS ${formatted}B`;
    }
    if (options?.compact && amount >= 1_000_000) {
      const millions = amount / 1_000_000;
      const formatted =
        millions >= 100
          ? Math.round(millions).toLocaleString("en-TZ")
          : millions.toFixed(millions % 1 === 0 ? 0 : 1);
      return `TZS ${formatted}M`;
    }
    return `TZS ${Math.round(amount).toLocaleString("en-TZ")}`;
  }

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDualPrice(
  amount: number,
  currency: CurrencyCode,
  preferred: CurrencyCode = currency
): { primary: string; secondary: string } {
  const primaryAmount = convertCurrency(amount, currency, preferred);
  const otherCurrency: CurrencyCode = preferred === "TZS" ? "USD" : "TZS";
  const secondaryAmount = convertCurrency(amount, currency, otherCurrency);

  return {
    primary: formatMoney(primaryAmount, preferred, {
      compact: preferred === "TZS" && primaryAmount >= 10_000_000,
    }),
    secondary: formatMoney(secondaryAmount, otherCurrency, {
      compact: otherCurrency === "TZS" && secondaryAmount >= 10_000_000,
    }),
  };
}

export const SAHIHI_AGENT_DESK_WHATSAPP = "+255777123456";

export function buildWhatsAppUrl(
  listing: Pick<
    ListingSummary,
    | "title"
    | "reference_code"
    | "slug"
    | "contact_whatsapp"
    | "area_name"
    | "is_verified"
    | "lead_routing"
  >,
  customMessage?: string
): string {
  // Middleman / Agent Lead Routing: external & partner-fed listings route buyers
  // directly to your Sahihi Agent Desk so you manage the viewing & co-broking split.
  const targetPhone =
    listing.lead_routing === "sahihi_agent_desk"
      ? SAHIHI_AGENT_DESK_WHATSAPP
      : listing.contact_whatsapp || SAHIHI_AGENT_DESK_WHATSAPP;
  const digits = targetPhone.replace(/[^0-9]/g, "");
  const trustTag = listing.is_verified
    ? "Sahihi Direct Verified"
    : "Sahihi Agent Desk";
  const text =
    customMessage ??
    `Assalam Alaikum / Habari! Nimeona ${listing.title} (${listing.reference_code}, ${trustTag}) iliyopo ${listing.area_name} kupitia Sahihi Homes. Naomba taarifa zaidi na utaratibu wa kuona eneo / hati.`;
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

export const CATEGORY_LABELS: Record<PropertyCategory, string> = {
  land: "Land & Plots",
  villa: "Villas & Coastal",
  residential: "Residential Homes",
  commercial: "Commercial & Hospitality",
};

export const TENURE_LABELS: Record<TenureType, string> = {
  zanzibar_lease: "Zanzibar Gov. Lease (up to 99 yrs)",
  granted_right_of_occupancy: "Mainland Granted Right of Occupancy (CRO)",
  customary_right_of_occupancy: "Customary Right of Occupancy (CCRO)",
  leasehold: "Registered Leasehold",
  sublease: "ZIPA / Condominium Sub-Lease",
  residential_licence: "Residential Licence",
  unregistered: "Unregistered / Sheha Transfer",
  other: "Other Tenure",
};

export const DOCUMENT_LABELS: Record<DocumentType, string> = {
  title_deed: "Certificate of Title / CRO",
  right_of_occupancy: "Right of Occupancy Offer",
  survey_plan: "Registered Survey Plan & Beacons",
  sheha_letter: "Official Sheha Verification Letter",
  sale_agreement: "Advocate-Witnessed Sale Agreement",
  zipa_approval: "ZIPA Investment Certificate",
  land_commission_approval: "Commission for Lands Transfer Consent",
  building_permit: "Municipal / STCDA Building Permit",
  zoning_certificate: "Town Planning Zoning Clearance",
  tax_clearance: "TRA / ZRA Land Rent Clearance",
  other: "Supporting Legal Document",
};

export const VERIFICATION_BADGE_META: Record<
  VerificationStatus,
  { label: string; tone: "emerald" | "amber" | "slate" | "rose"; description: string }
> = {
  audited: {
    label: "Direct Verified",
    tone: "emerald",
    description:
      "Title deed, survey plan beacons, Sheha letter, and seller Zan ID / NIDA audited by Sahihi Homes.",
  },
  in_review: {
    label: "Audit in Progress",
    tone: "amber",
    description:
      "Assigned to a Sahihi verification auditor for document & parcel inspection.",
  },
  pending: {
    label: "Audit Queued (Paid)",
    tone: "amber",
    description:
      "Documents received; waiting for a Sahihi auditor to start the check.",
  },
  needs_info: {
    label: "Additional Docs Requested",
    tone: "amber",
    description:
      "Auditor requested additional survey or title clarification from seller.",
  },
  unverified: {
    label: "Partner Marketplace",
    tone: "slate",
    description:
      "Open partner broker/owner listing. Request a Sahihi Concierge Audit before transacting.",
  },
  rejected: {
    label: "Verification Declined",
    tone: "rose",
    description:
      "Failed document or boundary verification checks and removed from verified inventory.",
  },
};
