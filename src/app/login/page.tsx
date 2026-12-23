import { Suspense } from "react";
import type { Metadata } from "next";
import { LoginForm } from "@/components/login-form";
import { isDemoAuthAllowed } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Sign In & Account Access",
  description:
    "Sign in as a Buyer, Property Seller, Partner Agent, Verification Auditor, or Admin on Sahihi Homes.",
};

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; verified?: string }>;
}) {
  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10">
      <Suspense fallback={<div className="h-96 rounded-2xl bg-slate-200/70 animate-pulse" />}>
        <LoginLoader searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

function sanitizeNextPath(raw: string | undefined): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//") || raw.includes("\\")) {
    return "/";
  }
  return raw;
}

async function LoginLoader({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; verified?: string }>;
}) {
  const { next, verified } = await searchParams;
  return (
    <LoginForm
      nextPath={sanitizeNextPath(next)}
      allowDemoRoles={isDemoAuthAllowed()}
      emailVerified={verified === "1"}
    />
  );
}
