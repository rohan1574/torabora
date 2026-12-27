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
import type { BannerRecord, BundleRecord, ReviewRecord, SiteSettings } from "./types";

export type CategoryRow = {
  slug: string;
  name: string;
  emoji: string;
  color: string;
  parent_slug?: string | null;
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
    categories: cats.map((c) => ({
      slug: c.slug,
      name: c.name,
      emoji: c.emoji,
      color: c.color,
      parentSlug: c.parent_slug ?? null,
      sortOrder: c.sort_order ?? 0,
    })),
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
    categories: cats.map((c) => ({
      slug: c.slug,
      name: c.name,
      emoji: c.emoji,
      color: c.color,
      parentSlug: c.parent_slug ?? null,
      sortOrder: c.sort_order ?? 0,
    })),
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

export const defaultBanners: BannerRecord[] = [
  {
    id: "default-1",
    badge: "Premium Collection · Cash on Delivery",
    title: "Timeless Style for Every Wall",
    subtitle: "Silent sweep quartz movements paired with brushed gold finishes.",
    ctaText: "Shop Wall Clocks",
    ctaHref: "/category/wall-clock",
    bg: "linear-gradient(125deg,#121211 0%,#262118 55%,#7c5d18 100%)",
    variant: "wall-roman",
    dialColor: "#14241C",
    frameColor: "#D4AF37",
    handColor: "#F6E08D",
    active: true,
    sortOrder: 0,
  },
  {
    id: "default-2",
    badge: "Statement Pieces · 2 Year Warranty",
    title: "Luxury Sunburst Collection",
    subtitle: "Ideal for living rooms, weddings, housewarmings, and executive offices.",
    ctaText: "Shop Luxury Clocks",
    ctaHref: "/category/luxury-clock",
    bg: "linear-gradient(125deg,#1c1917 0%,#3a2e14 60%,#b8860b 100%)",
    variant: "wall-sunburst",
    dialColor: "#1C1917",
    frameColor: "#E2BE57",
    handColor: "#F6E08D",
    active: true,
    sortOrder: 1,
  },
  {
    id: "default-3",
    badge: "Smart Tech · Nationwide Delivery",
    title: "Islamic Azan & Digital LED",
    subtitle: "5 daily prayer timings, Hijri calendar, and auto-brightness smart displays.",
    ctaText: "Order Now",
    ctaHref: "/category/islamic-clock",
    bg: "linear-gradient(125deg,#0B1F16 0%,#1B4332 60%,#2D6A4F 100%)",
    variant: "islamic-azan",
    dialColor: "#0F2A1E",
    frameColor: "#C59B27",
    handColor: "#86EFAC",
    active: true,
    sortOrder: 2,
  },
];

type BannerRow = {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  cta_text: string;
  cta_href: string;
  bg: string;
  image: string | null;
  variant: string;
  dial_color: string;
  frame_color: string;
  hand_color: string;
  active: boolean;
  sort_order: number;
};

type BundleRow = {
  id: string;
  slug: string;
  title: string;
  description: string;
  product_slugs: unknown;
  bundle_price: number;
  regular_price: number;
  image: string | null;
  active: boolean;
  sort_order: number;
  created_at: string;
};

type ReviewRow = {
  id: string;
  product_slug: string;
  customer_name: string;
  rating: number;
  comment: string;
  approved: boolean;
  created_at: string;
};

export function mapBannerRow(r: BannerRow): BannerRecord {
  const variant = validVariants.has(r.variant as ClockVariant)
    ? (r.variant as ClockVariant)
    : "wall-roman";
  return {
    id: r.id,
    badge: r.badge || "",
    title: r.title,
    subtitle: r.subtitle || "",
    ctaText: r.cta_text || "Shop Now",
    ctaHref: r.cta_href || "/shop",
    bg: r.bg || "linear-gradient(125deg,#121211 0%,#262118 55%,#7c5d18 100%)",
    image: r.image || undefined,
    variant,
    dialColor: r.dial_color || "#14241C",
    frameColor: r.frame_color || "#D4AF37",
    handColor: r.hand_color || "#F6E08D",
    active: Boolean(r.active),
    sortOrder: Number(r.sort_order) || 0,
  };
}

export function mapBundleRow(r: BundleRow): BundleRecord {
  return {
    id: r.id,
    slug: r.slug,
    title: r.title,
    description: r.description || "",
    productSlugs: toStringArray(r.product_slugs),
    bundlePrice: Number(r.bundle_price) || 0,
    regularPrice: Number(r.regular_price) || 0,
    image: r.image || undefined,
    active: Boolean(r.active),
    sortOrder: Number(r.sort_order) || 0,
    createdAt: r.created_at,
  };
}

export function mapReviewRow(r: ReviewRow): ReviewRecord {
  return {
    id: r.id,
    productSlug: r.product_slug,
    customerName: r.customer_name,
    rating: Number(r.rating) || 5,
    comment: r.comment,
    approved: Boolean(r.approved),
    createdAt: r.created_at,
  };
}

export async function getActiveBanners(): Promise<BannerRecord[]> {
  "use cache";
  cacheTag("banners");
  cacheLife("minutes");

  const sb = getSupabaseAdmin();
  if (!sb) return defaultBanners;

  const { data, error } = await sb
    .from("banners")
    .select("*")
    .eq("active", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });
  if (error || !data || data.length === 0) return defaultBanners;
  return (data as BannerRow[]).map(mapBannerRow);
}

export async function getActiveBundles(): Promise<BundleRecord[]> {
  "use cache";
  cacheTag("bundles");
  cacheLife("minutes");

  const sb = getSupabaseAdmin();
  if (!sb) return [];
  const { data, error } = await sb
    .from("bundles")
    .select("*")
    .eq("active", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });
  if (error || !data) return [];
  return (data as BundleRow[]).map(mapBundleRow);
}

export async function getApprovedReviews(productSlug: string): Promise<ReviewRecord[]> {
  "use cache";
  cacheTag("reviews");
  cacheLife("minutes");

  const sb = getSupabaseAdmin();
  if (!sb) return [];
  const { data, error } = await sb
    .from("reviews")
    .select("*")
    .eq("product_slug", productSlug)
    .eq("approved", true)
    .order("created_at", { ascending: false })
    .limit(50);
  if (error || !data) return [];
  return (data as ReviewRow[]).map(mapReviewRow);
}

export async function getAllApprovedReviews(limit = 50): Promise<ReviewRecord[]> {
  "use cache";
  cacheTag("reviews");
  cacheLife("minutes");

  const sb = getSupabaseAdmin();
  if (!sb) return [];
  const { data, error } = await sb
    .from("reviews")
    .select("*")
    .eq("approved", true)
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error || !data) return [];
  return (data as ReviewRow[]).map(mapReviewRow);
}
