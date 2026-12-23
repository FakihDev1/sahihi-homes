import type { Metadata } from "next";
import { Mail, MapPin, MessageCircle, Phone, Clock } from "lucide-react";

export const metadata: Metadata = {
  title: "Contact Sahihi Homes — Zanzibar Property Concierge",
  description:
    "Contact the Sahihi Homes Zanzibar team for property viewings, document verification audits, 4K drone shoots, or buyer/seller assistance.",
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-12 space-y-10">
      <div className="space-y-2 max-w-2xl">
        <div className="text-xs font-semibold uppercase tracking-wider text-[#B68B36]">
          Contact &amp; Concierge Desk
        </div>
        <h1 className="text-3xl font-bold text-[#0F294E]">
          Speak With Our Zanzibar Team
        </h1>
        <p className="text-sm text-slate-600">
          Need help verifying a title deed in Paje, scheduling a drone shoot in
          Nungwi, or arranging a viewing in Stone Town? Reach us directly on
          WhatsApp, phone, or email.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <a
          href="https://wa.me/255777123456?text=Assalam%20Alaikum%20Sahihi%20Homes%2C%20I%20would%20like%20assistance%20with%20a%20Zanzibar%20property."
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3 hover:border-[#25D366] transition-colors shadow-xs"
        >
          <div className="size-10 rounded-xl bg-[#25D366]/15 text-[#1ebe5d] flex items-center justify-center">
            <MessageCircle className="size-5" />
          </div>
          <h2 className="font-bold text-base text-[#0F294E]">
            WhatsApp Concierge
          </h2>
          <p className="text-xs text-slate-600">
            Fastest response for buyer viewings, document checks, and seller
            onboarding.
          </p>
          <div className="text-sm font-semibold text-[#1ebe5d]">
            +255 777 123 456 →
          </div>
        </a>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3 shadow-xs">
          <div className="size-10 rounded-xl bg-[#0F294E]/10 text-[#0F294E] flex items-center justify-center">
            <Phone className="size-5" />
          </div>
          <h2 className="font-bold text-base text-[#0F294E]">
            Phone &amp; Email
          </h2>
          <p className="text-xs text-slate-600">
            Local Zanzibar desk &amp; international diaspora inquiries.
          </p>
          <div className="space-y-1 text-xs font-medium text-slate-800">
            <div className="flex items-center gap-1.5">
              <Phone className="size-3.5 text-[#B68B36]" /> +255 777 123 456
            </div>
            <div className="flex items-center gap-1.5">
              <Mail className="size-3.5 text-[#B68B36]" />{" "}
              concierge@sahihihomes.co.tz
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3 shadow-xs">
          <div className="size-10 rounded-xl bg-[#FEF7E6] text-[#9F792C] flex items-center justify-center">
            <MapPin className="size-5" />
          </div>
          <h2 className="font-bold text-base text-[#0F294E]">
            Zanzibar Coverage
          </h2>
          <p className="text-xs text-slate-600">
            On-site field auditors covering Stone Town, Paje, Jambiani, Nungwi,
            Kendwa, Matemwe, Kiwengwa, Fumba &amp; Pemba.
          </p>
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-700">
            <Clock className="size-3.5 text-[#B68B36]" /> Mon–Sat, 8:30–18:00
            EAT
          </div>
        </div>
      </div>
    </div>
  );
}
