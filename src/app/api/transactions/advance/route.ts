import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser, hasAnyRole } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/env";
import { advanceTransactionMilestone } from "@/lib/repository";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const advanceSchema = z.object({
  propertyId: z.string().min(4),
  stepOrder: z.number().int().min(1).max(5).optional(),
  notes: z.string().max(1000).optional(),
});

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user || !hasAnyRole(user, ["auditor", "admin"])) {
    return NextResponse.json(
      { ok: false, error: "Auditor or Admin role required to advance transfer milestones." },
      { status: 403 }
    );
  }

  const json = await request.json().catch(() => null);
  const parsed = advanceSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "Missing propertyId" },
      { status: 400 }
    );
  }

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json(
        { ok: false, error: "Database client unavailable." },
        { status: 503 }
      );
    }
    const { data: milestones, error: fetchErr } = await supabase
      .from("transaction_tracker")
      .select("step_order, status")
      .eq("property_id", parsed.data.propertyId)
      .order("step_order", { ascending: true });

    if (fetchErr || !milestones || milestones.length === 0) {
      return NextResponse.json(
        { ok: false, error: fetchErr?.message ?? "Transaction tracker not found." },
        { status: 404 }
      );
    }

    const current = milestones.find((m) => m.status === "in_progress");
    const targetStep = parsed.data.stepOrder ?? current?.step_order ?? 1;
    const { error } = await supabase.rpc("advance_transaction_milestone", {
      p_property_id: parsed.data.propertyId,
      p_step_order: targetStep,
      p_status: "completed",
      p_notes: parsed.data.notes ?? null,
    });

    if (error) {
      return NextResponse.json(
        { ok: false, error: error.message },
        { status: error.code === "42501" ? 403 : 400 }
      );
    }

    if (targetStep < 5) {
      await supabase.rpc("advance_transaction_milestone", {
        p_property_id: parsed.data.propertyId,
        p_step_order: targetStep + 1,
        p_status: targetStep + 1 === 5 ? "completed" : "in_progress",
        p_notes: null,
      });
    }

    revalidateTag("listings", "max");
    return NextResponse.json({ ok: true });
  }

  const result = await advanceTransactionMilestone(parsed.data.propertyId);
  if (!result.ok) {
    return NextResponse.json(
      { ok: false, error: result.error },
      { status: 404 }
    );
  }

  revalidateTag("listings", "max");
  if (result.transaction?.property.slug) {
    revalidateTag(`listing:${result.transaction.property.slug}`, "max");
  }

  return NextResponse.json({ ok: true, transaction: result.transaction });
}
