"use client";

import { useRouter } from "next/navigation";
import { cart } from "@/lib/cart-store";

type Props = {
  slug: string;
  qty?: number;
  disabled?: boolean;
  variant?: "add" | "buy";
  className?: string;
  children?: React.ReactNode;
};

export function AddToCartButton({ slug, qty = 1, disabled, variant = "add", className = "", children }: Props) {
  const router = useRouter();
  const base =
    variant === "buy"
      ? "bg-ink text-white hover:bg-brand-dark"
      : "border border-brand text-brand-dark hover:bg-brand hover:text-white";
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => {
        cart.add(slug, qty, { openDrawer: variant !== "buy" });
        if (variant === "buy") router.push("/checkout");
      }}
      className={`rounded-md px-3 py-2 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:border-stone-300 disabled:bg-stone-200 disabled:text-stone-500 ${base} ${className}`}
    >
      {children ?? (variant === "buy" ? "অর্ডার করুন" : "কার্টে যোগ করুন")}
    </button>
  );
}
