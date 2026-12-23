import test from "node:test";
import assert from "node:assert/strict";
import {
  mockAcceptOffer,
  mockAdvanceNextMilestone,
  mockCreateListing,
  mockDecideVerification,
  mockGetSellerListings,
  mockGetVerificationQueue,
  mockPublishDraftListing,
  mockSearchListings,
  mockSubmitOffer,
  SEED_LOCATIONS,
} from "../src/lib/mock-store";
import {
  buildWhatsAppUrl,
  formatDualPrice,
  VERIFIED_PACKAGE_PRICE_TZS,
} from "../src/lib/format";
import { getDictionary } from "../src/lib/i18n";

test("1. Zanzibar-only scope: locations & seeded listings exclude Mainland TZ", () => {
  const mainlandLocations = SEED_LOCATIONS.filter((l) => l.zone === "mainland");
  assert.equal(mainlandLocations.length, 0);

  const slugs = new Set(SEED_LOCATIONS.map((l) => l.slug));
  for (const spot of [
    "fuoni",
    "tunguu",
    "kiembe-samaki",
    "kizimkazi",
    "paje",
    "nungwi",
    "stone-town",
  ]) {
    assert.ok(slugs.has(spot), `Expected Zanzibar location "${spot}" to exist`);
  }

  const { items } = mockSearchListings();
  assert.ok(items.length >= 3);
  for (const item of items) {
    assert.notEqual(item.zone, "mainland");
  }

  const withUtilities = mockSearchListings({ utilitiesOnly: true });
  assert.ok(withUtilities.items.length >= 1);
  assert.ok(withUtilities.items.length <= items.length);
});

test("2. Document-driven verification: free listing WITHOUT docs stays unverified", () => {
  const created = mockCreateListing({
    title: "Fuoni Family Plot (900 m²) — Own Photos Only",
    description:
      "Clean residential plot in Fuoni with tarmac road access, seller using own photos and no legal docs uploaded yet.",
    category: "land",
    purpose: "sale",
    tierChoice: "partner_marketplace",
    priceAmount: 45_000_000,
    priceCurrency: "TZS",
    isNegotiable: true,
    locationSlug: "fuoni",
    areaName: "Fuoni Kijito Upele",
    lat: -6.208,
    lng: 39.245,
    landAreaSqm: 900,
    zoningType: "residential",
    tenure: "zanzibar_lease",
    foreignerEligible: false,
    sellerFullName: "Juma A. Hassan",
    sellerIdType: "zan_id",
    sellerIdNumber: "ZAN-990112233",
    contactWhatsapp: "+255777888999",
  });

  assert.equal(created.listing.media_requested, false);
  assert.equal(created.listing.is_verified, false);
  assert.equal(created.listing.verification_status, "unverified");
  assert.equal(created.listing.status, "published");
});

test("3. Document-driven verification: free listing WITH docs enters pending audit queue", () => {
  const created = mockCreateListing({
    title: "Tunguu Serviced Plot (1,200 m²) — Docs Submitted",
    description:
      "Seller uploaded Title Deed, Sheha letter, and Survey Plan with own photos to earn the Verified tick.",
    category: "land",
    purpose: "sale",
    tierChoice: "partner_marketplace",
    priceAmount: 65_000_000,
    priceCurrency: "TZS",
    isNegotiable: true,
    locationSlug: "tunguu",
    areaName: "Tunguu",
    lat: -6.224,
    lng: 39.322,
    landAreaSqm: 1200,
    zoningType: "residential",
    tenure: "zanzibar_lease",
    foreignerEligible: false,
    titleDeedNumber: "ZNZ-CL-2026-TUNGUU-01",
    shehaLetterRef: "SH/TUNGUU/2026/09",
    surveyPlanRef: "SP/UNG/CENT/9011",
    sellerFullName: "Fatma K. Ali",
    sellerIdType: "zan_id",
    sellerIdNumber: "ZAN-445566778",
    contactWhatsapp: "+255777445500",
  });

  assert.equal(created.listing.media_requested, false);
  assert.equal(created.listing.verification_status, "pending");
  assert.equal(created.listing.status, "pending_review");
  assert.equal(created.listing.is_verified, false);

  // Auditor cannot approve unless all 6 checklist items are true
  const incomplete = mockDecideVerification({
    requestId: created.listing.id,
    decision: "audited",
    notes: "Trying partial approval",
    checklist: {
      title_deed: true,
      survey_plan: true,
      sheha_letter: false,
      site_visit: true,
      boundary_confirmed: true,
      seller_identity: true,
    },
  });
  assert.equal(incomplete.ok, false);

  // Full 6-point audit flips is_verified = true
  const approved = mockDecideVerification({
    requestId: created.listing.id,
    decision: "audited",
    notes: "All 6 checks verified against ZanLIS & Sheha.",
    checklist: {
      title_deed: true,
      survey_plan: true,
      sheha_letter: true,
      site_visit: true,
      boundary_confirmed: true,
      seller_identity: true,
    },
  });
  assert.equal(approved.ok, true);
  assert.equal(approved.listing?.is_verified, true);
  assert.equal(approved.listing?.tier, "direct_verified");
});

test("4. Auditor Queue detects duplicate Title Deed fraud signal", () => {
  const queue = mockGetVerificationQueue();
  const flagged = queue.find((q) => q.listing.reference_code === "SH-ZNZ006");
  assert.ok(flagged, "Expected SH-ZNZ006 to be in audit queue");
  assert.ok(
    flagged.duplicate_signals.length > 0,
    "Expected duplicate title deed signal on SH-ZNZ006"
  );
  assert.equal(flagged.duplicate_signals[0]?.matched_on, "title_deed_number");
});

test("5. Offer selection auto-rejects competing offers & starts 5-step wet-ink tracker", () => {
  const pajeId = "11111111-1111-4111-8111-111111111101";

  const extraOffer = mockSubmitOffer({
    propertyId: pajeId,
    buyerName: "Zanzibar Coastal Ventures",
    buyerPhone: "+255777990011",
    buyerKycRef: "ZAN-100200300",
    offerAmount: 180_000,
    offerCurrency: "USD",
    depositPercent: 30,
    financingType: "cash",
    termsSummary: "Full asking cash offer, 14-day physical deed signing.",
  });
  assert.equal(extraOffer.ok, true);
  assert.ok(extraOffer.offer);

  const accepted = mockAcceptOffer(extraOffer.offer.id);
  assert.equal(accepted.ok, true);
  assert.equal(accepted.transaction?.property.status, "under_offer");
  assert.equal(accepted.transaction?.milestones.length, 5);
  assert.equal(accepted.transaction?.milestones[0]?.status, "completed");
  assert.equal(accepted.transaction?.milestones[1]?.status, "in_progress");

  // Advance through remaining steps to Transaction Complete
  mockAdvanceNextMilestone(pajeId); // Step 2 -> completed, Step 3 -> in_progress
  mockAdvanceNextMilestone(pajeId); // Step 3 -> completed, Step 4 -> in_progress
  const finalStep = mockAdvanceNextMilestone(pajeId); // Step 4 -> completed, Step 5 -> completed
  assert.equal(finalStep.ok, true);
  assert.equal(finalStep.transaction?.milestones[4]?.status, "completed");
});

test("6. Currency formatting, WhatsApp routing & Zanzibari Swahili dictionary", () => {
  assert.equal(VERIFIED_PACKAGE_PRICE_TZS, 200_000);
  const dual = formatDualPrice(441_000_000, "TZS", "TZS");
  assert.ok(dual.primary.includes("TZS"));
  assert.ok(dual.secondary.includes("$"));

  const waUrl = buildWhatsAppUrl({
    title: "Paje Plot",
    reference_code: "SH-ZNZ001",
    slug: "paje-plot",
    contact_whatsapp: "+255777123456",
    area_name: "Paje",
    is_verified: true,
  });
  assert.ok(waUrl.startsWith("https://wa.me/255777123456"));

  const sw = getDictionary("sw");
  assert.equal(sw.card.verifiedBadge, "Imehakikiwa (Sahihi)");
  assert.equal(sw.card.viewProperty, "Chunguza Hati & Ramani →");
});

test("7. Optional pro media is only a request: no payment step, listing still goes to audit", () => {
  const created = mockCreateListing({
    title: "Kizimkazi Beach Plot (1,000 m2) - Pro Media Requested",
    description:
      "Seller owns the plot and asks the Sahihi team to arrange the optional photo and drone shoot over WhatsApp.",
    category: "land",
    purpose: "sale",
    tierChoice: "direct_verified",
    priceAmount: 90_000_000,
    priceCurrency: "TZS",
    isNegotiable: true,
    locationSlug: "kizimkazi",
    areaName: "Kizimkazi Dimbani",
    lat: -6.434,
    lng: 39.466,
    landAreaSqm: 1000,
    zoningType: "tourism",
    tenure: "zanzibar_lease",
    foreignerEligible: true,
    titleDeedNumber: "ZNZ-CL-2026-KIZ-77",
    shehaLetterRef: "SH/KIZIMKAZI/2026/21",
    sellerFullName: "Omar S. Haji",
    sellerIdType: "zan_id",
    sellerIdNumber: "ZAN-221133445",
    contactWhatsapp: "+255777000111",
  });

  assert.equal(created.listing.media_requested, true);
  assert.equal(created.listing.status, "pending_review");
  assert.equal(created.listing.is_verified, false);
  assert.equal("orderId" in created, false);
});

test("8. Draft listings stay private until published from Seller Portal", () => {
  const draft = mockCreateListing({
    title: "Kiembe Samaki Family Home — Work in Progress",
    description: "",
    category: "residential",
    purpose: "sale",
    tierChoice: "partner_marketplace",
    priceAmount: 120_000_000,
    priceCurrency: "TZS",
    isNegotiable: true,
    locationSlug: "kiembe-samaki",
    areaName: "Kiembe Samaki",
    lat: -6.212,
    lng: 39.218,
    landAreaSqm: 600,
    zoningType: "residential",
    tenure: "zanzibar_lease",
    foreignerEligible: false,
    sellerFullName: "Rashid M. Ali",
    sellerIdType: "zan_id",
    sellerIdNumber: "",
    contactWhatsapp: "+255777223344",
    saveAsDraft: true,
  });

  assert.equal(draft.listing.status, "draft");

  // Must NOT appear in public marketplace search while in draft
  const publicSearch = mockSearchListings({ q: "Kiembe Samaki Family Home" });
  assert.equal(publicSearch.items.length, 0);

  // Must appear in seller's own listings
  const sellerListings = mockGetSellerListings();
  assert.ok(sellerListings.some((l) => l.id === draft.listing.id));

  // Publishing transitions draft -> published and makes it searchable
  const pub = mockPublishDraftListing(draft.listing.id);
  assert.equal(pub.ok, true);
  assert.equal(pub.listing?.status, "published");

  const afterPublish = mockSearchListings({ q: "Kiembe Samaki Family Home" });
  assert.equal(afterPublish.items.length, 1);
});

test("9. Ownership enforcement: another seller cannot publish drafts or accept offers", () => {
  const draft = mockCreateListing({
    title: "Mbweni Owned Plot — Ownership Check",
    description: "",
    category: "land",
    purpose: "sale",
    tierChoice: "partner_marketplace",
    priceAmount: 75_000_000,
    priceCurrency: "TZS",
    isNegotiable: true,
    locationSlug: "mbweni",
    areaName: "Mbweni",
    lat: -6.221,
    lng: 39.205,
    landAreaSqm: 800,
    zoningType: "residential",
    tenure: "zanzibar_lease",
    foreignerEligible: false,
    sellerFullName: "Owner A",
    sellerIdType: "zan_id",
    sellerIdNumber: "ZAN-000111222",
    contactWhatsapp: "+255777111222",
    saveAsDraft: true,
    ownerId: "seller-A",
  });

  const denied = mockPublishDraftListing(draft.listing.id, {
    id: "seller-B",
    isAdmin: false,
  });
  assert.equal(denied.ok, false);
  assert.ok(denied.error?.includes("Not authorized"));

  const allowed = mockPublishDraftListing(draft.listing.id, {
    id: "seller-A",
    isAdmin: false,
  });
  assert.equal(allowed.ok, true);

  const offerRes = mockSubmitOffer({
    propertyId: draft.listing.id,
    buyerName: "Buyer Test",
    buyerPhone: "+255777000999",
    offerAmount: 70_000_000,
    offerCurrency: "TZS",
    depositPercent: 20,
    financingType: "cash",
    termsSummary: "Cash offer",
  });
  assert.ok(offerRes.offer);

  const acceptDenied = mockAcceptOffer(offerRes.offer.id, {
    id: "seller-B",
    isAdmin: false,
  });
  assert.equal(acceptDenied.ok, false);
  assert.ok(acceptDenied.error?.includes("Not authorized"));

  const acceptAllowed = mockAcceptOffer(offerRes.offer.id, {
    id: "seller-A",
    isAdmin: false,
  });
  assert.equal(acceptAllowed.ok, true);
});
