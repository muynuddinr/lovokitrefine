"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Lock, Mail, ShieldCheck } from "lucide-react";

export default function SignInPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      localStorage.setItem(
        "lovokit_user_v1",
        JSON.stringify({
          name: email.split("@")[0] || "Engineering Buyer",
          email,
          organization: "Apex Power & R&D Labs",
          gstin: "27AABCU9603R1ZM",
        })
      );
    } catch {
      // Ignore storage error
    }
    router.push("/account");
  };

  const handleGoogleSignIn = () => {
    try {
      localStorage.setItem(
        "lovokit_user_v1",
        JSON.stringify({
          name: "Arvind Kulkarni",
          email: "arvind.kulkarni@lovokit-demo.in",
          organization: "Apex Power & R&D Labs",
          gstin: "27AABCU9603R1ZM",
        })
      );
    } catch {
      // Ignore storage error
    }
    router.push("/account");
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
                Access your corporate or academic procurement history and live shipment
                tracking from one unified account.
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

          {/* Right Form */}
          <div className="p-7 sm:p-10 lg:col-span-7 lg:p-12">
            <h1 className="text-2xl font-bold tracking-tight text-[#111111] sm:text-3xl">
              Sign In to LOVOKIT
            </h1>
            <p className="mt-1.5 text-sm text-[#777777]">
              New to LOVOKIT?{" "}
              <Link
                href="/auth/signup"
                className="font-semibold text-[#111111] underline"
              >
                Create an account
              </Link>
            </p>

            <button
              type="button"
              onClick={handleGoogleSignIn}
              className="mt-6 flex h-12 w-full items-center justify-center gap-3 rounded-full border border-[#EAEAEA] bg-[#F7F7F5] px-5 text-sm font-semibold text-[#111111] transition hover:border-[#111111] hover:bg-white"
            >
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white font-mono text-xs font-bold border border-[#EAEAEA]">
                G
              </span>
              Continue with Google
            </button>

            <div className="my-6 flex items-center gap-3 text-xs text-[#777777]">
              <span className="h-px flex-1 bg-[#EAEAEA]" />
              <span>or sign in with email</span>
              <span className="h-px flex-1 bg-[#EAEAEA]" />
            </div>

            <form onSubmit={handleSignIn} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#111111]">
                  Email Address
                </label>
                <div className="relative mt-1.5">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777777]" />
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="engineer@company.com"
                    className="h-11 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] pl-10 pr-4 text-sm focus:border-[#111111] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-semibold text-[#111111]">
                    Password
                  </label>
                  <Link
                    href="/auth/forgot-password"
                    className="text-xs font-medium text-[#777777] hover:text-[#111111]"
                  >
                    Forgot password?
                  </Link>
                </div>
                <div className="relative mt-1.5">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777777]" />
                  <input
                    required
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="h-11 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] pl-10 pr-4 text-sm focus:border-[#111111] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="mt-2 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#F5B900] px-6 text-sm font-semibold text-[#111111] transition hover:bg-[#E0A800]"
              >
                {loading ? "Signing In..." : "Sign In"}
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            <div className="mt-6 flex items-center gap-2 text-xs text-[#777777]">
              <ShieldCheck className="h-4 w-4 text-[#111111]" />
              <span>Protected session ready for Firebase Google Auth &amp; JWT</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
