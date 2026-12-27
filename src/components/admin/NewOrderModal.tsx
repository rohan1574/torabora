"use client";

import { useState } from "react";
import type { Product } from "@/data/products";
import { formatPrice } from "@/lib/format";
import type { Zone } from "@/lib/order";

export function NewOrderModal({
  open,
  onClose,
  products,
  onCreated,
  notify,
}: {
  open: boolean;
  onClose: () => void;
  products: Product[];
  onCreated: () => Promise<void>;
  notify: (msg: string, isError?: boolean) => void;
}) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [zone, setZone] = useState<Zone>("inside");
  const [note, setNote] = useState("");
  const [slug, setSlug] = useState(products[0]?.slug ?? "");
  const [qty, setQty] = useState("1");
  const [saving, setSaving] = useState(false);

  if (!open) return null;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const targetSlug = slug || products[0]?.slug;
    if (!targetSlug) return notify("Please add a product first.", true);
    setSaving(true);
    try {
      const res = await fetch("/api/admin/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          address,
          zone,
          note,
          status: "confirmed",
          items: [{ slug: targetSlug, qty: Number(qty) || 1 }],
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not create order");
      notify(`Order ${data.orderId} created!`);
      setName("");
      setPhone("");
      setAddress("");
      setNote("");
      setQty("1");
      await onCreated();
      onClose();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Something went wrong", true);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4">
      <form onSubmit={submit} className="admin-card w-full max-w-lg space-y-3 rounded-2xl p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-[var(--adm-border)] pb-3">
          <h2 className="text-lg font-bold">+ New Order (Manual COD)</h2>
          <button type="button" onClick={onClose} className="text-sm text-[var(--adm-muted)] hover:text-[var(--adm-text)]">
            ✕
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-xs text-[var(--adm-muted)]">Customer Name *</span>
            <input required value={name} onChange={(e) => setName(e.target.value)} className="admin-input" placeholder="Full name" />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs text-[var(--adm-muted)]">Mobile Number *</span>
            <input required value={phone} onChange={(e) => setPhone(e.target.value)} className="admin-input" placeholder="01XXXXXXXXX" />
          </label>
        </div>

        <label className="block">
          <span className="mb-1 block text-xs text-[var(--adm-muted)]">Address *</span>
          <textarea required rows={2} value={address} onChange={(e) => setAddress(e.target.value)} className="admin-input" placeholder="Full delivery address" />
        </label>

        <div className="grid gap-3 sm:grid-cols-3">
          <label className="block sm:col-span-2">
            <span className="mb-1 block text-xs text-[var(--adm-muted)]">Select Clock *</span>
            <select value={slug || products[0]?.slug || ""} onChange={(e) => setSlug(e.target.value)} className="admin-input">
              {products.map((p) => (
                <option key={p.slug} value={p.slug}>
                  {p.name} — {formatPrice(p.price)}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-xs text-[var(--adm-muted)]">Quantity</span>
            <input type="number" min="1" max="50" value={qty} onChange={(e) => setQty(e.target.value)} className="admin-input" />
          </label>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-xs text-[var(--adm-muted)]">Delivery Zone</span>
            <select value={zone} onChange={(e) => setZone(e.target.value as Zone)} className="admin-input">
              <option value="inside">Inside Dhaka</option>
              <option value="outside">Outside Dhaka</option>
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-xs text-[var(--adm-muted)]">Note (optional)</span>
            <input value={note} onChange={(e) => setNote(e.target.value)} className="admin-input" placeholder="e.g. WhatsApp order" />
          </label>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="rounded-lg border border-[var(--adm-border)] px-4 py-2 text-sm hover:bg-[var(--adm-hover)]">
            Cancel
          </button>
          <button disabled={saving} className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-50">
            {saving ? "Saving…" : "Create Order"}
          </button>
        </div>
      </form>
    </div>
  );
}
