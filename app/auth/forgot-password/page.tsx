"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, CheckCircle2, Mail } from "lucide-react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  return (
    <div className="bg-[#F7F7F5] py-14 lg:py-24">
      <div className="container-shell max-w-md">
        <div className="rounded-3xl border border-[#EAEAEA] bg-white p-7 sm:p-9">
          {sent ? (
            <div className="text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F5B900] text-[#111111]">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h1 className="mt-4 text-xl font-bold text-[#111111]">
                Reset Link Dispatched
              </h1>
              <p className="mt-2 text-sm text-[#777777]">
                If an account exists for <span className="font-semibold text-[#111111]">{email}</span>,
                you will receive password reset instructions shortly.
              </p>
              <Link
                href="/auth/signin"
                className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-[#111111] underline"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Sign In
              </Link>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSent(true);
              }}
              className="space-y-4"
            >
              <h1 className="text-2xl font-bold text-[#111111]">Forgot Password</h1>
              <p className="text-sm text-[#777777]">
                Enter your account email and we&apos;ll send a secure reset link.
              </p>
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
                    placeholder="you@organization.com"
                    className="h-11 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] pl-10 pr-4 text-sm focus:border-[#111111] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="h-11 w-full rounded-full bg-[#F5B900] text-sm font-semibold text-[#111111] transition hover:bg-[#E0A800]"
              >
                Send Reset Link
              </button>
              <div className="pt-2 text-center">
                <Link
                  href="/auth/signin"
                  className="text-xs font-medium text-[#777777] hover:text-[#111111]"
                >
                  Return to Sign In
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
