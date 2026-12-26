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
    if (!dbConfigured) return notify("আগে Supabase সেটআপ করুন।", true);
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "সেভ করা যায়নি");
      onSaved(data.settings);
      notify("সেটিংস সফলভাবে আপডেট হয়েছে!");
    } catch (err) {
      notify(err instanceof Error ? err.message : "সমস্যা হয়েছে", true);
    } finally {
      setSaving(false);
    }
  }

  const input = "w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-brand";

  return (
    <form onSubmit={submit} className="max-w-3xl space-y-5 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
      <h2 className="text-lg font-bold text-ink">দোকানের তথ্য ও ডেলিভারি সেটিংস</h2>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-stone-600">শপের নাম (বাংলা)</span>
          <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={input} />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-stone-600">শপের নাম (ইংরেজি)</span>
          <input value={form.nameEn} onChange={(e) => setForm({ ...form, nameEn: e.target.value })} className={input} />
        </label>
        <label className="block sm:col-span-2">
          <span className="mb-1 block text-xs font-semibold text-stone-600">ট্যাগলাইন</span>
          <input value={form.tagline} onChange={(e) => setForm({ ...form, tagline: e.target.value })} className={input} />
        </label>
        <label className="block sm:col-span-2">
          <span className="mb-1 block text-xs font-semibold text-stone-600">সংক্ষিপ্ত পরিচিতি (SEO/Footer)</span>
          <textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={input} />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-stone-600">ফোন নম্বর</span>
          <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={input} placeholder="017XXXXXXXX" />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-stone-600">WhatsApp নম্বর (88 সহ)</span>
          <input value={form.whatsapp} onChange={(e) => setForm({ ...form, whatsapp: e.target.value })} className={input} placeholder="88017XXXXXXXX" />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-stone-600">ইমেইল</span>
          <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={input} />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-stone-600">ঠিকানা</span>
          <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className={input} />
        </label>
      </div>

      <div className="grid gap-4 border-t pt-4 sm:grid-cols-3">
        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-stone-600">ঢাকার ভিতরে ডেলিভারি (৳)</span>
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
            className={input}
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-stone-600">ঢাকার বাইরে ডেলিভারি (৳)</span>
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
            className={input}
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-stone-600">ফ্রি ডেলিভারি ন্যূনতম (৳)</span>
          <input
            type="number"
            min="0"
            value={form.freeDeliveryMin}
            onChange={(e) => setForm({ ...form, freeDeliveryMin: Number(e.target.value) })}
            className={input}
          />
        </label>
      </div>

      <div className="grid gap-4 border-t pt-4 sm:grid-cols-3">
        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-stone-600">Facebook URL</span>
          <input value={form.social.facebook} onChange={(e) => setForm({ ...form, social: { ...form.social, facebook: e.target.value } })} className={input} />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-stone-600">YouTube URL</span>
          <input value={form.social.youtube} onChange={(e) => setForm({ ...form, social: { ...form.social, youtube: e.target.value } })} className={input} />
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-stone-600">Instagram URL</span>
          <input value={form.social.instagram} onChange={(e) => setForm({ ...form, social: { ...form.social, instagram: e.target.value } })} className={input} />
        </label>
      </div>

      <button
        disabled={saving || !dbConfigured}
        className="rounded-md bg-ink px-6 py-2.5 text-sm font-bold text-white hover:bg-brand-dark disabled:opacity-50"
      >
        {saving ? "সেভ হচ্ছে…" : "সেটিংস সেভ করুন"}
      </button>
    </form>
  );
}
