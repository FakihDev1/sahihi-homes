import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

/**
 * Handles Supabase Auth email confirmation redirects (?code=... or ?token_hash=...&type=...).
 * Verifies the user's email and redirects cleanly to /login?verified=1 on success,
 * or /login?error=verification_failed on failure.
 */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as
    | "signup"
    | "email"
    | "recovery"
    | "magiclink"
    | null;

  if (!isSupabaseConfigured()) {
    return NextResponse.redirect(`${origin}/login?error=auth_unavailable`);
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.redirect(`${origin}/login?error=auth_unavailable`);
  }

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      await supabase.auth.signOut();
      return NextResponse.redirect(`${origin}/login?verified=1`);
    }
  } else if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type,
    });
    if (!error) {
      await supabase.auth.signOut();
      return NextResponse.redirect(`${origin}/login?verified=1`);
    }
  }

  return NextResponse.redirect(`${origin}/login?error=verification_failed`);
}
