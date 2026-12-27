import { requireAdmin } from "@/lib/admin-auth";
import { mapCouponRow, type CouponRow } from "@/lib/coupon";
import { getSupabaseAdmin } from "@/lib/supabase";

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  const sb = getSupabaseAdmin();
  if (!sb) return Response.json({ error: "Supabase সেটআপ করা হয়নি।" }, { status: 503 });

  const { data, error } = await sb
    .from("coupons")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) {
    return Response.json(
      { error: error.message, migrationMissing: /relation|does not exist|schema cache/i.test(error.message) },
      { status: 500 },
    );
  }
  return Response.json({ coupons: ((data as CouponRow[]) ?? []).map(mapCouponRow) });
}

export async function POST(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const sb = getSupabaseAdmin();
  if (!sb) return Response.json({ error: "Supabase সেটআপ করা হয়নি।" }, { status: 503 });

  let body: {
    code?: string;
    discountType?: "percent" | "fixed";
    discountValue?: number;
    minOrder?: number;
    maxUses?: number | null;
    expiresAt?: string | null;
    active?: boolean;
  };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "ভুল রিকোয়েস্ট" }, { status: 400 });
  }

  const code = (body.code ?? "").trim().toUpperCase().replace(/[^A-Z0-9_-]/g, "");
  const discountType = body.discountType === "percent" ? "percent" : "fixed";
  const discountValue = Math.round(Number(body.discountValue) || 0);
  if (!code || discountValue <= 0) {
    return Response.json({ error: "সঠিক কুপন কোড ও ডিসকাউন্ট মান দিন।" }, { status: 400 });
  }
  if (discountType === "percent" && discountValue > 100) {
    return Response.json({ error: "শতকরা ছাড় ১০০%-এর বেশি হতে পারবে না।" }, { status: 400 });
  }

  const { data, error } = await sb
    .from("coupons")
    .insert({
      code,
      discount_type: discountType,
      discount_value: discountValue,
      min_order: Math.max(0, Math.round(Number(body.minOrder) || 0)),
      max_uses: body.maxUses && Number(body.maxUses) > 0 ? Math.floor(Number(body.maxUses)) : null,
      expires_at: body.expiresAt ? new Date(body.expiresAt).toISOString() : null,
      active: body.active ?? true,
    })
    .select("*")
    .single();
  if (error) {
    return Response.json(
      { error: error.code === "23505" ? "এই কুপন কোডটি আগে থেকেই আছে।" : error.message },
      { status: error.code === "23505" ? 409 : 500 },
    );
  }
  return Response.json({ coupon: mapCouponRow(data as CouponRow) }, { status: 201 });
}
