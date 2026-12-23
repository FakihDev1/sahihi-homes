"use client";

import { useState } from "react";
import { toast } from "sonner";
import {
  ArrowRight,
  Building,
  CheckCircle2,
  Circle,
  Clock,
  FileLock2,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { PropertyTransactionOverview } from "@/lib/types";

export function TransactionTracker({
  transaction,
  canAdvance = false,
  onUpdated,
}: {
  transaction: PropertyTransactionOverview;
  canAdvance?: boolean;
  onUpdated?: (updated: PropertyTransactionOverview) => void;
}) {
  const [advancing, setAdvancing] = useState(false);

  const completedCount = transaction.milestones.filter(
    (m) => m.status === "completed"
  ).length;
  const progressPercent = Math.round(
    (completedCount / Math.max(transaction.milestones.length, 1)) * 100
  );
  const isComplete = completedCount === transaction.milestones.length;

  async function handleAdvance() {
    setAdvancing(true);
    try {
      const res = await fetch("/api/transactions/advance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ propertyId: transaction.property.id }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        toast.error(data.error ?? "Failed to advance milestone");
        return;
      }
      if (data.transaction && onUpdated) {
        onUpdated(data.transaction);
      }
      toast.success("Transaction milestone updated.");
    } catch {
      toast.error("Network error advancing milestone");
    } finally {
      setAdvancing(false);
    }
  }

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-700">
              {transaction.handoff.handler_reference}
            </span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                isComplete
                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                  : "bg-amber-50 text-amber-800 border border-amber-200"
              }`}
            >
              {isComplete ? "Transfer Complete" : "Transfer In Progress"}
            </span>
          </div>
          <h3 className="text-base font-semibold text-slate-900">
            {transaction.property.title}
          </h3>
          <p className="text-xs text-slate-500">
            Accepted Offer:{" "}
            <strong className="text-slate-800">
              {transaction.accepted_offer.offer_currency}{" "}
              {transaction.accepted_offer.offer_amount.toLocaleString()}
            </strong>{" "}
            from{" "}
            <strong className="text-slate-800">
              {transaction.accepted_offer.buyer_name}
            </strong>
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right">
            <div className="text-xs text-slate-500">Progress</div>
            <div className="text-sm font-bold text-slate-900">
              {progressPercent}% ({completedCount}/
              {transaction.milestones.length})
            </div>
          </div>
          {canAdvance && !isComplete && (
            <Button
              size="sm"
              onClick={handleAdvance}
              disabled={advancing}
              className="bg-[#0F294E] hover:bg-[#0A1D38] text-white"
            >
              {advancing ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <>
                  Advance Registry Step
                  <ArrowRight className="size-3.5 text-[#D4AD58]" />
                </>
              )}
            </Button>
          )}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="space-y-4">
        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-teal-700 transition-all duration-500"
            style={{ width: `${Math.max(progressPercent, 10)}%` }}
          />
        </div>

        {/* 5-Step Milestones */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          {transaction.milestones.map((step) => {
            const done = step.status === "completed";
            const active = step.status === "in_progress";
            return (
              <div
                key={step.id}
                className={`rounded-xl border p-3.5 transition-colors space-y-1.5 ${
                  done
                    ? "border-emerald-200 bg-emerald-50/50"
                    : active
                    ? "border-amber-300 bg-amber-50/50"
                    : "border-slate-200/80 bg-slate-50/50"
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Step {step.step_order}
                  </span>
                  {done ? (
                    <CheckCircle2 className="size-4 text-emerald-700 shrink-0" />
                  ) : active ? (
                    <Clock className="size-4 text-amber-600 shrink-0" />
                  ) : (
                    <Circle className="size-4 text-slate-300 shrink-0" />
                  )}
                </div>
                <div className="text-xs font-semibold text-slate-900 leading-snug">
                  {step.step_name}
                </div>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  {step.notes}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Government Handler Handoff Packet */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
            <Building className="size-4 text-teal-800" />
            <span>
              Routed to: {transaction.handoff.handler_agency}
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-slate-500 font-mono">
            <FileLock2 className="size-3.5 text-slate-400" />
            <span>
              Encrypted Packet: {transaction.handoff.packet_storage_path}
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5 pt-1">
            {transaction.handoff.bundled_documents.map((doc) => (
              <span
                key={doc}
                className="inline-flex items-center gap-1 rounded-md bg-white border border-slate-200 px-2 py-0.5 text-[11px] text-slate-700"
              >
                <ShieldCheck className="size-3 text-emerald-700" />
                {doc}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
