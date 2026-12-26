"use client";

import { useSyncExternalStore } from "react";
import type { Product } from "@/data/products";
import { useStore } from "@/components/StoreProvider";

export type CartItem = { slug: string; qty: number };
export type CartLine = CartItem & { product: Product };

const KEY = "torabora-cart-v1";
const EMPTY: CartItem[] = [];
let items: CartItem[] = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as CartItem[]) : [];
    items = Array.isArray(parsed)
      ? parsed.filter((i) => typeof i?.slug === "string" && Number(i?.qty) > 0)
      : [];
  } catch {
    items = [];
  }
}

function set(next: CartItem[]) {
  items = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {}
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      loaded = false;
      load();
      l();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", onStorage);
  };
}

function snapshot() {
  load();
  return items;
}

export const cart = {
  add(slug: string, qty = 1, { openDrawer = true } = {}) {
    load();
    const found = items.find((i) => i.slug === slug);
    set(
      found
        ? items.map((i) => (i.slug === slug ? { ...i, qty: i.qty + qty } : i))
        : [...items, { slug, qty }],
    );
    if (openDrawer) window.dispatchEvent(new CustomEvent("cart:added", { detail: slug }));
  },
  setQty(slug: string, qty: number) {
    load();
    set(
      qty <= 0
        ? items.filter((i) => i.slug !== slug)
        : items.map((i) => (i.slug === slug ? { ...i, qty } : i)),
    );
  },
  remove(slug: string) {
    load();
    set(items.filter((i) => i.slug !== slug));
  },
  clear() {
    set([]);
  },
};

export function useCart() {
  const { products } = useStore();
  const raw = useSyncExternalStore(subscribe, snapshot, () => EMPTY);
  const lines: CartLine[] = raw.flatMap((i) => {
    const product = products.find((p) => p.slug === i.slug);
    return product ? [{ ...i, product }] : [];
  });
  const count = lines.reduce((s, l) => s + l.qty, 0);
  const subtotal = lines.reduce((s, l) => s + l.qty * l.product.price, 0);
  return { lines, count, subtotal };
}
