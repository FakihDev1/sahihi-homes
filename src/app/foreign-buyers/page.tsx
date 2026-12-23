import type { Metadata } from "next";
import Link from "next/link";
import {
  BadgeCheck,
  Building2,
  FileCheck2,
  Globe2,
  Handshake,
  Scale,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Foreign & Diaspora Buyers Guide — Zanzibar Real Estate Pathways",
  description:
    "How foreign investors and Tanzania Diaspora Card holders can legally purchase property in Zanzibar: Condominium Act No. 10 of 2010 (ZIPA), Diaspora Status, local company structures, JV partnerships, and anti-fraud verification.",
};

const PATHWAYS = [
  {
    code: "Pathway A",
    title: "Zanzibar Condominium Act No. 10 of 2010 (ZIPA)",
    badge: "Easiest for Villas & Apartments",
    summary:
      "Foreigners can purchase individual residential units (apartments or villas) inside a ZIPA-approved development in their own personal name.",
    points: [
      "Grants a 99-year renewable leasehold title (structured in 33-year increments).",
      "Properties valued at US$100,000+ in a ZIPA-approved project may qualify the investor, spouse, and up to two children to apply for residency permits.",
    ],
  },
  {
    code: "Pathway B",
    title: "Tanzania Diaspora Status / Card",
    badge: "For Tanzanian Descent Abroad",
    summary:
      "Individuals of Tanzanian descent holding foreign passports can apply for Diaspora Status / Card under national frameworks.",
    points: [
      "Provides special residency, investment, and property acquisition privileges compared to standard non-citizen rules.",
      "Streamlines buying and holding residential assets across Zanzibar and Tanzania.",
    ],
  },
  {
    code: "Pathway C",
    title: "Locally Registered Company / ZIPA / TIC",
    badge: "Standalone Land & Commercial",
    summary:
      "For standalone plots, boutique hotels, or commercial developments outside approved condominium schemes, foreign individuals generally cannot hold title directly.",
    points: [
      "Acquire via a Zanzibar/Tanzania-registered company or approved investment project (ZIPA in Zanzibar; TIC Derivative Rights on the Mainland).",
      "Requires formal business registration and investment clearance before transfer.",
    ],
  },
];

const OTHER_WAYS = [
  {
    icon: Handshake,
    title: "Long-Term Sub-Leases",
    desc: "A foreign buyer may enter a legally binding long-term sub-lease with a local citizen holding a valid Right of Occupancy or Government Lease, subject to Land Transfer Board approval.",
  },
  {
    icon: Users,
    title: "Joint Venture (JV) Partnerships",
    desc: "A foreign investor partners with a local Zanzibari citizen or entity—the local partner contributes the legally held land as equity while the foreign partner provides capital and development expertise.",
  },
  {
    icon: Scale,
    title: "Regulated Family & Inheritance Transfers",
    desc: "Under specific Land Tenure Act guidelines, property interests or leases can sometimes pass through defined familial or blood-relative channels, subject to statutory regulation.",
  },
];

const ANTI_FRAUD_STEPS = [
  {
    title: "1. Official Registry Cross-Checking",
    desc: "Title Deeds and Commission for Lands leases are cross-referenced against official registry records (ZanLIS in Zanzibar).",
  },
  {
    title: "2. Local Sheha Verification",
    desc: "An official Sheha Introduction Letter is confirmed directly with the local ward leader to verify community recognition, boundaries, and zero family disputes.",
  },
  {
    title: "3. Registered Survey Plans & GPS Beacons",
    desc: "Field verifiers walk the plot to match physical concrete beacons against the registered survey plan and PostGIS polygon coordinates.",
  },
  {
    title: "4. Seller Identity Check (KYC)",
    desc: "Sellers must present valid Zan ID, NIDA National ID, or Passport matching the registered owner.",
  },
  {
    title: "5. Duplicate-Deed System Protection",
    desc: "Our database enforces reference checks to automatically flag if two users attempt to list the exact same Title Deed or Survey Plan number.",
  },
];

export default function ForeignBuyersPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12 space-y-12">
      {/* Header */}
      <section className="rounded-3xl bg-[#0F294E] text-white p-8 sm:p-12 space-y-4">
        <div className="inline-flex items-center gap-2 rounded-full bg-[#C49A45]/20 border border-[#C49A45]/40 px-3 py-1 text-xs font-semibold text-[#F4D58D]">
          <Globe2 className="size-4" />
          International Investors &amp; Diaspora Guide
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
          How Foreign &amp; Diaspora Buyers Can Legally Acquire Property in
          Zanzibar
        </h1>
        <p className="text-sm sm:text-base text-slate-200 max-w-3xl leading-relaxed">
          All land in Zanzibar and Tanzania is public land vested in the State,
          so foreigners cannot own freehold land—but clear statutory pathways
          exist for foreign investors, retirees, and Diaspora Card holders.
        </p>
      </section>

      {/* Primary Legal Pathways */}
      <section className="space-y-5">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#B68B36]">
            Primary Legal Pathways
          </span>
          <h2 className="text-2xl font-bold text-[#0F294E]">
            Three Main Routes to Legal Ownership &amp; Long-Term Leasehold
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {PATHWAYS.map((p) => (
            <div
              key={p.code}
              className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-xs flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-[#0F294E] px-2.5 py-0.5 text-[11px] font-bold text-white">
                    {p.code}
                  </span>
                  <span className="rounded-full bg-[#FEF7E6] border border-[#C49A45]/40 px-2.5 py-0.5 text-[11px] font-semibold text-[#9F792C]">
                    {p.badge}
                  </span>
                </div>
                <h3 className="font-bold text-base text-[#0F294E]">{p.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {p.summary}
                </p>
                <ul className="space-y-2 pt-1">
                  {p.points.map((pt) => (
                    <li
                      key={pt}
                      className="flex items-start gap-2 text-xs text-slate-700 leading-relaxed"
                    >
                      <BadgeCheck className="size-4 text-[#C49A45] shrink-0 mt-0.5" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Alternative & Hybrid Structures */}
      <section className="space-y-5">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#B68B36]">
            Alternative &amp; Hybrid Structures
          </span>
          <h2 className="text-2xl font-bold text-[#0F294E]">
            Other Valid Transaction Structures
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {OTHER_WAYS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-200 bg-white p-6 space-y-2.5 shadow-xs"
              >
                <div className="size-10 rounded-xl bg-[#0F294E]/10 text-[#0F294E] flex items-center justify-center">
                  <Icon className="size-5" />
                </div>
                <h3 className="font-bold text-base text-[#0F294E]">
                  {item.title}
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5-Point Anti-Fraud Protocol */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-10 space-y-6 shadow-xs">
        <div className="space-y-1.5 max-w-3xl">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#B68B36]">
            <ShieldCheck className="size-4" />
            Preventing Land Fraud
          </div>
          <h2 className="text-2xl font-bold text-[#0F294E]">
            How Sahihi Homes Ensures Documents Are Not Fake
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            Every property carrying the gold{" "}
            <strong>Direct Verified</strong> badge passes this 5-point audit
            before going live:
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {ANTI_FRAUD_STEPS.map((step) => (
            <div
              key={step.title}
              className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-1.5"
            >
              <div className="flex items-center gap-1.5 font-semibold text-sm text-[#0F294E]">
                <FileCheck2 className="size-4 text-[#C49A45] shrink-0" />
                {step.title}
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                {step.desc}
              </p>
            </div>
          ))}
        </div>

        <div className="pt-2 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100">
          <p className="text-[11px] text-slate-500 max-w-2xl">
            Note: This guide is for informational purposes and does not replace
            formal legal counsel. All transfers are executed in person with a
            qualified local advocate and wet-ink registry sign-off.
          </p>
          <div className="flex items-center gap-3">
            <Button
              className="bg-[#0F294E] hover:bg-[#0A1D38] text-white"
              render={<Link href="/?tier=direct_verified" />}
            >
              <Sparkles className="size-4 text-[#D4AD58]" />
              Browse Verified Properties
            </Button>
            <Button variant="outline" render={<Link href="/contact" />}>
              <Building2 className="size-4" />
              Speak to Concierge
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
