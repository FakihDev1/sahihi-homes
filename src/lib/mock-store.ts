import { FX_TZS_PER_USD } from "./format";
import type {
  AuditChecklist,
  CurrencyCode,
  DocumentType,
  DuplicateLandSignal,
  GeoJSONPolygon,
  IdentityDocumentType,
  LandRecord,
  ListingDetail,
  ListingDocumentItem,
  ListingSummary,
  LocationNode,
  PropertyCategory,
  SearchFilters,
  TenureType,
  TransactionMilestone,
  TransferHandoff,
  PropertyOffer,
  PropertyTransactionOverview,
  VerificationQueueItem,
  VerificationStatus,
} from "./types";

export const SEED_LOCATIONS: LocationNode[] = [
  {
    id: "loc-paje",
    name: "Paje",
    slug: "paje",
    kind: "area",
    zone: "unguja",
    lat: -6.265,
    lng: 39.535,
    is_featured: true,
    seo_title: "Verified Beachfront Land & Villas in Paje, Zanzibar",
    seo_description:
      "Audited beachfront plots, kite-coast villas, and commercial hospitality parcels in Paje with verified Sheha letters and survey plans.",
  },
  {
    id: "loc-nungwi",
    name: "Nungwi",
    slug: "nungwi",
    kind: "area",
    zone: "unguja",
    lat: -5.726,
    lng: 39.297,
    is_featured: true,
    seo_title: "Verified Luxury Villas & Plots in Nungwi, Zanzibar",
    seo_description:
      "Audited sunset villas, resort land parcels, and ZIPA-eligible residences in Nungwi, North Unguja.",
  },
  {
    id: "loc-stone-town",
    name: "Stone Town",
    slug: "stone-town",
    kind: "area",
    zone: "unguja",
    lat: -6.163,
    lng: 39.188,
    is_featured: true,
    seo_title: "Verified Heritage Houses & Commercial Property in Stone Town",
    seo_description:
      "STCDA-compliant merchant houses, boutique hotels, and commercial buildings in Stone Town, Zanzibar.",
  },
  {
    id: "loc-jambiani",
    name: "Jambiani",
    slug: "jambiani",
    kind: "area",
    zone: "unguja",
    lat: -6.317,
    lng: 39.548,
    is_featured: true,
    seo_title: "Verified Coastal Plots & Villas in Jambiani, Zanzibar",
    seo_description:
      "Oceanfront coral cliff plots and barefoot luxury villas in Jambiani audited by Sahihi Homes.",
  },
  {
    id: "loc-fumba",
    name: "Fumba",
    slug: "fumba",
    kind: "area",
    zone: "unguja",
    lat: -6.31,
    lng: 39.29,
    is_featured: true,
    seo_title: "ZIPA Eligible Villas & Apartments in Fumba Peninsula",
    seo_description:
      "Master-planned coastal townhouses, eco-villas, and investment apartments in Fumba, Zanzibar.",
  },
  {
    id: "loc-kendwa",
    name: "Kendwa",
    slug: "kendwa",
    kind: "area",
    zone: "unguja",
    lat: -5.752,
    lng: 39.293,
    is_featured: false,
  },
  {
    id: "loc-matemwe",
    name: "Matemwe",
    slug: "matemwe",
    kind: "area",
    zone: "unguja",
    lat: -5.868,
    lng: 39.348,
    is_featured: false,
  },
  {
    id: "loc-kiwengwa",
    name: "Kiwengwa",
    slug: "kiwengwa",
    kind: "area",
    zone: "unguja",
    lat: -5.99,
    lng: 39.38,
    is_featured: false,
  },
  {
    id: "loc-bwejuu",
    name: "Bwejuu",
    slug: "bwejuu",
    kind: "area",
    zone: "unguja",
    lat: -6.235,
    lng: 39.532,
    is_featured: false,
  },
  {
    id: "loc-kizimkazi",
    name: "Kizimkazi",
    slug: "kizimkazi",
    kind: "area",
    zone: "unguja",
    lat: -6.434,
    lng: 39.466,
    is_featured: true,
    seo_title: "Verified Coastal Plots & Villas in Kizimkazi, Zanzibar",
    seo_description:
      "Audited oceanfront and village parcels in Kizimkazi Dimbani & Mkunguni with Sheha letters and survey plans.",
  },
  {
    id: "loc-makunduchi",
    name: "Makunduchi",
    slug: "makunduchi",
    kind: "area",
    zone: "unguja",
    lat: -6.417,
    lng: 39.546,
    is_featured: false,
  },
  {
    id: "loc-fuoni",
    name: "Fuoni",
    slug: "fuoni",
    kind: "area",
    zone: "unguja",
    lat: -6.208,
    lng: 39.245,
    is_featured: true,
    seo_title: "Residential Plots & Family Homes in Fuoni, Zanzibar",
    seo_description:
      "Verified residential land and family homes in Fuoni, Unguja with Sheha letters and ZanLIS title checks.",
  },
  {
    id: "loc-tunguu",
    name: "Tunguu",
    slug: "tunguu",
    kind: "area",
    zone: "unguja",
    lat: -6.224,
    lng: 39.322,
    is_featured: true,
  },
  {
    id: "loc-kiembe-samaki",
    name: "Kiembe Samaki",
    slug: "kiembe-samaki",
    kind: "area",
    zone: "unguja",
    lat: -6.212,
    lng: 39.218,
    is_featured: true,
  },
  {
    id: "loc-chukwani",
    name: "Chukwani",
    slug: "chukwani",
    kind: "area",
    zone: "unguja",
    lat: -6.235,
    lng: 39.208,
    is_featured: false,
  },
  {
    id: "loc-mbweni",
    name: "Mbweni",
    slug: "mbweni",
    kind: "area",
    zone: "unguja",
    lat: -6.221,
    lng: 39.205,
    is_featured: false,
  },
  {
    id: "loc-bububu",
    name: "Bububu",
    slug: "bububu",
    kind: "area",
    zone: "unguja",
    lat: -6.105,
    lng: 39.222,
    is_featured: false,
  },
  {
    id: "loc-pemba",
    name: "Pemba",
    slug: "pemba",
    kind: "region",
    zone: "pemba",
    lat: -5.2,
    lng: 39.76,
    is_featured: false,
  },
];

interface InternalListingRecord {
  ownerId?: string;
  detail: ListingDetail;
  landRecord: LandRecord;
  documents: ListingDocumentItem[];
  sellerKyc: {
    document_type: IdentityDocumentType;
    document_number: string;
    full_name: string;
    verified: boolean;
  };
  verificationRequestId?: string;
  checklist: AuditChecklist;
  decisionNotes: string | null;
  decidedAt: string | null;
  assignedTo: string | null;
}

const INITIAL_RECORDS: InternalListingRecord[] = [
  {
    detail: {
      id: "11111111-1111-4111-8111-111111111101",
      slug: "paje-first-row-beachfront-parcel-2400sqm",
      reference_code: "SH-ZNZ001",
      title: "Paje First-Row Oceanfront Parcel (2,400 m²) — ZIPA Eligible",
      description:
        "Rare first-row white-sand beachfront plot in Paje Kihesa, South-East Unguja. All 6 concrete survey beacons physically verified on-site by the Sahihi Homes survey team against the Commission for Lands registered survey plan (SP/UNG/SOUTH/4412). Includes official Sheha introduction letter with zero boundary disputes, direct coral-graded road access off the Paje–Jambiani trunk road, three-phase TANESCO transformer within 120m, and freshwater borehole clearance. Ideal for a boutique eco-resort or signature beachfront villa compound.",
      category: "land",
      purpose: "sale",
      tier: "direct_verified",
      status: "published",
      verification_status: "audited",
      is_verified: true,
      price_amount: 441_000_000,
      price_currency: "TZS",
      price_usd: 180_000,
      price_period: "total",
      is_price_negotiable: true,
      area_name: "Paje Kihesa",
      location_name: "Paje",
      location_slug: "paje",
      zone: "unguja",
      address_line: "First-Row Beachfront, Paje South",
      location_precision: "exact",
      land_area_sqm: 2400,
      building_area_sqm: null,
      bedrooms: null,
      bathrooms: null,
      zoning_type: "tourism",
      tenure: "zanzibar_lease",
      lease_term_years: 99,
      lease_years_remaining: 94,
      foreigner_eligible: true,
      lat: -6.2662,
      lng: 39.5358,
      boundary: {
        type: "Polygon",
        coordinates: [
          [
            [39.5354, -6.2659],
            [39.5362, -6.2659],
            [39.5362, -6.2665],
            [39.5354, -6.2665],
            [39.5354, -6.2659],
          ],
        ],
      },
      cover_url:
        "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1400&q=80",
      contact_name: "Sahihi Concierge Desk (Zanzibar)",
      contact_whatsapp: "+255777123456",
      contact_phone: "+255 777 123 456",
      is_featured: true,
      boost_score: 120,
      published_at: "2026-11-10T09:30:00Z",
      verified_at: "2026-11-10T09:15:00Z",
      features: [
        "Direct White-Sand Beachfront (42m frontage)",
        "Survey Beacons Physically Verified",
        "Official Sheha Letter Audited",
        "ZIPA Foreign Investor Eligible",
        "4K Drone Orthomosaic & HDR Media",
        "TANESCO 3-Phase Power at Boundary",
      ],
      media: [
        {
          id: "m-101",
          kind: "drone_photo",
          url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1400&q=80",
          storage_path: "listing-media/11111111-1111-4111-8111-111111111101/drone-cover.webp",
          alt_text: "4K Drone aerial view of Paje beachfront plot boundary",
          is_cover: true,
          is_professional: true,
        },
        {
          id: "m-102",
          kind: "hdr_photo",
          url: "https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80",
          storage_path: "listing-media/11111111-1111-4111-8111-111111111101/coastline.webp",
          alt_text: "Turquoise lagoon outlook from parcel eastern beacon",
          is_cover: false,
          is_professional: true,
        },
      ],
      verified_documents: [
        "title_deed",
        "survey_plan",
        "sheha_letter",
        "zoning_certificate",
      ],
      organization: {
        name: "Sahihi Direct Concierge",
        slug: "sahihi-direct",
        is_verified_partner: true,
      },
    },
    landRecord: {
      listing_id: "11111111-1111-4111-8111-111111111101",
      title_deed_number: "ZNZ-CL-2021-08841",
      right_of_occupancy_number: "CRO/ZNZ/2021/8841",
      sheha_letter_ref: "SH/PAJE/2026/114",
      shehia: "Paje Kihesa",
      survey_plan_ref: "SP/UNG/SOUTH/4412",
      plot_number: "Plot 18",
      block_number: "Block C",
      land_use: "Tourism & Hospitality",
      ward: "Paje",
      district: "Kusini",
      region: "Unguja South",
      registered_owner_name: "Salim M. Abdalla",
      laris_parcel_id: null,
      zanlis_parcel_id: "ZANLIS-UNG-4412-18",
      encumbrances: "None — ZRA land rent cleared through Dec 2026",
      notes: "All 6 corner beacons inspected with differential GPS.",
    },
    documents: [
      {
        id: "doc-101",
        listing_id: "11111111-1111-4111-8111-111111111101",
        doc_type: "title_deed",
        file_name: "ZNZ-CL-2021-08841-Lease-Deed.pdf",
        storage_path: "listing-documents/11111111/title_deed.pdf",
        reference_number: "ZNZ-CL-2021-08841",
        issued_by: "Zanzibar Commission for Lands",
        issued_on: "2021-06-14",
        review_status: "accepted",
        reviewer_notes: "Cross-checked against Commission registry.",
        created_at: "2026-11-08T11:00:00Z",
      },
      {
        id: "doc-102",
        listing_id: "11111111-1111-4111-8111-111111111101",
        doc_type: "sheha_letter",
        file_name: "Sheha-Letter-Paje-Kihesa-114.pdf",
        storage_path: "listing-documents/11111111/sheha_letter.pdf",
        reference_number: "SH/PAJE/2026/114",
        issued_by: "Afisi ya Sheha — Shehia ya Paje",
        issued_on: "2026-10-29",
        review_status: "accepted",
        reviewer_notes: "Confirmed directly with Sheha office in Paje.",
        created_at: "2026-11-08T11:05:00Z",
      },
      {
        id: "doc-103",
        listing_id: "11111111-1111-4111-8111-111111111101",
        doc_type: "survey_plan",
        file_name: "Registered-Survey-Plan-SP-UNG-SOUTH-4412.pdf",
        storage_path: "listing-documents/11111111/survey_plan.pdf",
        reference_number: "SP/UNG/SOUTH/4412",
        issued_by: "Department of Surveys & Mapping, Zanzibar",
        issued_on: "2021-04-02",
        review_status: "accepted",
        reviewer_notes: "Boundary coordinates match GPS walk within 0.3m.",
        created_at: "2026-11-08T11:10:00Z",
      },
    ],
    sellerKyc: {
      document_type: "zan_id",
      document_number: "ZAN-884120931",
      full_name: "Salim M. Abdalla",
      verified: true,
    },
    verificationRequestId: "vr-101",
    checklist: {
      title_deed: true,
      survey_plan: true,
      sheha_letter: true,
      site_visit: true,
      boundary_confirmed: true,
      seller_identity: true,
      media_shoot: true,
    },
    decisionNotes:
      "Full field audit completed. Beacons, Sheha letter, and ZanLIS lease deed verified.",
    decidedAt: "2026-11-10T09:15:00Z",
    assignedTo: "Auditor Amina Bakari",
  },
  {
    detail: {
      id: "11111111-1111-4111-8111-111111111102",
      slug: "nungwi-coral-ridge-4br-infinity-villa",
      reference_code: "SH-ZNZ002",
      title: "Nungwi Coral Ridge 4-Bedroom Sunset Villa with Infinity Pool",
      description:
        "Architect-designed Swahili-modern coral stone villa set on a walled 1,150 m² tropical garden parcel 250m from Nungwi's west-facing sunset beach. Features a 14-meter saltwater infinity pool, 15kVA Victron solar-hybrid battery system, hand-carved Zanzibar teak doors, rooftop sunset lounge, and full ZIPA foreign buyer condominium/leasehold transfer clearance audited by Sahihi Homes.",
      category: "villa",
      purpose: "sale",
      tier: "direct_verified",
      status: "published",
      verification_status: "audited",
      is_verified: true,
      price_amount: 385_000,
      price_currency: "USD",
      price_usd: 385_000,
      price_period: "total",
      is_price_negotiable: false,
      area_name: "Nungwi Mnarani",
      location_name: "Nungwi",
      location_slug: "nungwi",
      zone: "unguja",
      address_line: "Coral Ridge Lane, Nungwi North",
      location_precision: "exact",
      land_area_sqm: 1150,
      building_area_sqm: 420,
      bedrooms: 4,
      bathrooms: 5,
      zoning_type: "residential",
      tenure: "zanzibar_lease",
      lease_term_years: 99,
      lease_years_remaining: 91,
      foreigner_eligible: true,
      lat: -5.7278,
      lng: 39.2984,
      boundary: {
        type: "Polygon",
        coordinates: [
          [
            [39.2981, -5.7275],
            [39.2987, -5.7275],
            [39.2987, -5.7281],
            [39.2981, -5.7281],
            [39.2981, -5.7275],
          ],
        ],
      },
      cover_url:
        "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1400&q=80",
      contact_name: "Sahihi Concierge Desk (Zanzibar)",
      contact_whatsapp: "+255777123456",
      contact_phone: "+255 777 123 456",
      is_featured: true,
      boost_score: 115,
      published_at: "2026-11-12T14:00:00Z",
      verified_at: "2026-11-12T13:30:00Z",
      features: [
        "14m Saltwater Infinity Pool",
        "15kVA Solar Hybrid + Lithium Bank",
        "HDR Photography & 360° Walkthrough",
        "ZIPA Foreign Buyer Approved",
        "Turnkey Hand-Crafted Furniture",
        "250m Walk to Nungwi Sunset Beach",
      ],
      media: [
        {
          id: "m-201",
          kind: "hdr_photo",
          url: "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1400&q=80",
          storage_path: "listing-media/11111111-1111-4111-8111-111111111102/villa-pool.webp",
          alt_text: "Nungwi Coral Ridge Villa pool & sunset terrace",
          is_cover: true,
          is_professional: true,
        },
        {
          id: "m-202",
          kind: "hdr_photo",
          url: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80",
          storage_path: "listing-media/11111111-1111-4111-8111-111111111102/villa-living.webp",
          alt_text: "Interior living pavilion with coral stone arches",
          is_cover: false,
          is_professional: true,
        },
      ],
      verified_documents: [
        "title_deed",
        "survey_plan",
        "sheha_letter",
        "building_permit",
        "zipa_approval",
      ],
      organization: {
        name: "Sahihi Direct Concierge",
        slug: "sahihi-direct",
        is_verified_partner: true,
      },
    },
    landRecord: {
      listing_id: "11111111-1111-4111-8111-111111111102",
      title_deed_number: "ZNZ-CL-2019-03190",
      right_of_occupancy_number: "CRO/ZNZ/2019/3190",
      sheha_letter_ref: "SH/NUNGWI/2026/042",
      shehia: "Nungwi Mnarani",
      survey_plan_ref: "SP/UNG/NORTH/1920",
      plot_number: "Plot 7",
      block_number: "Block A",
      land_use: "Residential Villa",
      ward: "Nungwi",
      district: "Kaskazini A",
      region: "Unguja North",
      registered_owner_name: "Bahari Ridge Villas Ltd",
      laris_parcel_id: null,
      zanlis_parcel_id: "ZANLIS-UNG-1920-07",
      encumbrances: "None",
      notes: "Building completion certificate & ZIPA approval verified.",
    },
    documents: [
      {
        id: "doc-201",
        listing_id: "11111111-1111-4111-8111-111111111102",
        doc_type: "title_deed",
        file_name: "ZNZ-CL-2019-03190-Deed.pdf",
        storage_path: "listing-documents/11111111-02/title_deed.pdf",
        reference_number: "ZNZ-CL-2019-03190",
        issued_by: "Zanzibar Commission for Lands",
        issued_on: "2019-08-21",
        review_status: "accepted",
        reviewer_notes: "Verified clean title.",
        created_at: "2026-11-11T09:00:00Z",
      },
      {
        id: "doc-202",
        listing_id: "11111111-1111-4111-8111-111111111102",
        doc_type: "sheha_letter",
        file_name: "Sheha-Letter-Nungwi-042.pdf",
        storage_path: "listing-documents/11111111-02/sheha.pdf",
        reference_number: "SH/NUNGWI/2026/042",
        issued_by: "Shehia ya Nungwi",
        issued_on: "2026-11-04",
        review_status: "accepted",
        reviewer_notes: "Verified with Sheha.",
        created_at: "2026-11-11T09:05:00Z",
      },
      {
        id: "doc-203",
        listing_id: "11111111-1111-4111-8111-111111111102",
        doc_type: "survey_plan",
        file_name: "SP-UNG-NORTH-1920.pdf",
        storage_path: "listing-documents/11111111-02/survey.pdf",
        reference_number: "SP/UNG/NORTH/1920",
        issued_by: "Department of Surveys & Mapping",
        issued_on: "2019-05-12",
        review_status: "accepted",
        reviewer_notes: "Perimeter wall matches survey beacons.",
        created_at: "2026-11-11T09:10:00Z",
      },
    ],
    sellerKyc: {
      document_type: "zan_id",
      document_number: "ZAN-512098744",
      full_name: "Nassor H. Khamis (Director, Bahari Ridge Villas Ltd)",
      verified: true,
    },
    verificationRequestId: "vr-102",
    checklist: {
      title_deed: true,
      survey_plan: true,
      sheha_letter: true,
      site_visit: true,
      boundary_confirmed: true,
      seller_identity: true,
      media_shoot: true,
    },
    decisionNotes: "Audited and HDR/drone media published.",
    decidedAt: "2026-11-12T13:30:00Z",
    assignedTo: "Auditor Amina Bakari",
  },
  {
    detail: {
      id: "11111111-1111-4111-8111-111111111103",
      slug: "stone-town-shangani-restored-merchant-house",
      reference_code: "SH-ZNZ003",
      title: "Stone Town Shangani Restored 8-Suite Boutique Merchant House",
      description:
        "UNESCO heritage-compliant Omani-Swahili courtyard building in Shangani, 90 seconds from the Forodhani & Indian Ocean waterfront. Comprehensively restored with lime-mortar coral walls, mangrove boriti beams, central courtyard plunge pool, and a panoramic rooftop tea & dining terrace. STCDA conservation permit, structural engineering sign-off, and Commission for Lands lease audited by Sahihi Homes.",
      category: "commercial",
      purpose: "sale",
      tier: "direct_verified",
      status: "published",
      verification_status: "audited",
      is_verified: true,
      price_amount: 620_000,
      price_currency: "USD",
      price_usd: 620_000,
      price_period: "total",
      is_price_negotiable: true,
      area_name: "Shangani",
      location_name: "Stone Town",
      location_slug: "stone-town",
      zone: "unguja",
      address_line: "Shangani Conservation Precinct, Stone Town",
      location_precision: "exact",
      land_area_sqm: 380,
      building_area_sqm: 790,
      bedrooms: 8,
      bathrooms: 9,
      zoning_type: "commercial",
      tenure: "zanzibar_lease",
      lease_term_years: 99,
      lease_years_remaining: 78,
      foreigner_eligible: true,
      lat: -6.1628,
      lng: 39.1868,
      boundary: {
        type: "Polygon",
        coordinates: [
          [
            [39.1866, -6.1626],
            [39.187, -6.1626],
            [39.187, -6.163],
            [39.1866, -6.163],
            [39.1866, -6.1626],
          ],
        ],
      },
      cover_url:
        "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1400&q=80",
      contact_name: "Sahihi Commercial & Heritage Desk",
      contact_whatsapp: "+255777123456",
      contact_phone: "+255 777 123 456",
      is_featured: true,
      boost_score: 110,
      published_at: "2026-11-09T11:00:00Z",
      verified_at: "2026-11-09T10:30:00Z",
      features: [
        "STCDA Heritage Permit Audited",
        "8 En-Suite Guest Suites",
        "Rooftop Ocean-View Terrace",
        "Central Courtyard Plunge Pool",
        "Operating Hotel Licence Transferable",
      ],
      media: [
        {
          id: "m-301",
          kind: "hdr_photo",
          url: "https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1400&q=80",
          storage_path: "listing-media/11111111-03/courtyard.webp",
          alt_text: "Restored Stone Town courtyard merchant house",
          is_cover: true,
          is_professional: true,
        },
      ],
      verified_documents: [
        "title_deed",
        "survey_plan",
        "sheha_letter",
        "building_permit",
        "tax_clearance",
      ],
      organization: {
        name: "Sahihi Direct Concierge",
        slug: "sahihi-direct",
        is_verified_partner: true,
      },
    },
    landRecord: {
      listing_id: "11111111-1111-4111-8111-111111111103",
      title_deed_number: "ZNZ-ST-2015-01104",
      right_of_occupancy_number: "CRO/ST/2015/1104",
      sheha_letter_ref: "SH/SHANGANI/2026/088",
      shehia: "Shangani",
      survey_plan_ref: "SP/ST/URBAN/0309",
      plot_number: "House 214",
      block_number: "Shangani West",
      land_use: "Commercial Hospitality / Heritage",
      ward: "Shangani",
      district: "Mjini",
      region: "Mjini Magharibi",
      registered_owner_name: "Al-Harthy Heritage Properties Ltd",
      laris_parcel_id: null,
      zanlis_parcel_id: "ZANLIS-ST-0309-214",
      encumbrances: "None — STCDA conservation covenant in good standing",
      notes: "STCDA architectural clearance verified.",
    },
    documents: [],
    sellerKyc: {
      document_type: "zan_id",
      document_number: "ZAN-309112450",
      full_name: "Tariq S. Al-Harthy",
      verified: true,
    },
    checklist: {
      title_deed: true,
      survey_plan: true,
      sheha_letter: true,
      site_visit: true,
      boundary_confirmed: true,
      seller_identity: true,
      media_shoot: true,
    },
    decisionNotes: "STCDA & Commission for Lands records verified.",
    decidedAt: "2026-11-09T10:30:00Z",
    assignedTo: "Auditor Amina Bakari",
  },
  {
    detail: {
      id: "11111111-1111-4111-8111-111111111104",
      slug: "masaki-haile-selassie-5br-diplomatic-residence",
      reference_code: "SH-DAR001",
      title: "Masaki Peninsula 5-Bedroom Diplomatic Residence on 1,600 m²",
      description:
        "Substantial detached ambassadorial residence in prime Masaki, Kinondoni District, Dar es Salaam. Holds a clean Mainland Certificate of Title (Granted Right of Occupancy, 99-year term with 82 years remaining) cross-checked against Ministry of Lands LARIS records. Features double-height reception rooms, lap pool, mature landscaped garden, guardhouse with ballistic glazing, 60kVA Cummins generator, and 4-car covered garage.",
      category: "residential",
      purpose: "sale",
      tier: "direct_verified",
      status: "published",
      verification_status: "audited",
      is_verified: true,
      price_amount: 1_850_000_000,
      price_currency: "TZS",
      price_usd: Math.round(1_850_000_000 / FX_TZS_PER_USD),
      price_period: "total",
      is_price_negotiable: true,
      area_name: "Masaki Peninsula",
      location_name: "Masaki",
      location_slug: "masaki",
      zone: "mainland",
      address_line: "Off Haile Selassie Road, Masaki, Dar es Salaam",
      location_precision: "exact",
      land_area_sqm: 1600,
      building_area_sqm: 580,
      bedrooms: 5,
      bathrooms: 6,
      zoning_type: "residential",
      tenure: "granted_right_of_occupancy",
      lease_term_years: 99,
      lease_years_remaining: 82,
      foreigner_eligible: false,
      lat: -6.7492,
      lng: 39.2795,
      boundary: {
        type: "Polygon",
        coordinates: [
          [
            [39.2792, -6.7489],
            [39.2798, -6.7489],
            [39.2798, -6.7495],
            [39.2792, -6.7495],
            [39.2792, -6.7489],
          ],
        ],
      },
      cover_url:
        "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=80",
      contact_name: "Sahihi Mainland Desk (Dar es Salaam)",
      contact_whatsapp: "+255754987654",
      contact_phone: "+255 754 987 654",
      is_featured: true,
      boost_score: 105,
      published_at: "2026-11-13T08:00:00Z",
      verified_at: "2026-11-13T07:40:00Z",
      features: [
        "LARIS Certificate of Title Verified",
        "Prime Diplomatic Precinct",
        "18m Lap Pool & Garden Pavilion",
        "60kVA Standby Generator",
        "TRA Land Rent & Property Tax Cleared",
      ],
      media: [
        {
          id: "m-401",
          kind: "hdr_photo",
          url: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=80",
          storage_path: "listing-media/11111111-04/masaki-front.webp",
          alt_text: "Masaki 5-bedroom diplomatic residence facade and pool",
          is_cover: true,
          is_professional: true,
        },
      ],
      verified_documents: [
        "title_deed",
        "survey_plan",
        "tax_clearance",
        "building_permit",
      ],
      organization: {
        name: "Sahihi Mainland Concierge",
        slug: "sahihi-mainland",
        is_verified_partner: true,
      },
    },
    landRecord: {
      listing_id: "11111111-1111-4111-8111-111111111104",
      title_deed_number: "CT-DAR-148920",
      right_of_occupancy_number: "LD/331902/DAR",
      sheha_letter_ref: "MTAA/MASAKI/2026/301",
      shehia: "Masaki Ward",
      survey_plan_ref: "E.241/889/DAR",
      plot_number: "Plot 412",
      block_number: "Block K",
      land_use: "Low-Density Residential",
      ward: "Masaki",
      district: "Kinondoni",
      region: "Dar es Salaam",
      registered_owner_name: "Dr. E. Mwakasege",
      laris_parcel_id: "LARIS-DSM-KIN-K-412",
      zanlis_parcel_id: null,
      encumbrances: "None — official search clean as of Nov 2026",
      notes: "LARIS official search certificate verified.",
    },
    documents: [],
    sellerKyc: {
      document_type: "nida",
      document_number: "19740812-11102-00014-28",
      full_name: "Dr. Emmanuel Mwakasege",
      verified: true,
    },
    checklist: {
      title_deed: true,
      survey_plan: true,
      sheha_letter: true,
      site_visit: true,
      boundary_confirmed: true,
      seller_identity: true,
      media_shoot: true,
    },
    decisionNotes: "LARIS Certificate of Title & Kinondoni survey plan audited.",
    decidedAt: "2026-11-13T07:40:00Z",
    assignedTo: "Auditor Juma Mwakalebela",
  },
  {
    detail: {
      id: "11111111-1111-4111-8111-111111111105",
      slug: "fumba-eco-town-2br-seafront-townhouse",
      reference_code: "SH-ZNZ004",
      title: "Fumba Eco-Town 2-Bedroom Seafront Duplex Townhouse",
      description:
        "Partner broker listing in the Fumba master-planned coastal community, 20 minutes south of Abeid Amani Karume International Airport. Features cross-ventilated timber & coral architecture, 24/7 gated security, permaculture gardens, and direct access to the Fumba oceanfront promenade. Listed under the open Partner Marketplace tier — buyers may request a Sahihi Concierge Document Audit prior to signing.",
      category: "residential",
      purpose: "sale",
      tier: "partner_marketplace",
      status: "published",
      verification_status: "unverified",
      is_verified: false,
      price_amount: 149_000,
      price_currency: "USD",
      price_usd: 149_000,
      price_period: "total",
      is_price_negotiable: false,
      area_name: "Fumba Peninsula",
      location_name: "Fumba",
      location_slug: "fumba",
      zone: "unguja",
      address_line: "Fumba Coastal Drive, Unguja West",
      location_precision: "approximate",
      land_area_sqm: 220,
      building_area_sqm: 138,
      bedrooms: 2,
      bathrooms: 2,
      zoning_type: "residential",
      tenure: "sublease",
      lease_term_years: 99,
      lease_years_remaining: 93,
      foreigner_eligible: true,
      lat: -6.3114,
      lng: 39.2912,
      boundary: null,
      cover_url:
        "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1400&q=80",
      contact_name: "Mwambao Realty Partners",
      contact_whatsapp: "+255773221100",
      contact_phone: "+255 773 221 100",
      is_featured: false,
      boost_score: 0,
      published_at: "2026-11-07T15:00:00Z",
      verified_at: null,
      features: [
        "Gated 24/7 Security",
        "ZIPA Sub-Lease Eligible",
        "20 Mins to Zanzibar Airport",
        "Shared Oceanfront Beach Club",
      ],
      media: [
        {
          id: "m-501",
          kind: "photo",
          url: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1400&q=80",
          storage_path: "listing-media/11111111-05/fumba.webp",
          alt_text: "Fumba seafront townhouse exterior",
          is_cover: true,
          is_professional: false,
        },
      ],
      verified_documents: [],
      organization: {
        name: "Mwambao Realty Partners",
        slug: "mwambao-realty",
        is_verified_partner: false,
      },
    },
    landRecord: {
      listing_id: "11111111-1111-4111-8111-111111111105",
      title_deed_number: null,
      right_of_occupancy_number: null,
      sheha_letter_ref: null,
      shehia: "Fumba",
      survey_plan_ref: null,
      plot_number: "Unit B-14",
      block_number: "Sector 2",
      land_use: "Residential",
      ward: "Fumba",
      district: "Magharibi B",
      region: "Mjini Magharibi",
      registered_owner_name: "Partner Broker Submission",
      laris_parcel_id: null,
      zanlis_parcel_id: null,
      encumbrances: null,
      notes: "Partner Marketplace listing — not yet audited by Sahihi Homes.",
    },
    documents: [],
    sellerKyc: {
      document_type: "brela_certificate",
      document_number: "BRELA-149201",
      full_name: "Mwambao Realty Partners Ltd",
      verified: false,
    },
    checklist: {
      title_deed: false,
      survey_plan: false,
      sheha_letter: false,
      site_visit: false,
      boundary_confirmed: false,
      seller_identity: false,
      media_shoot: false,
    },
    decisionNotes: null,
    decidedAt: null,
    assignedTo: null,
  },
  // --- PENDING AUDITOR QUEUE ITEMS (200,000 TZS Verified Package Paid) ---
  {
    detail: {
      id: "11111111-1111-4111-8111-111111111106",
      slug: "jambiani-kibigija-coral-cliff-plot-1800sqm",
      reference_code: "SH-ZNZ005",
      title: "Jambiani Kibigija Elevated Coral Cliff Plot (1,800 m²)",
      description:
        "Elevated coral rag parcel overlooking the Jambiani turquoise lagoon with 35m cliff-top frontage. Seller requested the optional Sahihi photo & drone media and uploaded the Sheha introduction letter, registered survey plan, Commission for Lands lease offer, and Zan ID for auditor sign-off.",
      category: "land",
      purpose: "sale",
      tier: "partner_marketplace",
      status: "pending_review",
      verification_status: "pending",
      is_verified: false,
      price_amount: 235_000_000,
      price_currency: "TZS",
      price_usd: Math.round(235_000_000 / FX_TZS_PER_USD),
      price_period: "total",
      is_price_negotiable: true,
      area_name: "Jambiani Kibigija",
      location_name: "Jambiani",
      location_slug: "jambiani",
      zone: "unguja",
      address_line: "Kibigija Coastal Track, Jambiani",
      location_precision: "exact",
      land_area_sqm: 1800,
      building_area_sqm: null,
      bedrooms: null,
      bathrooms: null,
      zoning_type: "tourism",
      tenure: "zanzibar_lease",
      lease_term_years: 99,
      lease_years_remaining: 88,
      foreigner_eligible: true,
      lat: -6.3182,
      lng: 39.5485,
      boundary: {
        type: "Polygon",
        coordinates: [
          [
            [39.5482, -6.3179],
            [39.5488, -6.3179],
            [39.5488, -6.3185],
            [39.5482, -6.3185],
            [39.5482, -6.3179],
          ],
        ],
      },
      cover_url:
        "https://images.unsplash.com/photo-1590523741831-ab7e8b8f9c7f?auto=format&fit=crop&w=1400&q=80",
      contact_name: "Hemed K. Juma",
      contact_whatsapp: "+255778445566",
      contact_phone: "+255 778 445 566",
      is_featured: false,
      boost_score: 0,
      published_at: "2026-11-15T16:20:00Z",
      verified_at: null,
      features: [
        "35m Lagoon Cliff Frontage",
        "Survey Beacons Installed",
        "Sheha Letter Uploaded",
        "ZIPA Eligible Zone",
      ],
      media: [
        {
          id: "m-601",
          kind: "drone_photo",
          url: "https://images.unsplash.com/photo-1590523741831-ab7e8b8f9c7f?auto=format&fit=crop&w=1400&q=80",
          storage_path: "listing-media/11111111-06/jambiani-cliff.webp",
          alt_text: "Aerial view of Jambiani Kibigija coral cliff parcel",
          is_cover: true,
          is_professional: true,
        },
      ],
      verified_documents: [],
      organization: null,
    },
    landRecord: {
      listing_id: "11111111-1111-4111-8111-111111111106",
      title_deed_number: "ZNZ-CL-2023-05512",
      right_of_occupancy_number: "CRO/ZNZ/2023/5512",
      sheha_letter_ref: "SH/JAMBIANI/2026/209",
      shehia: "Jambiani Kibigija",
      survey_plan_ref: "SP/UNG/SOUTH/5190",
      plot_number: "Plot 31",
      block_number: "Block D",
      land_use: "Tourism & Eco-Lodge",
      ward: "Jambiani",
      district: "Kusini",
      region: "Unguja South",
      registered_owner_name: "Hemed Khamis Juma",
      laris_parcel_id: null,
      zanlis_parcel_id: "ZANLIS-UNG-5190-31",
      encumbrances: "None declared — awaiting ZRA receipt check",
      notes: "Drone orthomosaic shot completed Nov 15; ready for final auditor sign-off.",
    },
    documents: [
      {
        id: "doc-601",
        listing_id: "11111111-1111-4111-8111-111111111106",
        doc_type: "title_deed",
        file_name: "ZNZ-CL-2023-05512-Lease.pdf",
        storage_path: "listing-documents/11111111-06/title_deed.pdf",
        reference_number: "ZNZ-CL-2023-05512",
        issued_by: "Zanzibar Commission for Lands",
        issued_on: "2023-09-18",
        review_status: "pending",
        reviewer_notes: null,
        created_at: "2026-11-15T16:10:00Z",
      },
      {
        id: "doc-602",
        listing_id: "11111111-1111-4111-8111-111111111106",
        doc_type: "sheha_letter",
        file_name: "Sheha-Kibigija-SH-2026-209.pdf",
        storage_path: "listing-documents/11111111-06/sheha_letter.pdf",
        reference_number: "SH/JAMBIANI/2026/209",
        issued_by: "Afisi ya Sheha — Jambiani Kibigija",
        issued_on: "2026-11-12",
        review_status: "pending",
        reviewer_notes: null,
        created_at: "2026-11-15T16:12:00Z",
      },
      {
        id: "doc-603",
        listing_id: "11111111-1111-4111-8111-111111111106",
        doc_type: "survey_plan",
        file_name: "Survey-Plan-SP-UNG-SOUTH-5190.pdf",
        storage_path: "listing-documents/11111111-06/survey_plan.pdf",
        reference_number: "SP/UNG/SOUTH/5190",
        issued_by: "Department of Surveys & Mapping",
        issued_on: "2023-07-04",
        review_status: "pending",
        reviewer_notes: null,
        created_at: "2026-11-15T16:14:00Z",
      },
    ],
    sellerKyc: {
      document_type: "zan_id",
      document_number: "ZAN-772019483",
      full_name: "Hemed Khamis Juma",
      verified: true,
    },
    verificationRequestId: "vr-601",
    checklist: {
      title_deed: true,
      survey_plan: true,
      sheha_letter: true,
      site_visit: true,
      boundary_confirmed: true,
      seller_identity: true,
      media_shoot: true,
    },
    decisionNotes: null,
    decidedAt: null,
    assignedTo: "Auditor Amina Bakari",
  },
  // Second audit queue item — intentionally shares a title deed number with SH-ZNZ001 to showcase Duplicate Title Deed Fraud Alert!
  {
    detail: {
      id: "11111111-1111-4111-8111-111111111107",
      slug: "paje-south-unverified-broker-plot-claim",
      reference_code: "SH-ZNZ006",
      title: "Paje South Coconut Grove Plot (1,500 m²) — Audit Pending",
      description:
        "Submitted by a third-party middleman claiming ownership over a parcel in Paje South. Automated LARIS/ZanLIS cross-check flagged that the submitted Title Deed number (ZNZ-CL-2021-08841) is already registered to audited listing SH-ZNZ001.",
      category: "land",
      purpose: "sale",
      tier: "partner_marketplace",
      status: "pending_review",
      verification_status: "in_review",
      is_verified: false,
      price_amount: 195_000_000,
      price_currency: "TZS",
      price_usd: Math.round(195_000_000 / FX_TZS_PER_USD),
      price_period: "total",
      is_price_negotiable: true,
      area_name: "Paje South",
      location_name: "Paje",
      location_slug: "paje",
      zone: "unguja",
      address_line: "Paje Coconut Belt",
      location_precision: "approximate",
      land_area_sqm: 1500,
      building_area_sqm: null,
      bedrooms: null,
      bathrooms: null,
      zoning_type: "residential",
      tenure: "zanzibar_lease",
      lease_term_years: 99,
      lease_years_remaining: 90,
      foreigner_eligible: false,
      lat: -6.269,
      lng: 39.533,
      boundary: {
        type: "Polygon",
        coordinates: [
          [
            [39.5327, -6.2687],
            [39.5333, -6.2687],
            [39.5333, -6.2693],
            [39.5327, -6.2693],
            [39.5327, -6.2687],
          ],
        ],
      },
      cover_url:
        "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1400&q=80",
      contact_name: "Bakari Broker Agency",
      contact_whatsapp: "+255713998877",
      contact_phone: "+255 713 998 877",
      is_featured: false,
      boost_score: 0,
      published_at: "2026-11-16T08:00:00Z",
      verified_at: null,
      features: ["Road Access", "Coconut Trees"],
      media: [
        {
          id: "m-701",
          kind: "photo",
          url: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1400&q=80",
          storage_path: "listing-media/11111111-07/plot.webp",
          alt_text: "Coconut grove plot in Paje",
          is_cover: true,
          is_professional: false,
        },
      ],
      verified_documents: [],
      organization: null,
    },
    landRecord: {
      listing_id: "11111111-1111-4111-8111-111111111107",
      title_deed_number: "ZNZ-CL-2021-08841", // Intentional duplicate of SH-ZNZ001!
      right_of_occupancy_number: null,
      sheha_letter_ref: "SH/PAJE/2025/019",
      shehia: "Paje",
      survey_plan_ref: "SP/UNG/SOUTH/4499",
      plot_number: "Plot 18B",
      block_number: "Block C",
      land_use: "Residential",
      ward: "Paje",
      district: "Kusini",
      region: "Unguja South",
      registered_owner_name: "Disputed Claimant",
      laris_parcel_id: null,
      zanlis_parcel_id: null,
      encumbrances: "ALERT: Duplicate Title Deed Number matches SH-ZNZ001",
      notes: "Flagged by Sahihi duplicate title deed detector.",
    },
    documents: [
      {
        id: "doc-701",
        listing_id: "11111111-1111-4111-8111-111111111107",
        doc_type: "title_deed",
        file_name: "Photocopy-Deed-08841.pdf",
        storage_path: "listing-documents/11111111-07/deed.pdf",
        reference_number: "ZNZ-CL-2021-08841",
        issued_by: "Unverified Photocopy",
        issued_on: "2021-06-14",
        review_status: "pending",
        reviewer_notes: "Matches existing audited deed on SH-ZNZ001!",
        created_at: "2026-11-16T08:05:00Z",
      },
    ],
    sellerKyc: {
      document_type: "zan_id",
      document_number: "ZAN-119002311",
      full_name: "Bakari M. Othman",
      verified: false,
    },
    verificationRequestId: "vr-701",
    checklist: {
      title_deed: false,
      survey_plan: true,
      sheha_letter: false,
      site_visit: true,
      boundary_confirmed: false,
      seller_identity: false,
      media_shoot: false,
    },
    decisionNotes: null,
    decidedAt: null,
    assignedTo: "Auditor Amina Bakari",
  },
];

interface MockStoreState {
  records: InternalListingRecord[];
  offers: PropertyOffer[];
  handoffs: TransferHandoff[];
  milestones: TransactionMilestone[];
}

const INITIAL_OFFERS: PropertyOffer[] = [
  {
    id: "off-101",
    property_id: "11111111-1111-4111-8111-111111111101",
    property_title: "Paje First-Row Oceanfront Parcel (2,400 m²) — ZIPA Eligible",
    property_ref: "SH-ZNZ001",
    property_slug: "paje-first-row-beachfront-parcel-2400sqm",
    property_area: "Paje Kihesa",
    buyer_id: "buyer-01",
    buyer_name: "KiteCoast Boutique Resorts Ltd",
    buyer_email: "acquisitions@kitecoast.tz",
    buyer_phone: "+255774112233",
    buyer_kyc_ref: "BRELA-401928 / ZIPA-INV-882",
    offer_amount: 178_000,
    offer_currency: "USD",
    offer_usd: 178_000,
    deposit_percent: 25,
    financing_type: "cash",
    terms_summary:
      "Unconditional cash offer. 25% escrow deposit upon title clearance; 21-day completion via Zanzibar Commission for Lands.",
    status: "pending",
    created_at: "2026-11-15T10:15:00Z",
  },
  {
    id: "off-102",
    property_id: "11111111-1111-4111-8111-111111111101",
    property_title: "Paje First-Row Oceanfront Parcel (2,400 m²) — ZIPA Eligible",
    property_ref: "SH-ZNZ001",
    property_slug: "paje-first-row-beachfront-parcel-2400sqm",
    property_area: "Paje Kihesa",
    buyer_id: "buyer-02",
    buyer_name: "Amani Diaspora Holdings",
    buyer_email: "invest@amanidiaspora.com",
    buyer_phone: "+447700900412",
    buyer_kyc_ref: "UK-PP-55419082",
    offer_amount: 425_000_000,
    offer_currency: "TZS",
    offer_usd: Math.round(425_000_000 / FX_TZS_PER_USD),
    deposit_percent: 15,
    financing_type: "cash",
    terms_summary:
      "15% deposit on acceptance, balance within 30 days subject to Sheha & ZanLIS search confirmation.",
    status: "pending",
    created_at: "2026-11-14T16:40:00Z",
  },
  {
    id: "off-103",
    property_id: "11111111-1111-4111-8111-111111111101",
    property_title: "Paje First-Row Oceanfront Parcel (2,400 m²) — ZIPA Eligible",
    property_ref: "SH-ZNZ001",
    property_slug: "paje-first-row-beachfront-parcel-2400sqm",
    property_area: "Paje Kihesa",
    buyer_id: "buyer-03",
    buyer_name: "Suleiman H. Mwinyi",
    buyer_email: "s.mwinyi@darcapital.co.tz",
    buyer_phone: "+255754330011",
    buyer_kyc_ref: "ZAN-667120411",
    offer_amount: 165_000,
    offer_currency: "USD",
    offer_usd: 165_000,
    deposit_percent: 20,
    financing_type: "installment",
    terms_summary: "Two-tranche settlement over 60 days.",
    status: "pending",
    created_at: "2026-11-13T09:10:00Z",
  },
  {
    id: "off-201",
    property_id: "11111111-1111-4111-8111-111111111102",
    property_title: "Nungwi Coral Ridge 4-Bedroom Sunset Villa with Infinity Pool",
    property_ref: "SH-ZNZ002",
    property_slug: "nungwi-coral-ridge-4br-infinity-villa",
    property_area: "Nungwi Mnarani",
    buyer_id: "buyer-04",
    buyer_name: "Dr. Elena & Marcus Lindqvist",
    buyer_email: "elena.lindqvist@nordiccapital.se",
    buyer_phone: "+46701234567",
    buyer_kyc_ref: "SE-PP-90128411",
    offer_amount: 385_000,
    offer_currency: "USD",
    offer_usd: 385_000,
    deposit_percent: 30,
    financing_type: "cash",
    terms_summary:
      "Full asking price cash offer. 30% escrow wired; ready for immediate ZIPA & Commission for Lands transfer.",
    status: "accepted",
    created_at: "2026-11-14T11:20:00Z",
  },
];

const INITIAL_HANDOFFS: TransferHandoff[] = [
  {
    id: "hof-201",
    property_id: "11111111-1111-4111-8111-111111111102",
    accepted_offer_id: "off-201",
    handler_agency: "Zanzibar Commission for Lands (ZanLIS Transfer Desk)",
    handler_reference: "TX-ZNZ-849102",
    packet_storage_path:
      "transaction-packets/11111111-1111-4111-8111-111111111102/off-201-handoff-packet.json",
    bundled_documents: [
      "Title Deed (ZNZ-CL-2019-03190)",
      "Registered Survey Plan (SP/UNG/NORTH/1920)",
      "Official Sheha Letter (SH/NUNGWI/2026/042)",
      "Seller Zan ID (ZAN-512098744)",
      "Buyer Passport & ZIPA KYC (SE-PP-90128411)",
      "Signed Offer Terms ($385,000 Cash)",
    ],
    dispatched_at: "2026-11-14T14:00:00Z",
  },
];

const INITIAL_MILESTONES: TransactionMilestone[] = [
  {
    id: "ms-201-1",
    property_id: "11111111-1111-4111-8111-111111111102",
    accepted_offer_id: "off-201",
    step_name: "Offer Accepted",
    step_order: 1,
    status: "completed",
    notes: "Seller accepted $385,000 offer on Sahihi Portal; parties connected for physical conveyancing.",
    updated_at: "2026-11-14T14:00:00Z",
  },
  {
    id: "ms-201-2",
    property_id: "11111111-1111-4111-8111-111111111102",
    accepted_offer_id: "off-201",
    step_name: "Physical Document Handover & Advocate Signing",
    step_order: 2,
    status: "completed",
    notes: "Original Title Deed (ZNZ-CL-2019-03190), Sheha stamp & wet-ink transfer forms witnessed by advocate.",
    updated_at: "2026-11-15T10:30:00Z",
  },
  {
    id: "ms-201-3",
    property_id: "11111111-1111-4111-8111-111111111102",
    accepted_offer_id: "off-201",
    step_name: "Government Registry Processing (ZanLIS / LARIS)",
    step_order: 3,
    status: "in_progress",
    notes: "Physical deed & transfer dossier TX-ZNZ-849102 lodged at Zanzibar Commission for Lands.",
    updated_at: "2026-11-16T09:00:00Z",
  },
  {
    id: "ms-201-4",
    property_id: "11111111-1111-4111-8111-111111111102",
    accepted_offer_id: "off-201",
    step_name: "Final Deed Transfer & Sign-off",
    step_order: 4,
    status: "upcoming",
    notes: "Awaiting Registrar wet-ink endorsement & stamp duty clearance.",
    updated_at: "2026-11-16T09:00:00Z",
  },
  {
    id: "ms-201-5",
    property_id: "11111111-1111-4111-8111-111111111102",
    accepted_offer_id: "off-201",
    step_name: "Transaction Complete",
    step_order: 5,
    status: "upcoming",
    notes: "Original paper deed handed to buyer & final settlement completed.",
    updated_at: "2026-11-16T09:00:00Z",
  },
];

const globalForMock = globalThis as unknown as {
  __sahihiMockStore?: MockStoreState;
};

function getStore(): MockStoreState {
  if (!globalForMock.__sahihiMockStore) {
    globalForMock.__sahihiMockStore = {
      records: structuredClone(INITIAL_RECORDS),
      offers: structuredClone(INITIAL_OFFERS),
      handoffs: structuredClone(INITIAL_HANDOFFS),
      milestones: structuredClone(INITIAL_MILESTONES),
    };
  }
  return globalForMock.__sahihiMockStore;
}

export function mockSearchListings(filters: SearchFilters = {}): {
  items: ListingSummary[];
  total: number;
} {
  const { records } = getStore();

  let list = records
    .map((r) => r.detail)
    .filter(
      (l) =>
        (l.status === "published" || l.status === "under_offer") &&
        l.zone !== "mainland"
    );

  if (filters.category) {
    list = list.filter((l) => l.category === filters.category);
  }
  if (filters.purpose) {
    list = list.filter((l) => l.purpose === filters.purpose);
  }
  if (filters.zone) {
    list = list.filter((l) => l.zone === filters.zone);
  }
  if (filters.location) {
    const slug = filters.location.toLowerCase();
    list = list.filter(
      (l) =>
        l.location_slug === slug ||
        (slug === "zanzibar" && (l.zone === "unguja" || l.zone === "pemba")) ||
        (slug === "dar-es-salaam" && l.zone === "mainland")
    );
  }
  if (filters.tier) {
    list = list.filter((l) => l.tier === filters.tier);
  }
  if (filters.verifiedOnly) {
    list = list.filter((l) => l.is_verified);
  }
  if (filters.utilitiesOnly) {
    list = list.filter((l) => {
      const haystack = `${l.features.join(" ")} ${l.description}`.toLowerCase();
      return (
        haystack.includes("road") ||
        haystack.includes("power") ||
        haystack.includes("tanesco") ||
        haystack.includes("solar") ||
        haystack.includes("borehole") ||
        haystack.includes("water")
      );
    });
  }
  if (filters.foreignerEligible) {
    list = list.filter((l) => l.foreigner_eligible);
  }
  if (filters.tenure) {
    list = list.filter((l) => l.tenure === filters.tenure);
  }
  if (typeof filters.minPriceUsd === "number") {
    list = list.filter((l) => l.price_usd >= filters.minPriceUsd!);
  }
  if (typeof filters.maxPriceUsd === "number") {
    list = list.filter((l) => l.price_usd <= filters.maxPriceUsd!);
  }
  if (typeof filters.minLeaseYears === "number") {
    list = list.filter(
      (l) => (l.lease_years_remaining ?? 0) >= filters.minLeaseYears!
    );
  }
  if (typeof filters.minBedrooms === "number") {
    list = list.filter((l) => (l.bedrooms ?? 0) >= filters.minBedrooms!);
  }
  if (filters.q && filters.q.trim()) {
    const q = filters.q.trim().toLowerCase();
    list = list.filter(
      (l) =>
        l.title.toLowerCase().includes(q) ||
        l.area_name.toLowerCase().includes(q) ||
        l.location_name.toLowerCase().includes(q) ||
        l.reference_code.toLowerCase().includes(q) ||
        l.description.toLowerCase().includes(q)
    );
  }

  const sort = filters.sort ?? "relevance";
  list.sort((a, b) => {
    if (sort === "price_asc") return a.price_usd - b.price_usd;
    if (sort === "price_desc") return b.price_usd - a.price_usd;
    if (sort === "newest") {
      return (
        new Date(b.published_at).getTime() - new Date(a.published_at).getTime()
      );
    }
    // relevance: Direct Verified + Boost Score first
    if (a.is_verified !== b.is_verified) return a.is_verified ? -1 : 1;
    if (a.boost_score !== b.boost_score) return b.boost_score - a.boost_score;
    return (
      new Date(b.published_at).getTime() - new Date(a.published_at).getTime()
    );
  });

  return { items: list, total: list.length };
}

export function mockGetListingBySlug(slug: string): ListingDetail | null {
  const { records } = getStore();
  const match = records.find((r) => r.detail.slug === slug);
  return match ? structuredClone(match.detail) : null;
}

export function mockGetLocationsWithCounts(): LocationNode[] {
  const { records } = getStore();
  const published = records.filter((r) => r.detail.status === "published");
  return SEED_LOCATIONS.map((loc) => ({
    ...loc,
    listing_count: published.filter(
      (r) =>
        r.detail.location_slug === loc.slug ||
        (loc.slug === "dar-es-salaam" && r.detail.zone === "mainland")
    ).length,
  }));
}

function computeDuplicatesFor(
  record: InternalListingRecord,
  all: InternalListingRecord[]
): DuplicateLandSignal[] {
  const signals: DuplicateLandSignal[] = [];
  const deed = record.landRecord.title_deed_number?.trim().toLowerCase();
  const survey = record.landRecord.survey_plan_ref?.trim().toLowerCase();

  for (const other of all) {
    if (other.detail.id === record.detail.id) continue;
    const otherDeed = other.landRecord.title_deed_number?.trim().toLowerCase();
    const otherSurvey = other.landRecord.survey_plan_ref?.trim().toLowerCase();
    if (deed && otherDeed && deed === otherDeed) {
      signals.push({
        listing_id: other.detail.id,
        slug: other.detail.slug,
        title: `${other.detail.reference_code} — ${other.detail.title}`,
        status: other.detail.status,
        matched_on: "title_deed_number",
      });
    } else if (survey && otherSurvey && survey === otherSurvey) {
      signals.push({
        listing_id: other.detail.id,
        slug: other.detail.slug,
        title: `${other.detail.reference_code} — ${other.detail.title}`,
        status: other.detail.status,
        matched_on: "survey_plan_ref",
      });
    }
  }
  return signals;
}

export function mockGetVerificationQueue(): VerificationQueueItem[] {
  const { records } = getStore();
  return records
    .filter(
      (r) =>
        r.verificationRequestId ||
        r.detail.verification_status !== "unverified"
    )
    .map((r) => ({
      id: r.verificationRequestId ?? `vr-${r.detail.id.slice(0, 8)}`,
      listing_id: r.detail.id,
      status: r.detail.verification_status,
      submitted_at: r.detail.published_at,
      assigned_to: r.assignedTo,
      checklist: r.checklist,
      decision_notes: r.decisionNotes,
      decided_at: r.decidedAt,
      listing: structuredClone(r.detail),
      land_record: structuredClone(r.landRecord),
      documents: structuredClone(r.documents),
      seller_kyc: structuredClone(r.sellerKyc),
      duplicate_signals: computeDuplicatesFor(r, records),
    }));
}

export interface CreateListingInput {
  title: string;
  description: string;
  category: PropertyCategory;
  purpose: "sale" | "rent" | "lease";
  tierChoice: "direct_verified" | "partner_marketplace";
  priceAmount: number;
  priceCurrency: CurrencyCode;
  isNegotiable: boolean;
  locationSlug: string;
  areaName: string;
  addressLine?: string;
  lat: number;
  lng: number;
  boundary?: GeoJSONPolygon | null;
  landAreaSqm: number;
  buildingAreaSqm?: number | null;
  bedrooms?: number | null;
  bathrooms?: number | null;
  zoningType: string;
  tenure: TenureType;
  leaseYearsRemaining?: number | null;
  foreignerEligible: boolean;
  titleDeedNumber?: string;
  shehaLetterRef?: string;
  surveyPlanRef?: string;
  larisParcelId?: string;
  zanlisParcelId?: string;
  sellerFullName: string;
  sellerIdType: IdentityDocumentType;
  sellerIdNumber: string;
  contactWhatsapp: string;
  contactPhone?: string;
  coverUrl?: string;
  saveAsDraft?: boolean;
  ownerId?: string;
}

export function mockCreateListing(input: CreateListingInput): {
  listing: ListingDetail;
} {
  const store = getStore();
  const loc =
    SEED_LOCATIONS.find((l) => l.slug === input.locationSlug) ??
    SEED_LOCATIONS[0];
  const id = crypto.randomUUID();
  const refNum = 100 + store.records.length + 1;
  const reference_code =
    loc.zone === "mainland" ? `SH-DAR${refNum}` : `SH-ZNZ${refNum}`;
  const slugBase = input.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
  const slug = `${slugBase}-${refNum}`;

  const price_usd =
    input.priceCurrency === "USD"
      ? input.priceAmount
      : Math.round(input.priceCurrency === "TZS" ? input.priceAmount / FX_TZS_PER_USD : input.priceAmount);

  const isDraft = Boolean(input.saveAsDraft);
  const wantsMediaPackage = input.tierChoice === "direct_verified";
  const hasLegalDocs = Boolean(
    input.titleDeedNumber?.trim() &&
      (input.shehaLetterRef?.trim() || input.surveyPlanRef?.trim())
  );
  // Verification tick comes from legal documents being audited — NOT from paying for photos.
  // Drafts stay private until the seller publishes/submits them.
  const queueForAudit = !isDraft && (hasLegalDocs || wantsMediaPackage);
  const nowIso = new Date().toISOString();

  const docs: ListingDocumentItem[] = [];
  if (input.titleDeedNumber) {
    docs.push({
      id: `doc-td-${refNum}`,
      listing_id: id,
      doc_type: "title_deed",
      file_name: `${input.titleDeedNumber}.pdf`,
      storage_path: `listing-documents/${id}/title_deed.pdf`,
      reference_number: input.titleDeedNumber,
      issued_by:
        loc.zone === "mainland"
          ? "Ministry of Lands (LARIS)"
          : "Zanzibar Commission for Lands",
      issued_on: nowIso.slice(0, 10),
      review_status: "pending",
      reviewer_notes: null,
      created_at: nowIso,
    });
  }
  if (input.shehaLetterRef) {
    docs.push({
      id: `doc-sh-${refNum}`,
      listing_id: id,
      doc_type: "sheha_letter",
      file_name: `${input.shehaLetterRef.replace(/\//g, "-")}.pdf`,
      storage_path: `listing-documents/${id}/sheha_letter.pdf`,
      reference_number: input.shehaLetterRef,
      issued_by: `Afisi ya Sheha — ${input.areaName}`,
      issued_on: nowIso.slice(0, 10),
      review_status: "pending",
      reviewer_notes: null,
      created_at: nowIso,
    });
  }
  if (input.surveyPlanRef) {
    docs.push({
      id: `doc-sp-${refNum}`,
      listing_id: id,
      doc_type: "survey_plan",
      file_name: `${input.surveyPlanRef.replace(/\//g, "-")}.pdf`,
      storage_path: `listing-documents/${id}/survey_plan.pdf`,
      reference_number: input.surveyPlanRef,
      issued_by: "Department of Surveys & Mapping",
      issued_on: nowIso.slice(0, 10),
      review_status: "pending",
      reviewer_notes: null,
      created_at: nowIso,
    });
  }

  const coverUrl =
    input.coverUrl?.trim() ||
    (input.category === "land"
      ? "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1400&q=80"
      : input.category === "villa"
      ? "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1400&q=80"
      : "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=80");

  const defaultBoundary: GeoJSONPolygon = input.boundary ?? {
    type: "Polygon",
    coordinates: [
      [
        [Number((input.lng - 0.0003).toFixed(6)), Number((input.lat + 0.0003).toFixed(6))],
        [Number((input.lng + 0.0003).toFixed(6)), Number((input.lat + 0.0003).toFixed(6))],
        [Number((input.lng + 0.0003).toFixed(6)), Number((input.lat - 0.0003).toFixed(6))],
        [Number((input.lng - 0.0003).toFixed(6)), Number((input.lat - 0.0003).toFixed(6))],
        [Number((input.lng - 0.0003).toFixed(6)), Number((input.lat + 0.0003).toFixed(6))],
      ],
    ],
  };

  const detail: ListingDetail = {
    id,
    slug,
    reference_code,
    title: input.title,
    description: input.description,
    category: input.category,
    purpose: input.purpose,
    tier: "partner_marketplace", // Promoted to direct_verified once auditor verifies legal docs!
    status: isDraft ? "draft" : queueForAudit ? "pending_review" : "published",
    verification_status: isDraft
      ? "unverified"
      : queueForAudit
      ? "pending"
      : "unverified",
    is_verified: false,
    price_amount: input.priceAmount,
    price_currency: input.priceCurrency,
    price_usd,
    price_period: "total",
    is_price_negotiable: input.isNegotiable,
    area_name: input.areaName,
    location_name: loc.name,
    location_slug: loc.slug,
    zone: (loc.zone ?? "unguja"),
    address_line: input.addressLine ?? input.areaName,
    location_precision: queueForAudit ? "exact" : "approximate",
    land_area_sqm: input.landAreaSqm,
    building_area_sqm: input.buildingAreaSqm ?? null,
    bedrooms: input.bedrooms ?? null,
    bathrooms: input.bathrooms ?? null,
    zoning_type: input.zoningType,
    tenure: input.tenure,
    lease_term_years: 99,
    lease_years_remaining: input.leaseYearsRemaining ?? 90,
    foreigner_eligible: input.foreignerEligible,
    lat: input.lat,
    lng: input.lng,
    boundary: defaultBoundary,
    cover_url: coverUrl,
    contact_name: input.sellerFullName,
    contact_whatsapp: input.contactWhatsapp,
    contact_phone: input.contactPhone ?? input.contactWhatsapp,
    is_featured: false,
    boost_score: 0,
    published_at: nowIso,
    verified_at: null,
    media_requested: wantsMediaPackage,
    features: [
      wantsMediaPackage
        ? "Pro HDR & 4K Drone Media Requested"
        : hasLegalDocs
        ? "Docs Submitted for Verified Tick"
        : "Unverified Listing (No Docs Attached)",
      input.foreignerEligible ? "ZIPA / Foreign Buyer Eligible" : "Local Tenure",
      `${input.landAreaSqm.toLocaleString()} m² Plot`,
    ],
    media: [
      {
        id: `m-${refNum}`,
        kind: wantsMediaPackage ? "drone_photo" : "photo",
        url: coverUrl,
        storage_path: `listing-media/${id}/cover.webp`,
        alt_text: input.title,
        is_cover: true,
        is_professional: wantsMediaPackage,
      },
    ],
    verified_documents: [],
    organization: null,
  };

  const newRecord: InternalListingRecord = {
    ownerId: input.ownerId ?? "demo-seller-01",
    detail,
    landRecord: {
      listing_id: id,
      title_deed_number: input.titleDeedNumber || null,
      right_of_occupancy_number: input.titleDeedNumber || null,
      sheha_letter_ref: input.shehaLetterRef || null,
      shehia: input.areaName,
      survey_plan_ref: input.surveyPlanRef || null,
      plot_number: `Plot ${refNum}`,
      block_number: "Block A",
      land_use: input.zoningType,
      ward: input.areaName,
      district: loc.name,
      region: loc.zone === "mainland" ? "Dar es Salaam" : "Zanzibar (Unguja)",
      registered_owner_name: input.sellerFullName,
      laris_parcel_id: input.larisParcelId || null,
      zanlis_parcel_id: input.zanlisParcelId || null,
      encumbrances: "Pending Auditor Verification",
      notes: "Submitted via Sahihi Seller Intake Flow.",
    },
    documents: docs,
    sellerKyc: {
      document_type: input.sellerIdType,
      document_number: input.sellerIdNumber,
      full_name: input.sellerFullName,
      verified: true,
    },
    verificationRequestId: queueForAudit ? `vr-${refNum}` : undefined,
    checklist: {
      title_deed: Boolean(input.titleDeedNumber),
      survey_plan: Boolean(input.surveyPlanRef),
      sheha_letter: Boolean(input.shehaLetterRef),
      site_visit: false,
      boundary_confirmed: true,
      seller_identity: true,
      media_shoot: false,
    },
    decisionNotes: null,
    decidedAt: null,
    assignedTo: queueForAudit ? "Unassigned (Queue)" : null,
  };

  store.records.unshift(newRecord);

  return { listing: structuredClone(detail) };
}

export function mockGetSellerListings(): ListingSummary[] {
  const { records } = getStore();
  return records
    .map((r) => r.detail)
    .filter((l) => l.zone !== "mainland")
    .map((l) => structuredClone(l));
}

export function mockPublishDraftListing(
  listingId: string,
  actor?: { id: string; isAdmin: boolean }
): {
  ok: boolean;
  error?: string;
  listing?: ListingDetail;
} {
  const store = getStore();
  const rec = store.records.find((r) => r.detail.id === listingId);
  if (!rec) return { ok: false, error: "Draft listing not found" };
  const owner = rec.ownerId ?? "demo-seller-01";
  if (actor && !actor.isAdmin && actor.id !== owner) {
    return { ok: false, error: "Not authorized to publish another seller's draft." };
  }
  if (rec.detail.status !== "draft") {
    return { ok: false, error: "Listing is not a draft" };
  }

  const hasDocs = Boolean(
    rec.landRecord.title_deed_number &&
      (rec.landRecord.sheha_letter_ref || rec.landRecord.survey_plan_ref)
  );
  const queueForAudit = hasDocs || Boolean(rec.detail.media_requested);

  rec.detail.status = queueForAudit ? "pending_review" : "published";
  rec.detail.verification_status = queueForAudit ? "pending" : "unverified";
  rec.detail.published_at = new Date().toISOString();
  if (queueForAudit && !rec.verificationRequestId) {
    rec.verificationRequestId = `vr-${rec.detail.id.slice(0, 8)}`;
    rec.assignedTo = "Unassigned (Queue)";
  }

  return { ok: true, listing: structuredClone(rec.detail) };
}

export function mockDecideVerification(params: {
  requestId: string;
  decision: "audited" | "rejected" | "needs_info";
  checklist: AuditChecklist;
  notes: string;
}): { ok: boolean; error?: string; listing?: ListingDetail } {
  const store = getStore();
  const rec = store.records.find(
    (r) =>
      r.verificationRequestId === params.requestId ||
      `vr-${r.detail.id.slice(0, 8)}` === params.requestId ||
      r.detail.id === params.requestId
  );
  if (!rec) {
    return { ok: false, error: "Verification request not found" };
  }

  const requiredKeys: Array<keyof AuditChecklist> = [
    "title_deed",
    "survey_plan",
    "sheha_letter",
    "site_visit",
    "boundary_confirmed",
    "seller_identity",
  ];

  if (params.decision === "audited") {
    for (const k of requiredKeys) {
      if (!params.checklist[k]) {
        return {
          ok: false,
          error: `Checklist item "${k.replace(/_/g, " ")}" must be verified before toggling is_verified = true.`,
        };
      }
    }
  } else if (!params.notes.trim()) {
    return {
      ok: false,
      error: "Auditor notes are required when rejecting or requesting info.",
    };
  }

  rec.checklist = { ...params.checklist };
  rec.decisionNotes = params.notes || "Approved by Sahihi Verification Auditor.";
  rec.decidedAt = new Date().toISOString();
  rec.assignedTo = "Auditor Amina Bakari";
  rec.detail.verification_status = params.decision;
  rec.detail.is_verified = params.decision === "audited";

  if (params.decision === "audited") {
    rec.detail.tier = "direct_verified";
    rec.detail.status = "published";
    rec.detail.verified_at = rec.decidedAt;
    rec.detail.boost_score = Math.max(rec.detail.boost_score, 100);
    rec.detail.is_featured = true;
    rec.detail.location_precision = "exact";
    rec.documents = rec.documents.map((d) => ({
      ...d,
      review_status: "accepted",
    }));
    rec.detail.verified_documents = Array.from(
      new Set<DocumentType>([
        ...rec.documents.map((d) => d.doc_type),
        "title_deed",
        "survey_plan",
        "sheha_letter",
      ])
    );
  } else if (params.decision === "rejected") {
    rec.detail.tier = "partner_marketplace";
    rec.detail.is_verified = false;
    rec.detail.status = "rejected";
    rec.detail.boost_score = 0;
    rec.detail.is_featured = false;
  }

  return { ok: true, listing: structuredClone(rec.detail) };
}

export function mockGetSellerOffers(): PropertyOffer[] {
  const { offers } = getStore();
  return structuredClone(offers).sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );
}

export function mockGetOffersForProperty(propertyId: string): PropertyOffer[] {
  const { offers } = getStore();
  return structuredClone(
    offers.filter((o) => o.property_id === propertyId)
  ).sort((a, b) => b.offer_usd - a.offer_usd);
}

export function mockGetTransactions(): PropertyTransactionOverview[] {
  const { records, offers, handoffs, milestones } = getStore();
  return handoffs
    .map((h): PropertyTransactionOverview | null => {
      const rec = records.find((r) => r.detail.id === h.property_id);
      const off = offers.find((o) => o.id === h.accepted_offer_id);
      if (!rec || !off) return null;
      return {
        property: structuredClone(rec.detail),
        accepted_offer: structuredClone(off),
        handoff: structuredClone(h),
        milestones: structuredClone(
          milestones
            .filter((m) => m.property_id === h.property_id)
            .sort((a, b) => a.step_order - b.step_order)
        ),
      };
    })
    .filter((x): x is PropertyTransactionOverview => x !== null);
}

export function mockGetTransactionByPropertyId(
  propertyId: string
): PropertyTransactionOverview | null {
  return (
    mockGetTransactions().find((t) => t.property.id === propertyId) ?? null
  );
}

export function mockSubmitOffer(input: {
  propertyId: string;
  buyerName: string;
  buyerEmail?: string;
  buyerPhone: string;
  buyerKycRef?: string;
  offerAmount: number;
  offerCurrency: CurrencyCode;
  depositPercent: number;
  financingType: "cash" | "mortgage" | "installment";
  termsSummary: string;
}): { ok: boolean; error?: string; offer?: PropertyOffer } {
  const store = getStore();
  const rec = store.records.find((r) => r.detail.id === input.propertyId);
  if (!rec) return { ok: false, error: "Property not found" };

  const offerUsd =
    input.offerCurrency === "USD"
      ? input.offerAmount
      : Math.round(input.offerAmount / FX_TZS_PER_USD);

  const offer: PropertyOffer = {
    id: `off-${Date.now().toString().slice(-6)}`,
    property_id: rec.detail.id,
    property_title: rec.detail.title,
    property_ref: rec.detail.reference_code,
    property_slug: rec.detail.slug,
    property_area: rec.detail.area_name,
    buyer_id: "buyer-live",
    buyer_name: input.buyerName,
    buyer_email: input.buyerEmail ?? null,
    buyer_phone: input.buyerPhone,
    buyer_kyc_ref: input.buyerKycRef ?? null,
    offer_amount: input.offerAmount,
    offer_currency: input.offerCurrency,
    offer_usd: offerUsd,
    deposit_percent: input.depositPercent,
    financing_type: input.financingType,
    terms_summary: input.termsSummary,
    status: "pending",
    created_at: new Date().toISOString(),
  };

  store.offers.unshift(offer);
  return { ok: true, offer: structuredClone(offer) };
}

export function mockAcceptOffer(
  offerId: string,
  actor?: { id: string; isAdmin: boolean }
): {
  ok: boolean;
  error?: string;
  transaction?: PropertyTransactionOverview;
} {
  const store = getStore();
  const offer = store.offers.find((o) => o.id === offerId);
  if (!offer) return { ok: false, error: "Offer not found" };
  if (offer.status !== "pending") {
    return { ok: false, error: "Only pending offers can be accepted." };
  }

  const rec = store.records.find((r) => r.detail.id === offer.property_id);
  if (!rec) return { ok: false, error: "Property not found" };
  const owner = rec.ownerId ?? "demo-seller-01";
  if (actor && !actor.isAdmin && actor.id !== owner) {
    return { ok: false, error: "Not authorized to accept offers on another seller's listing." };
  }

  // 1. Accept selected offer & reject competing pending offers
  for (const o of store.offers) {
    if (o.property_id === offer.property_id) {
      if (o.id === offer.id) {
        o.status = "accepted";
      } else if (o.status === "pending") {
        o.status = "rejected";
      }
    }
  }

  // 2. Mark listing as under_offer
  rec.detail.status = "under_offer";

  // 3. Generate secure Government Handler Handoff Packet
  const nowIso = new Date().toISOString();
  const isMainland = rec.detail.zone === "mainland";
  const agency = isMainland
    ? "Ministry of Lands (LARIS Transfer Desk)"
    : "Zanzibar Commission for Lands (ZanLIS Transfer Desk)";
  const handlerRef = `TX-${isMainland ? "DAR" : "ZNZ"}-${Date.now().toString().slice(-6)}`;

  const bundledDocs = [
    rec.landRecord.title_deed_number
      ? `Title Deed (${rec.landRecord.title_deed_number})`
      : "Title / Occupancy Record",
    rec.landRecord.survey_plan_ref
      ? `Survey Plan (${rec.landRecord.survey_plan_ref})`
      : "Survey Plan & Beacons",
    rec.landRecord.sheha_letter_ref
      ? `Sheha / Ward Letter (${rec.landRecord.sheha_letter_ref})`
      : "Sheha / Ward Clearance",
    `Seller KYC (${rec.sellerKyc.document_type.toUpperCase()}: ${rec.sellerKyc.document_number})`,
    `Buyer KYC (${offer.buyer_kyc_ref ?? offer.buyer_name})`,
    `Signed Offer (${offer.offer_currency} ${offer.offer_amount.toLocaleString()})`,
  ];

  const handoff: TransferHandoff = {
    id: `hof-${Date.now().toString().slice(-6)}`,
    property_id: rec.detail.id,
    accepted_offer_id: offer.id,
    handler_agency: agency,
    handler_reference: handlerRef,
    packet_storage_path: `transaction-packets/${rec.detail.id}/${offer.id}-handoff-packet.json`,
    bundled_documents: bundledDocs,
    dispatched_at: nowIso,
  };

  store.handoffs = store.handoffs.filter((h) => h.property_id !== rec.detail.id);
  store.handoffs.unshift(handoff);

  // 4. Seed the 5-step Transaction Progress Tracker
  store.milestones = store.milestones.filter(
    (m) => m.property_id !== rec.detail.id
  );
  const newMilestones: TransactionMilestone[] = [
    {
      id: `ms-${rec.detail.id.slice(0, 6)}-1`,
      property_id: rec.detail.id,
      accepted_offer_id: offer.id,
      step_name: "Offer Accepted",
      step_order: 1,
      status: "completed",
      notes: `Seller accepted ${offer.buyer_name}'s offer; competing offers closed & parties matched for conveyancing.`,
      updated_at: nowIso,
    },
    {
      id: `ms-${rec.detail.id.slice(0, 6)}-2`,
      property_id: rec.detail.id,
      accepted_offer_id: offer.id,
      step_name: "Physical Document Handover & Advocate Signing",
      step_order: 2,
      status: "in_progress",
      notes: `Coordinate wet-ink transfer forms, Sheha stamps & original paper deeds (${bundledDocs.length} verified items).`,
      updated_at: nowIso,
    },
    {
      id: `ms-${rec.detail.id.slice(0, 6)}-3`,
      property_id: rec.detail.id,
      accepted_offer_id: offer.id,
      step_name: "Government Registry Processing (LARIS / ZanLIS)",
      step_order: 3,
      status: "upcoming",
      notes: `Physical lodgement at ${agency} (Ref: ${handlerRef}).`,
      updated_at: nowIso,
    },
    {
      id: `ms-${rec.detail.id.slice(0, 6)}-4`,
      property_id: rec.detail.id,
      accepted_offer_id: offer.id,
      step_name: "Final Deed Transfer & Sign-off",
      step_order: 4,
      status: "upcoming",
      notes: "Awaiting Registrar wet-ink endorsement & stamp duty clearance.",
      updated_at: nowIso,
    },
    {
      id: `ms-${rec.detail.id.slice(0, 6)}-5`,
      property_id: rec.detail.id,
      accepted_offer_id: offer.id,
      step_name: "Transaction Complete",
      step_order: 5,
      status: "upcoming",
      notes: "Original paper title deed handed to buyer & settlement completed.",
      updated_at: nowIso,
    },
  ];
  store.milestones.push(...newMilestones);

  return {
    ok: true,
    transaction: {
      property: structuredClone(rec.detail),
      accepted_offer: structuredClone(offer),
      handoff: structuredClone(handoff),
      milestones: structuredClone(newMilestones),
    },
  };
}

export function mockAdvanceNextMilestone(propertyId: string): {
  ok: boolean;
  error?: string;
  transaction?: PropertyTransactionOverview;
} {
  const store = getStore();
  const list = store.milestones
    .filter((m) => m.property_id === propertyId)
    .sort((a, b) => a.step_order - b.step_order);

  if (list.length === 0) {
    return { ok: false, error: "Transaction tracker not found" };
  }

  const nowIso = new Date().toISOString();
  const currentInProgress = list.find((m) => m.status === "in_progress");

  if (currentInProgress) {
    currentInProgress.status = "completed";
    currentInProgress.updated_at = nowIso;
    const next = list.find(
      (m) => m.step_order === currentInProgress.step_order + 1
    );
    if (next) {
      next.status = next.step_order === 5 ? "completed" : "in_progress";
      next.updated_at = nowIso;
      if (next.step_order === 5) {
        const rec = store.records.find((r) => r.detail.id === propertyId);
        if (rec) rec.detail.status = "sold";
      }
    }
  } else {
    const firstUpcoming = list.find((m) => m.status === "upcoming");
    if (firstUpcoming) {
      firstUpcoming.status =
        firstUpcoming.step_order === 5 ? "completed" : "in_progress";
      firstUpcoming.updated_at = nowIso;
    }
  }

  const tx = mockGetTransactionByPropertyId(propertyId);
  return { ok: true, transaction: tx ?? undefined };
}

export interface PartnerFeedItem {
  title: string;
  areaName: string;
  locationSlug: string;
  category: PropertyCategory;
  priceAmount: number;
  priceCurrency: CurrencyCode;
  landAreaSqm?: number;
  bedrooms?: number;
  sourcePortal?: string;
  sourceUrl?: string;
  coverUrl?: string;
}

export function mockImportPartnerListings(
  items: PartnerFeedItem[]
): { importedCount: number; listings: ListingDetail[] } {
  const store = getStore();
  const imported: ListingDetail[] = [];

  for (const item of items) {
    const loc =
      SEED_LOCATIONS.find((l) => l.slug === item.locationSlug) ??
      SEED_LOCATIONS[0];
    const id = crypto.randomUUID();
    const refNum = 200 + store.records.length + 1;
    const reference_code = `SH-AGT${refNum}`;
    const slugBase = item.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 55);
    const slug = `${slugBase}-${refNum}`;
    const price_usd =
      item.priceCurrency === "USD"
        ? item.priceAmount
        : Math.round(item.priceAmount / FX_TZS_PER_USD);
    const nowIso = new Date().toISOString();

    const coverUrl =
      item.coverUrl?.trim() ||
      (item.category === "land"
        ? "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1400&q=80"
        : "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1400&q=80");

    const detail: ListingDetail = {
      id,
      slug,
      reference_code,
      title: item.title,
      description: `Syndicated partner listing in ${item.areaName}, ${loc.name}. All buyer enquiries, viewings, and co-broking negotiations are handled exclusively by the Sahihi Homes Agent Desk.`,
      category: item.category,
      purpose: "sale",
      tier: "partner_marketplace",
      status: "published",
      verification_status: "unverified",
      is_verified: false,
      price_amount: item.priceAmount,
      price_currency: item.priceCurrency,
      price_usd,
      price_period: "total",
      is_price_negotiable: true,
      area_name: item.areaName,
      location_name: loc.name,
      location_slug: loc.slug,
      zone: loc.zone ?? "unguja",
      address_line: `${item.areaName}, ${loc.name}`,
      location_precision: "approximate",
      land_area_sqm: item.landAreaSqm ?? null,
      building_area_sqm: null,
      bedrooms: item.bedrooms ?? null,
      bathrooms: null,
      zoning_type: "residential",
      tenure: loc.zone === "mainland" ? "granted_right_of_occupancy" : "zanzibar_lease",
      lease_term_years: 99,
      lease_years_remaining: 90,
      foreigner_eligible: loc.zone !== "mainland",
      lat: loc.lat,
      lng: loc.lng,
      boundary: null,
      cover_url: coverUrl,
      contact_name: "Sahihi Agent Desk (Co-Broker)",
      contact_whatsapp: "+255777123456",
      contact_phone: "+255 777 123 456",
      lead_routing: "sahihi_agent_desk",
      source_portal: item.sourcePortal ?? "Partner Feed",
      is_featured: false,
      boost_score: 0,
      published_at: nowIso,
      verified_at: null,
      features: [
        "Handled by Sahihi Agent Desk",
        "Eligible for 200k TZS Document Audit",
      ],
      media: [
        {
          id: `m-${refNum}`,
          kind: "photo",
          url: coverUrl,
          storage_path: `listing-media/${id}/cover.webp`,
          alt_text: item.title,
          is_cover: true,
          is_professional: false,
        },
      ],
      verified_documents: [],
      organization: {
        name: "Sahihi Agent Desk",
        slug: "sahihi-agent-desk",
        is_verified_partner: true,
      },
    };

    store.records.unshift({
      detail,
      landRecord: {
        listing_id: id,
        title_deed_number: null,
        right_of_occupancy_number: null,
        sheha_letter_ref: null,
        shehia: item.areaName,
        survey_plan_ref: null,
        plot_number: null,
        block_number: null,
        land_use: "Residential",
        ward: item.areaName,
        district: loc.name,
        region: loc.zone === "mainland" ? "Mainland Tanzania" : "Zanzibar",
        registered_owner_name: item.sourcePortal ?? "External Partner",
        laris_parcel_id: null,
        zanlis_parcel_id: null,
        encumbrances: null,
        notes: item.sourceUrl
          ? `Source URL (internal only): ${item.sourceUrl}`
          : "Imported via Partner Feed — leads routed to Sahihi Agent Desk.",
      },
      documents: [],
      sellerKyc: {
        document_type: "brela_certificate",
        document_number: "PARTNER-SYNDICATION",
        full_name: item.sourcePortal ?? "Partner Broker",
        verified: false,
      },
      checklist: {
        title_deed: false,
        survey_plan: false,
        sheha_letter: false,
        site_visit: false,
        boundary_confirmed: false,
        seller_identity: false,
      },
      decisionNotes: null,
      decidedAt: null,
      assignedTo: null,
    });
    imported.push(structuredClone(detail));
  }

  return { importedCount: imported.length, listings: imported };
}
