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
      if (!res.ok) throw new Error(data.error ?? "লগইন করা যায়নি");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "লগইন করা যায়নি");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid min-h-screen place-items-center bg-[#f7f6f2] px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-stone-200 bg-white p-7 shadow-sm">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-full bg-ink text-[#e6c465]">
            <ClockMarkIcon className="h-6 w-6" />
          </span>
          <div>
            <h1 className="text-xl font-bold text-ink">Torabora অ্যাডমিন</h1>
            <p className="text-xs text-stone-500">ক্যাটাগরি, ঘড়ি, অর্ডার ও সেটিংস ম্যানেজমেন্ট</p>
          </div>
        </div>

        {!passwordConfigured ? (
          <div className="mt-6 space-y-2 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
            <p className="font-bold">⚠️ সেটআপ বাকি আছে</p>
            <p>
              Vercel (অথবা লোকাল <code>.env.local</code>) এ নিচের Environment Variable গুলো যোগ করে রিডিপ্লয় করুন:
            </p>
            <ul className="list-disc pl-5 font-mono text-xs">
              <li>NEXT_PUBLIC_SUPABASE_URL</li>
              <li>SUPABASE_SERVICE_ROLE_KEY</li>
              <li>ADMIN_PASSWORD</li>
            </ul>
            <p className="text-xs text-amber-900">
              বিস্তারিত নির্দেশনা <code>README.md</code> ও <code>supabase/schema.sql</code> ফাইলে আছে।
            </p>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            <label className="block">
              <span className="mb-1 block text-sm font-semibold text-stone-700">অ্যাডমিন পাসওয়ার্ড</span>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="পাসওয়ার্ড লিখুন"
                className="w-full rounded-md border border-stone-300 px-3 py-2.5 outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
              />
            </label>
            {error && <p className="rounded-md bg-red-50 p-2 text-sm text-red-700">{error}</p>}
            <button
              disabled={loading}
              className="w-full rounded-md bg-ink py-2.5 font-bold text-white transition hover:bg-brand-dark disabled:opacity-60"
            >
              {loading ? "চেক করা হচ্ছে…" : "লগইন করুন"}
            </button>
          </form>
        )}

        <div className="mt-6 text-center">
          <Link href="/" className="text-sm text-brand-dark hover:underline">
            ← ওয়েবসাইটে ফিরে যান
          </Link>
        </div>
      </div>
    </div>
  );
}
