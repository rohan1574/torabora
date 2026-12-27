"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Product } from "@/data/products";
import type {
  BannerRecord,
  BundleRecord,
  CouponRecord,
  OrderRecord,
  ReviewRecord,
  SiteSettings,
} from "@/lib/types";
import { ClockMarkIcon, CloseIcon, MenuIcon, SearchIcon } from "@/components/icons";
import {
  BannersIcon,
  BellIcon,
  BundlesIcon,
  CategoriesIcon,
  CollapseIcon,
  CouponsIcon,
  DashboardIcon,
  LogoutIcon,
  MoonIcon,
  OrdersIcon,
  ProductsIcon,
  ReviewsIcon,
  SettingsIcon,
  StoreIcon,
  SunIcon,
} from "./admin-icons";
import { AdminOverviewTab } from "./AdminOverviewTab";
import { AdminOrdersTab } from "./AdminOrdersTab";
import { AdminProductsTab } from "./AdminProductsTab";
import { AdminCategoriesTab, type AdminCategory } from "./AdminCategoriesTab";
import { AdminReviewsTab } from "./AdminReviewsTab";
import { AdminBundlesTab } from "./AdminBundlesTab";
import { AdminCouponsTab } from "./AdminCouponsTab";
import { AdminBannersTab } from "./AdminBannersTab";
import { AdminSettingsTab } from "./AdminSettingsTab";
import { NewOrderModal } from "./NewOrderModal";

type Tab =
  | "overview"
  | "orders"
  | "products"
  | "categories"
  | "reviews"
  | "bundles"
  | "coupons"
  | "banners"
  | "settings";

export function AdminDashboard({
  dbConfigured,
  initialSettings,
}: {
  dbConfigured: boolean;
  initialSettings: SiteSettings;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("overview");
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [collapsed, setCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [newOrderOpen, setNewOrderOpen] = useState(false);

  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [reviews, setReviews] = useState<ReviewRecord[]>([]);
  const [bundles, setBundles] = useState<BundleRecord[]>([]);
  const [coupons, setCoupons] = useState<CouponRecord[]>([]);
  const [banners, setBanners] = useState<BannerRecord[]>([]);
  const [migrationMissing, setMigrationMissing] = useState(false);
  const [subcatMigrationMissing, setSubcatMigrationMissing] = useState(false);
  const [settings, setSettings] = useState<SiteSettings>(initialSettings);
  const [loading, setLoading] = useState(dbConfigured);
  const [seeding, setSeeding] = useState(false);
  const [toast, setToast] = useState<{ msg: string; error?: boolean } | null>(null);
  const seenOrderIds = useRef<Set<string> | null>(null);

  const playOrderChime = useCallback(() => {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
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

  const fetchAllData = useCallback(async () => {
    const [catRes, prodRes, ordRes, setRes, revRes, bunRes, cpnRes, banRes] = await Promise.all([
      fetch("/api/admin/categories"),
      fetch("/api/admin/products"),
      fetch("/api/admin/orders"),
      fetch("/api/admin/settings"),
      fetch("/api/admin/reviews"),
      fetch("/api/admin/bundles"),
      fetch("/api/admin/coupons"),
      fetch("/api/admin/banners"),
    ]);
    if (catRes.status === 401) {
      return { unauthorized: true as const };
    }
    const [catData, prodData, ordData, setData, revData, bunData, cpnData, banData] =
      await Promise.all([
        catRes.json(),
        prodRes.json(),
        ordRes.json(),
        setRes.json(),
        revRes.json(),
        bunRes.json(),
        cpnRes.json(),
        banRes.json(),
      ]);
    return {
      unauthorized: false as const,
      catData,
      prodData,
      ordData,
      setData,
      revData,
      bunData,
      cpnData,
      banData,
    };
  }, []);

  const applyData = useCallback(
    (res: Awaited<ReturnType<typeof fetchAllData>>) => {
      if (res.unauthorized) {
        router.refresh();
        return;
      }
      const nextOrders: OrderRecord[] = res.ordData.orders ?? [];
      seenOrderIds.current = new Set(nextOrders.map((o) => o.orderId));
      setCategories(res.catData.categories ?? []);
      setSubcatMigrationMissing(Boolean(res.catData.subcategoryMigrationMissing));
      setProducts(res.prodData.products ?? []);
      setOrders(nextOrders);
      if (res.setData.settings) setSettings(res.setData.settings);
      setReviews(res.revData.reviews ?? []);
      setBundles(res.bunData.bundles ?? []);
      setCoupons(res.cpnData.coupons ?? []);
      setBanners(res.banData.banners ?? []);
      setMigrationMissing(
        Boolean(
          res.revData.migrationMissing ||
            res.bunData.migrationMissing ||
            res.cpnData.migrationMissing ||
            res.banData.migrationMissing,
        ),
      );
    },
    [router],
  );

  const loadAll = useCallback(async () => {
    if (!dbConfigured) return;
    try {
      const res = await fetchAllData();
      applyData(res);
    } catch {
      notify("Failed to load dashboard data.", true);
    } finally {
      setLoading(false);
    }
  }, [applyData, dbConfigured, fetchAllData, notify]);

  useEffect(() => {
    if (!dbConfigured) return;
    let active = true;
    (async () => {
      try {
        const res = await fetchAllData();
        if (!active) return;
        applyData(res);
      } catch {
        if (active) notify("Failed to load dashboard data.", true);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [applyData, dbConfigured, fetchAllData, notify]);

  // প্রতি ৩০ সেকেন্ডে অটোমেটিক নতুন অর্ডার চেক ও সাউন্ড অ্যালার্ট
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
            notify(`🔔 ${fresh.length} new ${fresh.length === 1 ? "order" : "orders"} received! (${fresh[0].orderId})`);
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
      if (!res.ok) throw new Error(data.error ?? "Import failed");
      notify(`Imported ${data.categories} categories and ${data.products} clocks!`);
      await loadAll();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Import failed", true);
    } finally {
      setSeeding(false);
    }
  }

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.refresh();
  }

  const pendingOrders = orders.filter((o) => o.status === "pending").length;
  const pendingReviews = reviews.filter((r) => !r.approved).length;

  const mainNav: { id: Tab; label: string; icon: React.ReactNode; badge?: number; badgeColor?: string }[] = [
    { id: "overview", label: "Dashboard", icon: <DashboardIcon /> },
    { id: "orders", label: "Orders", icon: <OrdersIcon />, badge: pendingOrders, badgeColor: "bg-rose-500 text-white" },
    { id: "products", label: "Products", icon: <ProductsIcon /> },
    { id: "categories", label: "Categories", icon: <CategoriesIcon /> },
  ];

  const customerNav: { id: Tab; label: string; icon: React.ReactNode; badge?: number; badgeColor?: string }[] = [
    { id: "reviews", label: "Reviews", icon: <ReviewsIcon />, badge: pendingReviews, badgeColor: "bg-amber-500 text-zinc-950" },
  ];

  const marketingNav: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: "bundles", label: "Bundle offers", icon: <BundlesIcon /> },
    { id: "coupons", label: "Coupons", icon: <CouponsIcon /> },
    { id: "banners", label: "Banners", icon: <BannersIcon /> },
  ];

  function selectTab(next: Tab) {
    setTab(next);
    setMobileNavOpen(false);
  }

  function renderNavGroup(
    items: { id: Tab; label: string; icon: React.ReactNode; badge?: number; badgeColor?: string }[],
    heading?: string,
  ) {
    return (
      <div className="space-y-1">
        {heading && !collapsed && (
          <p className="px-3 pt-4 pb-1 text-[11px] font-semibold tracking-wider text-[var(--adm-muted)] uppercase">
            {heading}
          </p>
        )}
        {items.map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => selectTab(item.id)}
              title={collapsed ? item.label : undefined}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                active
                  ? "bg-[var(--adm-hover)] font-semibold text-[var(--adm-text)]"
                  : "text-[var(--adm-muted)] hover:bg-[var(--adm-hover)] hover:text-[var(--adm-text)]"
              }`}
            >
              <span className="shrink-0">{item.icon}</span>
              {!collapsed && <span className="flex-1 text-left">{item.label}</span>}
              {!collapsed && item.badge !== undefined && item.badge > 0 && (
                <span className={`grid h-5 min-w-5 place-items-center rounded-full px-1.5 text-[11px] font-bold ${item.badgeColor}`}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>
    );
  }

  const todayLabel = new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date());

  const sidebarContent = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between border-b border-[var(--adm-border)] px-4">
        <div className="flex items-center gap-2.5 overflow-hidden">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-blue-600 text-white shadow">
            <ClockMarkIcon className="h-5 w-5" />
          </span>
          {!collapsed && <span className="truncate text-base font-bold">{settings.nameEn}</span>}
        </div>
        <button
          type="button"
          onClick={() => setCollapsed((v) => !v)}
          className="hidden h-7 w-7 place-items-center rounded-md border border-[var(--adm-border)] text-[var(--adm-muted)] hover:bg-[var(--adm-hover)] lg:grid"
          aria-label="Toggle sidebar"
        >
          <CollapseIcon className={`h-3.5 w-3.5 transition-transform ${collapsed ? "rotate-180" : ""}`} />
        </button>
        <button
          type="button"
          onClick={() => setMobileNavOpen(false)}
          className="lg:hidden"
          aria-label="Close menu"
        >
          <CloseIcon className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4">
        {renderNavGroup(mainNav)}
        {renderNavGroup(customerNav, "Customers")}
        {renderNavGroup(marketingNav, "Marketing")}
        {renderNavGroup([{ id: "settings", label: "Settings", icon: <SettingsIcon /> }], "System")}
      </nav>

      <div className="border-t border-[var(--adm-border)] p-3">
        <button
          type="button"
          onClick={logout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-rose-400 transition hover:bg-rose-500/10"
        >
          <LogoutIcon />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="admin-shell flex min-h-screen" data-theme={theme}>
      {/* Desktop Sidebar */}
      <aside
        className={`sticky top-0 hidden h-screen shrink-0 border-r border-[var(--adm-border)] bg-[var(--adm-sidebar)] transition-all duration-200 lg:block ${
          collapsed ? "w-[72px]" : "w-60"
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setMobileNavOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-64 border-r border-[var(--adm-border)] bg-[var(--adm-sidebar)] shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topbar matching screenshot */}
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-[var(--adm-border)] bg-[var(--adm-sidebar)] px-4 sm:px-6">
          <button
            type="button"
            onClick={() => setMobileNavOpen(true)}
            className="grid h-9 w-9 place-items-center rounded-lg border border-[var(--adm-border)] lg:hidden"
            aria-label="Open menu"
          >
            <MenuIcon className="h-5 w-5" />
          </button>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              setTab("orders");
            }}
            className="relative max-w-md flex-1"
          >
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search orders by number, phone or name"
              className="admin-input pr-10"
            />
            <button
              type="submit"
              className="absolute top-1/2 right-2.5 -translate-y-1/2 text-[var(--adm-muted)] hover:text-[var(--adm-text)]"
              aria-label="Search orders"
            >
              <SearchIcon className="h-4 w-4" />
            </button>
          </form>

          <div className="ml-auto flex items-center gap-2 sm:gap-3">
            <span className="hidden text-xs text-[var(--adm-muted)] md:inline">{todayLabel}</span>

            <Link
              href="/"
              target="_blank"
              title="Open storefront"
              className="grid h-9 w-9 place-items-center rounded-lg border border-[var(--adm-border)] text-[var(--adm-muted)] transition hover:bg-[var(--adm-hover)] hover:text-[var(--adm-text)]"
            >
              <StoreIcon />
            </Link>

            <button
              type="button"
              onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
              title="Toggle light/dark mode"
              className="grid h-9 w-9 place-items-center rounded-lg border border-[var(--adm-border)] text-[var(--adm-muted)] transition hover:bg-[var(--adm-hover)] hover:text-[var(--adm-text)]"
            >
              {theme === "dark" ? <SunIcon /> : <MoonIcon />}
            </button>

            <button
              type="button"
              onClick={() => setTab("orders")}
              title="Pending orders"
              className="relative grid h-9 w-9 place-items-center rounded-lg border border-[var(--adm-border)] text-[var(--adm-muted)] transition hover:bg-[var(--adm-hover)] hover:text-[var(--adm-text)]"
            >
              <BellIcon />
              {pendingOrders > 0 && (
                <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-rose-500" />
              )}
            </button>

            <div className="hidden items-center gap-2.5 border-l border-[var(--adm-border)] pl-3 sm:flex">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-[var(--adm-hover)] text-xs font-bold">
                TB
              </span>
              <div className="leading-tight">
                <p className="text-xs font-semibold">{settings.nameEn} Admin</p>
                <p className="text-[11px] text-[var(--adm-muted)]">super-admin</p>
              </div>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6">
          {toast && (
            <div
              className={`mb-4 rounded-xl border px-4 py-3 text-sm font-semibold ${
                toast.error
                  ? "border-rose-500/40 bg-rose-500/10 text-rose-300"
                  : "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
              }`}
            >
              {toast.msg}
            </div>
          )}

          {!dbConfigured && (
            <div className="mb-5 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-amber-200">
              ⚠️ Supabase database is not connected yet. Add{" "}
              <code>NEXT_PUBLIC_SUPABASE_URL</code> and <code>SUPABASE_SERVICE_ROLE_KEY</code> in Vercel Environment Variables.
            </div>
          )}

          {dbConfigured && !loading && categories.length === 0 && products.length === 0 && (
            <div className="mb-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-blue-500/40 bg-blue-500/10 p-4">
              <div>
                <p className="font-bold">🚀 Your database is empty!</p>
                <p className="text-xs text-[var(--adm-muted)]">
                  Import 8 default categories, 16 clocks, and store settings in one click.
                </p>
              </div>
              <button
                disabled={seeding}
                onClick={seedDefaults}
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-60"
              >
                {seeding ? "Importing…" : "Import Default Data"}
              </button>
            </div>
          )}

          {loading ? (
            <p className="py-16 text-center text-sm text-[var(--adm-muted)]">Loading data…</p>
          ) : tab === "overview" ? (
            <AdminOverviewTab
              adminName={settings.nameEn}
              orders={orders}
              products={products}
              reviews={reviews}
              bundles={bundles}
              coupons={coupons}
              onNavigate={(t) => selectTab(t)}
              onNewOrder={() => setNewOrderOpen(true)}
            />
          ) : tab === "orders" ? (
            <AdminOrdersTab
              orders={orders}
              searchQuery={searchQuery}
              dbConfigured={dbConfigured}
              onReload={loadAll}
              onNewOrder={() => setNewOrderOpen(true)}
              notify={notify}
            />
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
              migrationMissing={subcatMigrationMissing}
              onReload={loadAll}
              notify={notify}
            />
          ) : tab === "reviews" ? (
            <AdminReviewsTab
              reviews={reviews}
              products={products}
              migrationMissing={migrationMissing}
              onReload={loadAll}
              notify={notify}
            />
          ) : tab === "bundles" ? (
            <AdminBundlesTab
              bundles={bundles}
              products={products}
              migrationMissing={migrationMissing}
              onReload={loadAll}
              notify={notify}
            />
          ) : tab === "coupons" ? (
            <AdminCouponsTab
              coupons={coupons}
              migrationMissing={migrationMissing}
              onReload={loadAll}
              notify={notify}
            />
          ) : tab === "banners" ? (
            <AdminBannersTab
              banners={banners}
              migrationMissing={migrationMissing}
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

      <NewOrderModal
        open={newOrderOpen}
        onClose={() => setNewOrderOpen(false)}
        products={products}
        onCreated={loadAll}
        notify={notify}
      />
    </div>
  );
}
