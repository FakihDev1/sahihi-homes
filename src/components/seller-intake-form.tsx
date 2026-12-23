"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import {
  BadgeCheck,
  Camera,
  CheckCircle2,
  ClipboardCheck,
  FileCheck2,
  Loader2,
  MapPin,
  MessageCircle,
  Save,
  ShieldCheck,
  Sparkles,
  Trash2,
} from "lucide-react";
import { PropertyMap } from "@/components/property-map";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  SAHIHI_AGENT_DESK_WHATSAPP,
  VERIFIED_PACKAGE_PRICE_TZS,
} from "@/lib/format";
import { SEED_LOCATIONS } from "@/lib/mock-store";
import type { ListingDetail } from "@/lib/types";

const formSchema = z.object({
  title: z
    .string()
    .min(10, "Title must be at least 10 characters")
    .max(140, "Title must be under 140 characters"),
  description: z
    .string()
    .min(20, "Provide at least 20 characters describing the parcel or property"),
  category: z.enum(["land", "villa", "residential", "commercial"]),
  purpose: z.enum(["sale", "rent", "lease"]),
  tierChoice: z.enum(["direct_verified", "partner_marketplace"]),
  priceAmount: z.number().positive("Enter a valid price"),
  priceCurrency: z.enum(["TZS", "USD"]),
  isNegotiable: z.boolean(),
  locationSlug: z.string().min(2),
  areaName: z.string().min(2, "Enter the village / shehia / mtaa name"),
  addressLine: z.string().optional(),
  lat: z.number().min(-12).max(-0.9),
  lng: z.number().min(29).max(41),
  landAreaSqm: z.number().positive("Enter plot size in square meters"),
  buildingAreaSqm: z.number().nullable().optional(),
  bedrooms: z.number().int().min(0).max(50).nullable().optional(),
  bathrooms: z.number().int().min(0).max(50).nullable().optional(),
  zoningType: z.string().min(2),
  tenure: z.enum([
    "zanzibar_lease",
    "granted_right_of_occupancy",
    "customary_right_of_occupancy",
    "leasehold",
    "sublease",
    "residential_licence",
    "unregistered",
    "other",
  ]),
  leaseYearsRemaining: z.number().int().min(1).max(99).nullable().optional(),
  foreignerEligible: z.boolean(),
  titleDeedNumber: z.string().optional(),
  shehaLetterRef: z.string().optional(),
  surveyPlanRef: z.string().optional(),
  larisParcelId: z.string().optional(),
  zanlisParcelId: z.string().optional(),
  sellerFullName: z.string().min(2, "Enter legal owner or broker name"),
  sellerIdType: z.enum([
    "zan_id",
    "nida",
    "passport",
    "tin",
    "brela_certificate",
    "driving_licence",
  ]),
  sellerIdNumber: z.string().min(4, "Enter Zan ID, NIDA, or Passport number"),
  contactWhatsapp: z
    .string()
    .regex(/^\+?[0-9]{9,15}$/, "Enter valid WhatsApp number e.g. +255777123456"),
});

type FormValues = z.infer<typeof formSchema>;

const DRAFT_STORAGE_KEY = "sahihi_sell_draft_v1";

export function SellerIntakeForm() {
  const [submitting, setSubmitting] = useState(false);
  const [savingDraft, setSavingDraft] = useState(false);
  const [draftSavedAt, setDraftSavedAt] = useState<string | null>(null);
  const [uploadedDocs, setUploadedDocs] = useState<{
    titleDeedFile?: File;
    shehaLetterFile?: File;
    surveyPlanFile?: File;
    photoFiles: File[];
  }>({ photoFiles: [] });
  const [receipt, setReceipt] = useState<{ listing: ListingDetail } | null>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      description: "",
      category: "land",
      purpose: "sale",
      tierChoice: "direct_verified",
      priceAmount: 280_000_000,
      priceCurrency: "TZS",
      isNegotiable: true,
      locationSlug: "paje",
      areaName: "Paje Kihesa",
      addressLine: "Coastal Road, Paje",
      lat: -6.2655,
      lng: 39.5352,
      landAreaSqm: 1600,
      buildingAreaSqm: null,
      bedrooms: null,
      bathrooms: null,
      zoningType: "tourism",
      tenure: "zanzibar_lease",
      leaseYearsRemaining: 92,
      foreignerEligible: true,
      titleDeedNumber: "",
      shehaLetterRef: "",
      surveyPlanRef: "",
      larisParcelId: "",
      zanlisParcelId: "",
      sellerFullName: "",
      sellerIdType: "zan_id",
      sellerIdNumber: "",
      contactWhatsapp: "",
    },
  });

  const tierChoice = form.watch("tierChoice");
  const lat = form.watch("lat");
  const lng = form.watch("lng");

  // Restore auto-saved local draft on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(DRAFT_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<FormValues>;
        form.reset({ ...form.getValues(), ...parsed });
        setDraftSavedAt("Restored saved draft");
      }
    } catch {
      // ignore corrupted storage
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Auto-save form changes to localStorage so progress is never lost
  useEffect(() => {
    const sub = form.watch((vals) => {
      try {
        localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(vals));
        setDraftSavedAt(
          `Draft auto-saved at ${new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}`
        );
      } catch {
        // ignore quota errors
      }
    });
    return () => sub.unsubscribe();
  }, [form]);

  function clearLocalDraft() {
    localStorage.removeItem(DRAFT_STORAGE_KEY);
    setDraftSavedAt(null);
    form.reset();
    toast.success("Local draft cleared.");
  }

  async function uploadAttachedFiles(listingId: string) {
    const uploads: Array<{ kind: string; file: File; isCover?: boolean }> = [];
    if (uploadedDocs.titleDeedFile) {
      uploads.push({ kind: "title_deed", file: uploadedDocs.titleDeedFile });
    }
    if (uploadedDocs.shehaLetterFile) {
      uploads.push({ kind: "sheha_letter", file: uploadedDocs.shehaLetterFile });
    }
    if (uploadedDocs.surveyPlanFile) {
      uploads.push({ kind: "survey_plan", file: uploadedDocs.surveyPlanFile });
    }
    uploadedDocs.photoFiles.forEach((f, idx) => {
      uploads.push({ kind: "photo", file: f, isCover: idx === 0 });
    });

    for (const item of uploads) {
      const fd = new FormData();
      fd.append("listingId", listingId);
      fd.append("kind", item.kind);
      if (item.isCover) fd.append("isCover", "1");
      fd.append("file", item.file);
      await fetch("/api/seller/uploads", { method: "POST", body: fd });
    }
  }

  async function saveServerDraft() {
    setSavingDraft(true);
    try {
      const values = form.getValues();
      const res = await fetch("/api/seller/listings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          title: values.title?.trim() || "Untitled Zanzibar Property Draft",
          saveAsDraft: true,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        toast.error(data.error ?? "Failed to save draft");
        return;
      }
      if (data.listing?.id) {
        await uploadAttachedFiles(data.listing.id);
      }
      localStorage.removeItem(DRAFT_STORAGE_KEY);
      setDraftSavedAt(null);
      setReceipt(data);
      toast.success("Saved to Drafts in your Seller Portal.");
    } catch {
      toast.error("Network error saving draft");
    } finally {
      setSavingDraft(false);
    }
  }

  async function onSubmit(values: FormValues) {
    setSubmitting(true);
    try {
      const res = await fetch("/api/seller/listings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        toast.error(data.error ?? "Failed to submit property");
        return;
      }
      if (data.listing?.id) {
        await uploadAttachedFiles(data.listing.id);
      }
      localStorage.removeItem(DRAFT_STORAGE_KEY);
      setDraftSavedAt(null);
      setReceipt(data);
      toast.success(
        values.tierChoice === "direct_verified"
          ? "Listing submitted. We will message you on WhatsApp to arrange your pro media."
          : "Listing submitted!"
      );
    } catch {
      toast.error("Network error while submitting listing");
    } finally {
      setSubmitting(false);
    }
  }

  if (receipt) {
    return (
      <div className="rounded-3xl border-2 border-emerald-600/30 bg-white p-6 sm:p-10 shadow-sm space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="size-10 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center">
              <CheckCircle2 className="size-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Submission Confirmed — {receipt.listing.reference_code}
              </h2>
              <p className="text-xs text-slate-500">
                {receipt.listing.title} ({receipt.listing.area_name})
              </p>
            </div>
          </div>

          <span className="rounded-full bg-amber-100 border border-amber-300 px-3 py-1 text-xs font-bold text-amber-950">
            Status: {receipt.listing.verification_status.toUpperCase()}
          </span>
        </div>

        <div className="rounded-2xl bg-[#0F294E] text-white p-5 space-y-3">
          <div className="text-xs font-bold uppercase tracking-wider text-[#F4D58D]">
            Next step
          </div>
          <p className="text-sm font-medium">
            {receipt.listing.media_requested
              ? "Message us on WhatsApp and we will arrange your photo and drone shoot and the document check."
              : "Message us on WhatsApp to arrange the document check for your Verified badge."}
          </p>
          <a
            href={
              "https://wa.me/" +
              SAHIHI_AGENT_DESK_WHATSAPP.replace(/[^0-9]/g, "") +
              "?text=" +
              encodeURIComponent(
                "Assalam Alaikum Sahihi Homes! I have just listed " +
                  receipt.listing.reference_code +
                  " (" +
                  receipt.listing.title +
                  ") in " +
                  receipt.listing.area_name +
                  "." +
                  (receipt.listing.media_requested
                    ? " I would also like to arrange the optional photo and drone shoot."
                    : "") +
                  " Please let me know the next steps for verification."
              )
            }
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-lg bg-[#25D366] hover:bg-[#1ebe5d] px-4 py-2 text-sm font-semibold text-white"
          >
            <MessageCircle className="size-4 fill-white" />
            Message Sahihi on WhatsApp
          </a>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <Button
            className="bg-emerald-800 hover:bg-emerald-900 text-white"
            render={<Link href="/admin/verification" />}
          >
            <ClipboardCheck className="size-4" />
            Open Auditor Queue to Approve (is_verified = true)
          </Button>
          <Button
            variant="outline"
            render={<Link href={`/properties/${receipt.listing.slug}`} />}
          >
            View Property Page
          </Button>
          <Button
            variant="ghost"
            onClick={() => {
              setReceipt(null);
              form.reset();
            }}
          >
            Submit Another Property
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
      {/* Step 1: Optional Media Package vs Free Own-Photos Listing */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#B68B36]">
              Step 1 of 4
            </span>
            <h2 className="text-lg font-bold text-[#0F294E]">
              Media &amp; Publicity Option (Optional Upgrade)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              The <strong>Direct Verified</strong> tick badge is earned by
              submitting valid legal documents below—not by paying for photos.
            </p>
          </div>
          <Sparkles className="size-5 text-[#C49A45]" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => form.setValue("tierChoice", "partner_marketplace")}
            className={`text-left rounded-2xl border-2 p-5 transition-all space-y-2 ${
              tierChoice === "partner_marketplace"
                ? "border-[#0F294E] bg-slate-50 ring-2 ring-[#0F294E]/15"
                : "border-slate-200 hover:border-slate-300"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0F294E] px-3 py-1 text-xs font-semibold text-white">
                <ShieldCheck className="size-3.5 text-[#D4AD58]" />
                Standard Listing (Use Your Own Photos)
              </span>
              <span className="font-bold text-sm text-[#0F294E]">
                Free
              </span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Publish using your own photos at zero cost. If you attach your
              Title Deed, Sheha Letter &amp; Survey Plan below, our auditors can
              still verify your property for the <strong>Verified</strong> tick
              badge. Without documents, it stays unverified.
            </p>
          </button>

          <button
            type="button"
            onClick={() => form.setValue("tierChoice", "direct_verified")}
            className={`text-left rounded-2xl border-2 p-5 transition-all space-y-2 ${
              tierChoice === "direct_verified"
                ? "border-[#C49A45] bg-[#FEF7E6]/60 ring-2 ring-[#C49A45]/25"
                : "border-slate-200 hover:border-slate-300"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0F294E] px-3 py-1 text-xs font-semibold text-white">
                <BadgeCheck className="size-3.5 text-[#D4AD58]" />
                Optional: Pro Media &amp; Priority Boost
              </span>
              <span className="font-bold text-sm text-[#9F792C]">
                TZS {VERIFIED_PACKAGE_PRICE_TZS.toLocaleString()}
              </span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Want stronger buyer publicity? Our team shoots professional HDR
              photography, 4K drone footage &amp; 360° walkthroughs, plus
              30-day priority placement and concierge document pickup.
            </p>
          </button>
        </div>
      </div>

      {/* Step 2: Property Details & Spatial Coordinates */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">
            Step 2 of 4
          </span>
          <h2 className="text-lg font-bold text-slate-900">
            Property Specs &amp; PostGIS Parcel Coordinates
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2 space-y-1.5">
            <Label htmlFor="title">Listing Headline *</Label>
            <Input
              id="title"
              placeholder="e.g. Paje First-Row Beachfront Plot (1,600 m²) with Registered Survey Plan"
              {...form.register("title")}
            />
            {form.formState.errors.title && (
              <p className="text-xs text-rose-600">
                {form.formState.errors.title.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="category">Property Category *</Label>
            <select
              id="category"
              {...form.register("category")}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
            >
              <option value="land">Land &amp; Plots</option>
              <option value="villa">Villas &amp; Coastal</option>
              <option value="residential">Residential Homes</option>
              <option value="commercial">Commercial &amp; Hospitality</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="locationSlug">Region / Hub *</Label>
            <select
              id="locationSlug"
              {...form.register("locationSlug", {
                onChange: (e) => {
                  const found = SEED_LOCATIONS.find(
                    (l) => l.slug === e.target.value
                  );
                  if (found) {
                    form.setValue("lat", found.lat);
                    form.setValue("lng", found.lng);
                    form.setValue("areaName", found.name);
                  }
                },
              })}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
            >
              {SEED_LOCATIONS.map((loc) => (
                <option key={loc.slug} value={loc.slug}>
                  {loc.name} ({loc.zone === "mainland" ? "Mainland" : "Zanzibar"})
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="areaName">Village / Shehia / Mtaa *</Label>
            <Input
              id="areaName"
              placeholder="e.g. Paje Kihesa / Masaki"
              {...form.register("areaName")}
            />
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="col-span-2 space-y-1.5">
              <Label htmlFor="priceAmount">Asking Price *</Label>
              <Input
                id="priceAmount"
                type="number"
                step="any"
                {...form.register("priceAmount", { valueAsNumber: true })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="priceCurrency">Currency</Label>
              <select
                id="priceCurrency"
                {...form.register("priceCurrency")}
                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-sm"
              >
                <option value="TZS">TZS</option>
                <option value="USD">USD</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="landAreaSqm">Land Area (m²) *</Label>
            <Input
              id="landAreaSqm"
              type="number"
              {...form.register("landAreaSqm", { valueAsNumber: true })}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="tenure">Land Tenure Type *</Label>
            <select
              id="tenure"
              {...form.register("tenure")}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
            >
              <option value="zanzibar_lease">
                Zanzibar Gov. Lease (up to 99 yrs)
              </option>
              <option value="granted_right_of_occupancy">
                Mainland Granted Right of Occupancy (CRO)
              </option>
              <option value="customary_right_of_occupancy">
                Customary Right of Occupancy (CCRO)
              </option>
              <option value="sublease">ZIPA / Condominium Sub-Lease</option>
              <option value="leasehold">Registered Leasehold</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="leaseYearsRemaining">Unexpired Lease Years</Label>
            <Input
              id="leaseYearsRemaining"
              type="number"
              {...form.register("leaseYearsRemaining", { valueAsNumber: true })}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="zoningType">Zoning Classification</Label>
            <select
              id="zoningType"
              {...form.register("zoningType")}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
            >
              <option value="tourism">Tourism &amp; Hospitality</option>
              <option value="residential">Residential</option>
              <option value="commercial">Commercial</option>
              <option value="mixed_use">Mixed Use</option>
            </select>
          </div>

          <div className="sm:col-span-2 space-y-1.5">
            <Label htmlFor="description">
              Detailed Property &amp; Infrastructure Description *
            </Label>
            <Textarea
              id="description"
              rows={4}
              placeholder="Describe road access, TANESCO power distance, water supply, beachfront frontage, and surrounding developments..."
              {...form.register("description")}
            />
            {form.formState.errors.description && (
              <p className="text-xs text-rose-600">
                {form.formState.errors.description.message}
              </p>
            )}
          </div>
        </div>

        {/* Interactive Map Pin Selector */}
        <div className="space-y-2 pt-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Label className="inline-flex items-center gap-1.5">
              <MapPin className="size-4 text-emerald-700" />
              Click on the map to pin exact parcel coordinates (WGS84 / PostGIS)
            </Label>
            <span className="font-mono text-xs text-slate-600">
              Lat: {lat.toFixed(5)}, Lng: {lng.toFixed(5)}
            </span>
          </div>
          <PropertyMap
            listings={[]}
            selectedPosition={{ lat, lng }}
            onSelectPosition={(pos) => {
              form.setValue("lat", pos.lat);
              form.setValue("lng", pos.lng);
            }}
            heightClassName="h-[280px]"
          />
        </div>
      </div>

      {/* Step 3: LARIS / ZanLIS Legal Identifiers & Seller Zan ID / NIDA KYC */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">
            Step 3 of 4
          </span>
          <h2 className="text-lg font-bold text-slate-900">
            Legal Document References (LARIS / ZanLIS) &amp; Seller Identity (Zan
            ID / NIDA)
          </h2>
          <p className="text-xs text-slate-500">
            Stored in our restricted RLS table (`public.land_records`) for
            internal verification auditors only — never exposed publicly.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="titleDeedNumber">
              Title Deed / CRO Reference No.
            </Label>
            <Input
              id="titleDeedNumber"
              placeholder="e.g. ZNZ-CL-2024-09912 or CT-DAR-..."
              {...form.register("titleDeedNumber")}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="shehaLetterRef">
              Sheha / Ward Letter Reference
            </Label>
            <Input
              id="shehaLetterRef"
              placeholder="e.g. SH/PAJE/2026/312"
              {...form.register("shehaLetterRef")}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="surveyPlanRef">Registered Survey Plan Ref</Label>
            <Input
              id="surveyPlanRef"
              placeholder="e.g. SP/UNG/SOUTH/6104"
              {...form.register("surveyPlanRef")}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="sellerFullName">
              Registered Owner / Broker Full Name *
            </Label>
            <Input
              id="sellerFullName"
              placeholder="Full legal name on deed"
              {...form.register("sellerFullName")}
            />
            {form.formState.errors.sellerFullName && (
              <p className="text-xs text-rose-600">
                {form.formState.errors.sellerFullName.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="sellerIdType">KYC Identity Document *</Label>
            <select
              id="sellerIdType"
              {...form.register("sellerIdType")}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
            >
              <option value="zan_id">Zanzibar Resident ID (Zan ID)</option>
              <option value="nida">Mainland National ID (NIDA)</option>
              <option value="passport">International Passport</option>
              <option value="brela_certificate">
                BRELA / BPRA Company Certificate
              </option>
            </select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="sellerIdNumber">Zan ID / NIDA Number *</Label>
            <Input
              id="sellerIdNumber"
              placeholder="e.g. ZAN-884120931"
              {...form.register("sellerIdNumber")}
            />
            {form.formState.errors.sellerIdNumber && (
              <p className="text-xs text-rose-600">
                {form.formState.errors.sellerIdNumber.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="contactWhatsapp">
              Direct WhatsApp Number (for Buyer Leads) *
            </Label>
            <Input
              id="contactWhatsapp"
              placeholder="+255777123456"
              {...form.register("contactWhatsapp")}
            />
            {form.formState.errors.contactWhatsapp && (
              <p className="text-xs text-rose-600">
                {form.formState.errors.contactWhatsapp.message}
              </p>
            )}
          </div>
        </div>

        {/* File Uploads for Legal Docs & Seller's Own Property Photos */}
        <div className="pt-4 border-t border-slate-100 space-y-4">
          <div>
            <h3 className="text-sm font-bold text-[#0F294E]">
              Upload Scanned Documents &amp; Your Property Photos (PDF / JPG / PNG)
            </h3>
            <p className="text-xs text-slate-500">
              Legal documents are stored in private, encrypted storage for
              auditors only. Without uploaded/audited docs, the listing will not
              receive the Verified tick.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <label className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-3.5 cursor-pointer hover:border-[#0F294E] transition-colors space-y-1">
              <div className="font-semibold text-slate-800">
                1. Title Deed / Commission Lease Scan
              </div>
              <input
                type="file"
                accept=".pdf,image/*"
                className="block w-full text-xs text-slate-500 file:mr-3 file:rounded-md file:border-0 file:bg-[#0F294E] file:px-2.5 file:py-1 file:text-xs file:font-semibold file:text-white"
                onChange={(e) =>
                  setUploadedDocs((prev) => ({
                    ...prev,
                    titleDeedFile: e.target.files?.[0],
                  }))
                }
              />
              {uploadedDocs.titleDeedFile && (
                <div className="text-emerald-700 font-medium">
                  Attached: {uploadedDocs.titleDeedFile.name}
                </div>
              )}
            </label>

            <label className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-3.5 cursor-pointer hover:border-[#0F294E] transition-colors space-y-1">
              <div className="font-semibold text-slate-800">
                2. Official Sheha Letter Scan
              </div>
              <input
                type="file"
                accept=".pdf,image/*"
                className="block w-full text-xs text-slate-500 file:mr-3 file:rounded-md file:border-0 file:bg-[#0F294E] file:px-2.5 file:py-1 file:text-xs file:font-semibold file:text-white"
                onChange={(e) =>
                  setUploadedDocs((prev) => ({
                    ...prev,
                    shehaLetterFile: e.target.files?.[0],
                  }))
                }
              />
              {uploadedDocs.shehaLetterFile && (
                <div className="text-emerald-700 font-medium">
                  Attached: {uploadedDocs.shehaLetterFile.name}
                </div>
              )}
            </label>

            <label className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-3.5 cursor-pointer hover:border-[#0F294E] transition-colors space-y-1">
              <div className="font-semibold text-slate-800">
                3. Registered Survey Plan Scan
              </div>
              <input
                type="file"
                accept=".pdf,image/*"
                className="block w-full text-xs text-slate-500 file:mr-3 file:rounded-md file:border-0 file:bg-[#0F294E] file:px-2.5 file:py-1 file:text-xs file:font-semibold file:text-white"
                onChange={(e) =>
                  setUploadedDocs((prev) => ({
                    ...prev,
                    surveyPlanFile: e.target.files?.[0],
                  }))
                }
              />
              {uploadedDocs.surveyPlanFile && (
                <div className="text-emerald-700 font-medium">
                  Attached: {uploadedDocs.surveyPlanFile.name}
                </div>
              )}
            </label>

            <label className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-3.5 cursor-pointer hover:border-[#0F294E] transition-colors space-y-1">
              <div className="font-semibold text-slate-800">
                4. Your Property Photos (Optional if ordering 200k Media)
              </div>
              <input
                type="file"
                multiple
                accept="image/*"
                className="block w-full text-xs text-slate-500 file:mr-3 file:rounded-md file:border-0 file:bg-[#C49A45] file:px-2.5 file:py-1 file:text-xs file:font-semibold file:text-white"
                onChange={(e) =>
                  setUploadedDocs((prev) => ({
                    ...prev,
                    photoFiles: Array.from(e.target.files ?? []),
                  }))
                }
              />
              {uploadedDocs.photoFiles.length > 0 && (
                <div className="text-emerald-700 font-medium">
                  {uploadedDocs.photoFiles.length} photo(s) selected
                </div>
              )}
            </label>
          </div>
        </div>
      </div>

      {/* Step 4: Optional pro media, arranged with the Sahihi team on WhatsApp (no online payment) */}
      {tierChoice === "direct_verified" && (
        <div className="rounded-2xl border border-[#C49A45]/40 bg-[#FEF7E6]/60 p-5 flex items-start gap-3">
          <MessageCircle className="size-5 text-[#9F792C] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h2 className="text-sm font-bold text-[#0F294E]">
              Pro media &amp; priority boost
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              After you submit, we will message you on WhatsApp to arrange the
              shoot and agree the details. Nothing to pay online.
            </p>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <div className="flex items-center gap-3 text-xs text-slate-500">
          {draftSavedAt && (
            <>
              <span>{draftSavedAt}</span>
              <button
                type="button"
                onClick={clearLocalDraft}
                className="inline-flex items-center gap-1 text-rose-600 hover:underline font-medium"
              >
                <Trash2 className="size-3.5" />
                Clear
              </button>
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button
            type="button"
            variant="outline"
            size="lg"
            disabled={savingDraft || submitting}
            onClick={saveServerDraft}
            className="border-slate-300 text-[#0F294E]"
          >
            {savingDraft ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Save className="size-4" />
            )}
            Save to Drafts
          </Button>
          <Button
            type="submit"
            size="lg"
            disabled={submitting || savingDraft}
            className="bg-[#0F294E] hover:bg-[#0A1D38] text-white px-6"
          >
            {submitting ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Processing Submission…
              </>
            ) : tierChoice === "direct_verified" ? (
              <>
                <FileCheck2 className="size-4 text-[#D4AD58]" />
                Submit &amp; Request Pro Media
              </>
            ) : (
              <>
                <Camera className="size-4 text-[#D4AD58]" />
                Publish Free Listing (Submit Docs for Verification)
              </>
            )}
          </Button>
        </div>
      </div>
    </form>
  );
}
