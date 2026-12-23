export type AppRole = "buyer" | "seller" | "broker" | "auditor" | "admin";
export type PropertyCategory = "land" | "villa" | "residential" | "commercial";
export type ListingPurpose = "sale" | "rent" | "lease";
export type ListingTier = "direct_verified" | "partner_marketplace";

export type ListingStatus =
  | "draft"
  | "pending_payment"
  | "pending_review"
  | "published"
  | "under_offer"
  | "sold"
  | "rented"
  | "archived"
  | "rejected";

export type VerificationStatus =
  | "unverified"
  | "pending"
  | "in_review"
  | "needs_info"
  | "audited"
  | "rejected";

export type TenureType =
  | "granted_right_of_occupancy"
  | "customary_right_of_occupancy"
  | "zanzibar_lease"
  | "leasehold"
  | "sublease"
  | "residential_licence"
  | "unregistered"
  | "other";

export type Zone = "unguja" | "pemba" | "mainland";
export type CurrencyCode = "TZS" | "USD";
export type DocumentType =
  | "title_deed"
  | "right_of_occupancy"
  | "survey_plan"
  | "sheha_letter"
  | "sale_agreement"
  | "zipa_approval"
  | "land_commission_approval"
  | "building_permit"
  | "zoning_certificate"
  | "tax_clearance"
  | "other";

export type IdentityDocumentType =
  | "zan_id"
  | "nida"
  | "passport"
  | "tin"
  | "brela_certificate"
  | "driving_licence";

export type GeoJSONPolygon = {
  type: "Polygon" | "MultiPolygon";
  coordinates: number[][][] | number[][][][];
};

export interface LocationNode {
  id: string;
  name: string;
  slug: string;
  kind: "country" | "zone" | "region" | "district" | "area";
  zone: Zone | null;
  lat: number;
  lng: number;
  is_featured: boolean;
  listing_count?: number;
  seo_title?: string;
  seo_description?: string;
}

export interface ListingMediaItem {
  id: string;
  kind:
    | "photo"
    | "hdr_photo"
    | "drone_photo"
    | "drone_video"
    | "video"
    | "tour_360"
    | "floor_plan";
  url: string;
  storage_path: string;
  alt_text: string;
  is_cover: boolean;
  is_professional: boolean;
}

export interface ListingSummary {
  id: string;
  slug: string;
  reference_code: string;
  title: string;
  category: PropertyCategory;
  purpose: ListingPurpose;
  tier: ListingTier;
  status: ListingStatus;
  verification_status: VerificationStatus;
  is_verified: boolean;
  price_amount: number;
  price_currency: CurrencyCode;
  price_usd: number;
  price_period: "total" | "month" | "year" | "night";
  is_price_negotiable: boolean;
  area_name: string;
  location_name: string;
  location_slug: string;
  zone: Zone;
  land_area_sqm: number | null;
  building_area_sqm: number | null;
  bedrooms: number | null;
  bathrooms: number | null;
  tenure: TenureType;
  lease_years_remaining: number | null;
  foreigner_eligible: boolean;
  lat: number;
  lng: number;
  boundary: GeoJSONPolygon | null;
  cover_url: string;
  contact_name: string;
  contact_whatsapp: string;
  contact_phone: string;
  lead_routing?: "direct_owner" | "sahihi_agent_desk";
  media_requested?: boolean;
  source_portal?: string;
  is_featured: boolean;
  boost_score: number;
  published_at: string;
  verified_at: string | null;
  features: string[];
}

export interface LandRecord {
  listing_id: string;
  title_deed_number: string | null;
  right_of_occupancy_number: string | null;
  sheha_letter_ref: string | null;
  shehia: string | null;
  survey_plan_ref: string | null;
  plot_number: string | null;
  block_number: string | null;
  land_use: string | null;
  ward: string | null;
  district: string | null;
  region: string | null;
  registered_owner_name: string | null;
  laris_parcel_id: string | null;
  zanlis_parcel_id: string | null;
  encumbrances: string | null;
  notes: string | null;
}

export interface ListingDocumentItem {
  id: string;
  listing_id: string;
  doc_type: DocumentType;
  file_name: string;
  storage_path: string;
  reference_number: string | null;
  issued_by: string | null;
  issued_on: string | null;
  review_status: "pending" | "accepted" | "rejected";
  reviewer_notes: string | null;
  created_at: string;
}

export interface ListingDetail extends ListingSummary {
  description: string;
  address_line: string | null;
  location_precision: "exact" | "approximate";
  zoning_type: string | null;
  lease_term_years: number | null;
  media: ListingMediaItem[];
  verified_documents: DocumentType[];
  organization?: {
    name: string;
    slug: string;
    logo_url?: string | null;
    is_verified_partner: boolean;
  } | null;
}

export interface AuditChecklist {
  title_deed: boolean;
  survey_plan: boolean;
  sheha_letter: boolean;
  site_visit: boolean;
  boundary_confirmed: boolean;
  seller_identity: boolean;
  media_shoot?: boolean;
}

export interface DuplicateLandSignal {
  listing_id: string;
  slug: string;
  title: string;
  status: ListingStatus;
  matched_on: "title_deed_number" | "survey_plan_ref";
}

export interface VerificationQueueItem {
  id: string;
  listing_id: string;
  status: VerificationStatus;
  submitted_at: string;
  assigned_to: string | null;
  checklist: AuditChecklist;
  decision_notes: string | null;
  decided_at: string | null;
  listing: ListingDetail;
  land_record: LandRecord;
  documents: ListingDocumentItem[];
  seller_kyc: {
    document_type: IdentityDocumentType;
    document_number: string;
    full_name: string;
    verified: boolean;
  };
  duplicate_signals: DuplicateLandSignal[];
}

export interface SearchFilters {
  category?: PropertyCategory;
  purpose?: ListingPurpose;
  location?: string;
  zone?: Zone;
  tier?: ListingTier;
  verifiedOnly?: boolean;
  utilitiesOnly?: boolean;
  foreignerEligible?: boolean;
  tenure?: TenureType;
  minPriceUsd?: number;
  maxPriceUsd?: number;
  minLeaseYears?: number;
  minBedrooms?: number;
  q?: string;
  sort?: "relevance" | "newest" | "price_asc" | "price_desc";
}

export type OfferStatus = "pending" | "accepted" | "rejected" | "withdrawn";
export type MilestoneStatus = "upcoming" | "in_progress" | "completed";

export interface PropertyOffer {
  id: string;
  property_id: string;
  property_title: string;
  property_ref: string;
  property_slug: string;
  property_area: string;
  buyer_id: string | null;
  buyer_name: string;
  buyer_email: string | null;
  buyer_phone: string | null;
  buyer_kyc_ref: string | null;
  offer_amount: number;
  offer_currency: CurrencyCode;
  offer_usd: number;
  deposit_percent: number;
  financing_type: "cash" | "mortgage" | "installment";
  terms_summary: string;
  status: OfferStatus;
  created_at: string;
}

export interface TransferHandoff {
  id: string;
  property_id: string;
  accepted_offer_id: string;
  handler_agency: string;
  handler_reference: string;
  packet_storage_path: string;
  bundled_documents: string[];
  dispatched_at: string;
}

export interface TransactionMilestone {
  id: string;
  property_id: string;
  accepted_offer_id: string;
  step_name: string;
  step_order: number;
  status: MilestoneStatus;
  notes: string;
  updated_at: string;
}

export interface PropertyTransactionOverview {
  property: ListingSummary;
  accepted_offer: PropertyOffer;
  handoff: TransferHandoff;
  milestones: TransactionMilestone[];
}
