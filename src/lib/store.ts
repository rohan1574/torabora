import { cacheLife, cacheTag } from "next/cache";
import { siteConfig } from "@/config/site";
import {
  categories as seedCategories,
  products as seedProducts,
  type Category,
  type ClockVariant,
  type Product,
} from "@/data/products";
import { getSupabaseAdmin } from "./supabase";
import type { SiteSettings } from "./types";

export type CategoryRow = {
  slug: string;
  name: string;
  emoji: string;
  color: string;
  sort_order: number;
};

export type ProductRow = {
  slug: string;
  name: string;
  category: string;
  price: number;
  old_price: number | null;
  unit: string;
  emoji: string;
  variant: string;
  dial_color: string;
  frame_color: string;
  hand_color: string;
  bg: string;
  image: string | null;
  rating: number | string;
  reviews: number;
  stock: boolean;
  featured: boolean;
  best_seller: boolean;
  warranty: string;
  movement: string;
  material: string;
  short_desc: string;
  description: unknown;
  features: unknown;
  sort_order?: number;
};

export type SettingsRow = {
  id: number;
  name: string;
  name_en: string;
  url: string;
  tagline: string;
  description: string;
  logo: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  delivery_inside: number;
  delivery_outside: number;
  free_delivery_min: number;
  facebook: string;
  youtube: string;
  instagram: string;
};

const validVariants = new Set<ClockVariant>([
  "wall-minimal",
  "wall-roman",
  "wall-sunburst",
  "wooden-round",
  "wooden-square",
  "alarm-twin",
  "alarm-modern",
  "digital-led",
  "digital-desk",
  "vintage-pendulum",
  "table-arch",
  "islamic-azan",
]);

function toStringArray(v: unknown): string[] {
  if (!Array.isArray(v)) return [];
  return v.map((x) => String(x ?? "").trim()).filter(Boolean);
}

export function mapProductRow(row: ProductRow): Product {
  const variant = validVariants.has(row.variant as ClockVariant)
    ? (row.variant as ClockVariant)
    : "wall-minimal";
  return {
    slug: row.slug,
    name: row.name,
    category: row.category,
    price: Number(row.price),
    oldPrice: row.old_price != null ? Number(row.old_price) : undefined,
    unit: row.unit,
    emoji: row.emoji,
    variant,
    dialColor: row.dial_color,
    frameColor: row.frame_color,
    handColor: row.hand_color,
    bg: row.bg,
    image: row.image || undefined,
    rating: Number(row.rating) || 4.8,
    reviews: Number(row.reviews) || 0,
    stock: Boolean(row.stock),
    featured: Boolean(row.featured),
    bestSeller: Boolean(row.best_seller),
    warranty: row.warranty,
    movement: row.movement,
    material: row.material,
    shortDesc: row.short_desc,
    description: toStringArray(row.description),
    features: toStringArray(row.features),
  };
}

export function mapSettingsRow(row: SettingsRow): SiteSettings {
  return {
    name: row.name,
    nameEn: row.name_en,
    url: row.url,
    tagline: row.tagline,
    description: row.description,
    logo: row.logo || "",
    phone: row.phone,
    whatsapp: row.whatsapp,
    email: row.email,
    address: row.address,
    deliveryCharge: {
      insideDhaka: Number(row.delivery_inside),
      outsideDhaka: Number(row.delivery_outside),
    },
    freeDeliveryMin: Number(row.free_delivery_min),
    social: {
      facebook: row.facebook || "#",
      youtube: row.youtube || "#",
      instagram: row.instagram || "#",
    },
  };
}

export async function getSiteSettings(): Promise<SiteSettings> {
  "use cache";
  cacheTag("settings");
  cacheLife("minutes");

  const sb = getSupabaseAdmin();
  if (!sb) return siteConfig;

  const { data, error } = await sb
    .from("site_settings")
    .select("*")
    .eq("id", 1)
    .maybeSingle<SettingsRow>();

  if (error || !data) return siteConfig;
  return mapSettingsRow(data);
}

export async function getCatalog(): Promise<{ categories: Category[]; products: Product[] }> {
  "use cache";
  cacheTag("catalog");
  cacheLife("minutes");

  const sb = getSupabaseAdmin();
  if (!sb) {
    return { categories: seedCategories, products: seedProducts };
  }

  const [catRes, prodRes] = await Promise.all([
    sb.from("categories").select("*").order("sort_order", { ascending: true }).order("created_at", { ascending: true }),
    sb.from("products").select("*").order("sort_order", { ascending: true }).order("created_at", { ascending: false }),
  ]);

  if (catRes.error || prodRes.error) {
    return { categories: seedCategories, products: seedProducts };
  }

  const cats = (catRes.data as CategoryRow[] | null) ?? [];
  const prods = (prodRes.data as ProductRow[] | null) ?? [];

  if (cats.length === 0 && prods.length === 0) {
    return { categories: seedCategories, products: seedProducts };
  }

  return {
    categories: cats.map((c) => ({ slug: c.slug, name: c.name, emoji: c.emoji, color: c.color })),
    products: prods.map(mapProductRow),
  };
}

/**
 * অর্ডার API ও সার্ভার ভ্যালিডেশনের জন্য আনক্যাশড (সবসময় সর্বশেষ দাম ও স্টক) রিডার।
 */
export async function getLiveCatalog(): Promise<{ categories: Category[]; products: Product[] }> {
  const sb = getSupabaseAdmin();
  if (!sb) return { categories: seedCategories, products: seedProducts };

  const [catRes, prodRes] = await Promise.all([
    sb.from("categories").select("*").order("sort_order", { ascending: true }).order("created_at", { ascending: true }),
    sb.from("products").select("*").order("sort_order", { ascending: true }).order("created_at", { ascending: false }),
  ]);
  if (catRes.error || prodRes.error) {
    return { categories: seedCategories, products: seedProducts };
  }
  const cats = (catRes.data as CategoryRow[] | null) ?? [];
  const prods = (prodRes.data as ProductRow[] | null) ?? [];
  if (cats.length === 0 && prods.length === 0) {
    return { categories: seedCategories, products: seedProducts };
  }
  return {
    categories: cats.map((c) => ({ slug: c.slug, name: c.name, emoji: c.emoji, color: c.color })),
    products: prods.map(mapProductRow),
  };
}

export async function getLiveSiteSettings(): Promise<SiteSettings> {
  const sb = getSupabaseAdmin();
  if (!sb) return siteConfig;
  const { data, error } = await sb
    .from("site_settings")
    .select("*")
    .eq("id", 1)
    .maybeSingle<SettingsRow>();
  if (error || !data) return siteConfig;
  return mapSettingsRow(data);
}
