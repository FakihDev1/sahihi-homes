export type CurrencyCode = "TZS" | "USD";

export interface Listing {
  id: string;
  slug: string;
  reference_code: string;
  title: string;
  description?: string;
  category: "land" | "villa" | "residential" | "commercial";
  status: string;
  is_verified: boolean;
  price_amount: number;
  price_currency: CurrencyCode;
  price_usd: number;
  area_name: string;
  location_name: string;
  land_area_sqm: number | null;
  bedrooms: number | null;
  lease_years_remaining: number | null;
  lat: number;
  lng: number;
  cover_url: string;
  contact_whatsapp: string;
  features?: string[];
  verified_documents?: string[];
}

export const CATEGORY_LABELS: Record<Listing["category"], string> = {
  land: "Land & Plots",
  villa: "Villas",
  residential: "Homes",
  commercial: "Commercial",
};

const FX_TZS_PER_USD = 2450;

export function formatPrice(
  amount: number,
  currency: CurrencyCode,
  display: CurrencyCode
): string {
  let value = amount;
  if (currency !== display) {
    value =
      display === "TZS"
        ? Math.round(amount * FX_TZS_PER_USD)
        : Math.round(amount / FX_TZS_PER_USD);
  }
  if (display === "USD") return `$${value.toLocaleString("en-US")}`;
  if (value >= 1_000_000) {
    const m = value / 1_000_000;
    return `TZS ${m >= 100 ? Math.round(m) : m.toFixed(m % 1 === 0 ? 0 : 1)}M`;
  }
  return `TZS ${value.toLocaleString("en-US")}`;
}
