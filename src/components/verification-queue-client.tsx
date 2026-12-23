"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  AlertTriangle,
  BadgeCheck,
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  FileCheck2,
  Loader2,
  MapPin,
  ShieldAlert,
  UserCheck,
  Wallet,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { DOCUMENT_LABELS, formatDualPrice } from "@/lib/format";
import type { AuditChecklist, VerificationQueueItem } from "@/lib/types";

const CHECKLIST_ITEMS: Array<{
  key: keyof AuditChecklist;
  label: string;
  helper: string;
}> = [
  {
    key: "title_deed",
    label: "Title Deed / CRO Registry Verified",
    helper: "Cross-checked against LARIS (Mainland) or ZanLIS (Zanzibar).",
  },
  {
    key: "sheha_letter",
    label: "Official Sheha / Ward Letter Confirmed",
    helper: "Confirmed no family or neighbour boundary claims.",
  },
  {
    key: "survey_plan",
    label: "Registered Survey Plan Checked",
    helper: "Plot number, block, and area match official survey diagram.",
  },
  {
    key: "site_visit",
    label: "On-Site Field Visit Completed",
    helper: "Physical inspection & 4K drone/HDR capture performed.",
  },
  {
    key: "boundary_confirmed",
    label: "PostGIS Parcel Beacons Confirmed",
    helper: "Corner beacons match WGS84 polygon coordinates.",
  },
  {
    key: "seller_identity",
    label: "Seller Zan ID / NIDA / Passport KYC Verified",
    helper: "Seller identity matches registered owner or valid power of attorney.",
  },
];

export function VerificationQueueClient({
  initialItems,
}: {
  initialItems: VerificationQueueItem[];
}) {
  const [items, setItems] = useState<VerificationQueueItem[]>(initialItems);
  const [activeId, setActiveId] = useState<string>(
    initialItems.find((i) => i.status !== "audited")?.id ??
      initialItems[0]?.id ??
      ""
  );
  const [notes, setNotes] = useState<string>("");
  const [processing, setProcessing] = useState(false);

  const activeItem = items.find((i) => i.id === activeId) ?? items[0];

  function toggleChecklistKey(key: keyof AuditChecklist, checked: boolean) {
    if (!activeItem) return;
    setItems((prev) =>
      prev.map((item) =>
        item.id === activeItem.id
          ? {
              ...item,
              checklist: {
                ...item.checklist,
                [key]: checked,
              },
            }
          : item
      )
    );
  }

  async function submitDecision(
    decision: "audited" | "rejected" | "needs_info"
  ) {
    if (!activeItem) return;
    setProcessing(true);
    try {
      const res = await fetch("/api/admin/verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requestId: activeItem.id,
          decision,
          notes:
            notes.trim() ||
            (decision === "audited"
              ? "All 6 legal & spatial checks passed. Promoted to Direct Verified."
              : ""),
          checklist: activeItem.checklist,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        toast.error(data.error ?? "Failed to update verification status");
        return;
      }

      setItems((prev) =>
        prev.map((item) =>
          item.id === activeItem.id
            ? {
                ...item,
                status: decision,
                decision_notes: notes,
                decided_at: new Date().toISOString(),
                listing: data.listing ?? item.listing,
              }
            : item
        )
      );

      toast.success(
        decision === "audited"
          ? `${activeItem.listing.reference_code} approved! is_verified = true & promoted to Direct Verified.`
          : `${activeItem.listing.reference_code} marked as ${decision}.`
      );
      setNotes("");
    } catch {
      toast.error("Network error while recording audit decision");
    } finally {
      setProcessing(false);
    }
  }

  if (!activeItem) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
        No verification requests in queue.
      </div>
    );
  }

  const prices = formatDualPrice(
    activeItem.listing.price_amount,
    activeItem.listing.price_currency,
    "TZS"
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left Queue List */}
      <div className="lg:col-span-4 space-y-3">
        <div className="text-xs font-bold uppercase tracking-wider text-slate-500 px-1">
          Audit Queue ({items.length} Dossiers)
        </div>
        <div className="space-y-2.5">
          {items.map((item) => {
            const isSelected = item.id === activeItem.id;
            const hasFraudSignal = item.duplicate_signals.length > 0;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveId(item.id)}
                className={`w-full text-left rounded-2xl border p-4 transition-all space-y-2 ${
                  isSelected
                    ? "border-emerald-700 bg-emerald-50/60 ring-2 ring-emerald-700/15"
                    : "border-slate-200 bg-white hover:border-slate-300"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-slate-800">
                    {item.listing.reference_code}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      item.listing.is_verified
                        ? "bg-emerald-900 text-white"
                        : item.status === "rejected"
                        ? "bg-rose-100 text-rose-800"
                        : "bg-amber-100 text-amber-950"
                    }`}
                  >
                    {item.listing.is_verified
                      ? "is_verified = true"
                      : item.status}
                  </span>
                </div>

                <div className="font-semibold text-sm text-slate-900 line-clamp-1">
                  {item.listing.title}
                </div>

                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="size-3 text-emerald-700" />
                    {item.listing.area_name}
                  </span>
                  {item.listing.media_requested && (
                    <span className="text-[#9F792C] font-semibold">
                      Pro media requested
                    </span>
                  )}
                </div>

                {hasFraudSignal && (
                  <div className="flex items-center gap-1.5 rounded-lg bg-rose-50 border border-rose-200 px-2.5 py-1 text-[11px] font-semibold text-rose-800">
                    <AlertTriangle className="size-3.5 text-rose-600 shrink-0" />
                    Duplicate Title Deed Alert!
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Right Auditor Workspace */}
      <div className="lg:col-span-8 space-y-6">
        {/* Duplicate Title Deed / Survey Fraud Alert Banner */}
        {activeItem.duplicate_signals.length > 0 && (
          <div className="rounded-2xl border-2 border-rose-500 bg-rose-50 p-5 space-y-2">
            <div className="flex items-center gap-2 font-bold text-sm text-rose-950">
              <AlertTriangle className="size-5 text-rose-600 shrink-0" />
              Automated Fraud Signal: Duplicate Land Reference Detected
            </div>
            <p className="text-xs text-rose-900 leading-relaxed">
              The Title Deed or Survey Plan submitted on this dossier matches an
              existing property in `public.land_records`. Do not toggle{" "}
              <code>is_verified = true</code> without physical Commission for
              Lands verification:
            </p>
            <ul className="text-xs font-semibold text-rose-950 list-disc pl-5">
              {activeItem.duplicate_signals.map((sig) => (
                <li key={sig.listing_id}>
                  Matches <strong>{sig.title}</strong> on{" "}
                  <code>{sig.matched_on}</code> (
                  <Link
                    href={`/properties/${sig.slug}`}
                    className="underline hover:text-rose-700"
                  >
                    inspect existing listing
                  </Link>
                  )
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Dossier Header */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-bold text-slate-800">
                  {activeItem.listing.reference_code}
                </span>
                <span className="text-xs text-slate-500">
                  {activeItem.listing.area_name},{" "}
                  {activeItem.listing.location_name}
                </span>
              </div>
              <h2 className="text-xl font-bold text-slate-900">
                {activeItem.listing.title}
              </h2>
              <p className="text-xs text-slate-600">
                Asking: <strong>{prices.primary}</strong> ({prices.secondary}) •{" "}
                {activeItem.listing.land_area_sqm?.toLocaleString() ?? "—"} m²
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                render={
                  <Link
                    href={`/properties/${activeItem.listing.slug}`}
                    target="_blank"
                  />
                }
              >
                <ExternalLink className="size-3.5" />
                Preview Listing
              </Button>
            </div>
          </div>

          {/* Private Land Record (LARIS / ZanLIS) & Seller KYC Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-900">
                <FileCheck2 className="size-4 text-emerald-700" />
                Private Land Registry Record (RLS Protected)
              </div>
              <dl className="space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <dt className="text-slate-500">Title Deed / CRO No:</dt>
                  <dd className="font-mono font-semibold text-slate-900">
                    {activeItem.land_record.title_deed_number ?? "Not provided"}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-500">Sheha Letter Ref:</dt>
                  <dd className="font-mono font-semibold text-slate-900">
                    {activeItem.land_record.sheha_letter_ref ?? "Not provided"}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-500">Survey Plan Ref:</dt>
                  <dd className="font-mono font-semibold text-slate-900">
                    {activeItem.land_record.survey_plan_ref ?? "Not provided"}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-500">LARIS / ZanLIS Key:</dt>
                  <dd className="font-mono font-semibold text-emerald-800">
                    {activeItem.land_record.zanlis_parcel_id ??
                      activeItem.land_record.laris_parcel_id ??
                      "Pending sync"}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-500">WGS84 Coordinates:</dt>
                  <dd className="font-mono text-slate-800">
                    {activeItem.listing.lat.toFixed(5)},{" "}
                    {activeItem.listing.lng.toFixed(5)}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-900">
                <UserCheck className="size-4 text-emerald-700" />
                Seller identity (KYC)
              </div>
              <dl className="space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <dt className="text-slate-500">Registered Owner:</dt>
                  <dd className="font-semibold text-slate-900">
                    {activeItem.seller_kyc.full_name}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-500">Identity Document:</dt>
                  <dd className="font-mono font-semibold text-slate-900 uppercase">
                    {activeItem.seller_kyc.document_type}:{" "}
                    {activeItem.seller_kyc.document_number}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-slate-500">Pro media (optional):</dt>
                  <dd className="font-semibold text-[#9F792C]">
                    {activeItem.listing.media_requested
                      ? "Requested: arrange on WhatsApp"
                      : "Not requested"}
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          {/* Uploaded Private Documents */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Uploaded Legal Documents (`listing-documents` private bucket)
            </h3>
            {activeItem.documents.length === 0 ? (
              <p className="text-xs text-slate-500">
                No PDFs attached to this dossier yet.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {activeItem.documents.map((doc) => (
                  <div
                    key={doc.id}
                    className="rounded-xl border border-slate-200 p-3 space-y-1 bg-white"
                  >
                    <div className="text-xs font-bold text-slate-900">
                      {DOCUMENT_LABELS[doc.doc_type]}
                    </div>
                    <div className="font-mono text-[11px] text-emerald-800">
                      Ref: {doc.reference_number ?? "—"}
                    </div>
                    <div className="text-[11px] text-slate-500 truncate">
                      {doc.issued_by}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 6-Point Auditor Checklist (Enforced by `public.decide_verification` in SQL) */}
          <div className="space-y-3 pt-2 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <ClipboardCheck className="size-4 text-emerald-700" />
                Mandatory 6-Point Verification Checklist
              </h3>
              <span className="text-[11px] text-slate-500">
                All 6 items must be checked to set <code>is_verified = true</code>
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {CHECKLIST_ITEMS.map((item) => {
                const checked = Boolean(activeItem.checklist[item.key]);
                return (
                  <label
                    key={item.key}
                    className={`flex items-start gap-3 rounded-xl border p-3 cursor-pointer transition-colors ${
                      checked
                        ? "border-emerald-300 bg-emerald-50/50"
                        : "border-slate-200 bg-white"
                    }`}
                  >
                    <Checkbox
                      checked={checked}
                      onCheckedChange={(val) =>
                        toggleChecklistKey(item.key, Boolean(val))
                      }
                    />
                    <div className="space-y-0.5">
                      <div className="text-xs font-semibold text-slate-900">
                        {item.label}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {item.helper}
                      </div>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Auditor Decision Notes & Action Buttons */}
          <div className="space-y-3 pt-2 border-t border-slate-100">
            <Textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Auditor decision notes (required when rejecting or requesting additional documents)..."
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  disabled={processing}
                  onClick={() => submitDecision("rejected")}
                >
                  <XCircle className="size-4" />
                  Reject Dossier
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={processing}
                  onClick={() => submitDecision("needs_info")}
                >
                  <ShieldAlert className="size-4 text-amber-600" />
                  Request More Info
                </Button>
              </div>

              <Button
                type="button"
                disabled={processing}
                onClick={() => submitDecision("audited")}
                className="bg-emerald-800 hover:bg-emerald-900 text-white"
              >
                {processing ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <BadgeCheck className="size-4 text-amber-300" />
                )}
                Approve &amp; Toggle is_verified = true
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
