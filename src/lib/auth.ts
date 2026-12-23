import "server-only";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { AppRole } from "@/lib/types";

export interface SessionUser {
  id: string;
  email: string;
  fullName: string;
  roles: AppRole[];
}

export const DEMO_USERS: Record<
  AppRole,
  { id: string; email: string; fullName: string; roles: AppRole[]; title: string }
> = {
  buyer: {
    id: "demo-buyer-01",
    email: "buyer@sahihihomes.com",
    fullName: "Amani Diaspora Buyer",
    roles: ["buyer"],
    title: "Buyer / Investor",
  },
  seller: {
    id: "demo-seller-01",
    email: "salim@sahihihomes.co.tz",
    fullName: "Salim M. Abdalla",
    roles: ["buyer", "seller"],
    title: "Property Seller / Owner",
  },
  broker: {
    id: "demo-broker-01",
    email: "agent@sahihihomes.co.tz",
    fullName: "Mwambao Partner Agent",
    roles: ["buyer", "seller", "broker"],
    title: "Partner Broker / Agent",
  },
  auditor: {
    id: "demo-auditor-01",
    email: "amina.auditor@sahihihomes.co.tz",
    fullName: "Amina Bakari (Auditor)",
    roles: ["buyer", "auditor"],
    title: "Verification Auditor / Ops Agent",
  },
  admin: {
    id: "demo-admin-01",
    email: "admin@sahihihomes.co.tz",
    fullName: "Sahihi Platform Admin",
    roles: ["buyer", "seller", "broker", "auditor", "admin"],
    title: "Platform Admin",
  },
};

export function isDemoAuthAllowed(): boolean {
  return !isSupabaseConfigured() && process.env.NODE_ENV !== "production";
}

export async function getSessionUser(): Promise<SessionUser | null> {
  await connection();
  const cookieStore = await cookies();

  // 1. Live Supabase Auth when configured & an auth cookie is present
  const hasSupabaseAuthCookie = cookieStore
    .getAll()
    .some((c) => c.name.startsWith("sb-") && c.name.includes("auth-token"));

  if (isSupabaseConfigured() && hasSupabaseAuthCookie) {
    try {
      const supabase = await createSupabaseServerClient();
      if (supabase) {
        const result = await Promise.race([
          supabase.auth.getUser(),
          new Promise<null>((resolve) => setTimeout(() => resolve(null), 3000)),
        ]);
        const user = result?.data?.user ?? null;
        if (user) {
          const { data: roleRows } = await supabase
            .from("user_roles")
            .select("role")
            .eq("user_id", user.id);
          const roles =
            roleRows && roleRows.length > 0
              ? (roleRows.map((r) => r.role) as AppRole[])
              : (["buyer"] as AppRole[]);
          return {
            id: user.id,
            email: user.email ?? "",
            fullName:
              (user.user_metadata?.full_name as string | undefined) ??
              user.email ??
              "Sahihi User",
            roles,
          };
        }
      }
    } catch {
      return null;
    }
  }

  // 2. Pilot Sandbox Session cookie — strictly disabled in production or when Supabase is configured
  if (!isDemoAuthAllowed()) {
    return null;
  }
  const raw = cookieStore.get("sahihi_demo_role")?.value as AppRole | undefined;
  if (raw && DEMO_USERS[raw]) {
    const u = DEMO_USERS[raw];
    return {
      id: u.id,
      email: u.email,
      fullName: u.fullName,
      roles: u.roles,
    };
  }

  return null;
}

export function hasAnyRole(
  user: SessionUser | null,
  allowed: AppRole[]
): boolean {
  if (!user) return false;
  return user.roles.some((r) => allowed.includes(r));
}
