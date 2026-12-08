"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { ArrowRight, Lock, Mail, ShieldCheck } from "lucide-react";

function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "/admin";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Authentication failed. Check your credentials.");
        setLoading(false);
        return;
      }

      const target = nextPath.startsWith("/admin") ? nextPath : "/admin";
      router.push(target);
      router.refresh();
    } catch {
      setError("Network error while verifying session. Please retry.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F7F5] flex flex-col justify-center py-12 px-4 sm:px-6">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-7 flex flex-col items-center text-center">
          <Link href="/" aria-label="LOVOKIT Storefront">
            <Image
              src="/logo.png"
              alt="LOVOKIT"
              width={164}
              height={44}
              className="h-9 w-auto object-contain"
              priority
            />
          </Link>
          <span className="mt-3 rounded-full bg-[#111111] px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-[#F5B900]">
            Admin Console Access
          </span>
        </div>

        <div className="rounded-3xl border border-[#EAEAEA] bg-white p-7 sm:p-9 shadow-[0_20px_50px_rgba(17,17,17,0.06)]">
          <h1 className="text-2xl font-bold tracking-tight text-[#111111]">
            Administrator Sign In
          </h1>
          <p className="mt-1.5 text-xs leading-relaxed text-[#777777]">
            Protected access for catalogue operations, product importing, order
            fulfillment, and store administration.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#111111]">
                Admin Email
              </label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777777]" />
                <input
                  required
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter administrator email"
                  className="h-11 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] pl-10 pr-4 text-sm text-[#111111] focus:border-[#111111] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#111111]">
                Password
              </label>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777777]" />
                <input
                  required
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="h-11 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] pl-10 pr-4 text-sm text-[#111111] focus:border-[#111111] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="mt-2 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#F5B900] px-6 text-sm font-semibold text-[#111111] transition hover:bg-[#E0A800] disabled:opacity-60"
            >
              {loading ? "Verifying Session..." : "Sign In to Admin Panel"}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="mt-6 flex items-center justify-between border-t border-[#EAEAEA] pt-4 text-[11px] text-[#777777]">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-[#111111]" />
              HTTP-only JWT Protected
            </span>
            <Link href="/" className="font-semibold text-[#111111] hover:underline">
              ← Back to Storefront
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F7F7F5] flex items-center justify-center text-xs text-[#777777]">
          Loading login...
        </div>
      }
    >
      <AdminLoginForm />
    </Suspense>
  );
}
