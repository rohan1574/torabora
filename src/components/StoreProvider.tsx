"use client";

import { createContext, useContext } from "react";
import { siteConfig } from "@/config/site";
import {
  categories as seedCategories,
  products as seedProducts,
  type Category,
  type Product,
} from "@/data/products";
import type { SiteSettings } from "@/lib/types";

type StoreValue = {
  settings: SiteSettings;
  categories: Category[];
  products: Product[];
};

const defaultValue: StoreValue = {
  settings: siteConfig,
  categories: seedCategories,
  products: seedProducts,
};

const StoreContext = createContext<StoreValue>(defaultValue);

export function StoreProvider({
  value,
  children,
}: {
  value: StoreValue;
  children: React.ReactNode;
}) {
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  return useContext(StoreContext);
}
