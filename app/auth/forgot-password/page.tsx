"use client";

import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";

export default function ForgotPasswordPage() {
  return (
    <div className="bg-[#F7F7F5] py-14 lg:py-24">
      <div className="container-shell max-w-md">
        <div className="rounded-3xl border border-[#EAEAEA] bg-white p-7 sm:p-9 text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F5B900] text-[#111111]">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold text-[#111111]">
            Google Account Security
          </h1>
          <p className="text-sm text-[#777777]">
            LOVOKIT customer accounts sign in directly via Google OAuth—no separate password
            reset is required. Use{" "}
            <span className="font-semibold text-[#111111]">Continue with Google</span> to
            access your orders and profile immediately.
          </p>
          <div className="pt-2">
            <Link
              href="/auth/signin"
              className="inline-flex h-11 items-center gap-2 rounded-full bg-[#F5B900] px-6 text-sm font-bold text-[#111111] hover:bg-[#e3ab00]"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Google Sign-In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
