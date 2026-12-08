"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, Loader2, ShieldCheck } from "lucide-react";
import { useCustomerAuth } from "@/components/auth/CustomerAuthProvider";

function getSafeNext(raw: string | null): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) return "/account";
  return raw;
}

function SignInInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextUrl = getSafeNext(searchParams.get("next"));

  const { user, loading: sessionLoading, loginWithGoogle } = useCustomerAuth();
  const [remember, setRemember] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!sessionLoading && user) {
      router.replace(nextUrl);
    }
  }, [sessionLoading, user, router, nextUrl]);

  const handleGoogleSignIn = async () => {
    if (busy) return;
    setError("");
    setBusy(true);
    const result = await loginWithGoogle(remember);
    setBusy(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    if (result.user) {
      router.replace(nextUrl);
    }
  };

  return (
    <div className="bg-[#F7F7F5] py-12 lg:py-20">
      <div className="container-shell max-w-5xl">
        <div className="grid grid-cols-1 overflow-hidden rounded-3xl border border-[#EAEAEA] bg-white lg:grid-cols-12">
          {/* Left Visual Panel */}
          <div className="relative hidden bg-[#111111] p-10 text-white lg:col-span-5 lg:flex lg:flex-col lg:justify-between">
            <div>
              <span className="inline-block rounded-full bg-[#F5B900] px-3 py-1 font-mono text-[11px] font-bold text-[#111111]">
                CUSTOMER PORTAL
              </span>
              <h2 className="mt-5 text-2xl font-bold leading-snug">
                Manage orders, GST invoices, saved addresses &amp; lab wishlists.
              </h2>
              <p className="mt-3 text-xs leading-relaxed text-white/75">
                Sign in securely with Google to synchronize your LOVOKIT procurement history,
                saved instruments, and active shopping cart across sessions.
              </p>
            </div>
            <div className="relative mt-8 aspect-[16/10] overflow-hidden rounded-2xl border border-white/10">
              <Image
                src="/images/hero-bench.jpg"
                alt="LOVOKIT instrumentation bench"
                fill
                sizes="360px"
                className="object-cover"
              />
            </div>
          </div>

          {/* Right Google OAuth Panel */}
          <div className="flex flex-col justify-center p-7 sm:p-10 lg:col-span-7 lg:p-12">
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#777777]">
              Google OAuth · Production Account
            </p>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#111111] sm:text-3xl">
              Sign In to LOVOKIT
            </h1>
            <p className="mt-2 text-sm text-[#777777]">
              Existing and new buyers authenticate with Google. Your customer profile, saved
              cart, and orders connect automatically.
            </p>

            {error && (
              <div className="mt-5 flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                {error}
              </div>
            )}

            <button
              type="button"
              disabled={busy || sessionLoading}
              onClick={handleGoogleSignIn}
              className="mt-6 flex h-12 w-full items-center justify-center gap-3 rounded-full bg-[#F5B900] px-5 text-sm font-bold text-[#111111] transition hover:bg-[#e3ab00] disabled:opacity-60"
            >
              {busy ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.24a7.18 7.18 0 0 1 0-4.48V6.62H1.29a11.98 11.98 0 0 0 0 10.76l3.99-3.14Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14C6.23 6.91 8.88 4.75 12 4.75Z"
                  />
                </svg>
              )}
              {busy ? "Connecting to Google..." : "Continue with Google"}
            </button>

            <label className="mt-4 flex items-center gap-2 text-xs text-[#777777]">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
              />
              <span>Keep me signed in on this browser (14-day HTTP-only session)</span>
            </label>

            <div className="mt-7 space-y-2.5 rounded-2xl border border-[#EAEAEA] bg-[#F7F7F5] p-4 text-xs text-[#444444]">
              <div className="flex items-center gap-2 font-semibold text-[#111111]">
                <ShieldCheck className="h-4 w-4 text-[#111111]" />
                Zero-Duplication Account Linking
              </div>
              <p className="text-[11px] leading-relaxed text-[#777777]">
                If you previously ordered or registered on lovokit.com with this Google email, your
                existing <span className="font-mono text-[#111111]">LKCN</span> customer ID, saved
                addresses, GSTIN, and orders remain intact.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] font-semibold text-[#111111]">
                <span className="inline-flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  Firebase OAuth Verified
                </span>
                <span className="inline-flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  Encrypted Session Cookie
                </span>
              </div>
            </div>

            <p className="mt-6 text-center text-xs text-[#777777]">
              Store Administrator?{" "}
              <Link href="/admin/login" className="font-semibold text-[#111111] underline">
                Open Admin Sign-In
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function SignInPage() {
  return (
    <Suspense
      fallback={
        <div className="bg-[#F7F7F5] py-20 text-center text-sm text-[#777777]">
          Loading sign-in...
        </div>
      }
    >
      <SignInInner />
    </Suspense>
  );
}
