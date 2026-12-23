import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "Privacy Policy & Document Security",
  description:
    "How Sahihi Homes protects seller Title Deeds, Sheha letters, Zan ID / NIDA records, and buyer personal data using Row-Level Security and private storage.",
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-12 space-y-8">
      <div className="space-y-2">
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#B68B36]">
          <ShieldCheck className="size-4" />
          Privacy &amp; Data Protection
        </div>
        <h1 className="text-3xl font-bold text-[#0F294E]">
          Privacy Policy &amp; Legal Document Security
        </h1>
        <p className="text-xs text-slate-500">
          Effective Date: November 2026 • Sahihi Homes (sahihihomes.co.tz /
          sahihihomes.com)
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 space-y-6 text-sm text-slate-700 leading-relaxed shadow-xs">
        <section className="space-y-2">
          <h2 className="font-bold text-base text-[#0F294E]">
            1. Protection of Title Deeds &amp; Identity Documents (Zan ID /
            NIDA)
          </h2>
          <p className="text-xs sm:text-sm">
            Uploaded Title Deeds, Survey Plans, Sheha introduction letters, and
            Zan ID / NIDA / Passport files are stored in encrypted private
            buckets (<code>listing-documents</code> and{" "}
            <code>identity-documents</code>) protected by PostgreSQL Row-Level
            Security (RLS). Public visitors can see that a document type was
            verified, but raw files and deed reference numbers are never exposed
            publicly.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-bold text-base text-[#0F294E]">
            2. Information We Collect
          </h2>
          <p className="text-xs sm:text-sm">
            We collect account details (name, email, phone/WhatsApp), property
            coordinates and specifications, formal offer terms, and
            the WhatsApp messages you send us strictly to
            operate property discovery, verification audits, and conveyancing
            coordination.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-bold text-base text-[#0F294E]">
            3. Sharing With Advocates &amp; Land Registry Handlers
          </h2>
          <p className="text-xs sm:text-sm">
            When a seller formally accepts a buyer&apos;s offer, verified
            ownership records and party KYC credentials are shared solely with
            the designated legal advocate and land registry handlers (such as
            the Zanzibar Commission for Lands) to complete the physical
            wet-ink transfer.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-bold text-base text-[#0F294E]">
            4. Contact &amp; Data Requests
          </h2>
          <p className="text-xs sm:text-sm">
            To request deletion of your account or private property documents,
            email{" "}
            <a
              href="mailto:concierge@sahihihomes.co.tz"
              className="text-[#0F294E] font-semibold underline"
            >
              concierge@sahihihomes.co.tz
            </a>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
