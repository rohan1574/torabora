"use client";

import Link from "next/link";
import { useState } from "react";
import { BD_DISTRICTS } from "@/data/bd-districts";
import { cart, useCart } from "@/lib/cart-store";
import { BD_PHONE, deliveryCharge, type Zone } from "@/lib/order";
import { useStore } from "@/components/StoreProvider";
import { ProductImage } from "@/components/ProductImage";

type OrderDone = {
  orderId: string;
  total: number;
  whatsappText: string;
};

function fmtBdt(amount: number): string {
  return `${amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} BDT`;
}

function fmtTaka(amount: number): string {
  return `৳${amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function SectionHeading({ title }: { title: string }) {
  return (
    <h2 className="flex items-center gap-2.5 text-base font-bold text-stone-900">
      <span className="inline-block h-4 w-[3px] rounded-full bg-[#f58220]" aria-hidden />
      <span>{title}</span>
    </h2>
  );
}

function OrangeCheckCircle({
  checked,
  onClick,
  label,
}: {
  checked: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={checked}
      className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border transition ${
        checked
          ? "border-[#f58220] bg-[#f58220] text-white"
          : "border-stone-300 bg-white text-transparent"
      }`}
    >
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
        <path d="m5 13 4 4L19 7" />
      </svg>
    </button>
  );
}

export default function CheckoutPage() {
  const { settings } = useStore();
  const { lines, subtotal } = useCart();

  // Shipping Address
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [street, setStreet] = useState("");
  const [district, setDistrict] = useState("");
  const [thana, setThana] = useState("");

  // Billing Address (default: same as shipping)
  const [sameAsShipping, setSameAsShipping] = useState(true);
  const [billName, setBillName] = useState("");
  const [billPhone, setBillPhone] = useState("");
  const [billEmail, setBillEmail] = useState("");
  const [billCountry, setBillCountry] = useState("Bangladesh");
  const [billDistrict, setBillDistrict] = useState("");
  const [billThana, setBillThana] = useState("");
  const [billStreet, setBillStreet] = useState("");

  // Coupon accordion
  const [couponOpen, setCouponOpen] = useState(true);
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount: number } | null>(null);
  const [couponMsg, setCouponMsg] = useState<{ text: string; err?: boolean } | null>(null);
  const [checkingCoupon, setCheckingCoupon] = useState(false);

  // Notes & terms
  const [note, setNote] = useState("");
  const [agreed, setAgreed] = useState(true);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState<OrderDone | null>(null);

  const zone: Zone = district && district !== "Dhaka" ? "outside" : "inside";
  const discount = appliedCoupon ? Math.min(subtotal, appliedCoupon.discount) : 0;
  const shipping = district ? deliveryCharge(zone, subtotal, settings) : deliveryCharge("inside", subtotal, settings);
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
      setCouponMsg({ text: `Coupon "${data.code}" applied! You save ${fmtTaka(data.discount)}.` });
    } catch {
      setCouponMsg({ text: "Could not verify coupon.", err: true });
    } finally {
      setCheckingCoupon(false);
    }
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const cleanPhone = phone.replace(/[\s-]/g, "");
    if (!name.trim()) return setError("Please enter your full name.");
    if (!BD_PHONE.test(cleanPhone)) {
      return setError("Please enter a valid 11-digit mobile number (e.g. 017XXXXXXXX).");
    }
    if (!street.trim()) return setError("Please enter your house / road / area address.");
    if (!district) return setError("Please select your district.");
    if (!agreed) return setError("Please agree to the Terms and Conditions to place your order.");

    const fullAddress = [
      street.trim(),
      thana.trim() ? `Thana: ${thana.trim()}` : "",
      `District: ${district}`,
      email.trim() ? `Email: ${email.trim()}` : "",
    ]
      .filter(Boolean)
      .join(", ");

    const billingSummary =
      !sameAsShipping && billName.trim()
        ? `Billing: ${billName.trim()} (${billPhone.trim() || cleanPhone}) - ${[
            billStreet.trim(),
            billThana.trim(),
            billDistrict,
            billCountry,
          ]
            .filter(Boolean)
            .join(", ")}`
        : "";

    const combinedNote = [note.trim(), billingSummary].filter(Boolean).join(" | ");

    setLoading(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          phone: cleanPhone,
          address: fullAddress,
          note: combinedNote,
          zone,
          couponCode: appliedCoupon?.code ?? undefined,
          items: lines.map((l) => ({ slug: l.slug, qty: l.qty })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not place order");

      const itemLines = lines
        .map((l) => `• ${l.product.name} × ${l.qty} = ${fmtTaka(l.product.price * l.qty)}`)
        .join("\n");
      const whatsappText = [
        `New Order (${settings.nameEn})`,
        `Order ID: ${data.orderId}`,
        `Name: ${name.trim()}`,
        `Phone: ${cleanPhone}`,
        `Address: ${fullAddress}`,
        `Zone: ${zone === "inside" ? "Inside Dhaka" : "Outside Dhaka"}`,
        combinedNote ? `Note: ${combinedNote}` : "",
        "",
        "Items:",
        itemLines,
        data.discount > 0 ? `Coupon (${data.couponCode ?? ""}): -${fmtTaka(data.discount)}` : "",
        `Total: ${fmtBdt(data.total)} (Cash on Delivery)`,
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

  const inputCls =
    "w-full rounded-lg border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-stone-800 outline-none placeholder:text-stone-400 focus:border-[#f58220] focus:ring-2 focus:ring-[#f58220]/15";

  if (done) {
    return (
      <div className="min-h-[60vh] bg-[#f4f6f9] py-14">
        <div className="container-x">
          <div className="mx-auto max-w-lg rounded-2xl border border-stone-200 bg-white p-8 text-center shadow-sm">
            <div className="text-6xl">🎉</div>
            <h1 className="mt-3 text-2xl font-bold text-leaf">Order Placed Successfully!</h1>
            <p className="mt-2 text-stone-700">
              Order ID: <b className="text-ink">{done.orderId}</b>
            </p>
            <p className="text-stone-700">
              Total: <b className="text-ink">{fmtBdt(done.total)}</b> (Cash on Delivery)
            </p>
            <p className="mt-3 text-sm text-stone-500">
              Our team will call you shortly to confirm your order. Pay in cash when your order arrives.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <a href={`tel:${settings.phone}`} className="rounded-lg bg-ink px-4 py-2 text-sm font-semibold text-white">
                📞 {settings.phone}
              </a>
              <a
                href={`https://wa.me/${settings.whatsapp}?text=${encodeURIComponent(done.whatsappText)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg bg-[#25D366] px-4 py-2 text-sm font-semibold text-white"
              >
                💬 Confirm on WhatsApp
              </a>
            </div>
            <Link
              href="/"
              className="mt-6 inline-block rounded-lg bg-[#f58220] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#e06f10]"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[70vh] bg-[#f4f6f9] pb-14">
      {/* Centered Checkout Header Banner */}
      <div className="border-b border-stone-200/80 bg-white py-6 text-center">
        <h1 className="text-2xl font-extrabold text-stone-900 sm:text-3xl">Checkout</h1>
        <p className="mt-1 text-sm text-stone-500">
          <Link href="/" className="hover:text-[#f58220]">Home</Link>{" "}
          <span className="mx-1 text-stone-400">›</span>{" "}
          <span className="font-medium text-[#f58220]">Checkout</span>
        </p>
      </div>

      {lines.length === 0 ? (
        <div className="container-x py-16 text-center">
          <div className="mx-auto max-w-md rounded-2xl bg-white p-10 shadow-sm">
            <div className="text-5xl">🛒</div>
            <p className="mt-3 text-stone-600">Your cart is empty.</p>
            <Link
              href="/shop"
              className="mt-5 inline-block rounded-lg bg-[#f58220] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#e06f10]"
            >
              Browse Products
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={submit} className="container-x mt-7 grid items-start gap-6 lg:grid-cols-12">
          {/* LEFT COLUMN */}
          <div className="space-y-6 lg:col-span-7">
            {/* Order Review Card */}
            <section className="rounded-2xl bg-white p-5 shadow-sm sm:p-6">
              <SectionHeading title="Order review" />
              <div className="mt-4 divide-y divide-stone-100">
                {lines.map(({ product: p, qty }) => (
                  <div key={p.slug} className="flex items-center gap-4 py-3.5 first:pt-1 last:pb-0">
                    <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-stone-200 bg-stone-50">
                      <ProductImage product={p} size="sm" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <Link href={`/product/${p.slug}`} className="line-clamp-1 text-sm font-semibold text-stone-900 hover:text-[#f58220]">
                        {p.name}
                      </Link>
                      <div className="mt-2 flex flex-wrap items-center gap-3">
                        <span className="text-xs text-stone-500">Qty:</span>
                        <div className="inline-flex items-center rounded-full border border-stone-200 bg-white">
                          <button
                            type="button"
                            onClick={() => cart.setQty(p.slug, qty - 1)}
                            aria-label="Decrease quantity"
                            className="grid h-7 w-7 place-items-center rounded-l-full text-sm font-bold text-[#f58220] hover:bg-orange-50"
                          >
                            −
                          </button>
                          <span className="w-7 text-center text-xs font-semibold text-stone-800">{qty}</span>
                          <button
                            type="button"
                            onClick={() => cart.setQty(p.slug, qty + 1)}
                            aria-label="Increase quantity"
                            className="grid h-7 w-7 place-items-center rounded-r-full text-sm font-bold text-[#f58220] hover:bg-orange-50"
                          >
                            +
                          </button>
                        </div>
                        <span className="text-sm font-bold text-stone-900">{fmtTaka(p.price * qty)}</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => cart.remove(p.slug)}
                      aria-label="Remove item"
                      className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-red-500 transition hover:bg-red-50"
                    >
                      <svg viewBox="0 0 24 24" className="h-4.5 w-4.5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                        <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6" />
                      </svg>
                    </button>
                  </div>
                ))}
              </div>
            </section>

            {/* Shipping Address Card */}
            <section className="rounded-2xl bg-white p-5 shadow-sm sm:p-6">
              <SectionHeading title="Shipping Address" />
              <div className="mt-4 space-y-3.5">
                <div className="grid gap-3.5 sm:grid-cols-2">
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your Full Name *"
                    className={inputCls}
                  />
                  <div className="flex overflow-hidden rounded-lg border border-stone-200 bg-white focus-within:border-[#f58220] focus-within:ring-2 focus-within:ring-[#f58220]/15">
                    <span className="grid shrink-0 place-items-center border-r border-stone-200 bg-stone-50 px-3 text-sm font-medium text-stone-600">
                      88
                    </span>
                    <input
                      required
                      inputMode="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="017********"
                      className="w-full px-3 py-2.5 text-sm text-stone-800 outline-none placeholder:text-stone-400"
                    />
                  </div>
                </div>

                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="example@gmail.com (Optional)"
                  className={inputCls}
                />

                <input
                  required
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  placeholder="ex: House no. / building / street / area"
                  className={inputCls}
                />

                <div className="grid gap-3.5 sm:grid-cols-2">
                  <select
                    required
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    className={`${inputCls} ${district ? "text-stone-800" : "text-stone-400"}`}
                  >
                    <option value="">Select District</option>
                    {BD_DISTRICTS.map((d) => (
                      <option key={d} value={d} className="text-stone-800">
                        {d}
                      </option>
                    ))}
                  </select>

                  <input
                    value={thana}
                    onChange={(e) => setThana(e.target.value)}
                    placeholder="Thana / Upazila (Optional)"
                    className={inputCls}
                  />
                </div>
              </div>
            </section>

            {/* Billing Address Card */}
            <section className="rounded-2xl bg-white p-5 shadow-sm sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <SectionHeading title="Billing Address" />
                <OrangeCheckCircle
                  checked={sameAsShipping}
                  onClick={() => setSameAsShipping((v) => !v)}
                  label="Same as shipping address"
                />
              </div>

              {!sameAsShipping ? (
                <div className="mt-4 space-y-3.5">
                  <div className="grid gap-3.5 sm:grid-cols-2">
                    <input
                      value={billName}
                      onChange={(e) => setBillName(e.target.value)}
                      placeholder="Your Full Name *"
                      className={inputCls}
                    />
                    <div className="flex overflow-hidden rounded-lg border border-stone-200 bg-white focus-within:border-[#f58220] focus-within:ring-2 focus-within:ring-[#f58220]/15">
                      <span className="grid shrink-0 place-items-center border-r border-stone-200 bg-stone-50 px-3 text-sm font-medium text-stone-600">
                        88
                      </span>
                      <input
                        inputMode="tel"
                        value={billPhone}
                        onChange={(e) => setBillPhone(e.target.value)}
                        placeholder="017********"
                        className="w-full px-3 py-2.5 text-sm text-stone-800 outline-none placeholder:text-stone-400"
                      />
                    </div>
                  </div>

                  <input
                    type="email"
                    value={billEmail}
                    onChange={(e) => setBillEmail(e.target.value)}
                    placeholder="example@gmail.com (Optional)"
                    className={inputCls}
                  />

                  <div className="grid gap-3.5 sm:grid-cols-3">
                    <select
                      value={billCountry}
                      onChange={(e) => setBillCountry(e.target.value)}
                      className={inputCls}
                    >
                      <option value="Bangladesh">Bangladesh</option>
                    </select>
                    <select
                      value={billDistrict}
                      onChange={(e) => setBillDistrict(e.target.value)}
                      className={`${inputCls} ${billDistrict ? "text-stone-800" : "text-stone-400"}`}
                    >
                      <option value="">Select District</option>
                      {BD_DISTRICTS.map((d) => (
                        <option key={d} value={d} className="text-stone-800">
                          {d}
                        </option>
                      ))}
                    </select>
                    <input
                      value={billThana}
                      onChange={(e) => setBillThana(e.target.value)}
                      placeholder="Thana (Optional)"
                      className={inputCls}
                    />
                  </div>

                  <input
                    value={billStreet}
                    onChange={(e) => setBillStreet(e.target.value)}
                    placeholder="ex: House no. / building / street / area"
                    className={inputCls}
                  />
                </div>
              ) : (
                <p className="mt-2.5 text-xs text-stone-500">
                  Same as shipping address (uncheck the orange icon to enter a different billing address).
                </p>
              )}
            </section>
          </div>

          {/* RIGHT COLUMN */}
          <div className="space-y-5 lg:col-span-5">
            {/* Coupon Accordion Card */}
            <section className="rounded-2xl bg-white shadow-sm">
              <button
                type="button"
                onClick={() => setCouponOpen((v) => !v)}
                className="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-bold text-stone-800"
              >
                <span>Have any coupon or gift voucher?</span>
                <svg
                  viewBox="0 0 24 24"
                  className={`h-4 w-4 text-[#f58220] transition-transform ${couponOpen ? "" : "rotate-180"}`}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="m18 15-6-6-6 6" />
                </svg>
              </button>
              {couponOpen && (
                <div className="border-t border-stone-100 px-5 pt-4 pb-5">
                  <div className="flex gap-2">
                    <input
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                      placeholder="Enter Coupon"
                      className={inputCls}
                    />
                    <button
                      type="button"
                      onClick={applyCoupon}
                      disabled={checkingCoupon}
                      className="shrink-0 rounded-lg bg-[#f58220] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#e06f10] disabled:opacity-60"
                    >
                      {checkingCoupon ? "..." : "Apply coupon"}
                    </button>
                  </div>
                  {couponMsg && (
                    <p className={`mt-2 text-xs ${couponMsg.err ? "text-red-600" : "font-semibold text-leaf"}`}>
                      {couponMsg.text}
                    </p>
                  )}
                </div>
              )}
            </section>

            {/* Totals Summary Card */}
            <section className="rounded-2xl bg-white p-5 shadow-sm sm:p-6">
              <div className="space-y-3 text-sm text-stone-600">
                <div className="flex items-center justify-between">
                  <span>Sub total</span>
                  <span className="font-medium text-stone-900">{fmtBdt(subtotal)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex items-center justify-between text-leaf">
                    <span>Coupon ({appliedCoupon?.code})</span>
                    <span className="font-semibold">-{fmtBdt(discount)}</span>
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <span>Delivery cost</span>
                  <span className="font-medium text-stone-900">
                    {shipping === 0 ? "0 BDT" : `${shipping} BDT`}
                  </span>
                </div>
                <div className="flex items-center justify-between border-t border-stone-100 pt-3.5 text-base font-extrabold text-stone-900">
                  <span>Total</span>
                  <span>{fmtBdt(grandTotal)}</span>
                </div>
              </div>
              {shipping > 0 && (
                <p className="mt-2.5 text-xs text-stone-500">
                  Add {fmtTaka(settings.freeDeliveryMin - subtotal)} more for free delivery.
                </p>
              )}
            </section>

            {/* Special Notes Card */}
            <section className="rounded-2xl bg-white p-5 shadow-sm sm:p-6">
              <SectionHeading title="Special notes (Optional)" />
              <textarea
                rows={3}
                maxLength={90}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="mt-3 w-full resize-y rounded-lg border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-stone-800 outline-none focus:border-[#f58220] focus:ring-2 focus:ring-[#f58220]/15"
              />
              <p className="mt-1 text-xs text-stone-500">{note.length} / 90 characters</p>
            </section>

            {/* Terms & Place Order */}
            <div className="space-y-4">
              <div className="flex items-start gap-2.5 px-1">
                <OrangeCheckCircle
                  checked={agreed}
                  onClick={() => setAgreed((v) => !v)}
                  label="Agree to Terms and Conditions"
                />
                <p className="text-sm leading-snug text-stone-600">
                  I have read and agree to the{" "}
                  <Link href="/policy#warranty" className="font-medium text-[#f58220] hover:underline">
                    Terms and Conditions
                  </Link>
                  ,{" "}
                  <Link href="/policy#privacy" className="font-medium text-[#f58220] hover:underline">
                    Privacy Policy
                  </Link>{" "}
                  &{" "}
                  <Link href="/policy#return" className="font-medium text-[#f58220] hover:underline">
                    Refund and Return Policy
                  </Link>
                  .
                </p>
              </div>

              {error && (
                <p className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg bg-[#f58220] py-3.5 text-sm font-extrabold tracking-wide text-white uppercase shadow-sm transition hover:bg-[#e06f10] disabled:opacity-60"
              >
                {loading ? "PLACING ORDER…" : "PLACE ORDER"}
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
