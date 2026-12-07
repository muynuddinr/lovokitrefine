"use client";

import Link from "next/link";
import { useState } from "react";
import { CheckCircle2, Lock } from "lucide-react";

export default function ResetPasswordPage() {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [done, setDone] = useState(false);

  return (
    <div className="bg-[#F7F7F5] py-14 lg:py-24">
      <div className="container-shell max-w-md">
        <div className="rounded-3xl border border-[#EAEAEA] bg-white p-7 sm:p-9">
          {done ? (
            <div className="text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F5B900] text-[#111111]">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h1 className="mt-4 text-xl font-bold text-[#111111]">Password Updated</h1>
              <p className="mt-2 text-sm text-[#777777]">
                Your password has been updated. You can now sign in to your LOVOKIT account.
              </p>
              <Link
                href="/auth/signin"
                className="mt-6 inline-flex h-11 items-center rounded-full bg-[#F5B900] px-6 text-sm font-semibold text-[#111111]"
              >
                Go to Sign In
              </Link>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (password === confirm && password.length >= 6) {
                  setDone(true);
                }
              }}
              className="space-y-4"
            >
              <h1 className="text-2xl font-bold text-[#111111]">Reset Password</h1>
              <p className="text-sm text-[#777777]">
                Choose a new password for your LOVOKIT account.
              </p>
              <div>
                <label className="block text-xs font-semibold text-[#111111]">
                  New Password
                </label>
                <div className="relative mt-1.5">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777777]" />
                  <input
                    required
                    minLength={6}
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="h-11 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] pl-10 pr-4 text-sm focus:border-[#111111] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#111111]">
                  Confirm New Password
                </label>
                <div className="relative mt-1.5">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777777]" />
                  <input
                    required
                    minLength={6}
                    type="password"
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                    className="h-11 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] pl-10 pr-4 text-sm focus:border-[#111111] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="h-11 w-full rounded-full bg-[#F5B900] text-sm font-semibold text-[#111111] transition hover:bg-[#E0A800]"
              >
                Update Password
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
