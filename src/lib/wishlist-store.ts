"use client";

import { useSyncExternalStore } from "react";
import type { Product } from "@/data/products";
import { useStore } from "@/components/StoreProvider";

const KEY = "torabora-wishlist-v1";
const EMPTY: string[] = [];
let slugs: string[] = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    slugs = Array.isArray(parsed)
      ? parsed.filter((x): x is string => typeof x === "string")
      : [];
  } catch {
    slugs = [];
  }
}

function set(next: string[]) {
  slugs = next;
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
  return slugs;
}

export const wishlist = {
  toggle(slug: string) {
    load();
    set(slugs.includes(slug) ? slugs.filter((s) => s !== slug) : [...slugs, slug]);
  },
  remove(slug: string) {
    load();
    set(slugs.filter((s) => s !== slug));
  },
  clear() {
    set([]);
  },
};

export function useWishlist() {
  const { products } = useStore();
  const savedSlugs = useSyncExternalStore(subscribe, snapshot, () => EMPTY);
  const items: Product[] = savedSlugs.flatMap((s) => {
    const p = products.find((x) => x.slug === s);
    return p ? [p] : [];
  });
  return { slugs: savedSlugs, items, count: items.length };
}
