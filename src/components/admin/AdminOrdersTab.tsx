"use client";

import { useState } from "react";
import { formatPrice, toBnDigits } from "@/lib/format";
import { ORDER_STATUS_LABELS, type OrderRecord, type OrderStatus } from "@/lib/types";

const STATUS_BADGE: Record<OrderStatus, string> = {
  pending: "bg-amber-500/20 text-amber-300",
  confirmed: "bg-blue-500/20 text-blue-300",
  shipped: "bg-violet-500/20 text-violet-300",
  delivered: "bg-emerald-500/20 text-emerald-300",
  cancelled: "bg-rose-500/20 text-rose-300",
};

export function AdminOrdersTab({
  orders,
  searchQuery,
  dbConfigured,
  onReload,
  onNewOrder,
  notify,
}: {
  orders: OrderRecord[];
  searchQuery: string;
  dbConfigured: boolean;
  onReload: () => Promise<void>;
  onNewOrder: () => void;
  notify: (msg: string, isError?: boolean) => void;
}) {
  const [filter, setFilter] = useState<"all" | OrderStatus>("all");

  const q = searchQuery.trim().toLowerCase();
  const list = orders.filter((o) => {
    const okStatus = filter === "all" || o.status === filter;
    const okSearch =
      !q || `${o.orderId} ${o.name} ${o.phone} ${o.address}`.toLowerCase().includes(q);
    return okStatus && okSearch;
  });

  async function changeStatus(orderId: string, status: OrderStatus) {
    try {
      const res = await fetch(`/api/admin/orders/${encodeURIComponent(orderId)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "আপডেট করা যায়নি");
      notify(`অর্ডার ${orderId} স্ট্যাটাস আপডেট হয়েছে!`);
      await onReload();
    } catch (err) {
      notify(err instanceof Error ? err.message : "সমস্যা হয়েছে", true);
    }
  }

  async function remove(orderId: string) {
    if (!confirm(`অর্ডার ${orderId} মুছে ফেলবেন?`)) return;
    try {
      const res = await fetch(`/api/admin/orders/${encodeURIComponent(orderId)}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "মুছে ফেলা যায়নি");
      notify("অর্ডার মুছে ফেলা হয়েছে।");
      await onReload();
    } catch (err) {
      notify(err instanceof Error ? err.message : "সমস্যা হয়েছে", true);
    }
  }

  if (!dbConfigured) {
    return (
      <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-6 text-sm text-amber-200">
        Supabase সেটআপ করা হলে এখানে সব ক্যাশ অন ডেলিভারি অর্ডার জমা থাকবে এবং স্ট্যাটাস আপডেট করা যাবে।
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          {(["all", "pending", "confirmed", "shipped", "delivered", "cancelled"] as const).map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                filter === s
                  ? "border-blue-500 bg-blue-600 text-white"
                  : "border-[var(--adm-border)] bg-[var(--adm-card)] text-[var(--adm-muted)] hover:bg-[var(--adm-hover)]"
              }`}
            >
              {s === "all" ? `সব (${toBnDigits(orders.length)})` : ORDER_STATUS_LABELS[s]}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={onNewOrder}
          className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
        >
          + New order
        </button>
      </div>

      {q && (
        <p className="text-xs text-[var(--adm-muted)]">
          Search &ldquo;{searchQuery}&rdquo; — {toBnDigits(list.length)} টি অর্ডার পাওয়া গেছে
        </p>
      )}

      {list.length === 0 ? (
        <div className="admin-card rounded-2xl p-10 text-center text-sm text-[var(--adm-muted)]">
          কোনো অর্ডার পাওয়া যায়নি।
        </div>
      ) : (
        <div className="space-y-3">
          {list.map((o) => {
            const waPhone = o.phone.startsWith("88") ? o.phone : `88${o.phone.replace(/^\+/, "")}`;
            return (
              <div key={o.orderId} className="admin-card rounded-2xl p-4 sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--adm-border)] pb-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-sm font-bold">{o.orderId}</span>
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_BADGE[o.status]}`}>
                        {ORDER_STATUS_LABELS[o.status]}
                      </span>
                      <span className="rounded-full bg-[var(--adm-card-soft)] px-2.5 py-0.5 text-xs text-[var(--adm-muted)]">
                        COD · {o.zone === "inside" ? "ঢাকার ভিতরে" : "ঢাকার বাইরে"}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[var(--adm-muted)]">
                      {new Date(o.createdAt).toLocaleString("bn-BD")}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={o.status}
                      onChange={(e) => changeStatus(o.orderId, e.target.value as OrderStatus)}
                      className="rounded-md border border-[var(--adm-border)] bg-[var(--adm-input)] px-2.5 py-1.5 text-xs font-semibold text-[var(--adm-text)] outline-none"
                    >
                      {(Object.keys(ORDER_STATUS_LABELS) as OrderStatus[]).map((k) => (
                        <option key={k} value={k}>{ORDER_STATUS_LABELS[k]}</option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => remove(o.orderId)}
                      className="rounded-md bg-rose-500/20 px-2.5 py-1.5 text-xs font-semibold text-rose-300 hover:bg-rose-500/30"
                    >
                      মুছুন
                    </button>
                  </div>
                </div>

                <div className="mt-3 grid gap-4 md:grid-cols-2">
                  <div className="space-y-1 text-sm">
                    <p className="font-bold">{o.name}</p>
                    <p>📞 {o.phone}</p>
                    <p className="text-[var(--adm-muted)]">📍 {o.address}</p>
                    {o.note && <p className="text-xs text-amber-400">📝 নোট: {o.note}</p>}
                    <div className="flex gap-2 pt-2">
                      <a href={`tel:${o.phone}`} className="rounded-md bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-500">
                        📞 কল করুন
                      </a>
                      <a
                        href={`https://wa.me/${waPhone}?text=${encodeURIComponent(`হ্যালো ${o.name}, আপনার Torabora অর্ডার ${o.orderId} (মোট ${formatPrice(o.total)}) কনফার্ম করছি।`)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-md bg-[#25D366] px-3 py-1.5 text-xs font-semibold text-white"
                      >
                        💬 WhatsApp
                      </a>
                    </div>
                  </div>
                  <div className="rounded-xl border border-[var(--adm-border)] bg-[var(--adm-card-soft)] p-3 text-sm">
                    <ul className="space-y-1">
                      {o.items.map((item, idx) => (
                        <li key={idx} className="flex justify-between gap-2">
                          <span>{item.name} × {toBnDigits(item.qty)}</span>
                          <span className="font-semibold">{formatPrice(item.price * item.qty)}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-2 border-t border-[var(--adm-border)] pt-2 text-xs text-[var(--adm-muted)]">
                      {o.discount > 0 && (
                        <div className="flex justify-between text-emerald-400">
                          <span>কুপন ছাড় {o.couponCode ? `(${o.couponCode})` : ""}</span>
                          <span>−{formatPrice(o.discount)}</span>
                        </div>
                      )}
                      <div className="flex justify-between">
                        <span>ডেলিভারি</span>
                        <span>{o.shipping === 0 ? "ফ্রি" : formatPrice(o.shipping)}</span>
                      </div>
                      <div className="mt-1 flex justify-between text-sm font-bold text-[var(--adm-text)]">
                        <span>সর্বমোট</span>
                        <span>{formatPrice(o.total)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
