"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ClockMarkIcon } from "@/components/icons";

export function AdminLogin({ passwordConfigured }: { passwordConfigured: boolean }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Login failed");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="admin-shell grid min-h-screen place-items-center px-4 py-10">
      <div className="admin-card w-full max-w-md rounded-2xl p-7 shadow-2xl">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-blue-600 text-white">
            <ClockMarkIcon className="h-6 w-6" />
          </span>
          <div>
            <h1 className="text-xl font-bold">Torabora Admin</h1>
            <p className="text-xs text-[var(--adm-muted)]">Manage orders, products, categories & marketing</p>
          </div>
        </div>

        {!passwordConfigured ? (
          <div className="mt-6 space-y-2 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-amber-200">
            <p className="font-bold">⚠️ Setup required</p>
            <p>Add these environment variables in Vercel (or local <code>.env.local</code>) and redeploy:</p>
            <ul className="list-disc pl-5 font-mono text-xs">
              <li>NEXT_PUBLIC_SUPABASE_URL</li>
              <li>SUPABASE_SERVICE_ROLE_KEY</li>
              <li>ADMIN_PASSWORD</li>
            </ul>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            <label className="block">
              <span className="mb-1 block text-xs font-semibold text-[var(--adm-muted)]">Admin Password</span>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
                className="admin-input"
              />
            </label>
            {error && <p className="rounded-lg bg-rose-500/15 p-2.5 text-sm text-rose-300">{error}</p>}
            <button
              disabled={loading}
              className="w-full rounded-lg bg-blue-600 py-2.5 text-sm font-bold text-white transition hover:bg-blue-500 disabled:opacity-60"
            >
              {loading ? "Signing in…" : "Sign In"}
            </button>
          </form>
        )}

        <div className="mt-6 text-center">
          <Link href="/" className="text-sm text-blue-400 hover:underline">
            ← Back to Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
