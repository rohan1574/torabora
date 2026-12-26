"use client";

import Image from "next/image";
import Link from "next/link";
import { useStore } from "./StoreProvider";
import { ClockMarkIcon } from "./icons";

export function Logo({ light = false }: { light?: boolean }) {
  const { settings } = useStore();
  return (
    <Link href="/" className="flex shrink-0 items-center gap-2.5" aria-label={settings.name}>
      {settings.logo ? (
        <Image src={settings.logo} alt={settings.name} width={160} height={48} className="h-10 w-auto" priority />
      ) : (
        <>
          <span
            className={`grid h-10 w-10 place-items-center rounded-full shadow-sm ${
              light ? "bg-brand text-white" : "bg-ink text-[#e6c465]"
            }`}
          >
            <ClockMarkIcon className="h-5 w-5" />
          </span>
          <span className="leading-tight">
            <span className={`block text-lg font-bold tracking-tight ${light ? "text-white" : "text-ink"}`}>
              {settings.nameEn}
            </span>
            <span className={`block text-[11px] font-medium ${light ? "text-white/75" : "text-brand-dark"}`}>
              {settings.name}
            </span>
          </span>
        </>
      )}
    </Link>
  );
}
