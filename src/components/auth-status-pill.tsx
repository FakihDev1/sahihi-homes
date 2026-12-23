"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronDown,
  ClipboardCheck,
  LayoutDashboard,
  LogOut,
  PlusCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/language-provider";
import type { AppRole } from "@/lib/types";

interface ClientUser {
  id: string;
  email: string;
  fullName: string;
  roles: AppRole[];
}

function getInitials(name: string, email: string): string {
  const source = name && !name.includes("@") ? name : email.split("@")[0] ?? "U";
  const parts = source.trim().split(/[\s._-]+/).filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export function AuthStatusPill() {
  const { t } = useLanguage();
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<ClientUser | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const loadSession = useCallback(() => {
    fetch("/api/auth/session", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setUser(d.user ?? null))
      .catch(() => setUser(null))
      .finally(() => setLoaded(true));
  }, []);

  useEffect(() => {
    loadSession();
    window.addEventListener("sahihi-auth-changed", loadSession);
    return () => window.removeEventListener("sahihi-auth-changed", loadSession);
  }, [pathname, loadSession]);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [open]);

  async function handleSignOut() {
    setOpen(false);
    await fetch("/api/auth/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode: "logout" }),
    });
    setUser(null);
    window.dispatchEvent(new Event("sahihi-auth-changed"));
    router.refresh();
  }

  if (!loaded) {
    return <div className="h-9 w-24 rounded-full bg-slate-100 animate-pulse" />;
  }

  if (!user) {
    return (
      <Button
        variant="outline"
        size="sm"
        className="border-slate-200 text-slate-700 hover:text-[#0F294E] whitespace-nowrap"
        render={<Link href="/login" />}
      >
        {t.nav.signIn}
      </Button>
    );
  }

  const initials = getInitials(user.fullName, user.email);
  const displayName = user.fullName.includes("@")
    ? user.fullName.split("@")[0]
    : user.fullName;
  const firstName = displayName.split(" ")[0] ?? displayName;
  const canSell = user.roles.some((r) =>
    ["seller", "broker", "admin"].includes(r)
  );
  const canAudit = user.roles.some((r) => ["auditor", "admin"].includes(r));

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white pl-1 pr-2.5 py-1 text-xs font-semibold text-[#0F294E] hover:border-[#0F294E]/40 transition-colors shadow-2xs whitespace-nowrap"
      >
        <span className="size-7 rounded-full bg-[#0F294E] text-[#F4D58D] text-[11px] font-bold flex items-center justify-center shrink-0">
          {initials}
        </span>
        <span className="hidden sm:inline max-w-[110px] truncate">
          {firstName}
        </span>
        <ChevronDown
          className={`size-3.5 text-slate-400 transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-56 rounded-xl border border-slate-200 bg-white shadow-lg py-1.5 z-50"
        >
          <div className="px-3.5 py-2.5 border-b border-slate-100">
            <div className="text-sm font-semibold text-slate-900 truncate">
              {displayName}
            </div>
            <div className="text-xs text-slate-500 truncate">{user.email}</div>
          </div>

          <div className="py-1">
            {canSell && (
              <>
                <Link
                  href="/seller"
                  role="menuitem"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2.5 px-3.5 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-[#0F294E]"
                >
                  <LayoutDashboard className="size-4 text-slate-400" />
                  Seller Portal
                </Link>
                <Link
                  href="/sell"
                  role="menuitem"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2.5 px-3.5 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-[#0F294E]"
                >
                  <PlusCircle className="size-4 text-slate-400" />
                  List Property
                </Link>
              </>
            )}
            {canAudit && (
              <Link
                href="/admin/verification"
                role="menuitem"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2.5 px-3.5 py-2 text-sm text-slate-700 hover:bg-slate-50 hover:text-[#0F294E]"
              >
                <ClipboardCheck className="size-4 text-slate-400" />
                Auditor Queue
              </Link>
            )}
          </div>

          <div className="border-t border-slate-100 pt-1">
            <button
              type="button"
              role="menuitem"
              onClick={handleSignOut}
              className="w-full flex items-center gap-2.5 px-3.5 py-2 text-sm text-rose-600 hover:bg-rose-50 text-left"
            >
              <LogOut className="size-4" />
              Sign Out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
