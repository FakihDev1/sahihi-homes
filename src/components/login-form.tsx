"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  BadgeCheck,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { AppRole } from "@/lib/types";

const ROLE_CARDS: Array<{
  role: AppRole;
  title: string;
  desc: string;
  badge: string;
}> = [
  {
    role: "buyer",
    title: "Buyer / Investor",
    desc: "Submit formal offers & track title transfers on purchased properties.",
    badge: "Buyer",
  },
  {
    role: "seller",
    title: "Property Seller / Owner",
    desc: "List properties (/sell), order 200k TZS audit & accept offers (/seller).",
    badge: "Seller",
  },
  {
    role: "broker",
    title: "Partner Broker / Agent",
    desc: "Manage Partner Marketplace listings & handle buyer viewing queries.",
    badge: "Agent",
  },
  {
    role: "auditor",
    title: "Verification Auditor",
    desc: "Inspect Title Deeds, Sheha letters & toggle is_verified = true (/admin/verification).",
    badge: "Staff Auditor",
  },
  {
    role: "admin",
    title: "Platform Admin",
    desc: "Full access: upload/import listings, audit queue, transfers & role control.",
    badge: "Admin",
  },
];

function getWebmailLink(email: string): { label: string; url: string } | null {
  const domain = email.split("@")[1]?.toLowerCase() ?? "";
  if (domain === "gmail.com" || domain === "googlemail.com") {
    return { label: "Open Gmail", url: "https://mail.google.com" };
  }
  if (
    domain === "outlook.com" ||
    domain === "hotmail.com" ||
    domain === "live.com" ||
    domain === "msn.com"
  ) {
    return { label: "Open Outlook", url: "https://outlook.live.com/mail" };
  }
  if (domain === "yahoo.com" || domain === "yahoo.co.uk") {
    return { label: "Open Yahoo Mail", url: "https://mail.yahoo.com" };
  }
  if (domain === "icloud.com" || domain === "me.com") {
    return { label: "Open iCloud Mail", url: "https://www.icloud.com/mail" };
  }
  return null;
}

export function LoginForm({
  nextPath = "/",
  allowDemoRoles = false,
  emailVerified = false,
}: {
  nextPath?: string;
  allowDemoRoles?: boolean;
  emailVerified?: boolean;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [accountType, setAccountType] = useState<"buyer" | "seller" | "broker">(
    "seller"
  );
  const [loading, setLoading] = useState(false);
  const [verificationEmailSent, setVerificationEmailSent] = useState<
    string | null
  >(null);

  async function signInWithRole(role: AppRole) {
    setLoading(true);
    try {
      const res = await fetch("/api/auth/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "demo_role", role }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        toast.error(data.error ?? "Sign-in failed");
        return;
      }
      toast.success(`Signed in as ${data.user.fullName}`);
      window.dispatchEvent(new Event("sahihi-auth-changed"));
      router.push(nextPath);
      router.refresh();
    } catch {
      toast.error("Network error signing in");
    } finally {
      setLoading(false);
    }
  }

  async function handlePasswordSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: tab === "signup" ? "signup" : "password",
          email,
          password,
          fullName: tab === "signup" ? fullName : undefined,
          role: tab === "signup" ? accountType : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        toast.error(data.error ?? "Authentication failed");
        return;
      }
      if (tab === "signup" && data.needsEmailVerification) {
        setVerificationEmailSent(email);
        toast.success(
          "Account created! Please check your email to verify your account."
        );
        return;
      }
      toast.success(
        tab === "signup" ? "Account created!" : "Signed in successfully"
      );
      window.dispatchEvent(new Event("sahihi-auth-changed"));
      router.push(nextPath);
      router.refresh();
    } catch {
      toast.error("Network error");
    } finally {
      setLoading(false);
    }
  }

  const webmail = verificationEmailSent
    ? getWebmailLink(verificationEmailSent)
    : null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Left: Email / Password Sign In & Registration */}
      <div
        className={`${
          allowDemoRoles ? "lg:col-span-6" : "lg:col-span-6 lg:col-start-4"
        } rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs space-y-6`}
      >
        {emailVerified && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 flex items-start gap-3">
            <CheckCircle2 className="size-5 text-emerald-700 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <div className="text-sm font-bold text-emerald-950">
                Email verified!
              </div>
              <p className="text-xs text-emerald-800">
                Your account is now active. Sign in below with your email and
                password.
              </p>
            </div>
          </div>
        )}

        {verificationEmailSent ? (
          <div className="space-y-5 py-2">
            <div className="size-12 rounded-2xl bg-[#FEF7E6] border border-[#C49A45]/40 text-[#9F792C] flex items-center justify-center">
              <Mail className="size-6" />
            </div>
            <div className="space-y-1.5">
              <h1 className="text-2xl font-bold text-[#0F294E]">
                Account created — verify your email
              </h1>
              <p className="text-sm text-slate-600 leading-relaxed">
                We&apos;ve sent a confirmation email to{" "}
                <strong className="text-slate-900">
                  {verificationEmailSent}
                </strong>
                . Click the verification link in that email to activate your
                account — you&apos;ll be redirected back here to sign in.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              {webmail && (
                <a
                  href={webmail.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#0F294E] hover:bg-[#0A1D38] px-4 py-2.5 text-sm font-semibold text-white transition-colors"
                >
                  <Mail className="size-4 text-[#D4AD58]" />
                  {webmail.label}
                  <ExternalLink className="size-3.5" />
                </a>
              )}
              <a
                href="mailto:"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors"
              >
                Open Email App
              </a>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span>Didn&apos;t see it? Check your spam or junk folder.</span>
              <button
                type="button"
                onClick={() => {
                  setVerificationEmailSent(null);
                  setTab("signin");
                }}
                className="font-semibold text-[#0F294E] hover:underline"
              >
                Back to Sign In
              </button>
            </div>
          </div>
        ) : (
        <>
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#B68B36]">
            <Lock className="size-3.5" />
            Sahihi Homes Account
          </div>
          <h1 className="text-2xl font-bold text-[#0F294E]">
            {tab === "signin"
              ? "Sign in to your account"
              : "Create your Sahihi account"}
          </h1>
          <p className="text-xs text-slate-500">
            Accounts are required to list properties, submit or accept offers,
            and access the Auditor &amp; Agent portals.
          </p>
        </div>

        <div className="flex border-b border-slate-200 text-sm">
          <button
            type="button"
            onClick={() => setTab("signin")}
            className={`pb-2.5 px-4 font-semibold border-b-2 transition-colors ${
              tab === "signin"
                ? "border-[#0F294E] text-[#0F294E]"
                : "border-transparent text-slate-500"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setTab("signup")}
            className={`pb-2.5 px-4 font-semibold border-b-2 transition-colors ${
              tab === "signup"
                ? "border-[#0F294E] text-[#0F294E]"
                : "border-transparent text-slate-500"
            }`}
          >
            Create Account
          </button>
        </div>

        <form onSubmit={handlePasswordSubmit} className="space-y-4">
          {tab === "signup" && (
            <>
              <div className="space-y-1.5">
                <Label htmlFor="fullName">Full Name</Label>
                <Input
                  id="fullName"
                  required
                  placeholder="e.g. Amina Bakari"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="accountType">Account Type</Label>
                <select
                  id="accountType"
                  value={accountType}
                  onChange={(e) =>
                    setAccountType(
                      e.target.value as "buyer" | "seller" | "broker"
                    )
                  }
                  className="w-full h-9 rounded-lg border border-input bg-white px-3 text-sm"
                >
                  <option value="buyer">Buyer / Investor</option>
                  <option value="seller">Property Seller / Owner</option>
                  <option value="broker">Partner Broker / Agent</option>
                </select>
              </div>
            </>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="email">Email Address</Label>
            <Input
              id="email"
              type="email"
              required
              placeholder="name@sahihihomes.co.tz"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              required
              minLength={6}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="w-full bg-[#0F294E] hover:bg-[#0A1D38] text-white h-10"
          >
            {loading ? (
              <Loader2 className="size-4 animate-spin" />
            ) : tab === "signin" ? (
              "Sign In"
            ) : (
              "Create Account"
            )}
          </Button>
        </form>
        </>
        )}
      </div>

      {/* Right: 1-Click Role Switcher — only rendered in local dev without Supabase */}
      {allowDemoRoles && (
      <div className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xs space-y-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#0F294E]">
            <ShieldCheck className="size-4 text-[#C49A45]" />
            Quick Role Access (RBAC Preview)
          </div>
          <h2 className="text-lg font-bold text-slate-900">
            Test Any Role Portal Instantly
          </h2>
          <p className="text-xs text-slate-500">
            Sign in with one click as a Buyer, Seller, Partner Agent,
            Verification Auditor, or Admin to inspect role-gated permissions.
          </p>
        </div>

        <div className="space-y-2.5">
          {ROLE_CARDS.map((card) => (
            <button
              key={card.role}
              type="button"
              disabled={loading}
              onClick={() => signInWithRole(card.role)}
              className="w-full text-left rounded-xl border border-slate-200 hover:border-[#0F294E] hover:bg-slate-50/80 p-3.5 transition-all flex items-center justify-between gap-3"
            >
              <div className="flex items-start gap-3">
                <div className="size-9 rounded-lg bg-[#0F294E]/10 text-[#0F294E] flex items-center justify-center shrink-0 mt-0.5">
                  {card.role === "auditor" ? (
                    <ClipboardCheck className="size-4" />
                  ) : card.role === "admin" ? (
                    <BadgeCheck className="size-4 text-[#B68B36]" />
                  ) : card.role === "broker" ? (
                    <Building2 className="size-4" />
                  ) : (
                    <User className="size-4" />
                  )}
                </div>
                <div>
                  <div className="font-semibold text-sm text-slate-900">
                    {card.title}
                  </div>
                  <p className="text-xs text-slate-500">{card.desc}</p>
                </div>
              </div>
              <span className="rounded-full bg-[#0F294E] px-2.5 py-1 text-[11px] font-semibold text-white shrink-0">
                Sign in →
              </span>
            </button>
          ))}
        </div>
      </div>
      )}
    </div>
  );
}
