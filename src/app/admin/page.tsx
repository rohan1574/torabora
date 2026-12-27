import type { Metadata } from "next";
import { Suspense } from "react";
import { isAdminAuthenticated, isAdminPasswordConfigured } from "@/lib/admin-auth";
import { getLiveSiteSettings } from "@/lib/store";
import { isSupabaseConfigured } from "@/lib/supabase";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { AdminLogin } from "@/components/admin/AdminLogin";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  robots: { index: false, follow: false },
};

async function AdminGate() {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return <AdminLogin passwordConfigured={isAdminPasswordConfigured()} />;
  }
  const settings = await getLiveSiteSettings();
  return <AdminDashboard dbConfigured={isSupabaseConfigured()} initialSettings={settings} />;
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="grid min-h-screen place-items-center bg-[#111113] text-sm text-zinc-400">
          Loading admin dashboard…
        </div>
      }
    >
      <AdminGate />
    </Suspense>
  );
}
