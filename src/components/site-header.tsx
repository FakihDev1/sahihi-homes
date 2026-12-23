"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Plus } from "lucide-react";
import { AuthStatusPill } from "@/components/auth-status-pill";
import { useLanguage } from "@/components/language-provider";
import { Button } from "@/components/ui/button";
import type { AppRole } from "@/lib/types";

export function SiteHeader() {
  const { t } = useLanguage();
  const pathname = usePathname();
  const [roles, setRoles] = useState<AppRole[]>([]);

  useEffect(() => {
    const load = () => {
      fetch("/api/auth/session", { cache: "no-store" })
        .then((r) => r.json())
        .then((d) => setRoles(d.user?.roles ?? []))
        .catch(() => setRoles([]));
    };
    load();
    window.addEventListener("sahihi-auth-changed", load);
    return () => window.removeEventListener("sahihi-auth-changed", load);
  }, [pathname]);

  const canSell = roles.some((r) =>
    ["seller", "broker", "admin"].includes(r)
  );

  return (
    <header className="sticky top-0 z-40 border-b border-[#E6E0D6] bg-white/95 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <div className="relative size-10 overflow-hidden rounded-xl border border-[#E6E0D6] bg-white shadow-2xs">
            <Image
              src="/sahihi-logo.jpg"
              alt="Sahihi Homes"
              fill
              sizes="40px"
              className="object-contain p-0.5"
              priority
            />
          </div>
          <div className="leading-tight">
            <div className="font-bold text-lg tracking-tight">
              <span className="text-[#0F294E]">Sahihi</span>{" "}
              <span className="font-semibold text-[#B68B36]">Homes</span>
            </div>
            <div className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
              Zanzibar
            </div>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
          <Link
            href="/?tier=direct_verified"
            className="whitespace-nowrap hover:text-[#9F792C] transition-colors font-semibold text-[#B68B36]"
          >
            {t.nav.verified}
          </Link>
          <Link
            href="/?category=land"
            className="whitespace-nowrap hover:text-[#0F294E] transition-colors"
          >
            {t.nav.land}
          </Link>
          <Link
            href="/about"
            className="whitespace-nowrap hover:text-[#0F294E] transition-colors"
          >
            {t.nav.about}
          </Link>
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          {canSell && (
            <Button
              size="sm"
              className="bg-[#0F294E] hover:bg-[#0A1D38] text-white rounded-lg px-3.5 shadow-xs whitespace-nowrap"
              render={<Link href="/sell" />}
            >
              <Plus className="size-4 text-[#D4AD58]" />
              {t.nav.listProperty}
            </Button>
          )}
          <AuthStatusPill />
        </div>
      </div>
    </header>
  );
}
