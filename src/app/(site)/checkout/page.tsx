"use client";

import Link from "next/link";
import { useState } from "react";
import { cart, useCart } from "@/lib/cart-store";
import { formatPrice } from "@/lib/format";
import { BD_PHONE, deliveryCharge, type Zone } from "@/lib/order";
import { useStore } from "@/components/StoreProvider";
import { ProductImage } from "@/components/ProductImage";
import { QtyControl } from "@/components/QtyControl";

type OrderDone = {
  orderId: string;
  total: number;
  whatsappText: string;
};

export default function CheckoutPage() {
  const { settings } = useStore();
  const { lines, subtotal } = useCart();
  const [zone, setZone] = useState<Zone>("inside");
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount: number } | null>(null);
  const [couponMsg, setCouponMsg] = useState<{ text: string; err?: boolean } | null>(null);
  const [checkingCoupon, setCheckingCoupon] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState<OrderDone | null>(null);

  const discount = appliedCoupon ? Math.min(subtotal, appliedCoupon.discount) : 0;
  const shipping = deliveryCharge(zone, subtotal, settings);
  const grandTotal = Math.max(0, subtotal - discount) + shipping;

  async function applyCoupon() {
    const code = couponInput.trim().toUpperCase();
    if (!code) return;
    setCheckingCoupon(true);
    setCouponMsg(null);
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, subtotal }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAppliedCoupon(null);
        setCouponMsg({ text: data.error ?? "Invalid coupon code.", err: true });
        return;
      }
      setAppliedCoupon({ code: data.code, discount: data.discount });
      setCouponMsg({ text: `✅ Coupon "${data.code}" applied! You save ${formatPrice(data.discount)}.` });
    } catch {
      setCouponMsg({ text: "Could not verify coupon.", err: true });
    } finally {
      setCheckingCoupon(false);
    }
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const f = new FormData(e.currentTarget);
    const name = String(f.get("name") ?? "").trim();
    const phone = String(f.get("phone") ?? "").replace(/[\s-]/g, "");
    const address = String(f.get("address") ?? "").trim();
    const note = String(f.get("note") ?? "").trim();
    if (!BD_PHONE.test(phone)) {
      return setError("Please enter a valid 11-digit mobile number (e.g. 017XXXXXXXX).");
    }
    setLoading(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          address,
          note,
          zone,
          couponCode: appliedCoupon?.code ?? undefined,
          items: lines.map((l) => ({ slug: l.slug, qty: l.qty })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not place order");

      const itemLines = lines
        .map((l) => `• ${l.product.name} × ${l.qty} = ${formatPrice(l.product.price * l.qty)}`)
        .join("\n");
      const whatsappText = [
        `New Order (${settings.nameEn})`,
        `Order ID: ${data.orderId}`,
        `Name: ${name}`,
        `Phone: ${phone}`,
        `Address: ${address}`,
        `Zone: ${zone === "inside" ? "Inside Dhaka" : "Outside Dhaka"}`,
        note ? `Note: ${note}` : "",
        "",
        `Items:`,
        itemLines,
        data.discount > 0 ? `Coupon (${data.couponCode ?? ""}): −${formatPrice(data.discount)}` : "",
        `Total: ${formatPrice(data.total)} (Cash on Delivery)`,
      ]
        .filter(Boolean)
        .join("\n");

      setDone({ orderId: data.orderId, total: data.total, whatsappText });
      cart.clear();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not place order. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (done) {
    return (
      <div className="container-x py-12">
        <div className="mx-auto max-w-lg rounded-2xl border border-stone-200 bg-white p-8 text-center shadow-sm">
          <div className="text-6xl">🎉</div>
          <h1 className="mt-3 text-2xl font-bold text-leaf">Order Placed Successfully!</h1>
          <p className="mt-2 text-stone-700">
            Order ID: <b className="text-ink">{done.orderId}</b>
          </p>
          <p className="text-stone-700">
            Total: <b className="text-ink">{formatPrice(done.total)}</b> (Cash on Delivery)
          </p>
          <p className="mt-3 text-sm text-stone-500">
            Our team will call you shortly to confirm your order. Pay in cash when your clock arrives.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <a href={`tel:${settings.phone}`} className="rounded-md bg-ink px-4 py-2 text-sm font-semibold text-white">
              📞 {settings.phone}
            </a>
            <a
              href={`https://wa.me/${settings.whatsapp}?text=${encodeURIComponent(done.whatsappText)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-md bg-[#25D366] px-4 py-2 text-sm font-semibold text-white"
            >
              💬 Confirm on WhatsApp
            </a>
          </div>
          <Link href="/" className="mt-6 inline-block rounded-md bg-brand px-6 py-2.5 font-semibold text-white hover:bg-brand-dark">
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  if (lines.length === 0) {
    return (
      <div className="container-x py-12 text-center">
        <p className="text-stone-600">Your cart is empty.</p>
        <Link href="/shop" className="mt-4 inline-block rounded-md bg-ink px-5 py-2.5 font-semibold text-white hover:bg-brand-dark">
          Browse Clocks
        </Link>
      </div>
    );
  }

  const input =
    "w-full rounded-md border border-stone-300 px-3 py-2.5 outline-none focus:border-brand focus:ring-2 focus:ring-brand/20";

  return (
    <div className="container-x py-6">
      <h1 className="mb-1 text-2xl font-bold text-ink">Checkout</h1>
      <p className="mb-5 text-sm text-stone-600">
        Complete your delivery details below — Payment method: <b>Cash on Delivery</b>.
      </p>
      <form onSubmit={submit} className="grid gap-6 lg:grid-cols-5">
        <div className="space-y-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm lg:col-span-3">
          <h2 className="text-lg font-bold text-ink">Delivery Information</h2>
          <label className="block">
            <span className="mb-1 block text-sm font-semibold">Full Name *</span>
            <input name="name" required className={input} placeholder="Enter your full name" />
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-semibold">Mobile Number *</span>
            <input name="phone" required inputMode="tel" className={input} placeholder="01XXXXXXXXX" />
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-semibold">Full Delivery Address *</span>
            <textarea name="address" required rows={3} className={input} placeholder="House, road, area, thana, district" />
          </label>
          <fieldset>
            <legend className="mb-1 text-sm font-semibold">Delivery Area *</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {(
                [
                  ["inside", "Inside Dhaka (1–2 days)", settings.deliveryCharge.insideDhaka],
                  ["outside", "Outside Dhaka (2–5 days)", settings.deliveryCharge.outsideDhaka],
                ] as const
              ).map(([v, label, fee]) => (
                <label
                  key={v}
                  className={`flex cursor-pointer items-center justify-between rounded-md border p-3 transition ${
                    zone === v ? "border-brand bg-brand-light" : "border-stone-300"
                  }`}
                >
                  <span className="flex items-center gap-2 text-sm">
                    <input type="radio" name="zone" checked={zone === v} onChange={() => setZone(v)} className="accent-brand" />
                    {label}
                  </span>
                  <span className="text-sm font-semibold">{formatPrice(fee)}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="mb-1 text-sm font-semibold">Payment Method</legend>
            <div className="flex items-center gap-3 rounded-md border border-brand bg-brand-light p-3">
              <input type="radio" checked readOnly className="accent-brand" />
              <div>
                <p className="text-sm font-bold text-ink">💵 Cash on Delivery (COD)</p>
                <p className="text-xs text-stone-600">No advance payment required — pay when your clock is delivered.</p>
              </div>
            </div>
          </fieldset>
          <label className="block">
            <span className="mb-1 block text-sm font-semibold">Order Note (Optional)</span>
            <input name="note" className={input} placeholder="e.g. Deliver in the afternoon / Gift wrap" />
          </label>
        </div>

        <div className="h-fit space-y-3 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm lg:col-span-2">
          <h2 className="text-lg font-bold text-ink">Your Order</h2>
          <ul className="divide-y">
            {lines.map(({ product: p, qty }) => (
              <li key={p.slug} className="flex items-center gap-3 py-2.5">
                <div className="h-12 w-12 shrink-0 overflow-hidden rounded-md">
                  <ProductImage product={p} size="sm" />
                </div>
                <div className="flex-1 text-sm">
                  <p className="font-semibold leading-tight text-ink">{p.name}</p>
                  <div className="mt-1">
                    <QtyControl value={qty} onChange={(n) => cart.setQty(p.slug, n)} />
                  </div>
                </div>
                <span className="text-sm font-bold text-ink">{formatPrice(p.price * qty)}</span>
              </li>
            ))}
          </ul>

          <div className="border-t pt-3">
            <span className="mb-1 block text-xs font-semibold text-stone-600">Coupon Code (Optional)</span>
            <div className="flex gap-2">
              <input
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                placeholder="e.g. EID10"
                className="flex-1 rounded-md border border-stone-300 px-3 py-2 text-sm uppercase outline-none focus:border-brand"
              />
              <button
                type="button"
                onClick={applyCoupon}
                disabled={checkingCoupon}
                className="rounded-md bg-stone-800 px-3.5 py-2 text-xs font-bold text-white hover:bg-brand-dark disabled:opacity-50"
              >
                {checkingCoupon ? "..." : "Apply"}
              </button>
            </div>
            {couponMsg && (
              <p className={`mt-1 text-xs ${couponMsg.err ? "text-red-600" : "font-semibold text-leaf"}`}>
                {couponMsg.text}
              </p>
            )}
          </div>

          <div className="space-y-1 border-t pt-3 text-sm">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between font-semibold text-leaf">
                <span>Coupon ({appliedCoupon?.code})</span>
                <span>−{formatPrice(discount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>Delivery Charge</span>
              <span>{shipping === 0 ? <b className="text-leaf">Free</b> : formatPrice(shipping)}</span>
            </div>
            {shipping > 0 && (
              <p className="text-xs text-stone-500">
                Add {formatPrice(settings.freeDeliveryMin - subtotal)} more for free delivery!
              </p>
            )}
            <div className="flex justify-between border-t pt-2 text-lg font-bold">
              <span>Total</span>
              <span className="text-ink">{formatPrice(grandTotal)}</span>
            </div>
          </div>
          <div className="rounded-md bg-brand-light p-3 text-xs text-stone-700">
            Need help? Call or WhatsApp:{" "}
            <a href={`tel:${settings.phone}`} className="font-bold text-brand-dark">
              {settings.phone}
            </a>
          </div>
          {error && <p className="rounded-md bg-red-50 p-2 text-sm text-red-700">{error}</p>}
          <button
            disabled={loading}
            className="w-full rounded-md bg-ink py-3 text-base font-bold text-white transition hover:bg-brand-dark disabled:opacity-60"
          >
            {loading ? "Placing Order…" : `Confirm Order (${formatPrice(grandTotal)})`}
          </button>
          <p className="text-center text-xs text-stone-500">{lines.length} {lines.length === 1 ? "item" : "items"} · Cash on Delivery</p>
        </div>
      </form>
    </div>
  );
}
