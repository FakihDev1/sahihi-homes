"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  CheckCircle2,
  Clock,
  FileCheck2,
  Handshake,
  Loader2,
  Plus,
  Search,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import { useLanguage } from "@/components/language-provider";
import { TransactionTracker } from "@/components/transaction-tracker";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatDualPrice } from "@/lib/format";
import type {
  ListingSummary,
  PropertyOffer,
  PropertyTransactionOverview,
} from "@/lib/types";

type SellerTab = "offers" | "transfers" | "properties";

function initials(name: string): string {
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "")).toUpperCase() || "SH";
}

export function SellerDashboardClient({
  initialOffers,
  initialTransactions,
  listings,
}: {
  initialOffers: PropertyOffer[];
  initialTransactions: PropertyTransactionOverview[];
  listings: ListingSummary[];
}) {
  const { t } = useLanguage();
  const [tab, setTab] = useState<SellerTab>("offers");
  const [offers, setOffers] = useState<PropertyOffer[]>(initialOffers);
  const [transactions, setTransactions] =
    useState<PropertyTransactionOverview[]>(initialTransactions);
  const [sellerListings, setSellerListings] =
    useState<ListingSummary[]>(listings);
  const [publishingId, setPublishingId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [confirmOffer, setConfirmOffer] = useState<PropertyOffer | null>(null);
  const [accepting, setAccepting] = useState(false);

  const pendingOffers = offers.filter((o) => o.status === "pending");
  const verifiedListingsCount = sellerListings.filter((l) => l.is_verified).length;

  async function handlePublishDraft(listingId: string) {
    setPublishingId(listingId);
    try {
      const res = await fetch("/api/seller/listings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ listingId }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        toast.error(data.error ?? "Failed to publish draft");
        return;
      }
      setSellerListings((prev) =>
        prev.map((item) =>
          item.id === listingId ? { ...item, ...data.listing } : item
        )
      );
      toast.success("Draft published!");
    } catch {
      toast.error("Network error publishing draft");
    } finally {
      setPublishingId(null);
    }
  }

  const filteredOffers = offers.filter((o) => {
    const matchesQuery =
      !searchQuery.trim() ||
      o.buyer_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.property_title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.property_ref.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || o.status === statusFilter;
    return matchesQuery && matchesStatus;
  });

  async function handleAcceptOffer(offer: PropertyOffer) {
    setAccepting(true);
    try {
      const res = await fetch("/api/seller/offers/accept", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ offerId: offer.id }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        toast.error(data.error ?? "Failed to accept offer");
        return;
      }

      // Update local offers state: accept selected, reject competing pending offers on same property
      setOffers((prev) =>
        prev.map((o) => {
          if (o.property_id !== offer.property_id) return o;
          if (o.id === offer.id) return { ...o, status: "accepted" };
          if (o.status === "pending") return { ...o, status: "rejected" };
          return o;
        })
      );

      if (data.transaction) {
        setTransactions((prev) => [
          data.transaction,
          ...prev.filter(
            (t) => t.property.id !== data.transaction.property.id
          ),
        ]);
      }

      setConfirmOffer(null);
      setTab("transfers");
      toast.success(
        `Offer accepted! Documents bundled & routed to ${
          data.transaction?.handoff?.handler_agency ?? "Land Registry Handlers"
        }.`
      );
    } catch {
      toast.error("Network error accepting offer");
    } finally {
      setAccepting(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* Clean Greeting Header (Front Desk / StaffSync style) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-800">
            {t.seller.eyebrow}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            {t.seller.title}
          </h1>
          <p className="text-sm text-slate-500">
            {t.seller.subtitle}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            render={<Link href="/admin/verification" />}
            className="border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          >
            <ShieldCheck className="size-4 text-teal-700" />
            Auditor Queue
          </Button>
          <Button
            render={<Link href="/sell" />}
            className="bg-[#0F294E] hover:bg-[#0A1D38] text-white shadow-xs"
          >
            <Plus className="size-4 text-[#D4AD58]" />
            New Property Listing
          </Button>
        </div>
      </div>

      {/* 4 KPI Cards (Front Desk inspiration: crisp white, soft colored icon square, subtle corner arc) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="pointer-events-none absolute -right-6 -top-6 size-24 rounded-full bg-blue-50/80" />
          <div className="flex items-center justify-between">
            <div className="size-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-xs">
              <Handshake className="size-5" />
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
              <TrendingUp className="size-3" /> Live
            </span>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-bold text-slate-900">
              {pendingOffers.length}
            </div>
            <div className="text-xs font-medium text-slate-500 mt-0.5">
              Pending Offers to Review
            </div>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="pointer-events-none absolute -right-6 -top-6 size-24 rounded-full bg-emerald-50/80" />
          <div className="flex items-center justify-between">
            <div className="size-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-xs">
              <FileCheck2 className="size-5" />
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
              LARIS / ZanLIS
            </span>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-bold text-slate-900">
              {transactions.length}
            </div>
            <div className="text-xs font-medium text-slate-500 mt-0.5">
              Active Title Transfers
            </div>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="pointer-events-none absolute -right-6 -top-6 size-24 rounded-full bg-indigo-50/80" />
          <div className="flex items-center justify-between">
            <div className="size-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-xs">
              <Building2 className="size-5" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-bold text-slate-900">
              {listings.length}
            </div>
            <div className="text-xs font-medium text-slate-500 mt-0.5">
              Total Portfolio Listings
            </div>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="pointer-events-none absolute -right-6 -top-6 size-24 rounded-full bg-amber-50/80" />
          <div className="flex items-center justify-between">
            <div className="size-10 rounded-xl bg-amber-500 text-white flex items-center justify-center shadow-xs">
              <BadgeCheck className="size-5" />
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
              Audited
            </span>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-bold text-slate-900">
              {verifiedListingsCount}
            </div>
            <div className="text-xs font-medium text-slate-500 mt-0.5">
              Direct Verified Parcels
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Card (Underlined Tabs + Search + Clean Table) */}
      <div className="rounded-2xl border border-slate-200/80 bg-white shadow-xs overflow-hidden">
        <div className="p-6 pb-0 border-b border-slate-100 space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Offers &amp; Registry Handoffs
              </h2>
              <p className="text-xs text-slate-500">
                {offers.length} total offers • {transactions.length} active
                escrow transfers
              </p>
            </div>

            {tab === "offers" && (
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="relative">
                  <Search className="size-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search buyer or property..."
                    className="h-9 w-56 rounded-lg border border-slate-200 bg-slate-50/60 pl-9 pr-3 text-xs text-slate-900 focus:border-teal-700 focus:bg-white focus:outline-none"
                  />
                </div>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700"
                >
                  <option value="all">All Statuses</option>
                  <option value="pending">Pending Review</option>
                  <option value="accepted">Accepted</option>
                  <option value="rejected">Declined</option>
                </select>
              </div>
            )}
          </div>

          {/* Underlined Tabs */}
          <div className="flex items-center gap-6 text-sm">
            <button
              type="button"
              onClick={() => setTab("offers")}
              className={`pb-3 font-medium border-b-2 transition-colors ${
                tab === "offers"
                  ? "border-teal-800 text-slate-900 font-semibold"
                  : "border-transparent text-slate-500 hover:text-slate-800"
              }`}
            >
              {t.seller.tabOffers} ({pendingOffers.length})
            </button>
            <button
              type="button"
              onClick={() => setTab("transfers")}
              className={`pb-3 font-medium border-b-2 transition-colors ${
                tab === "transfers"
                  ? "border-teal-800 text-slate-900 font-semibold"
                  : "border-transparent text-slate-500 hover:text-slate-800"
              }`}
            >
              {t.seller.tabTransfers} ({transactions.length})
            </button>
            <button
              type="button"
              onClick={() => setTab("properties")}
              className={`pb-3 font-medium border-b-2 transition-colors ${
                tab === "properties"
                  ? "border-teal-800 text-slate-900 font-semibold"
                  : "border-transparent text-slate-500 hover:text-slate-800"
              }`}
            >
              {t.seller.tabProperties} ({listings.length})
            </button>
          </div>
        </div>

        {/* Tab 1: Incoming Offers Table */}
        {tab === "offers" && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-6">Buyer / Investor</th>
                  <th className="py-3.5 px-4">Property</th>
                  <th className="py-3.5 px-4">Offer Amount</th>
                  <th className="py-3.5 px-4">Terms &amp; Deposit</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredOffers.map((offer) => {
                  const dual = formatDualPrice(
                    offer.offer_amount,
                    offer.offer_currency,
                    offer.offer_currency
                  );
                  return (
                    <tr
                      key={offer.id}
                      className="hover:bg-slate-50/70 transition-colors"
                    >
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="size-9 rounded-lg bg-slate-900 text-white text-xs font-bold flex items-center justify-center shrink-0">
                            {initials(offer.buyer_name)}
                          </div>
                          <div>
                            <div className="font-semibold text-slate-900">
                              {offer.buyer_name}
                            </div>
                            <div className="text-xs text-slate-500">
                              {offer.buyer_kyc_ref ?? offer.buyer_phone}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-4 px-4">
                        <Link
                          href={`/properties/${offer.property_slug}`}
                          className="font-medium text-slate-900 hover:text-teal-800 line-clamp-1 max-w-[230px]"
                        >
                          {offer.property_title}
                        </Link>
                        <div className="text-xs text-slate-500 font-mono">
                          {offer.property_ref} • {offer.property_area}
                        </div>
                      </td>

                      <td className="py-4 px-4">
                        <div className="font-bold text-slate-900">
                          {dual.primary}
                        </div>
                        <div className="text-xs text-slate-500">
                          {dual.secondary}
                        </div>
                      </td>

                      <td className="py-4 px-4 max-w-[260px]">
                        <div className="text-xs font-semibold text-slate-800 capitalize">
                          {offer.deposit_percent}% Deposit •{" "}
                          {offer.financing_type}
                        </div>
                        <p className="text-xs text-slate-500 line-clamp-2">
                          {offer.terms_summary}
                        </p>
                      </td>

                      <td className="py-4 px-4">
                        {offer.status === "pending" && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-amber-800">
                            <Clock className="size-3" /> Pending
                          </span>
                        )}
                        {offer.status === "accepted" && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-emerald-700">
                            <CheckCircle2 className="size-3" /> Accepted
                          </span>
                        )}
                        {offer.status === "rejected" && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                            Declined
                          </span>
                        )}
                      </td>

                      <td className="py-4 px-6 text-right">
                        {offer.status === "pending" ? (
                          <Button
                            size="sm"
                            onClick={() => setConfirmOffer(offer)}
                            className="bg-[#0F294E] hover:bg-[#0A1D38] text-white"
                          >
                            {t.seller.acceptOffer}
                            <ArrowRight className="size-3.5 text-[#D4AD58]" />
                          </Button>
                        ) : offer.status === "accepted" ? (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setTab("transfers")}
                            className="border-emerald-200 text-emerald-800 hover:bg-emerald-50"
                          >
                            View Tracker →
                          </Button>
                        ) : (
                          <span className="text-xs text-slate-400">Closed</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Tab 2: Transaction Progress Trackers & Government Handler Handoffs */}
        {tab === "transfers" && (
          <div className="p-6 space-y-6 bg-slate-50/40">
            {transactions.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
                Accept an offer from the Incoming Offers tab to automatically
                generate the encrypted Government Handler Packet and start the
                5-step transfer tracker.
              </div>
            ) : (
              transactions.map((tx) => (
                <TransactionTracker
                  key={tx.handoff.id}
                  transaction={tx}
                  canAdvance
                  onUpdated={(updated) =>
                    setTransactions((prev) =>
                      prev.map((item) =>
                        item.property.id === updated.property.id
                          ? updated
                          : item
                      )
                    )
                  }
                />
              ))
            )}
          </div>
        )}

        {/* Tab 3: Seller Properties */}
        {tab === "properties" && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-6">Ref</th>
                  <th className="py-3.5 px-4">Property</th>
                  <th className="py-3.5 px-4">Asking Price</th>
                  <th className="py-3.5 px-4">Trust Status</th>
                  <th className="py-3.5 px-6 text-right">View</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {sellerListings.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70">
                    <td className="py-4 px-6 font-mono text-xs font-semibold text-slate-700">
                      {item.reference_code}
                    </td>
                    <td className="py-4 px-4">
                      <div className="font-semibold text-slate-900">
                        {item.title}
                      </div>
                      <div className="text-xs text-slate-500">
                        {item.area_name}, {item.location_name}
                      </div>
                    </td>
                    <td className="py-4 px-4 font-semibold text-slate-900">
                      {
                        formatDualPrice(
                          item.price_amount,
                          item.price_currency,
                          item.price_currency
                        ).primary
                      }
                    </td>
                    <td className="py-4 px-4">
                      {item.status === "draft" ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                          Draft (Private)
                        </span>
                      ) : item.is_verified ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                          <BadgeCheck className="size-3.5" /> Direct Verified
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                          {item.status === "pending_review"
                            ? "Pending Audit"
                            : "Unverified"}
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-6 text-right">
                      {item.status === "draft" ? (
                        <Button
                          size="sm"
                          disabled={publishingId === item.id}
                          onClick={() => handlePublishDraft(item.id)}
                          className="bg-[#0F294E] hover:bg-[#0A1D38] text-white"
                        >
                          {publishingId === item.id ? (
                            <Loader2 className="size-3.5 animate-spin" />
                          ) : (
                            "Publish Draft"
                          )}
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          variant="outline"
                          render={<Link href={`/properties/${item.slug}`} />}
                        >
                          Open Listing
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Confirm Offer Acceptance & Automated Handoff Modal */}
      <Dialog
        open={Boolean(confirmOffer)}
        onOpenChange={(open) => !open && setConfirmOffer(null)}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Confirm Offer Acceptance &amp; Registry Handoff</DialogTitle>
            <DialogDescription>
              Accepting this offer transitions the property to{" "}
              <strong>Under Offer</strong> and triggers automated government
              transfer processing.
            </DialogDescription>
          </DialogHeader>

          {confirmOffer && (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Buyer:</span>
                <span className="font-semibold text-slate-900">
                  {confirmOffer.buyer_name}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Accepted Amount:</span>
                <span className="font-bold text-emerald-800">
                  {confirmOffer.offer_currency}{" "}
                  {confirmOffer.offer_amount.toLocaleString()}
                </span>
              </div>
              <div className="pt-2 border-t border-slate-200 text-slate-600 space-y-1">
                <div>1. Competing pending offers will be automatically declined.</div>
                <div>
                  2. Title Deed, Survey Plan, Sheha Letter &amp; Zan ID / NIDA
                  credentials will be bundled into an encrypted Supabase Storage
                  packet.
                </div>
                <div>
                  3. Packet will be dispatched to Land Registry Handlers &amp; the
                  5-step tracker will begin.
                </div>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setConfirmOffer(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              disabled={accepting}
              onClick={() => confirmOffer && handleAcceptOffer(confirmOffer)}
              className="bg-teal-800 hover:bg-teal-900 text-white"
            >
              {accepting ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                "Accept Offer & Dispatch Packet"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
