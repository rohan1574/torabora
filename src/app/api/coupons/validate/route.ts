import { evaluateCoupon, mapCouponRow, type CouponRow } from "@/lib/coupon";
import { getSupabaseAdmin } from "@/lib/supabase";

export async function POST(request: Request) {
  const sb = getSupabaseAdmin();
  if (!sb) return Response.json({ error: "কুপন সিস্টেম এখনো চালু হয়নি।" }, { status: 503 });

  let body: { code?: string; subtotal?: number };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "ভুল রিকোয়েস্ট" }, { status: 400 });
  }

  const code = (body.code ?? "").trim().toUpperCase();
  const subtotal = Math.max(0, Math.round(Number(body.subtotal) || 0));
  if (!code) return Response.json({ error: "কুপন কোড লিখুন।" }, { status: 400 });

  const { data, error } = await sb
    .from("coupons")
    .select("*")
    .ilike("code", code)
    .maybeSingle<CouponRow>();

  if (error) {
    return Response.json({ error: "কুপন যাচাই করা যায়নি।" }, { status: 500 });
  }
  if (!data) {
    return Response.json({ error: "এই কুপন কোডটি সঠিক নয়।" }, { status: 404 });
  }

  const coupon = mapCouponRow(data);
  const result = evaluateCoupon(coupon, subtotal);
  if (!result.ok) {
    return Response.json({ error: result.error }, { status: 400 });
  }

  return Response.json({
    code: coupon.code,
    discount: result.discount,
    discountType: coupon.discountType,
    discountValue: coupon.discountValue,
  });
}
