"use client";

import { useMemo, useState } from "react";
import type { Product } from "@/data/products";
import { toBnDigits } from "@/lib/format";
import type { BundleRecord, CouponRecord, OrderRecord, ReviewRecord } from "@/lib/types";
import { CheckIcon, TruckIcon, WalletIcon } from "./admin-icons";

type Period = "today" | "7d" | "month" | "all";

const PERIOD_LABELS: Record<Period, string> = {
  today: "Today",
  "7d": "Last 7 days",
  month: "This month",
  all: "All time",
};

function money(amount: number) {
  return `৳${Math.round(amount).toLocaleString("en-IN")}`;
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

function isInPeriod(iso: string, period: Period): boolean {
  if (period === "all") return true;
  const d = new Date(iso);
  const now = new Date();
  if (period === "today") {
    return (
      d.getFullYear() === now.getFullYear() &&
      d.getMonth() === now.getMonth() &&
      d.getDate() === now.getDate()
    );
  }
  if (period === "7d") {
    return now.getTime() - d.getTime() <= 7 * 24 * 60 * 60 * 1000;
  }
  return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
}

export function AdminOverviewTab({
  adminName,
  orders,
  products,
  reviews,
  bundles,
  coupons,
  onNavigate,
  onNewOrder,
}: {
  adminName: string;
  orders: OrderRecord[];
  products: Product[];
  reviews: ReviewRecord[];
  bundles: BundleRecord[];
  coupons: CouponRecord[];
  onNavigate: (tab: "orders" | "products" | "categories" | "reviews" | "bundles" | "coupons" | "banners") => void;
  onNewOrder: () => void;
}) {
  const [period, setPeriod] = useState<Period>("today");

  const stats = useMemo(() => {
    const filtered = orders.filter((o) => isInPeriod(o.createdAt, period));
    const thisMonth = orders.filter((o) => isInPeriod(o.createdAt, "month"));
    const nonCancelled = filtered.filter((o) => o.status !== "cancelled");
    const salesPeriod = nonCancelled.reduce((s, o) => s + o.total, 0);
    const salesMonth = thisMonth
      .filter((o) => o.status !== "cancelled")
      .reduce((s, o) => s + o.total, 0);

    const byStatus = {
      pending: filtered.filter((o) => o.status === "pending"),
      confirmed: filtered.filter((o) => o.status === "confirmed"),
      shipped: filtered.filter((o) => o.status === "shipped"),
      delivered: filtered.filter((o) => o.status === "delivered"),
      cancelled: filtered.filter((o) => o.status === "cancelled"),
    };

    const sum = (list: OrderRecord[]) => list.reduce((s, o) => s + o.total, 0);
    const resolved = byStatus.delivered.length + byStatus.cancelled.length;
    const successRate = resolved > 0 ? Math.round((byStatus.delivered.length / resolved) * 100) : 100;
    const returnRate = resolved > 0 ? 100 - successRate : 0;

    return {
      totalCount: filtered.length,
      salesPeriod,
      salesMonth,
      byStatus,
      confirmedSum: sum(byStatus.confirmed),
      shippedSum: sum(byStatus.shipped),
      deliveredSum: sum(byStatus.delivered),
      cancelledSum: sum(byStatus.cancelled),
      pendingSum: sum(byStatus.pending),
      waitingToShip: orders.filter((o) => o.status === "confirmed").length,
      successRate,
      returnRate,
    };
  }, [orders, period]);

  // SVG Donut chart segments
  const donutSegments = [
    { key: "pending", label: "Pending", count: stats.byStatus.pending.length, amount: stats.pendingSum, color: "#f59e0b" },
    { key: "shipped", label: "In transit", count: stats.byStatus.shipped.length, amount: stats.shippedSum, color: "#8b5cf6" },
    { key: "delivered", label: "Delivered", count: stats.byStatus.delivered.length, amount: stats.deliveredSum, color: "#10b981" },
    { key: "cancelled", label: "Returning / Cancelled", count: stats.byStatus.cancelled.length, amount: stats.cancelledSum, color: "#ef4444" },
  ];

  const r = 56;
  const circumference = 2 * Math.PI * r;
  const totalForChart = donutSegments.reduce((s, x) => s + x.count, 0);
  const arcs = donutSegments.reduce<{ color: string; dash: number; offset: number }[]>((acc, seg) => {
    if (totalForChart <= 0 || seg.count <= 0) return acc;
    const prevOffset = acc.reduce((s, x) => s + x.dash, 0);
    const dash = (seg.count / totalForChart) * circumference;
    acc.push({ color: seg.color, dash, offset: prevOffset });
    return acc;
  }, []);

  const totalPendingOrders = orders.filter((o) => o.status === "pending").length;
  const outOfStockCount = products.filter((p) => !p.stock).length;
  const pendingReviewsCount = reviews.filter((rv) => !rv.approved).length;
  const activeCouponsCount = coupons.filter((c) => c.active).length;
  const activeBundlesCount = bundles.filter((b) => b.active).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          {getGreeting()}, {adminName}
        </h1>
        <div className="flex items-center gap-2.5">
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value as Period)}
            className="rounded-lg border border-[var(--adm-border)] bg-[var(--adm-card)] px-3 py-2 text-sm font-medium text-[var(--adm-text)] outline-none focus:border-blue-500"
            aria-label="Select period"
          >
            {(Object.keys(PERIOD_LABELS) as Period[]).map((p) => (
              <option key={p} value={p}>
                Period: {PERIOD_LABELS[p]}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={onNewOrder}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-500"
          >
            + New order
          </button>
        </div>
      </div>

      {/* 3-Column Bento Grid matching screenshot */}
      <div className="grid gap-4 lg:grid-cols-12">
        {/* Left Royal Blue Sales Card */}
        <div
          className="flex min-h-[290px] flex-col justify-between rounded-2xl p-6 text-white shadow-lg lg:col-span-4"
          style={{ background: "linear-gradient(155deg,#1d4ed8 0%,#1e3a8a 60%,#172554 100%)" }}
        >
          <div className="flex items-start justify-between">
            <span className="grid h-12 w-12 place-items-center rounded-xl bg-emerald-400 text-emerald-950 shadow">
              <WalletIcon className="h-6 w-6" />
            </span>
            <button
              type="button"
              onClick={() => onNavigate("orders")}
              className="rounded-lg bg-white/15 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur transition hover:bg-white/25"
            >
              View orders
            </button>
          </div>
          <div className="mt-6 space-y-5">
            <div>
              <p className="text-sm text-blue-100/80">
                Sales {period === "today" ? "today" : PERIOD_LABELS[period].toLowerCase()}
              </p>
              <p className="mt-1 text-4xl font-extrabold tracking-tight">{money(stats.salesPeriod)}</p>
            </div>
            <div>
              <p className="text-sm text-blue-100/80">Sales this month so far</p>
              <p className="mt-1 text-2xl font-bold tracking-tight">{money(stats.salesMonth)}</p>
            </div>
          </div>
        </div>

        {/* Middle Order Statistics Donut Card */}
        <div className="admin-card flex flex-col justify-between rounded-2xl p-5 lg:col-span-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold">Order statistics</h2>
            <span className="text-xs text-[var(--adm-muted)]">{PERIOD_LABELS[period]}</span>
          </div>

          <div className="my-4 grid place-items-center">
            <div className="relative h-40 w-40">
              <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90">
                <circle
                  cx="70"
                  cy="70"
                  r={r}
                  fill="none"
                  stroke="var(--adm-border)"
                  strokeWidth="18"
                />
                {arcs.map((seg, i) => (
                  <circle
                    key={i}
                    cx="70"
                    cy="70"
                    r={r}
                    fill="none"
                    stroke={seg.color}
                    strokeWidth="18"
                    strokeDasharray={`${seg.dash} ${circumference}`}
                    strokeDashoffset={-seg.offset}
                  />
                ))}
              </svg>
              <div className="absolute inset-0 grid place-content-center text-center">
                <span className="text-2xl font-extrabold">{stats.totalCount}</span>
                <span className="text-[11px] text-[var(--adm-muted)]">orders</span>
              </div>
            </div>
          </div>

          <ul className="space-y-2 border-t border-[var(--adm-border)] pt-3 text-sm">
            {donutSegments.slice(1).map((seg) => (
              <li key={seg.key} className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-[var(--adm-muted)]">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: seg.color }} />
                  {seg.label}
                </span>
                <div className="flex items-center gap-5">
                  <span className="font-semibold">{seg.count}</span>
                  <span className="w-20 text-right font-semibold">{money(seg.amount)}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Right 2 Stacked Metric Cards */}
        <div className="grid gap-4 lg:col-span-4">
          <div className="admin-card flex items-center gap-4 rounded-2xl p-6">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-amber-500 text-zinc-950">
              <CheckIcon className="h-6 w-6" />
            </span>
            <div>
              <p className="text-sm text-[var(--adm-muted)]">
                Confirmed {period === "today" ? "today" : PERIOD_LABELS[period].toLowerCase()}
              </p>
              <p className="mt-1 flex items-baseline gap-2.5">
                <span className="text-3xl font-extrabold">{stats.byStatus.confirmed.length}</span>
                <span className="text-base font-semibold text-[var(--adm-muted)]">{money(stats.confirmedSum)}</span>
              </p>
              <button
                type="button"
                onClick={() => onNavigate("orders")}
                className="mt-1 text-xs font-medium text-blue-400 hover:underline"
              >
                {stats.waitingToShip} waiting to ship
              </button>
            </div>
          </div>

          <div className="admin-card flex items-center gap-4 rounded-2xl p-6">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-violet-500 text-white">
              <TruckIcon className="h-6 w-6" />
            </span>
            <div>
              <p className="text-sm text-[var(--adm-muted)]">
                Delivery success {period === "today" ? "today" : PERIOD_LABELS[period].toLowerCase()}
              </p>
              <p className="mt-1 text-3xl font-extrabold">{stats.successRate}%</p>
              <p className="mt-1 text-xs text-[var(--adm-muted)]">Returns {stats.returnRate}%</p>
            </div>
          </div>
        </div>
      </div>

      {/* Needs your attention */}
      <div className="admin-card rounded-2xl p-5">
        <h2 className="mb-4 text-base font-bold">Needs your attention</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <button
            type="button"
            onClick={() => onNavigate("orders")}
            className="flex items-center justify-between rounded-xl border border-[var(--adm-border)] bg-[var(--adm-card-soft)] p-4 text-left transition hover:border-amber-500/60"
          >
            <div>
              <p className="text-xs text-[var(--adm-muted)]">Pending orders</p>
              <p className="mt-1 text-xl font-bold text-amber-400">{toBnDigits(totalPendingOrders)}</p>
            </div>
            <span className="text-xs text-blue-400">Open →</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate("products")}
            className="flex items-center justify-between rounded-xl border border-[var(--adm-border)] bg-[var(--adm-card-soft)] p-4 text-left transition hover:border-red-500/60"
          >
            <div>
              <p className="text-xs text-[var(--adm-muted)]">Out of stock clocks</p>
              <p className="mt-1 text-xl font-bold text-rose-400">{toBnDigits(outOfStockCount)}</p>
            </div>
            <span className="text-xs text-blue-400">Manage →</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate("reviews")}
            className="flex items-center justify-between rounded-xl border border-[var(--adm-border)] bg-[var(--adm-card-soft)] p-4 text-left transition hover:border-blue-500/60"
          >
            <div>
              <p className="text-xs text-[var(--adm-muted)]">Reviews to approve</p>
              <p className="mt-1 text-xl font-bold text-sky-400">{toBnDigits(pendingReviewsCount)}</p>
            </div>
            <span className="text-xs text-blue-400">Review →</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate("coupons")}
            className="flex items-center justify-between rounded-xl border border-[var(--adm-border)] bg-[var(--adm-card-soft)] p-4 text-left transition hover:border-emerald-500/60"
          >
            <div>
              <p className="text-xs text-[var(--adm-muted)]">Active promos</p>
              <p className="mt-1 text-sm font-bold text-emerald-400">
                {toBnDigits(activeCouponsCount)} coupons · {toBnDigits(activeBundlesCount)} bundles
              </p>
            </div>
            <span className="text-xs text-blue-400">Edit →</span>
          </button>
        </div>
      </div>
    </div>
  );
}
