"use client";

import { useState } from "react";
import type { SiteSettings } from "@/lib/types";

export function AdminSettingsTab({
  settings,
  dbConfigured,
  onSaved,
  notify,
}: {
  settings: SiteSettings;
  dbConfigured: boolean;
  onSaved: (next: SiteSettings) => void;
  notify: (msg: string, isError?: boolean) => void;
}) {
  const [form, setForm] = useState<SiteSettings>(settings);
  const [saving, setSaving] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!dbConfigured) return notify("Please configure Supabase first.", true);
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not save settings");
      onSaved(data.settings);
      notify("Settings saved successfully!");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Something went wrong", true);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="admin-card max-w-3xl space-y-5 rounded-2xl p-6">
      <h2 className="text-lg font-bold">Store & Delivery Settings</h2>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1 block text-xs text-[var(--adm-muted)]">Store Name (Short)</span>
          <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="admin-input" />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs text-[var(--adm-muted)]">Store Name (English)</span>
          <input value={form.nameEn} onChange={(e) => setForm({ ...form, nameEn: e.target.value })} className="admin-input" />
        </label>
        <label className="block sm:col-span-2">
          <span className="mb-1 block text-xs text-[var(--adm-muted)]">Tagline</span>
          <input value={form.tagline} onChange={(e) => setForm({ ...form, tagline: e.target.value })} className="admin-input" />
        </label>
        <label className="block sm:col-span-2">
          <span className="mb-1 block text-xs text-[var(--adm-muted)]">Store Description (SEO / Footer)</span>
          <textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="admin-input" />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs text-[var(--adm-muted)]">Phone Number</span>
          <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="admin-input" placeholder="017XXXXXXXX" />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs text-[var(--adm-muted)]">WhatsApp Number (with 88)</span>
          <input value={form.whatsapp} onChange={(e) => setForm({ ...form, whatsapp: e.target.value })} className="admin-input" placeholder="88017XXXXXXXX" />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs text-[var(--adm-muted)]">Email</span>
          <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="admin-input" />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs text-[var(--adm-muted)]">Address</span>
          <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="admin-input" />
        </label>
      </div>

      <div className="grid gap-4 border-t border-[var(--adm-border)] pt-4 sm:grid-cols-3">
        <label className="block">
          <span className="mb-1 block text-xs text-[var(--adm-muted)]">Inside Dhaka Delivery (৳)</span>
          <input
            type="number"
            min="0"
            value={form.deliveryCharge.insideDhaka}
            onChange={(e) =>
              setForm({
                ...form,
                deliveryCharge: { ...form.deliveryCharge, insideDhaka: Number(e.target.value) },
              })
            }
            className="admin-input"
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs text-[var(--adm-muted)]">Outside Dhaka Delivery (৳)</span>
          <input
            type="number"
            min="0"
            value={form.deliveryCharge.outsideDhaka}
            onChange={(e) =>
              setForm({
                ...form,
                deliveryCharge: { ...form.deliveryCharge, outsideDhaka: Number(e.target.value) },
              })
            }
            className="admin-input"
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs text-[var(--adm-muted)]">Free Delivery Minimum (৳)</span>
          <input
            type="number"
            min="0"
            value={form.freeDeliveryMin}
            onChange={(e) => setForm({ ...form, freeDeliveryMin: Number(e.target.value) })}
            className="admin-input"
          />
        </label>
      </div>

      <div className="grid gap-4 border-t border-[var(--adm-border)] pt-4 sm:grid-cols-3">
        <label className="block">
          <span className="mb-1 block text-xs text-[var(--adm-muted)]">Facebook URL</span>
          <input value={form.social.facebook} onChange={(e) => setForm({ ...form, social: { ...form.social, facebook: e.target.value } })} className="admin-input" />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs text-[var(--adm-muted)]">YouTube URL</span>
          <input value={form.social.youtube} onChange={(e) => setForm({ ...form, social: { ...form.social, youtube: e.target.value } })} className="admin-input" />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs text-[var(--adm-muted)]">Instagram URL</span>
          <input value={form.social.instagram} onChange={(e) => setForm({ ...form, social: { ...form.social, instagram: e.target.value } })} className="admin-input" />
        </label>
      </div>

      <button
        disabled={saving || !dbConfigured}
        className="rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
      >
        {saving ? "Saving…" : "Save Settings"}
      </button>
    </form>
  );
}
