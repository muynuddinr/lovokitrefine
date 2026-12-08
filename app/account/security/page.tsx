"use client";

import { useRouter } from "next/navigation";
import { CheckCircle2, LogOut, ShieldCheck } from "lucide-react";
import { AccountShell } from "@/components/account/AccountShell";
import { useCustomerAuth } from "@/components/auth/CustomerAuthProvider";

export default function AccountSecurityPage() {
  const router = useRouter();
  const { user, logout } = useCustomerAuth();

  const handleLogout = async () => {
    await logout();
    router.replace("/auth/signin");
  };

  return (
    <AccountShell
      title="Security Settings"
      subtitle="Inspect your verified Google OAuth connection, active session status, and secure sign-out."
    >
      <div className="space-y-6">
        <div className="rounded-3xl border border-[#EAEAEA] bg-white p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EAEAEA] pb-4">
            <h2 className="flex items-center gap-2 text-lg font-bold text-[#111111]">
              <ShieldCheck className="h-5 w-5 text-[#F5B900]" />
              Google OAuth &amp; Session Integrity
            </h2>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Active JWT Session
            </span>
          </div>

          <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 text-xs">
            <div className="rounded-2xl border border-[#EAEAEA] bg-[#F7F7F5] p-4">
              <dt className="font-mono uppercase text-[10px] text-[#777777]">
                Connected Google Account
              </dt>
              <dd className="mt-1 text-sm font-bold text-[#111111]">
                {user?.email || "-"}
              </dd>
            </div>
            <div className="rounded-2xl border border-[#EAEAEA] bg-[#F7F7F5] p-4">
              <dt className="font-mono uppercase text-[10px] text-[#777777]">
                Customer Record ID
              </dt>
              <dd className="mt-1 font-mono text-sm font-bold text-[#111111]">
                {user?.customer_number || "-"}
              </dd>
            </div>
            <div className="rounded-2xl border border-[#EAEAEA] bg-[#F7F7F5] p-4">
              <dt className="font-mono uppercase text-[10px] text-[#777777]">
                Authentication Method
              </dt>
              <dd className="mt-1 text-sm font-semibold text-[#111111]">
                Firebase Google OAuth ({user?.email_verified ? "Email Verified" : "Pending"})
              </dd>
            </div>
            <div className="rounded-2xl border border-[#EAEAEA] bg-[#F7F7F5] p-4">
              <dt className="font-mono uppercase text-[10px] text-[#777777]">
                Last Sign-In Activity
              </dt>
              <dd className="mt-1 font-mono text-sm font-semibold text-[#111111]">
                {user?.last_login_at
                  ? new Date(user.last_login_at).toLocaleString("en-IN")
                  : "Current session"}
              </dd>
            </div>
          </dl>

          <p className="text-xs leading-relaxed text-[#777777]">
            Your LOVOKIT account uses Google OAuth authentication with HTTP-only HMAC-SHA256 JWT
            cookies. Password recovery and 2-step verification are managed directly inside your
            Google Account security settings.
          </p>

          <div className="border-t border-[#EAEAEA] pt-5 flex justify-end">
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-full bg-[#111111] px-6 py-2.5 text-xs font-bold text-white transition hover:bg-[#333333]"
            >
              <LogOut className="h-3.5 w-3.5" />
              Secure Sign Out
            </button>
          </div>
        </div>
      </div>
    </AccountShell>
  );
}
