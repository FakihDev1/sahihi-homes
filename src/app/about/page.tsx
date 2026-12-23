import type { Metadata } from "next";
import Link from "next/link";
import {
  BadgeCheck,
  Building2,
  Camera,
  Compass,
  FileCheck2,
  Handshake,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "About Sahihi Homes — High-Trust Real Estate in Zanzibar",
  description:
    "Learn how Sahihi Homes solves Zanzibar's real estate trust deficit through physical Title Deed, Sheha letter, and GPS beacon verification combined with wet-ink legal conveyancing.",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-12 space-y-12">
      {/* Hero */}
      <section className="rounded-3xl bg-[#0F294E] text-white p-8 sm:p-12 space-y-4">
        <div className="inline-flex items-center gap-2 rounded-full bg-[#C49A45]/20 border border-[#C49A45]/40 px-3 py-1 text-xs font-semibold text-[#F4D58D]">
          <ShieldCheck className="size-4" />
          Sahihi — &ldquo;Correct &amp; Authentic&rdquo;
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
          Eliminating Land &amp; Property Fraud in Zanzibar
        </h1>
        <p className="text-sm sm:text-base text-slate-200 max-w-3xl leading-relaxed">
          Sahihi Homes is a Zanzibar-first real estate marketplace built to
          solve the local trust deficit. Whether you are a Zanzibari buyer,
          diaspora investor, or international buyer looking in Paje, Nungwi,
          Stone Town, Jambiani, or Fumba, we verify ownership and boundaries
          before you ever place a deposit.
        </p>
      </section>

      {/* What We Do */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3 shadow-xs">
          <div className="size-10 rounded-xl bg-[#0F294E]/10 text-[#0F294E] flex items-center justify-center">
            <FileCheck2 className="size-5" />
          </div>
          <h2 className="font-bold text-base text-[#0F294E]">
            1. Document &amp; Sheha Audits
          </h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            A listing only earns the <strong>Direct Verified</strong> tick badge
            after our team inspects its original Title Deed / Commission for
            Lands lease, official Sheha introduction letter, Registered Survey
            Plan, and seller Zan ID / NIDA identity.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3 shadow-xs">
          <div className="size-10 rounded-xl bg-[#FEF7E6] text-[#9F792C] flex items-center justify-center">
            <Compass className="size-5" />
          </div>
          <h2 className="font-bold text-base text-[#0F294E]">
            2. On-Ground GPS &amp; Beacon Checks
          </h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            Our field verifiers walk plot boundaries on-site to match physical
            concrete beacons against PostGIS polygon coordinates, preventing
            overlapping claims and double-sold parcels.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3 shadow-xs">
          <div className="size-10 rounded-xl bg-blue-50 text-blue-800 flex items-center justify-center">
            <Handshake className="size-5" />
          </div>
          <h2 className="font-bold text-base text-[#0F294E]">
            3. Hybrid Wet-Ink Conveyancing
          </h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            Sellers compare and accept formal offers on our portal. We then
            coordinate physical document handover, advocate witnessing, and
            wet-ink registration at the Zanzibar Commission for Lands (ZanLIS)
            with a live 5-step tracker.
          </p>
        </div>
      </section>

      {/* Optional Media Service */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xs">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B68B36]">
            <Camera className="size-4" />
            Optional Seller Publicity Package (TZS 200,000)
          </div>
          <h2 className="text-xl font-bold text-[#0F294E]">
            Listing is Free — Professional Media is Optional
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            Sellers can list for free with their own photos and still earn the{" "}
            <BadgeCheck className="inline size-4 text-[#B68B36]" /> Verified
            tick by submitting valid legal documents. For sellers who want
            stronger presentation, our optional <strong>200,000 TZS</strong>{" "}
            media package provides HDR photography, 4K drone footage, and
            priority placement.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 shrink-0">
          <Button
            className="bg-[#0F294E] hover:bg-[#0A1D38] text-white"
            render={<Link href="/sell" />}
          >
            <Building2 className="size-4 text-[#D4AD58]" />
            List a Property
          </Button>
          <Button variant="outline" render={<Link href="/help" />}>
            Read Buying Guide
          </Button>
        </div>
      </section>
    </div>
  );
}
