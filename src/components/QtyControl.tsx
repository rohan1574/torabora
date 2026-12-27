"use client";

export function QtyControl({
  value,
  onChange,
  size = "sm",
}: {
  value: number;
  onChange: (n: number) => void;
  size?: "sm" | "lg";
}) {
  const btn = size === "lg" ? "h-11 w-11 text-xl" : "h-8 w-8";
  return (
    <div className="inline-flex items-center overflow-hidden rounded-md border border-stone-300 bg-white">
      <button type="button" className={`${btn} hover:bg-stone-100`} onClick={() => onChange(value - 1)} aria-label="Decrease quantity">
        −
      </button>
      <span className={`${size === "lg" ? "w-12 text-lg" : "w-8"} text-center font-semibold`}>{value}</span>
      <button type="button" className={`${btn} hover:bg-stone-100`} onClick={() => onChange(value + 1)} aria-label="Increase quantity">
        +
      </button>
    </div>
  );
}
