import type { Metadata } from "next";
import Link from "next/link";
import { HelpCircle } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Help & Zanzibar Property Verification Guide",
  description:
    "Frequently asked questions about buying verified land and villas in Zanzibar, Sheha letters, ZanLIS leases, ZIPA eligibility, and the 5-step conveyancing tracker.",
};

const FAQS = [
  {
    q: "How does a property earn the 'Direct Verified' tick badge?",
    a: "A property only receives the Direct Verified badge after our internal verification auditors inspect its legal documents (Certificate of Title / Zanzibar Commission for Lands lease, official Sheha introduction letter, Registered Survey Plan) and confirm the seller's Zan ID, NIDA, or Passport. Paying for photography alone does not grant verification.",
  },
  {
    q: "Do I have to pay TZS 200,000 to list my property?",
    a: "No. Creating a listing with your own photos and submitting your documents for verification is free. The 200,000 TZS Media & Priority Package (arranged directly with our team on WhatsApp) is completely optional for sellers who want our team to shoot HDR photos, 4K drone footage, and give the listing priority placement.",
  },
  {
    q: "Can foreign buyers and diaspora investors buy land or villas in Zanzibar?",
    a: "Yes. Foreigners can acquire long-term leases (typically 33–99 years) on approved residential condominiums/villas or tourism/commercial investment plots via ZIPA (Zanzibar Investment Promotion Authority) and the Zanzibar Commission for Lands. Listings marked 'ZIPA / FDI Eligible' have been flagged for foreign-buyer suitability.",
  },
  {
    q: "Are title deeds transferred digitally with e-signatures?",
    a: "No. Under Zanzibar and Tanzanian land law, legal title transfers require wet-ink signatures, advocate witnessing, physical Sheha stamps, and original paper deeds lodged at the land registry. Sahihi Homes handles digital discovery, document verification, offer acceptance, and live 5-step transfer tracking while connecting both parties for compliant in-person execution.",
  },
  {
    q: "What is a Sheha letter and why do you audit it?",
    a: "In Zanzibar, the Sheha is the local ward/shehia administrative leader. A Sheha introduction letter confirms local community recognition of the parcel owner and verifies there are no undisclosed boundary or family inheritance disputes before you buy.",
  },
];

export default function HelpPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-12 space-y-8">
      <div className="space-y-2">
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#B68B36]">
          <HelpCircle className="size-4" />
          Help Center &amp; Legal FAQ
        </div>
        <h1 className="text-3xl font-bold text-[#0F294E]">
          Buying &amp; Selling Property Safely in Zanzibar
        </h1>
        <p className="text-sm text-slate-600">
          Everything you need to know about Sahihi Homes&apos; verification
          standards, Sheha letters, ZIPA rules, and transfer tracking.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <Accordion className="w-full">
          {FAQS.map((item, idx) => (
            <AccordionItem key={idx} value={`faq-${idx}`}>
              <AccordionTrigger className="text-left font-semibold text-sm text-[#0F294E]">
                {item.q}
              </AccordionTrigger>
              <AccordionContent className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {item.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-bold text-base text-[#0F294E]">
            Still have questions about a plot or title deed?
          </h2>
          <p className="text-xs text-slate-600">
            Speak directly with our Zanzibar concierge &amp; verification desk.
          </p>
        </div>
        <Button
          className="bg-[#0F294E] hover:bg-[#0A1D38] text-white"
          render={<Link href="/contact" />}
        >
          Contact Sahihi Desk
        </Button>
      </div>
    </div>
  );
}
