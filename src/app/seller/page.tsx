import { Suspense } from "react";
import type { Metadata } from "next";
import { RoleGateCard } from "@/components/role-gate-card";
import { SellerDashboardClient } from "@/components/seller-dashboard-client";
import { getSessionUser, hasAnyRole } from "@/lib/auth";
import {
  getSellerListings,
  getSellerOffers,
  getTransactions,
} from "@/lib/repository";

export const metadata: Metadata = {
  title: "Seller Portal — Offers & Title Transfer Tracker",
  description:
    "Compare incoming buyer offers, accept the best terms, automatically bundle legal deeds for LARIS/ZanLIS handlers, and track title transfer milestones.",
};

export default function SellerPortalPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8">
      <Suspense
        fallback={
          <div className="space-y-6">
            <div className="h-20 rounded-2xl bg-slate-200/70 animate-pulse" />
            <div className="grid grid-cols-4 gap-5">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="h-32 rounded-2xl bg-slate-200/70 animate-pulse"
                />
              ))}
            </div>
          </div>
        }
      >
        <SellerPortalLoader />
      </Suspense>
    </div>
  );
}

async function SellerPortalLoader() {
  const user = await getSessionUser();
  if (!user || !hasAnyRole(user, ["seller", "broker", "admin"])) {
    return (
      <RoleGateCard
        isSignedIn={Boolean(user)}
        nextPath="/seller"
        title="Seller or Agent Account Required"
        message="Sign in as a Property Seller, Partner Agent, or Admin to inspect incoming offers, accept a buyer, and track government registry handoffs."
      />
    );
  }

  const isAdmin = hasAnyRole(user, ["admin"]);
  const [offers, transactions, listings] = await Promise.all([
    getSellerOffers(user.id, isAdmin),
    getTransactions(user.id, isAdmin),
    getSellerListings(user.id, isAdmin),
  ]);

  return (
    <SellerDashboardClient
      initialOffers={offers}
      initialTransactions={transactions}
      listings={listings}
    />
  );
}
