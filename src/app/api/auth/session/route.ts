import { NextResponse } from "next/server";
import { z } from "zod";
import { DEMO_USERS, getSessionUser, isDemoAuthAllowed } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { AppRole } from "@/lib/types";

const loginSchema = z.object({
  mode: z.enum(["demo_role", "password", "signup", "logout"]),
  role: z.enum(["buyer", "seller", "broker", "auditor", "admin"]).optional(),
  email: z.string().email().optional(),
  password: z.string().min(6).optional(),
  fullName: z.string().min(2).optional(),
});

export async function GET() {
  const user = await getSessionUser();
  return NextResponse.json({ user });
}

export async function POST(request: Request) {
  const json = await request.json().catch(() => null);
  const parsed = loginSchema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "Invalid authentication request." },
      { status: 400 }
    );
  }

  const { mode, role, email, password, fullName } = parsed.data;

  if (mode === "logout") {
    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      await supabase?.auth.signOut();
    }
    const res = NextResponse.json({ ok: true, user: null });
    res.cookies.delete("sahihi_demo_role");
    return res;
  }

  if (mode === "demo_role") {
    if (!isDemoAuthAllowed() || !role || !DEMO_USERS[role]) {
      return NextResponse.json(
        {
          ok: false,
          error: "Demo role sign-in is disabled when Supabase or production mode is active.",
        },
        { status: 403 }
      );
    }
    const demoUser = DEMO_USERS[role];
    const res = NextResponse.json({
      ok: true,
      user: {
        id: demoUser.id,
        email: demoUser.email,
        fullName: demoUser.fullName,
        roles: demoUser.roles,
      },
    });
    res.cookies.set("sahihi_demo_role", role, {
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
      sameSite: "lax",
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
    });
    return res;
  }

  if (!isSupabaseConfigured()) {
    if (!isDemoAuthAllowed()) {
      return NextResponse.json(
        { ok: false, error: "Supabase Auth is not configured." },
        { status: 503 }
      );
    }
    // Fallback in local dev preview mode when Supabase credentials aren't set yet
    const chosenRole: AppRole =
      role === "seller" || role === "broker" ? role : "buyer";
    const demoUser = DEMO_USERS[chosenRole];
    const res = NextResponse.json({
      ok: true,
      user: {
        id: demoUser.id,
        email: email ?? demoUser.email,
        fullName: fullName ?? demoUser.fullName,
        roles: demoUser.roles,
      },
    });
    res.cookies.set("sahihi_demo_role", chosenRole, {
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
      sameSite: "lax",
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
    });
    return res;
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase || !email || !password) {
    return NextResponse.json(
      { ok: false, error: "Email and password are required." },
      { status: 400 }
    );
  }

  if (mode === "signup") {
    const origin = new URL(request.url).origin;
    const accountType =
      role === "seller" || role === "broker" ? role : "buyer";
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${origin}/auth/callback`,
        data: {
          full_name: fullName ?? email.split("@")[0],
          account_type: accountType,
        },
      },
    });
    if (error) {
      return NextResponse.json(
        { ok: false, error: error.message },
        { status: 400 }
      );
    }
    return NextResponse.json({
      ok: true,
      user: data.user,
      needsEmailVerification: !data.session,
    });
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  if (error) {
    return NextResponse.json(
      { ok: false, error: error.message },
      { status: 401 }
    );
  }

  return NextResponse.json({ ok: true, user: data.user });
}
