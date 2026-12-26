import type { Metadata } from "next";
import { Hind_Siliguri } from "next/font/google";
import { getSiteSettings } from "@/lib/store";
import "./globals.css";

const bangla = Hind_Siliguri({
  variable: "--font-bangla",
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return {
    title: {
      default: `${settings.nameEn} (${settings.name}) | ${settings.tagline}`,
      template: `%s | ${settings.nameEn}`,
    },
    description: settings.description,
  };
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="bn" className={`${bangla.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">{children}</body>
    </html>
  );
}
