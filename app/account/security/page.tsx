"use client";

import { useState } from "react";
import { CheckCircle2, KeyRound, Lock, ShieldCheck } from "lucide-react";
import { AccountShell } from "@/components/account/AccountShell";

export default function AccountSecurityPage() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [status, setStatus] = useState<"idle" | "updated" | "mismatch">("idle");

  const handlePasswordUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword || newPassword.length < 6) {
      setStatus("mismatch");
      return;
    }
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setStatus("updated");
    setTimeout(() => setStatus("idle"), 2500);
  };

  return (
    <AccountShell
      title="Security Settings"
      subtitle="Update your password, review connected Google Login, and protect your account."
    >
      <div className="space-y-6">
        <form
          onSubmit={handlePasswordUpdate}
          className="rounded-3xl border border-[#EAEAEA] bg-white p-6 sm:p-8 space-y-4"
        >
          <div className="flex items-center justify-between border-b border-[#EAEAEA] pb-4">
            <h2 className="flex items-center gap-2 text-lg font-bold text-[#111111]">
              <KeyRound className="h-4 w-4" />
              Change Password
            </h2>
            {status === "updated" && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#F5B900] px-3 py-1 text-xs font-semibold text-[#111111]">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Password Updated
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-[#111111]">
                Current Password
              </label>
              <input
                required
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-4 text-sm focus:border-[#111111] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#111111]">
                New Password
              </label>
              <input
                required
                minLength={6}
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-4 text-sm focus:border-[#111111] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#111111]">
                Confirm New Password
              </label>
              <input
                required
                minLength={6}
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-4 text-sm focus:border-[#111111] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {status === "mismatch" && (
            <p className="text-xs text-red-600">
              Passwords must match and be at least 6 characters long.
            </p>
          )}

          <button
            type="submit"
            className="rounded-full bg-[#F5B900] px-6 py-2.5 text-sm font-semibold text-[#111111] transition hover:bg-[#E0A800]"
          >
            Update Password
          </button>
        </form>

        <div className="rounded-3xl border border-[#EAEAEA] bg-[#F7F7F5] p-6 sm:p-8">
          <h3 className="flex items-center gap-2 text-base font-bold text-[#111111]">
            <ShieldCheck className="h-4 w-4 text-[#F5B900]" />
            Connected Authentication Providers
          </h3>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex items-center justify-between rounded-2xl border border-[#EAEAEA] bg-white p-4">
              <div>
                <p className="text-sm font-semibold text-[#111111]">Google Sign-In</p>
                <p className="text-xs text-[#777777]">Firebase OAuth ready</p>
              </div>
              <span className="rounded-full bg-[#F7F7F5] border border-[#EAEAEA] px-3 py-1 font-mono text-[11px] font-semibold text-[#111111]">
                Supported
              </span>
            </div>
            <div className="flex items-center justify-between rounded-2xl border border-[#EAEAEA] bg-white p-4">
              <div>
                <p className="text-sm font-semibold text-[#111111]">Session Token</p>
                <p className="text-xs text-[#777777]">HTTP-only JWT protection</p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#111111] px-3 py-1 font-mono text-[11px] font-semibold text-white">
                <Lock className="h-3 w-3 text-[#F5B900]" />
                Active
              </span>
            </div>
          </div>
        </div>
      </div>
    </AccountShell>
  );
}
