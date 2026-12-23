import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { env, isSupabaseConfigured } from "@/lib/env";

function applySecurityAndMarketHeaders(
  request: NextRequest,
  response: NextResponse
) {
  // 1. Dual-Domain Authority Detection (.co.tz local trust vs .com global diaspora/FDI)
  const host = (request.headers.get("host") ?? "").toLowerCase().split(":")[0];
  const isTzDomain =
    host === "sahihihomes.co.tz" ||
    host.endsWith(".sahihihomes.co.tz") ||
    host.endsWith(".co.tz");
  const defaultCurrency = isTzDomain ? "TZS" : "USD";

  response.headers.set(
    "x-sahihi-domain-market",
    isTzDomain ? "local-tz" : "global-fdi"
  );

  // 2. Baseline Security Headers
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=(self)"
  );
  if (process.env.NODE_ENV === "production") {
    response.headers.set(
      "Strict-Transport-Security",
      "max-age=63072000; includeSubDomains; preload"
    );
  }

  if (!request.cookies.has("sahihi_currency")) {
    response.cookies.set("sahihi_currency", defaultCurrency, {
      path: "/",
      maxAge: 60 * 60 * 24 * 180,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
    });
  }
}

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({
    request,
  });

  // Supabase Auth session refresh (only when an auth cookie exists, with a strict timeout)
  const hasSupabaseAuthCookie = request.cookies
    .getAll()
    .some((c) => c.name.startsWith("sb-") && c.name.includes("auth-token"));

  if (isSupabaseConfigured() && hasSupabaseAuthCookie) {
    const supabase = createServerClient(env.supabaseUrl, env.supabaseAnonKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          response = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    });

    try {
      await Promise.race([
        supabase.auth.getUser(),
        new Promise((resolve) => setTimeout(resolve, 2500)),
      ]);
    } catch {
      // Never block page loads or language switches if Supabase is paused or unreachable
    }
  }

  // Apply market & security headers AFTER any Supabase setAll() response recreation
  applySecurityAndMarketHeaders(request, response);

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
