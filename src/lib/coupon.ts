import type { CouponRecord } from "./types";

export type CouponRow = {
  id: string;
  code: string;
  discount_type: string;
  discount_value: number;
  min_order: number;
  max_uses: number | null;
  used_count: number;
  expires_at: string | null;
  active: boolean;
  created_at: string;
};

export function mapCouponRow(r: CouponRow): CouponRecord {
  return {
    id: r.id,
    code: r.code,
    discountType: r.discount_type === "percent" ? "percent" : "fixed",
    discountValue: Number(r.discount_value),
    minOrder: Number(r.min_order) || 0,
    maxUses: r.max_uses != null ? Number(r.max_uses) : null,
    usedCount: Number(r.used_count) || 0,
    expiresAt: r.expires_at,
    active: Boolean(r.active),
    createdAt: r.created_at,
  };
}

export function evaluateCoupon(
  coupon: CouponRecord,
  subtotal: number,
): { ok: true; discount: number } | { ok: false; error: string } {
  if (!coupon.active) {
    return { ok: false, error: "This coupon is currently inactive." };
  }
  if (coupon.expiresAt && new Date(coupon.expiresAt).getTime() < Date.now()) {
    return { ok: false, error: "This coupon has expired." };
  }
  if (coupon.maxUses !== null && coupon.usedCount >= coupon.maxUses) {
    return { ok: false, error: "This coupon has reached its usage limit." };
  }
  if (subtotal < coupon.minOrder) {
    return {
      ok: false,
      error: `Minimum order of ৳ ${coupon.minOrder.toLocaleString("en-IN")} required for this coupon.`,
    };
  }
  const raw =
    coupon.discountType === "percent"
      ? Math.round((subtotal * Math.min(100, coupon.discountValue)) / 100)
      : coupon.discountValue;
  const discount = Math.max(0, Math.min(subtotal, raw));
  return { ok: true, discount };
}
