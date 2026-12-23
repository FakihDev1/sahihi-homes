import { Suspense } from "react";
import type { Metadata } from "next";
import { ClipboardCheck, ShieldCheck } from "lucide-react";
import { PartnerImporterCard } from "@/components/partner-importer-card";
import { RoleGateCard } from "@/components/role-gate-card";
import { VerificationQueueClient } from "@/components/verification-queue-client";
import { getSessionUser, hasAnyRole } from "@/lib/auth";
import { getVerificationQueue } from "@/lib/repository";

export const metadata: Metadata = {
  title: "Auditor Verification Queue (RBAC Protected)",
  description:
    "Internal Sahihi Homes auditor portal to inspect uploaded Title Deeds, Sheha letters, Survey Plans, and toggle is_verified = true.",
};

export default function AdminVerificationPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8">
          <div className="h-96 rounded-2xl bg-slate-200/70 animate-pulse" />
        </div>
      }
    >
      <AdminVerificationGate />
    </Suspense>
  );
}

async function AdminVerificationGate() {
  const user = await getSessionUser();
  if (!user || !hasAnyRole(user, ["auditor", "admin"])) {
    return (
      <RoleGateCard
        isSignedIn={Boolean(user)}
        nextPath="/admin/verification"
        title="Verification Auditor / Admin Login Required"
        message="This internal workspace is restricted to Sahihi Verification Auditors and Platform Admins to inspect private Title Deeds, handle verification queues, and import partner listings."
      />
    );
  }

  const queue = await getVerificationQueue();

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 space-y-6">
      <div className="rounded-3xl bg-[#0F294E] text-white p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#C49A45]/20 border border-[#C49A45]/40 px-3 py-0.5 text-xs font-semibold text-[#F4D58D]">
            <ShieldCheck className="size-3.5" />
            Signed in: {user.fullName} ({user.roles.join(", ")})
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold flex items-center gap-2">
            <ClipboardCheck className="size-7 text-[#D4AD58]" />
            Internal Verification &amp; Legal Audit Queue
          </h1>
          <p className="text-xs sm:text-sm text-slate-200 max-w-2xl">
            Inspect LARIS / ZanLIS title deed references, Sheha letters, survey
            plans, and PostGIS coordinates. Approving a dossier executes{" "}
            <code className="text-[#F4D58D]">public.decide_verification()</code>
            , setting <code className="text-emerald-300">is_verified = true</code>{" "}
            and promoting the listing to the{" "}
            <strong>Direct Verified</strong> tier with priority placement.
          </p>
        </div>
      </div>

      <VerificationQueueClient initialItems={queue} />

      <PartnerImporterCard />
    </div>
  );
}
