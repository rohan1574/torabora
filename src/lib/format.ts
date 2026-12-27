export function toBnDigits(input: string | number): string {
  return String(input);
}

export function formatPrice(amount: number): string {
  return "৳ " + Math.round(amount).toLocaleString("en-IN");
}

export function discountPercent(price: number, oldPrice?: number): number {
  if (!oldPrice || oldPrice <= price) return 0;
  return Math.round(((oldPrice - price) / oldPrice) * 100);
}
