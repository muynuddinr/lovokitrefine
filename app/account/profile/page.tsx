"use client";

import { useState } from "react";
import { CheckCircle2, Mail, Phone, Building2 } from "lucide-react";
import { AccountShell } from "@/components/account/AccountShell";

interface ProfileData {
  name: string;
  email: string;
  phone: string;
  organization: string;
  gstin: string;
  avatarColor: string;
}

const AVATAR_THEMES = ["#111111", "#262626", "#3f3f46", "#1e293b"];

function readStoredProfile(): ProfileData {
  const defaults: ProfileData = {
    name: "Arvind Kulkarni",
    email: "arvind.kulkarni@apexpower.in",
    phone: "+91 98220 45190",
    organization: "Apex Power & R&D Labs Pvt. Ltd.",
    gstin: "27AABCU9603R1ZM",
    avatarColor: "#111111",
  };
  if (typeof window === "undefined") return defaults;
  try {
    const raw = window.localStorage.getItem("lovokit_user_v1");
    if (!raw) return defaults;
    return { ...defaults, ...JSON.parse(raw) };
  } catch {
    return defaults;
  }
}

export default function AccountProfilePage() {
  const [profile, setProfile] = useState<ProfileData>(readStoredProfile);
  const [editing, setEditing] = useState(true);
  const [saved, setSaved] = useState(false);

  const initials = profile.name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      window.localStorage.setItem("lovokit_user_v1", JSON.stringify(profile));
    } catch {
      // Ignore storage error
    }
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <AccountShell
      title="My Profile"
      subtitle="Update your profile photo badge, personal contact info, and B2B GST details."
    >
      <form
        onSubmit={handleSave}
        className="rounded-3xl border border-[#EAEAEA] bg-white p-6 sm:p-8 space-y-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EAEAEA] pb-6">
          <div className="flex items-center gap-4">
            <div
              style={{ backgroundColor: profile.avatarColor }}
              className="flex h-16 w-16 items-center justify-center rounded-full font-mono text-lg font-bold text-[#F5B900]"
            >
              {initials || "LK"}
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#111111]">{profile.name}</h2>
              <p className="text-xs text-[#777777]">{profile.email}</p>
              <div className="mt-2 flex items-center gap-1.5">
                {AVATAR_THEMES.map((color) => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setProfile({ ...profile, avatarColor: color })}
                    style={{ backgroundColor: color }}
                    className={`h-4 w-4 rounded-full border ${
                      profile.avatarColor === color
                        ? "ring-2 ring-[#F5B900]"
                        : "border-[#EAEAEA]"
                    }`}
                    aria-label="Choose avatar badge color"
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {saved && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F5B900] px-3 py-1 text-xs font-semibold text-[#111111]">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Saved
              </span>
            )}
            <button
              type="button"
              onClick={() => setEditing((v) => !v)}
              className="rounded-full border border-[#EAEAEA] px-4 py-2 text-xs font-semibold text-[#111111] hover:border-[#111111]"
            >
              {editing ? "Lock Fields" : "Edit Profile"}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-[#111111]">Full Name</label>
            <input
              type="text"
              disabled={!editing}
              value={profile.name}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              className="mt-1.5 h-11 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-4 text-sm disabled:opacity-60 focus:border-[#111111] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#111111]">
              Email Address
            </label>
            <div className="relative mt-1.5">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777777]" />
              <input
                type="email"
                disabled={!editing}
                value={profile.email}
                onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                className="h-11 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] pl-10 pr-4 text-sm disabled:opacity-60 focus:border-[#111111] focus:bg-white focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#111111]">
              Phone Number
            </label>
            <div className="relative mt-1.5">
              <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777777]" />
              <input
                type="tel"
                disabled={!editing}
                value={profile.phone}
                onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                className="h-11 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] pl-10 pr-4 text-sm disabled:opacity-60 focus:border-[#111111] focus:bg-white focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#111111]">
              Company / Institution
            </label>
            <div className="relative mt-1.5">
              <Building2 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777777]" />
              <input
                type="text"
                disabled={!editing}
                value={profile.organization}
                onChange={(e) => setProfile({ ...profile, organization: e.target.value })}
                className="h-11 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] pl-10 pr-4 text-sm disabled:opacity-60 focus:border-[#111111] focus:bg-white focus:outline-none"
              />
            </div>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-[#111111]">
              GSTIN for B2B Tax Invoices
            </label>
            <input
              type="text"
              maxLength={15}
              disabled={!editing}
              value={profile.gstin}
              onChange={(e) =>
                setProfile({ ...profile, gstin: e.target.value.toUpperCase() })
              }
              className="mt-1.5 h-11 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-4 font-mono text-sm uppercase disabled:opacity-60 focus:border-[#111111] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <button
          type="submit"
          className="rounded-full bg-[#F5B900] px-7 py-3 text-sm font-semibold text-[#111111] transition hover:bg-[#E0A800]"
        >
          Save Profile Changes
        </button>
      </form>
    </AccountShell>
  );
}
