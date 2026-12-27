"use client";

import { useState } from "react";
import { formatPrice } from "@/lib/format";
import type { CouponRecord } from "@/lib/types";

export function AdminCouponsTab({
  coupons,
  migrationMissing,
  onReload,
  notify,
}: {
  coupons: CouponRecord[];
  migrationMissing: boolean;
  onReload: () => Promise<void>;
  notify: (msg: string, isError?: boolean) => void;
}) {
  const [code, setCode] = useState("");
  const [discountType, setDiscountType] = useState<"percent" | "fixed">("percent");
  const [discountValue, setDiscountValue] = useState("");
  const [minOrder, setMinOrder] = useState("0");
  const [maxUses, setMaxUses] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code,
          discountType,
          discountValue: Number(discountValue),
          minOrder: Number(minOrder) || 0,
          maxUses: maxUses ? Number(maxUses) : null,
          expiresAt: expiresAt || null,
          active: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not create coupon");
      notify(`Coupon "${data.coupon.code}" created!`);
      setCode("");
      setDiscountValue("");
      setMinOrder("0");
      setMaxUses("");
      setExpiresAt("");
      await onReload();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Something went wrong", true);
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(c: CouponRecord) {
    try {
      const res = await fetch(`/api/admin/coupons/${c.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: !c.active }),
      });
      if (!res.ok) throw new Error("Could not update coupon");
      await onReload();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Something went wrong", true);
    }
  }

  async function remove(c: CouponRecord) {
    if (!confirm(`Delete coupon "${c.code}"?`)) return;
    try {
      const res = await fetch(`/api/admin/coupons/${c.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Could not delete coupon");
      notify("Coupon deleted.");
      await onReload();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Something went wrong", true);
    }
  }

  if (migrationMissing) {
    return (
      <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-5 text-sm text-amber-200">
        To enable Coupons, run <code>supabase/migration_v2.sql</code> once in Supabase <b>SQL Editor</b>.
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <form onSubmit={submit} className="admin-card h-fit space-y-3 rounded-2xl p-5">
        <h2 className="text-base font-bold">Create Coupon</h2>
        <label className="block">
          <span className="mb-1 block text-xs text-[var(--adm-muted)]">Coupon Code *</span>
          <input required value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} className="admin-input font-mono uppercase" placeholder="EID10" />
        </label>
        <div className="grid grid-cols-2 gap-2">
          <label className="block">
            <span className="mb-1 block text-xs text-[var(--adm-muted)]">Type</span>
            <select value={discountType} onChange={(e) => setDiscountType(e.target.value as "percent" | "fixed")} className="admin-input">
              <option value="percent">Percent (%)</option>
              <option value="fixed">Fixed (৳)</option>
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-xs text-[var(--adm-muted)]">Discount Value *</span>
            <input required type="number" min="1" value={discountValue} onChange={(e) => setDiscountValue(e.target.value)} className="admin-input" placeholder={discountType === "percent" ? "10" : "200"} />
          </label>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <label className="block">
            <span className="mb-1 block text-xs text-[var(--adm-muted)]">Min Order (৳)</span>
            <input type="number" min="0" value={minOrder} onChange={(e) => setMinOrder(e.target.value)} className="admin-input" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs text-[var(--adm-muted)]">Max Uses</span>
            <input type="number" min="1" value={maxUses} onChange={(e) => setMaxUses(e.target.value)} className="admin-input" placeholder="Unlimited" />
          </label>
        </div>
        <label className="block">
          <span className="mb-1 block text-xs text-[var(--adm-muted)]">Expiry Date (optional)</span>
          <input type="date" value={expiresAt} onChange={(e) => setExpiresAt(e.target.value)} className="admin-input" />
        </label>
        <button disabled={saving} className="w-full rounded-lg bg-blue-600 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-50">
          {saving ? "Saving…" : "Create Coupon"}
        </button>
      </form>

      <div className="admin-card overflow-x-auto rounded-2xl p-5 lg:col-span-2">
        <h2 className="mb-4 text-base font-bold">All Coupons ({coupons.length})</h2>
        {coupons.length === 0 ? (
          <p className="py-10 text-center text-sm text-[var(--adm-muted)]">No coupons yet.</p>
        ) : (
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead className="border-b border-[var(--adm-border)] text-xs text-[var(--adm-muted)]">
              <tr>
                <th className="pb-2">Code</th>
                <th className="pb-2">Discount</th>
                <th className="pb-2">Min Order</th>
                <th className="pb-2">Used</th>
                <th className="pb-2">Status</th>
                <th className="pb-2 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--adm-border)]">
              {coupons.map((c) => (
                <tr key={c.id}>
                  <td className="py-3 font-mono font-bold text-blue-400">{c.code}</td>
                  <td className="py-3 font-semibold">
                    {c.discountType === "percent" ? `${c.discountValue}%` : formatPrice(c.discountValue)}
                  </td>
                  <td className="py-3 text-xs text-[var(--adm-muted)]">{formatPrice(c.minOrder)}</td>
                  <td className="py-3 text-xs">
                    {c.usedCount} / {c.maxUses ?? "∞"}
                  </td>
                  <td className="py-3">
                    <button
                      type="button"
                      onClick={() => toggleActive(c)}
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        c.active ? "bg-emerald-500/20 text-emerald-300" : "bg-zinc-500/20 text-zinc-400"
                      }`}
                    >
                      {c.active ? "Active" : "Paused"}
                    </button>
                  </td>
                  <td className="py-3 text-right">
                    <button
                      type="button"
                      onClick={() => remove(c)}
                      className="rounded-md bg-rose-500/20 px-2.5 py-1 text-xs font-semibold text-rose-300 hover:bg-rose-500/30"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
