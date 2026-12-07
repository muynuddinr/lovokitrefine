"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Building2, Lock, Mail, User } from "lucide-react";

export default function SignUpPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [organization, setOrganization] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      localStorage.setItem(
        "lovokit_user_v1",
        JSON.stringify({
          name,
          email,
          organization: organization || "Independent Lab",
          gstin: "",
        })
      );
    } catch {
      // Ignore storage error
    }
    router.push("/account");
  };

  return (
    <div className="bg-[#F7F7F5] py-12 lg:py-20">
      <div className="container-shell max-w-xl">
        <div className="rounded-3xl border border-[#EAEAEA] bg-white p-7 sm:p-10">
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#777777]">
            New Customer Account
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#111111] sm:text-3xl">
            Create Your LOVOKIT Account
          </h1>
          <p className="mt-1.5 text-sm text-[#777777]">
            Already registered?{" "}
            <Link href="/auth/signin" className="font-semibold text-[#111111] underline">
              Sign in here
            </Link>
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#111111]">
                Full Name *
              </label>
              <div className="relative mt-1.5">
                <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777777]" />
                <input
                  required
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Arvind Kulkarni"
                  className="h-11 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] pl-10 pr-4 text-sm focus:border-[#111111] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#111111]">
                Work / Academic Email *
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

            <div>
              <label className="block text-xs font-semibold text-[#111111]">
                Company / Institution (Optional)
              </label>
              <div className="relative mt-1.5">
                <Building2 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777777]" />
                <input
                  type="text"
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                  placeholder="Company or University name"
                  className="h-11 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] pl-10 pr-4 text-sm focus:border-[#111111] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#111111]">
                Password *
              </label>
              <div className="relative mt-1.5">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777777]" />
                <input
                  required
                  minLength={6}
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="h-11 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] pl-10 pr-4 text-sm focus:border-[#111111] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              className="mt-2 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#F5B900] px-6 text-sm font-semibold text-[#111111] transition hover:bg-[#E0A800]"
            >
              Create Account
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
