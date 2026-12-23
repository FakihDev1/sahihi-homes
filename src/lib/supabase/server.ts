import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { env, isSupabaseConfigured } from "@/lib/env";

/**
 * Cookie-aware Supabase client for authenticated RSCs, Server Actions, and Route Handlers.
 * Note: Because it reads `cookies()`, only call inside `<Suspense>`, `'use cache: private'`,
 * Server Actions, or Route Handlers.
 */
export async function createSupabaseServerClient() {
  if (!isSupabaseConfigured()) {
    return null;
  }
  const cookieStore = await cookies();

  return createServerClient(env.supabaseUrl, env.supabaseAnonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // Called from a Server Component — proxy/middleware refreshes session cookies.
        }
      },
    },
  });
}

/**
 * Stateless public anon client safe to call inside Next.js 16 `'use cache'` scopes
 * (does not read `cookies()` or `headers()`), while still respecting PostgreSQL anon RLS policies.
 */
export function createSupabasePublicCacheClient() {
  if (!isSupabaseConfigured()) {
    return null;
  }
  return createClient(env.supabaseUrl, env.supabaseAnonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}
