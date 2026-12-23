"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Handshake, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { CurrencyCode } from "@/lib/types";

export function MakeOfferDialog({
  propertyId,
  propertyTitle,
  askingAmount,
  askingCurrency,
}: {
  propertyId: string;
  propertyTitle: string;
  askingAmount: number;
  askingCurrency: CurrencyCode;
}) {
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [buyerName, setBuyerName] = useState("");
  const [buyerEmail, setBuyerEmail] = useState("");
  const [buyerPhone, setBuyerPhone] = useState("+255");
  const [buyerKycRef, setBuyerKycRef] = useState("");
  const [offerAmount, setOfferAmount] = useState(String(askingAmount));
  const [offerCurrency, setOfferCurrency] =
    useState<CurrencyCode>(askingCurrency);
  const [depositPercent, setDepositPercent] = useState("20");
  const [financingType, setFinancingType] = useState<
    "cash" | "mortgage" | "installment"
  >("cash");
  const [termsSummary, setTermsSummary] = useState(
    "Cash offer subject to clean LARIS / ZanLIS title transfer within 21 days."
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/offers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          propertyId,
          buyerName,
          buyerEmail,
          buyerPhone,
          buyerKycRef,
          offerAmount: Number(offerAmount),
          offerCurrency,
          depositPercent: Number(depositPercent),
          financingType,
          termsSummary,
        }),
      });
      const data = await res.json();
      if (res.status === 401) {
        toast.error("Please sign in first to submit a formal offer.");
        window.location.href = `/login?next=${encodeURIComponent(window.location.pathname)}`;
        return;
      }
      if (!res.ok || !data.ok) {
        toast.error(data.error ?? "Could not submit offer");
        return;
      }
      toast.success(
        "Offer submitted to seller! They can review and accept it in the Seller Portal."
      );
      setOpen(false);
    } catch {
      toast.error("Network error submitting offer");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button
            variant="outline"
            className="w-full border-teal-700/30 bg-teal-50/60 hover:bg-teal-100/70 text-teal-950 font-semibold h-11"
          />
        }
      >
        <Handshake className="size-4 text-teal-800" />
        Submit Formal Offer
      </DialogTrigger>

      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Submit Formal Property Offer</DialogTitle>
          <DialogDescription>
            {propertyTitle}. Your offer and KYC reference will appear in the
            seller&apos;s dashboard for comparison and acceptance.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor="buyerName">Full Name / Company *</Label>
              <Input
                id="buyerName"
                required
                placeholder="e.g. Amani Holdings Ltd"
                value={buyerName}
                onChange={(e) => setBuyerName(e.target.value)}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="buyerPhone">Phone / WhatsApp *</Label>
              <Input
                id="buyerPhone"
                required
                value={buyerPhone}
                onChange={(e) => setBuyerPhone(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor="buyerEmail">Email</Label>
              <Input
                id="buyerEmail"
                type="email"
                placeholder="buyer@domain.com"
                value={buyerEmail}
                onChange={(e) => setBuyerEmail(e.target.value)}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="buyerKycRef">Zan ID / NIDA / Passport Ref</Label>
              <Input
                id="buyerKycRef"
                placeholder="For transfer deed packet"
                value={buyerKycRef}
                onChange={(e) => setBuyerKycRef(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2 space-y-1">
              <Label htmlFor="offerAmount">Offer Amount *</Label>
              <Input
                id="offerAmount"
                type="number"
                required
                value={offerAmount}
                onChange={(e) => setOfferAmount(e.target.value)}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="offerCurrency">Currency</Label>
              <select
                id="offerCurrency"
                value={offerCurrency}
                onChange={(e) =>
                  setOfferCurrency(e.target.value as CurrencyCode)
                }
                className="w-full h-8 rounded-lg border border-input bg-white px-2.5 text-sm"
              >
                <option value="USD">USD</option>
                <option value="TZS">TZS</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor="depositPercent">Escrow Deposit (%)</Label>
              <Input
                id="depositPercent"
                type="number"
                min={5}
                max={100}
                value={depositPercent}
                onChange={(e) => setDepositPercent(e.target.value)}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="financingType">Funding Type</Label>
              <select
                id="financingType"
                value={financingType}
                onChange={(e) =>
                  setFinancingType(
                    e.target.value as "cash" | "mortgage" | "installment"
                  )
                }
                className="w-full h-8 rounded-lg border border-input bg-white px-2.5 text-sm"
              >
                <option value="cash">Cash / Wire</option>
                <option value="mortgage">Bank Mortgage</option>
                <option value="installment">Installments</option>
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <Label htmlFor="termsSummary">Terms &amp; Contingencies *</Label>
            <Textarea
              id="termsSummary"
              rows={2}
              required
              value={termsSummary}
              onChange={(e) => setTermsSummary(e.target.value)}
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={submitting}
              className="bg-teal-800 hover:bg-teal-900 text-white"
            >
              {submitting ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                "Send Offer to Seller"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
