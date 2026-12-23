import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser, hasAnyRole } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/env";
import { decideVerificationItem } from "@/lib/repository";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const decisionSchema = z.object({
  requestId: z.string().min(2),
  decision: z.enum(["audited", "rejected", "needs_info"]),
  notes: z.string().default(""),
  checklist: z.object({
    title_deed: z.boolean(),
    survey_plan: z.boolean(),
    sheha_letter: z.boolean(),
    site_visit: z.boolean(),
    boundary_confirmed: z.boolean(),
    seller_identity: z.boolean(),
    media_shoot: z.boolean().optional(),
  }),
});

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user || !hasAnyRole(user, ["auditor", "admin"])) {
    return NextResponse.json(
      { ok: false, error: "Auditor or Admin role required to verify listings." },
      { status: 403 }
    );
  }

  const json = await request.json().catch(() => null);
  const parsed = decisionSchema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "Invalid audit payload" },
      { status: 400 }
    );
  }

  const { requestId, decision, notes, checklist } = parsed.data;

  // 1. Live Supabase mode: invoke RLS/RBAC guarded `decide_verification` RPC directly
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json(
        { ok: false, error: "Database client unavailable." },
        { status: 503 }
      );
    }
    const { error } = await supabase.rpc("decide_verification", {
      p_request_id: requestId,
      p_decision: decision,
      p_notes: notes || null,
      p_checklist: checklist,
    });
    if (error) {
      return NextResponse.json(
        { ok: false, error: error.message },
        { status: error.code === "42501" ? 403 : 400 }
      );
    }
    revalidateTag("listings", "max");
    return NextResponse.json({ ok: true });
  }

  // 2. Local dev pilot store
  const result = await decideVerificationItem({
    requestId,
    decision,
    checklist,
    notes,
  });

  if (!result.ok) {
    return NextResponse.json(
      { ok: false, error: result.error },
      { status: 400 }
    );
  }

  revalidateTag("listings", "max");
  if (result.listing?.slug) {
    revalidateTag(`listing:${result.listing.slug}`, "max");
  }

  return NextResponse.json({
    ok: true,
    listing: result.listing,
  });
}
