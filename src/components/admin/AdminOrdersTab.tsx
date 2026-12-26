"use client";

import { useState } from "react";
import { formatPrice, toBnDigits } from "@/lib/format";
import { ORDER_STATUS_LABELS, type OrderRecord, type OrderStatus } from "@/lib/types";

const STATUS_BADGE: Record<OrderStatus, string> = {
  pending: "bg-amber-100 text-amber-800",
  confirmed: "bg-blue-100 text-blue-800",
  shipped: "bg-purple-100 text-purple-800",
  delivered: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-700",
};

export function AdminOrdersTab({
  orders,
  dbConfigured,
  onReload,
  notify,
}: {
  orders: OrderRecord[];
  dbConfigured: boolean;
  onReload: () => Promise<void>;
  notify: (msg: string, isError?: boolean) => void;
}) {
  const [filter, setFilter] = useState<"all" | OrderStatus>("all");

  const list = orders.filter((o) => filter === "all" || o.status === filter);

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
      <div className="rounded-2xl border border-amber-300 bg-amber-50 p-6 text-sm text-amber-950">
        Supabase সেটআপ করা হলে এখানে সব ক্যাশ অন ডেলিভারি অর্ডার জমা থাকবে এবং স্ট্যাটাস আপডেট করা যাবে।
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {(["all", "pending", "confirmed", "shipped", "delivered", "cancelled"] as const).map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${
              filter === s ? "border-ink bg-ink text-[#e6c465]" : "border-stone-300 bg-white hover:border-brand"
            }`}
          >
            {s === "all" ? `সব (${toBnDigits(orders.length)})` : ORDER_STATUS_LABELS[s]}
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <div className="rounded-2xl border border-stone-200 bg-white p-10 text-center text-stone-500">
          কোনো অর্ডার পাওয়া যায়নি।
        </div>
      ) : (
        <div className="space-y-3">
          {list.map((o) => {
            const waPhone = o.phone.startsWith("88") ? o.phone : `88${o.phone.replace(/^\+/, "")}`;
            return (
              <div key={o.orderId} className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b pb-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-sm font-bold text-ink">{o.orderId}</span>
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_BADGE[o.status]}`}>
                        {ORDER_STATUS_LABELS[o.status]}
                      </span>
                      <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-xs text-stone-600">
                        COD · {o.zone === "inside" ? "ঢাকার ভিতরে" : "ঢাকার বাইরে"}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-stone-500">
                      {new Date(o.createdAt).toLocaleString("bn-BD")}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={o.status}
                      onChange={(e) => changeStatus(o.orderId, e.target.value as OrderStatus)}
                      className="rounded-md border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-semibold"
                    >
                      {(Object.keys(ORDER_STATUS_LABELS) as OrderStatus[]).map((k) => (
                        <option key={k} value={k}>{ORDER_STATUS_LABELS[k]}</option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => remove(o.orderId)}
                      className="rounded-md bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
                    >
                      মুছুন
                    </button>
                  </div>
                </div>

                <div className="mt-3 grid gap-4 md:grid-cols-2">
                  <div className="space-y-1 text-sm">
                    <p className="font-bold text-ink">{o.name}</p>
                    <p className="text-stone-700">📞 {o.phone}</p>
                    <p className="text-stone-600">📍 {o.address}</p>
                    {o.note && <p className="text-xs text-amber-800">📝 নোট: {o.note}</p>}
                    <div className="flex gap-2 pt-2">
                      <a href={`tel:${o.phone}`} className="rounded-md bg-ink px-3 py-1.5 text-xs font-semibold text-white">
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
                  <div className="rounded-xl bg-stone-50 p-3 text-sm">
                    <ul className="space-y-1">
                      {o.items.map((item, idx) => (
                        <li key={idx} className="flex justify-between gap-2">
                          <span>{item.name} × {toBnDigits(item.qty)}</span>
                          <span className="font-semibold">{formatPrice(item.price * item.qty)}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-2 border-t pt-2 text-xs text-stone-600">
                      <div className="flex justify-between">
                        <span>ডেলিভারি</span>
                        <span>{o.shipping === 0 ? "ফ্রি" : formatPrice(o.shipping)}</span>
                      </div>
                      <div className="mt-1 flex justify-between text-sm font-bold text-ink">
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
