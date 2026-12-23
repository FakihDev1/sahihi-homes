import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/env";
import { submitPropertyOffer } from "@/lib/repository";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const offerSchema = z.object({
  propertyId: z.string().min(4),
  buyerName: z.string().min(2),
  buyerEmail: z.string().email().optional().or(z.literal("")),
  buyerPhone: z.string().min(7),
  buyerKycRef: z.string().optional(),
  offerAmount: z.coerce.number().positive(),
  offerCurrency: z.enum(["TZS", "USD"]),
  depositPercent: z.coerce.number().int().min(5).max(100).default(10),
  financingType: z.enum(["cash", "mortgage", "installment"]).default("cash"),
  termsSummary: z.string().min(5).max(1000),
});

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json(
      { ok: false, error: "Please sign in as a Buyer to submit a formal offer." },
      { status: 401 }
    );
  }

  const json = await request.json().catch(() => null);
  const parsed = offerSchema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "Please complete all required offer fields." },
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
    const { data, error } = await supabase
      .from("property_offers")
      .insert({
        property_id: parsed.data.propertyId,
        buyer_id: user.id,
        buyer_name: parsed.data.buyerName,
        buyer_email: parsed.data.buyerEmail || user.email,
        buyer_phone: parsed.data.buyerPhone,
        buyer_kyc_ref: parsed.data.buyerKycRef || null,
        offer_amount: parsed.data.offerAmount,
        offer_currency: parsed.data.offerCurrency,
        deposit_percent: parsed.data.depositPercent,
        financing_type: parsed.data.financingType,
        terms_summary: parsed.data.termsSummary,
      })
      .select("id")
      .single();

    if (error) {
      return NextResponse.json(
        { ok: false, error: error.message },
        { status: 400 }
      );
    }

    revalidateTag("listings", "max");
    return NextResponse.json({ ok: true, offerId: data.id });
  }

  const result = await submitPropertyOffer({
    ...parsed.data,
    buyerEmail: parsed.data.buyerEmail || undefined,
  });

  if (!result.ok) {
    return NextResponse.json(
      { ok: false, error: result.error },
      { status: 404 }
    );
  }

  revalidateTag("listings", "max");
  return NextResponse.json({ ok: true, offer: result.offer });
}
