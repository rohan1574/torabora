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
  pending: "পেন্ডিং",
  confirmed: "কনফার্মড",
  shipped: "শিপড",
  delivered: "ডেলিভারড",
  cancelled: "ক্যান্সেলড",
};

export const CLOCK_VARIANTS = [
  { value: "wall-minimal", label: "মিনিমাল গোল দেয়াল ঘড়ি" },
  { value: "wall-roman", label: "রোমান ডায়াল ঘড়ি" },
  { value: "wall-sunburst", label: "লাক্সারি সানবার্স্ট" },
  { value: "wooden-round", label: "গোল উডেন ঘড়ি" },
  { value: "wooden-square", label: "চারকোনা উডেন ঘড়ি" },
  { value: "alarm-twin", label: "টুইন বেল অ্যালার্ম" },
  { value: "alarm-modern", label: "মডার্ন বেডসাইড অ্যালার্ম" },
  { value: "digital-led", label: "ডিজিটাল LED ওয়াল" },
  { value: "digital-desk", label: "ডিজিটাল মিরর ডেস্ক" },
  { value: "vintage-pendulum", label: "ভিন্টেজ পেন্ডুলাম" },
  { value: "table-arch", label: "আর্চ টেবিল ঘড়ি" },
  { value: "islamic-azan", label: "ইসলামিক আজান ঘড়ি" },
] as const;
