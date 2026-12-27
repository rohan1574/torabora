"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Product } from "@/data/products";
import { formatPrice, toBnDigits } from "@/lib/format";
import type { OrderRecord, SiteSettings } from "@/lib/types";
import { ClockMarkIcon } from "@/components/icons";
import { AdminCategoriesTab, type AdminCategory } from "./AdminCategoriesTab";
import { AdminProductsTab } from "./AdminProductsTab";
import { AdminOrdersTab } from "./AdminOrdersTab";
import { AdminSettingsTab } from "./AdminSettingsTab";

type Tab = "overview" | "orders" | "products" | "categories" | "settings";

export function AdminDashboard({
  dbConfigured,
  initialSettings,
}: {
  dbConfigured: boolean;
  initialSettings: SiteSettings;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("overview");
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [settings, setSettings] = useState<SiteSettings>(initialSettings);
  const [loading, setLoading] = useState(dbConfigured);
  const [seeding, setSeeding] = useState(false);
  const [toast, setToast] = useState<{ msg: string; error?: boolean } | null>(null);
  const seenOrderIds = useRef<Set<string> | null>(null);

  const playOrderChime = useCallback(() => {
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      osc.frequency.setValueAtTime(1174.66, ctx.currentTime + 0.14);
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.46);
    } catch {}
  }, []);

  const notify = useCallback((msg: string, isError = false) => {
    setToast({ msg, error: isError });
    setTimeout(() => setToast(null), 4000);
  }, []);

  const loadAll = useCallback(async () => {
    if (!dbConfigured) return;
    try {
      const [catRes, prodRes, ordRes, setRes] = await Promise.all([
        fetch("/api/admin/categories"),
        fetch("/api/admin/products"),
        fetch("/api/admin/orders"),
        fetch("/api/admin/settings"),
      ]);
      if (catRes.status === 401) {
        router.refresh();
        return;
      }
      const [catData, prodData, ordData, setData] = await Promise.all([
        catRes.json(),
        prodRes.json(),
        ordRes.json(),
        setRes.json(),
      ]);
      setCategories(catData.categories ?? []);
      setProducts(prodData.products ?? []);
      setOrders(ordData.orders ?? []);
      if (setData.settings) setSettings(setData.settings);
    } catch {
      notify("ডাটা লোড করতে সমস্যা হয়েছে।", true);
    } finally {
      setLoading(false);
    }
  }, [dbConfigured, notify, router]);

  useEffect(() => {
    if (!dbConfigured) return;
    let active = true;
    (async () => {
      try {
        const [catRes, prodRes, ordRes, setRes] = await Promise.all([
          fetch("/api/admin/categories"),
          fetch("/api/admin/products"),
          fetch("/api/admin/orders"),
          fetch("/api/admin/settings"),
        ]);
        if (!active) return;
        if (catRes.status === 401) {
          router.refresh();
          return;
        }
        const [catData, prodData, ordData, setData] = await Promise.all([
          catRes.json(),
          prodRes.json(),
          ordRes.json(),
          setRes.json(),
        ]);
        if (!active) return;
        const nextOrders: OrderRecord[] = ordData.orders ?? [];
        seenOrderIds.current = new Set(nextOrders.map((o) => o.orderId));
        setCategories(catData.categories ?? []);
        setProducts(prodData.products ?? []);
        setOrders(nextOrders);
        if (setData.settings) setSettings(setData.settings);
      } catch {
        if (active) notify("ডাটা লোড করতে সমস্যা হয়েছে।", true);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [dbConfigured, notify, router]);

  // প্রতি ৩০ সেকেন্ডে অটোমেটিক নতুন অর্ডার চেক করে ও সাউন্ড অ্যালার্ট দেয়।
  useEffect(() => {
    if (!dbConfigured) return;
    const timer = setInterval(async () => {
      try {
        const res = await fetch("/api/admin/orders");
        if (!res.ok) return;
        const data = await res.json();
        const nextOrders: OrderRecord[] = data.orders ?? [];
        const prevSeen = seenOrderIds.current;
        if (prevSeen) {
          const fresh = nextOrders.filter((o) => !prevSeen.has(o.orderId));
          if (fresh.length > 0) {
            playOrderChime();
            notify(`🔔 নতুন ${toBnDigits(fresh.length)}টি অর্ডার এসেছে! (${fresh[0].orderId})`);
          }
        }
        seenOrderIds.current = new Set(nextOrders.map((o) => o.orderId));
        setOrders(nextOrders);
      } catch {}
    }, 30000);
    return () => clearInterval(timer);
  }, [dbConfigured, notify, playOrderChime]);

  async function seedDefaults() {
    setSeeding(true);
    try {
      const res = await fetch("/api/admin/seed", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "ইমপোর্ট করা যায়নি");
      notify(`সফল! ${toBnDigits(data.categories)}টি ক্যাটাগরি ও ${toBnDigits(data.products)}টি ঘড়ি ইমপোর্ট হয়েছে।`);
      await loadAll();
    } catch (err) {
      notify(err instanceof Error ? err.message : "ইমপোর্ট ব্যর্থ", true);
    } finally {
      setSeeding(false);
    }
  }

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.refresh();
  }

  const pendingOrders = orders.filter((o) => o.status === "pending").length;
  const totalSales = orders
    .filter((o) => o.status !== "cancelled")
    .reduce((sum, o) => sum + o.total, 0);

  const navItems: { id: Tab; label: string }[] = [
    { id: "overview", label: "📊 ওভারভিউ" },
    { id: "orders", label: `📦 অর্ডার (${toBnDigits(pendingOrders)})` },
    { id: "products", label: `🕰️ ঘড়ি (${toBnDigits(products.length)})` },
    { id: "categories", label: `🗂️ ক্যাটাগরি (${toBnDigits(categories.length)})` },
    { id: "settings", label: "⚙️ সেটিংস" },
  ];

  return (
    <div className="min-h-screen bg-[#f7f6f2]">
      <header className="sticky top-0 z-30 border-b border-stone-800 bg-ink text-white">
        <div className="container-x flex flex-wrap items-center justify-between gap-3 py-3">
          <div className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-brand text-white">
              <ClockMarkIcon className="h-5 w-5" />
            </span>
            <div>
              <p className="text-base font-bold leading-tight">{settings.nameEn} অ্যাডমিন</p>
              <p className="text-[11px] text-stone-300">কোড ছাড়াই সম্পূর্ণ শপ ম্যানেজ করুন</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/" target="_blank" className="rounded-md bg-white/10 px-3 py-1.5 text-xs font-semibold hover:bg-white/20">
              ওয়েবসাইট দেখুন ↗
            </Link>
            <button onClick={logout} className="rounded-md bg-red-600 px-3 py-1.5 text-xs font-semibold hover:bg-red-700">
              লগআউট
            </button>
          </div>
        </div>
        <div className="border-t border-white/10">
          <div className="container-x flex gap-1 overflow-x-auto py-1.5">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`shrink-0 rounded-md px-3.5 py-2 text-sm font-semibold transition ${
                  tab === item.id ? "bg-[#e6c465] text-ink" : "text-stone-200 hover:bg-white/10"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="container-x py-6">
        {toast && (
          <div
            className={`mb-4 rounded-xl border px-4 py-3 text-sm font-semibold ${
              toast.error
                ? "border-red-300 bg-red-50 text-red-800"
                : "border-green-300 bg-green-50 text-green-800"
            }`}
          >
            {toast.msg}
          </div>
        )}

        {!dbConfigured && (
          <div className="mb-6 rounded-2xl border border-amber-300 bg-amber-50 p-5 text-sm text-amber-950">
            <p className="font-bold">⚠️ Supabase ডাটাবেস এখনো কানেক্ট হয়নি</p>
            <p className="mt-1">
              Vercel বা <code>.env.local</code> এ <code>NEXT_PUBLIC_SUPABASE_URL</code> ও <code>SUPABASE_SERVICE_ROLE_KEY</code> যোগ করুন এবং{" "}
              <code>supabase/schema.sql</code> ফাইলটি Supabase SQL Editor-এ রান করুন।
            </p>
          </div>
        )}

        {dbConfigured && !loading && categories.length === 0 && products.length === 0 && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-brand/40 bg-brand-light p-5">
            <div>
              <p className="font-bold text-ink">🚀 ডাটাবেস একদম খালি!</p>
              <p className="text-sm text-stone-700">
                এক ক্লিকে ডিফল্ট ৮টি ক্যাটাগরি, ১৬টি ঘড়ি ও শপ সেটিংস ইমপোর্ট করে তারপর ইচ্ছামতো এডিট বা ডিলিট করুন।
              </p>
            </div>
            <button
              disabled={seeding}
              onClick={seedDefaults}
              className="rounded-md bg-ink px-4 py-2.5 text-sm font-bold text-[#e6c465] hover:bg-brand-dark hover:text-white disabled:opacity-60"
            >
              {seeding ? "ইমপোর্ট হচ্ছে…" : "ডিফল্ট ডাটা ইমপোর্ট করুন"}
            </button>
          </div>
        )}

        {loading ? (
          <p className="py-12 text-center text-stone-500">ডাটা লোড হচ্ছে…</p>
        ) : tab === "overview" ? (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
                <p className="text-xs text-stone-500">পেন্ডিং অর্ডার</p>
                <p className="mt-1 text-3xl font-extrabold text-amber-600">{toBnDigits(pendingOrders)}</p>
              </div>
              <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
                <p className="text-xs text-stone-500">মোট বিক্রি (অবাতিল)</p>
                <p className="mt-1 text-3xl font-extrabold text-ink">{formatPrice(totalSales)}</p>
              </div>
              <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
                <p className="text-xs text-stone-500">মোট ঘড়ি</p>
                <p className="mt-1 text-3xl font-extrabold text-ink">{toBnDigits(products.length)}</p>
              </div>
              <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
                <p className="text-xs text-stone-500">মোট ক্যাটাগরি</p>
                <p className="mt-1 text-3xl font-extrabold text-ink">{toBnDigits(categories.length)}</p>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <button
                onClick={() => setTab("products")}
                className="rounded-2xl border border-stone-200 bg-white p-5 text-left shadow-sm transition hover:border-brand"
              >
                <p className="text-2xl">🕰️</p>
                <p className="mt-2 font-bold text-ink">নতুন ঘড়ি যোগ বা এডিট করুন</p>
                <p className="text-xs text-stone-500">ছবি আপলোড, দাম, ছাড় ও স্টক পরিবর্তন</p>
              </button>
              <button
                onClick={() => setTab("categories")}
                className="rounded-2xl border border-stone-200 bg-white p-5 text-left shadow-sm transition hover:border-brand"
              >
                <p className="text-2xl">🗂️</p>
                <p className="mt-2 font-bold text-ink">ক্যাটাগরি ম্যানেজ করুন</p>
                <p className="text-xs text-stone-500">নতুন ক্যাটাগরি যোগ, রং, ইমোজি ও ডিলিট</p>
              </button>
              <button
                onClick={() => setTab("settings")}
                className="rounded-2xl border border-stone-200 bg-white p-5 text-left shadow-sm transition hover:border-brand"
              >
                <p className="text-2xl">⚙️</p>
                <p className="mt-2 font-bold text-ink">ফোন, WhatsApp ও ডেলিভারি চার্জ</p>
                <p className="text-xs text-stone-500">কোড ছাড়াই শপের সব তথ্য পরিবর্তন</p>
              </button>
            </div>
          </div>
        ) : tab === "orders" ? (
          <AdminOrdersTab orders={orders} dbConfigured={dbConfigured} onReload={loadAll} notify={notify} />
        ) : tab === "products" ? (
          <AdminProductsTab
            products={products}
            categories={categories}
            dbConfigured={dbConfigured}
            onReload={loadAll}
            notify={notify}
          />
        ) : tab === "categories" ? (
          <AdminCategoriesTab
            categories={categories}
            dbConfigured={dbConfigured}
            onReload={loadAll}
            notify={notify}
          />
        ) : (
          <AdminSettingsTab
            settings={settings}
            dbConfigured={dbConfigured}
            onSaved={setSettings}
            notify={notify}
          />
        )}
      </main>
    </div>
  );
}
