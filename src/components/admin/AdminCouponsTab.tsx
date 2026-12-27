"use client";

import { useState } from "react";
import { formatPrice, toBnDigits } from "@/lib/format";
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
      if (!res.ok) throw new Error(data.error ?? "কুপন তৈরি করা যায়নি");
      notify(`কুপন "${data.coupon.code}" তৈরি হয়েছে!`);
      setCode("");
      setDiscountValue("");
      setMinOrder("0");
      setMaxUses("");
      setExpiresAt("");
      await onReload();
    } catch (err) {
      notify(err instanceof Error ? err.message : "সমস্যা হয়েছে", true);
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
      if (!res.ok) throw new Error("আপডেট করা যায়নি");
      await onReload();
    } catch (err) {
      notify(err instanceof Error ? err.message : "সমস্যা হয়েছে", true);
    }
  }

  async function remove(c: CouponRecord) {
    if (!confirm(`কুপন "${c.code}" মুছে ফেলবেন?`)) return;
    try {
      const res = await fetch(`/api/admin/coupons/${c.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("মুছে ফেলা যায়নি");
      notify("কুপন মুছে ফেলা হয়েছে।");
      await onReload();
    } catch (err) {
      notify(err instanceof Error ? err.message : "সমস্যা হয়েছে", true);
    }
  }

  if (migrationMissing) {
    return (
      <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-5 text-sm text-amber-200">
        Coupons চালু করতে Supabase <b>SQL Editor</b>-এ <code>supabase/migration_v2.sql</code> একবার <b>Run</b> দিন।
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <form onSubmit={submit} className="admin-card h-fit space-y-3 rounded-2xl p-5">
        <h2 className="text-base font-bold">নতুন কুপন তৈরি করুন</h2>
        <label className="block">
          <span className="mb-1 block text-xs text-[var(--adm-muted)]">কুপন কোড * (ইংরেজি)</span>
          <input required value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} className="admin-input font-mono uppercase" placeholder="EID10" />
        </label>
        <div className="grid grid-cols-2 gap-2">
          <label className="block">
            <span className="mb-1 block text-xs text-[var(--adm-muted)]">ধরন</span>
            <select value={discountType} onChange={(e) => setDiscountType(e.target.value as "percent" | "fixed")} className="admin-input">
              <option value="percent">শতকরা (%)</option>
              <option value="fixed">নির্দিষ্ট টাকা (৳)</option>
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-xs text-[var(--adm-muted)]">ছাড়ের পরিমাণ *</span>
            <input required type="number" min="1" value={discountValue} onChange={(e) => setDiscountValue(e.target.value)} className="admin-input" placeholder={discountType === "percent" ? "10" : "200"} />
          </label>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <label className="block">
            <span className="mb-1 block text-xs text-[var(--adm-muted)]">ন্যূনতম অর্ডার (৳)</span>
            <input type="number" min="0" value={minOrder} onChange={(e) => setMinOrder(e.target.value)} className="admin-input" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs text-[var(--adm-muted)]">সর্বোচ্চ ব্যবহার</span>
            <input type="number" min="1" value={maxUses} onChange={(e) => setMaxUses(e.target.value)} className="admin-input" placeholder="আনলিমিটেড" />
          </label>
        </div>
        <label className="block">
          <span className="mb-1 block text-xs text-[var(--adm-muted)]">মেয়াদ শেষের তারিখ (ঐচ্ছিক)</span>
          <input type="date" value={expiresAt} onChange={(e) => setExpiresAt(e.target.value)} className="admin-input" />
        </label>
        <button disabled={saving} className="w-full rounded-lg bg-blue-600 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-50">
          {saving ? "সেভ হচ্ছে…" : "কুপন তৈরি করুন"}
        </button>
      </form>

      <div className="admin-card overflow-x-auto rounded-2xl p-5 lg:col-span-2">
        <h2 className="mb-4 text-base font-bold">সব কুপন ({toBnDigits(coupons.length)})</h2>
        {coupons.length === 0 ? (
          <p className="py-10 text-center text-sm text-[var(--adm-muted)]">এখনো কোনো কুপন নেই।</p>
        ) : (
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead className="border-b border-[var(--adm-border)] text-xs text-[var(--adm-muted)]">
              <tr>
                <th className="pb-2">কোড</th>
                <th className="pb-2">ছাড়</th>
                <th className="pb-2">ন্যূনতম</th>
                <th className="pb-2">ব্যবহৃত</th>
                <th className="pb-2">স্ট্যাটাস</th>
                <th className="pb-2 text-right">অ্যাকশন</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--adm-border)]">
              {coupons.map((c) => (
                <tr key={c.id}>
                  <td className="py-3 font-mono font-bold text-blue-400">{c.code}</td>
                  <td className="py-3 font-semibold">
                    {c.discountType === "percent" ? `${toBnDigits(c.discountValue)}%` : formatPrice(c.discountValue)}
                  </td>
                  <td className="py-3 text-xs text-[var(--adm-muted)]">{formatPrice(c.minOrder)}</td>
                  <td className="py-3 text-xs">
                    {toBnDigits(c.usedCount)} / {c.maxUses ? toBnDigits(c.maxUses) : "∞"}
                  </td>
                  <td className="py-3">
                    <button
                      type="button"
                      onClick={() => toggleActive(c)}
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        c.active ? "bg-emerald-500/20 text-emerald-300" : "bg-zinc-500/20 text-zinc-400"
                      }`}
                    >
                      {c.active ? "চালু" : "বন্ধ"}
                    </button>
                  </td>
                  <td className="py-3 text-right">
                    <button
                      type="button"
                      onClick={() => remove(c)}
                      className="rounded-md bg-rose-500/20 px-2.5 py-1 text-xs font-semibold text-rose-300 hover:bg-rose-500/30"
                    >
                      মুছুন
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
