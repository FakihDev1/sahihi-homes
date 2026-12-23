import { Suspense } from "react";
import type { Metadata } from "next";
import { BadgeCheck, Camera, FileCheck2, ShieldCheck } from "lucide-react";
import { RoleGateCard } from "@/components/role-gate-card";
import { SellerIntakeForm } from "@/components/seller-intake-form";
import { getSessionUser, hasAnyRole } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Submit Property & 200,000 TZS Verified Package",
  description:
    "List your land parcel, villa, or commercial property on Sahihi Homes. Listing is free; submit your documents to earn the Verified badge.",
};

export default function SellPropertyPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-5xl px-4 py-10 h-96 bg-slate-200/50 animate-pulse rounded-2xl" />}>
      <SellPropertyGate />
    </Suspense>
  );
}

async function SellPropertyGate() {
  const user = await getSessionUser();
  if (!user || !hasAnyRole(user, ["seller", "broker", "admin"])) {
    return (
      <RoleGateCard
        isSignedIn={Boolean(user)}
        nextPath="/sell"
        title="Seller Account Required"
        message="Please sign in with a Seller or Admin account to list a property."
      />
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-10 space-y-8">
      <div className="rounded-3xl bg-[#0F294E] text-white p-6 sm:p-8 space-y-4">
        <div className="inline-flex items-center gap-2 rounded-full bg-[#C49A45]/20 border border-[#C49A45]/40 px-3 py-1 text-xs font-semibold text-[#F4D58D]">
          <BadgeCheck className="size-4" />
          Seller Intake — Free Listing &amp; Optional Media Boost
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold">
          Submit a Property to Sahihi Homes
        </h1>
        <p className="text-xs sm:text-sm text-slate-200 max-w-2xl leading-relaxed">
          Listing on Sahihi Homes is <strong>free</strong>. Upload your own
          photos and submit your legal documents (Title Deed, Sheha Letter,
          Survey Plan) to earn the <strong>Direct Verified</strong> tick badge.
          Need better publicity? Add our{" "}
          <strong>optional 200,000 TZS Pro Media &amp; Priority Package</strong>{" "}
          for HDR photography, 4K drone footage, and boosted placement.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs">
          <div className="rounded-xl bg-white/10 p-3 flex items-start gap-2">
            <FileCheck2 className="size-4 text-[#D4AD58] shrink-0 mt-0.5" />
            <span>
              <strong>Docs = Verified Tick:</strong> Only audited Title Deeds,
              Sheha letters &amp; Survey Plans earn the Verified badge.
            </span>
          </div>
          <div className="rounded-xl bg-white/10 p-3 flex items-start gap-2">
            <Camera className="size-4 text-[#D4AD58] shrink-0 mt-0.5" />
            <span>
              <strong>Optional Pro Media (200k TZS):</strong> Use your own
              photos for free, or book our HDR &amp; 4K drone shoot for extra
              publicity.
            </span>
          </div>
          <div className="rounded-xl bg-white/10 p-3 flex items-start gap-2">
            <ShieldCheck className="size-4 text-[#D4AD58] shrink-0 mt-0.5" />
            <span>
              <strong>Zan ID &amp; NIDA KYC:</strong> Protects buyers from
              double-sold plots &amp; unauthorized brokers.
            </span>
          </div>
        </div>
      </div>

      <SellerIntakeForm />
    </div>
  );
}
