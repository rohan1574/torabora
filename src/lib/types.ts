import type { ClockVariant } from "@/data/products";

export type SiteSettings = {
  name: string;
  nameEn: string;
  url: string;
  tagline: string;
  description: string;
  logo: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  deliveryCharge: {
    insideDhaka: number;
    outsideDhaka: number;
  };
  freeDeliveryMin: number;
  social: {
    facebook: string;
    youtube: string;
    instagram: string;
  };
};

export type OrderStatus = "pending" | "confirmed" | "shipped" | "delivered" | "cancelled";

export type OrderLine = {
  slug: string;
  name: string;
  price: number;
  qty: number;
};

export type OrderRecord = {
  orderId: string;
  paymentMethod: "COD";
  status: OrderStatus;
  name: string;
  phone: string;
  address: string;
  zone: "inside" | "outside";
  note: string;
  items: OrderLine[];
  subtotal: number;
  couponCode?: string | null;
  discount: number;
  shipping: number;
  total: number;
  createdAt: string;
};

export type ReviewRecord = {
  id: string;
  productSlug: string;
  customerName: string;
  rating: number;
  comment: string;
  approved: boolean;
  createdAt: string;
};

export type BundleRecord = {
  id: string;
  slug: string;
  title: string;
  description: string;
  productSlugs: string[];
  bundlePrice: number;
  regularPrice: number;
  image?: string;
  active: boolean;
  sortOrder: number;
  createdAt: string;
};

export type CouponRecord = {
  id: string;
  code: string;
  discountType: "percent" | "fixed";
  discountValue: number;
  minOrder: number;
  maxUses: number | null;
  usedCount: number;
  expiresAt: string | null;
  active: boolean;
  createdAt: string;
};

export type BannerRecord = {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  ctaText: string;
  ctaHref: string;
  bg: string;
  image?: string;
  variant: ClockVariant;
  dialColor: string;
  frameColor: string;
  handColor: string;
  active: boolean;
  sortOrder: number;
};

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export const CLOCK_VARIANTS = [
  { value: "wall-minimal", label: "Minimal Round Wall Clock" },
  { value: "wall-roman", label: "Roman Dial Clock" },
  { value: "wall-sunburst", label: "Luxury Sunburst Clock" },
  { value: "wooden-round", label: "Round Wooden Clock" },
  { value: "wooden-square", label: "Square Wooden Clock" },
  { value: "alarm-twin", label: "Twin Bell Alarm Clock" },
  { value: "alarm-modern", label: "Modern Bedside Alarm" },
  { value: "digital-led", label: "Digital LED Wall Clock" },
  { value: "digital-desk", label: "Digital Mirror Desk Clock" },
  { value: "vintage-pendulum", label: "Vintage Pendulum Clock" },
  { value: "table-arch", label: "Arch Table Clock" },
  { value: "islamic-azan", label: "Islamic Azan Clock" },
] as const;
