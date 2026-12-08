"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AlertTriangle, Loader2, ShieldCheck } from "lucide-react";
import { useCustomerAuth } from "@/components/auth/CustomerAuthProvider";

export default function SignUpPage() {
  const router = useRouter();
  const { user, loading: sessionLoading, loginWithGoogle } = useCustomerAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!sessionLoading && user) {
      router.replace("/account");
    }
  }, [sessionLoading, user, router]);

  const handleGoogleRegister = async () => {
    if (busy) return;
    setError("");
    setBusy(true);
    const res = await loginWithGoogle(true);
    setBusy(false);
    if (res.error) {
      setError(res.error);
      return;
    }
    if (res.user) {
      router.replace("/account");
    }
  };

  return (
    <div className="bg-[#F7F7F5] py-12 lg:py-20">
      <div className="container-shell max-w-xl">
        <div className="rounded-3xl border border-[#EAEAEA] bg-white p-7 sm:p-10">
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#777777]">
            New Customer Account
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#111111] sm:text-3xl">
            Register with Google
          </h1>
          <p className="mt-2 text-sm text-[#777777]">
            Create your verified LOVOKIT procurement account in one step using Google. After
            signing in, you can add your GSTIN, company name, and delivery addresses in My
            Profile.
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
            onClick={handleGoogleRegister}
            className="mt-6 flex h-12 w-full items-center justify-center gap-3 rounded-full bg-[#F5B900] px-5 text-sm font-bold text-[#111111] transition hover:bg-[#e3ab00] disabled:opacity-60"
          >
            {busy ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <ShieldCheck className="h-4 w-4" />
            )}
            {busy ? "Creating Account..." : "Continue with Google to Register"}
          </button>

          <p className="mt-6 text-center text-xs text-[#777777]">
            Already have a LOVOKIT account?{" "}
            <Link href="/auth/signin" className="font-semibold text-[#111111] underline">
              Sign in here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
