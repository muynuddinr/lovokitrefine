"use client";

import { useState } from "react";
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Loader2,
  Mail,
  Phone,
} from "lucide-react";
import { AccountShell } from "@/components/account/AccountShell";
import { useCustomerAuth } from "@/components/auth/CustomerAuthProvider";

export default function AccountProfilePage() {
  const { user, refreshUser } = useCustomerAuth();

  const [fullNameDraft, setFullNameDraft] = useState<string | null>(null);
  const [phoneDraft, setPhoneDraft] = useState<string | null>(null);
  const [companyDraft, setCompanyDraft] = useState<string | null>(null);
  const [gstDraft, setGstDraft] = useState<string | null>(null);
  const [addr1Draft, setAddr1Draft] = useState<string | null>(null);
  const [addr2Draft, setAddr2Draft] = useState<string | null>(null);
  const [cityDraft, setCityDraft] = useState<string | null>(null);
  const [stateDraft, setStateDraft] = useState<string | null>(null);
  const [pinDraft, setPinDraft] = useState<string | null>(null);

  const fullName = fullNameDraft ?? user?.full_name ?? "";
  const phoneNumber = phoneDraft ?? user?.phone_number ?? "";
  const companyName = companyDraft ?? user?.company_name ?? "";
  const gstNumber = gstDraft ?? user?.gst_number ?? "";
  const addressLine1 = addr1Draft ?? user?.address_line_1 ?? "";
  const addressLine2 = addr2Draft ?? user?.address_line_2 ?? "";
  const city = cityDraft ?? user?.city ?? "";
  const stateName = stateDraft ?? user?.state ?? "";
  const pincode = pinDraft ?? user?.pincode ?? "";

  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    setError("");
    try {
      const res = await fetch("/api/account/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName,
          phone_number: phoneNumber || null,
          company_name: companyName || null,
          gst_number: gstNumber || null,
          address_line_1: addressLine1 || null,
          address_line_2: addressLine2 || null,
          city: city || null,
          state: stateName || null,
          pincode: pincode || null,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Could not update profile.");
      } else {
        await refreshUser();
        setSaved(true);
      }
    } catch {
      setError("Network error while saving profile.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AccountShell
      title="My Profile"
      subtitle="Update your verified contact details, GSTIN, and default shipping address."
    >
      <form
        onSubmit={handleSave}
        className="rounded-3xl border border-[#EAEAEA] bg-white p-6 sm:p-8 space-y-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EAEAEA] pb-5">
          <div>
            <h2 className="text-lg font-bold text-[#111111]">
              {user?.full_name || "Customer Profile"}
            </h2>
            <p className="text-xs text-[#777777]">
              {user?.email || ""} · ID: {user?.customer_number || "-"}
            </p>
          </div>
          {saved && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F5B900] px-3.5 py-1 text-xs font-bold text-[#111111]">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Saved to Supabase
            </span>
          )}
        </div>

        {error && (
          <div className="flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-[#111111]">
              Full Name *
            </label>
            <input
              required
              type="text"
              value={fullName}
              onChange={(e) => setFullNameDraft(e.target.value)}
              className="mt-1.5 h-11 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-4 text-sm focus:border-[#111111] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#111111]">
              Google Account Email (Locked)
            </label>
            <div className="relative mt-1.5">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777777]" />
              <input
                type="email"
                disabled
                value={user?.email || ""}
                className="h-11 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] pl-10 pr-4 text-sm opacity-60"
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
                value={phoneNumber}
                onChange={(e) => setPhoneDraft(e.target.value)}
                placeholder="+91 98XXXXXXXX"
                className="h-11 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] pl-10 pr-4 text-sm focus:border-[#111111] focus:bg-white focus:outline-none"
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
                value={companyName}
                onChange={(e) => setCompanyDraft(e.target.value)}
                className="h-11 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] pl-10 pr-4 text-sm focus:border-[#111111] focus:bg-white focus:outline-none"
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
              value={gstNumber}
              onChange={(e) => setGstDraft(e.target.value.toUpperCase())}
              placeholder="27AABCU9603R1ZM"
              className="mt-1.5 h-11 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-4 font-mono text-sm uppercase focus:border-[#111111] focus:bg-white focus:outline-none"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-[#111111]">
              Street Address Line 1
            </label>
            <input
              type="text"
              value={addressLine1}
              onChange={(e) => setAddr1Draft(e.target.value)}
              className="mt-1.5 h-11 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-4 text-sm focus:border-[#111111] focus:bg-white focus:outline-none"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-[#111111]">
              Address Line 2 (Optional)
            </label>
            <input
              type="text"
              value={addressLine2}
              onChange={(e) => setAddr2Draft(e.target.value)}
              className="mt-1.5 h-11 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-4 text-sm focus:border-[#111111] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#111111]">
              City
            </label>
            <input
              type="text"
              value={city}
              onChange={(e) => setCityDraft(e.target.value)}
              className="mt-1.5 h-11 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-4 text-sm focus:border-[#111111] focus:bg-white focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#111111]">
                State
              </label>
              <input
                type="text"
                value={stateName}
                onChange={(e) => setStateDraft(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-4 text-sm focus:border-[#111111] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#111111]">
                PIN Code
              </label>
              <input
                type="text"
                maxLength={10}
                value={pincode}
                onChange={(e) => setPinDraft(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-4 font-mono text-sm focus:border-[#111111] focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-full bg-[#F5B900] px-7 py-3 text-sm font-bold text-[#111111] transition hover:bg-[#E0A800] disabled:opacity-60"
        >
          {saving && <Loader2 className="h-4 w-4 animate-spin" />}
          {saving ? "Saving..." : "Save Profile Changes"}
        </button>
      </form>
    </AccountShell>
  );
}
