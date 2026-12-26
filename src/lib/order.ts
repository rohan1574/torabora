import { siteConfig } from "@/config/site";

export type Zone = "inside" | "outside";

type DeliveryPricing = {
  deliveryCharge: { insideDhaka: number; outsideDhaka: number };
  freeDeliveryMin: number;
};

export function deliveryCharge(
  zone: Zone,
  subtotal: number,
  pricing: DeliveryPricing = siteConfig,
) {
  if (subtotal >= pricing.freeDeliveryMin) return 0;
  return zone === "inside"
    ? pricing.deliveryCharge.insideDhaka
    : pricing.deliveryCharge.outsideDhaka;
}

export const BD_PHONE = /^(?:\+?88)?01[3-9]\d{8}$/;
