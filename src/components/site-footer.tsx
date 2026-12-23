import Image from "next/image";
import Link from "next/link";
import { CheckCircle2, MapPin, Shield } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="border-t border-slate-200 bg-[#0A1930] text-slate-300 mt-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="space-y-3">
          <div className="flex items-center gap-2.5">
            <div className="relative size-9 overflow-hidden rounded-lg bg-white p-0.5">
              <Image
                src="/sahihi-logo.jpg"
                alt="Sahihi Homes"
                fill
                sizes="36px"
                className="object-contain"
              />
            </div>
            <span className="font-bold text-white text-base">
              Sahihi <span className="text-[#D4AD58] font-medium">Homes</span>
            </span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Solving Zanzibar&apos;s real estate trust deficit. Listing is free;
            document audits (Title Deed, Sheha letter, Survey Plan) grant the
            Direct Verified badge, with an optional 200,000 TZS HDR &amp; 4K
            drone media package.
          </p>
          <div className="flex flex-wrap gap-2 pt-1 text-[11px]">
            <span className="rounded-md bg-slate-900 border border-slate-800 px-2 py-1 text-emerald-400">
              sahihihomes.co.tz
            </span>
            <span className="rounded-md bg-slate-900 border border-slate-800 px-2 py-1 text-amber-300">
              sahihihomes.com
            </span>
          </div>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-white mb-3">
            Zanzibar &amp; Mainland Hubs
          </h3>
          <ul className="space-y-2 text-xs text-slate-400">
            <li>
              <Link href="/?location=paje" className="hover:text-white inline-flex items-center gap-1">
                <MapPin className="size-3 text-emerald-500" /> Paje &amp; Jambiani Beachfront
              </Link>
            </li>
            <li>
              <Link href="/?location=nungwi" className="hover:text-white inline-flex items-center gap-1">
                <MapPin className="size-3 text-emerald-500" /> Nungwi &amp; Kendwa Sunset Coast
              </Link>
            </li>
            <li>
              <Link href="/?location=stone-town" className="hover:text-white inline-flex items-center gap-1">
                <MapPin className="size-3 text-emerald-500" /> Stone Town Heritage Precinct
              </Link>
            </li>
            <li>
              <Link href="/?location=fumba" className="hover:text-white inline-flex items-center gap-1">
                <MapPin className="size-3 text-emerald-500" /> Fumba &amp; Kendwa Coast
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-white mb-3">
            Company &amp; Trust
          </h3>
          <ul className="space-y-2 text-xs text-slate-400">
            <li>
              <Link href="/foreign-buyers" className="hover:text-white">
                Foreign &amp; Diaspora Buyers Guide
              </Link>
            </li>
            <li>
              <Link href="/about" className="hover:text-white">
                About Sahihi Homes
              </Link>
            </li>
            <li>
              <Link href="/help" className="hover:text-white">
                Help &amp; Verification Guide
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-white">
                Contact Zanzibar Desk
              </Link>
            </li>
            <li>
              <Link href="/privacy" className="hover:text-white">
                Privacy Policy &amp; Document Security
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-white mb-3">
            Platform
          </h3>
          <ul className="space-y-2 text-xs text-slate-400">
            <li>
              <Link href="/sell" className="hover:text-white">
                List a Property (Free / Optional Media)
              </Link>
            </li>
            <li>
              <Link href="/seller" className="hover:text-white">
                Seller Portal &amp; Offer Tracker
              </Link>
            </li>
            <li>
              <Link href="/admin/verification" className="hover:text-white">
                Auditor Verification Queue
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-900 py-4 px-4 text-center text-xs text-slate-500">
        © 2026 Sahihi Homes. Independent property verification &amp; marketplace
        for Zanzibar.
      </div>
    </footer>
  );
}
