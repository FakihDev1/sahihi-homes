"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { DownloadCloud, Loader2, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

const SAMPLE_FEED = JSON.stringify(
  [
    {
      title: "Kiwengwa Second-Row Boutique Plot (1,400 m²) — Road Access",
      areaName: "Kiwengwa",
      locationSlug: "paje",
      category: "land",
      priceAmount: 115000,
      priceCurrency: "USD",
      landAreaSqm: 1400,
      sourcePortal: "Partner Co-Broker Feed",
    },
  ],
  null,
  2
);

export function PartnerImporterCard() {
  const [rawJson, setRawJson] = useState(SAMPLE_FEED);
  const [importing, setImporting] = useState(false);
  const [lastImportedCount, setLastImportedCount] = useState<number | null>(
    null
  );

  async function handleImport() {
    setImporting(true);
    try {
      const parsed = JSON.parse(rawJson);
      const items = Array.isArray(parsed) ? parsed : [parsed];
      const res = await fetch("/api/admin/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        toast.error(data.error ?? "Import failed");
        return;
      }
      setLastImportedCount(data.importedCount);
      toast.success(
        `Imported ${data.importedCount} partner listing(s) with Sahihi Agent Desk lead routing.`
      );
    } catch {
      toast.error("Invalid JSON format. Check your feed array.");
    } finally {
      setImporting(false);
    }
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-xs">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-800">
            <MessageCircle className="size-4" />
            Co-Brokerage &amp; Middleman Lead Routing
          </div>
          <h2 className="text-lg font-bold text-slate-900">
            Partner Feed Importer (Route Buyer Leads to Sahihi Agent Desk)
          </h2>
          <p className="text-xs text-slate-500 max-w-2xl">
            Import syndicated partner listings via JSON. External source contact
            details remain internal-only; every WhatsApp button and formal offer
            on these listings routes directly to your{" "}
            <strong>Sahihi Agent Desk (+255 777 123 456)</strong> so you act as
            the middleman / buyer&apos;s agent.
          </p>
        </div>

        {lastImportedCount !== null && (
          <Button
            size="sm"
            variant="outline"
            render={<Link href="/" />}
          >
            View {lastImportedCount} Imported on Marketplace →
          </Button>
        )}
      </div>

      <Textarea
        rows={6}
        value={rawJson}
        onChange={(e) => setRawJson(e.target.value)}
        className="font-mono text-xs bg-slate-50"
      />

      <div className="flex items-center justify-end">
        <Button
          type="button"
          onClick={handleImport}
          disabled={importing}
          className="bg-teal-800 hover:bg-teal-900 text-white"
        >
          {importing ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <DownloadCloud className="size-4" />
          )}
          Import Partner Listings (Agent Lead Routing)
        </Button>
      </div>
    </div>
  );
}
