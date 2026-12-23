import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser, hasAnyRole } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/env";
import { acceptPropertyOffer } from "@/lib/repository";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const acceptSchema = z.object({
  offerId: z.string().min(2),
});

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user || !hasAnyRole(user, ["seller", "broker", "admin"])) {
    return NextResponse.json(
      { ok: false, error: "Seller or Agent authentication required." },
      { status: 403 }
    );
  }

  const json = await request.json().catch(() => null);
  const parsed = acceptSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "Missing offerId" },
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
    const { data, error } = await supabase.rpc("accept_property_offer", {
      p_offer_id: parsed.data.offerId,
    });
    if (error) {
      return NextResponse.json(
        { ok: false, error: error.message },
        { status: error.code === "42501" ? 403 : 400 }
      );
    }
    revalidateTag("listings", "max");
    return NextResponse.json({ ok: true, handoffId: data });
  }

  const result = await acceptPropertyOffer(parsed.data.offerId, {
    id: user.id,
    isAdmin: hasAnyRole(user, ["admin"]),
  });
  if (!result.ok) {
    return NextResponse.json(
      { ok: false, error: result.error },
      { status: result.error?.includes("Not authorized") ? 403 : 400 }
    );
  }

  revalidateTag("listings", "max");
  if (result.transaction?.property.slug) {
    revalidateTag(`listing:${result.transaction.property.slug}`, "max");
  }

  return NextResponse.json({
    ok: true,
    transaction: result.transaction,
  });
}
