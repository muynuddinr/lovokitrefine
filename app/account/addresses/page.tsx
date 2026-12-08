"use client";

import { useState } from "react";
import { AlertTriangle, CheckCircle2, Loader2, MapPin } from "lucide-react";
import { AccountShell } from "@/components/account/AccountShell";
import { useCustomerAuth } from "@/components/auth/CustomerAuthProvider";

export default function SavedAddressesPage() {
  const { user, refreshUser } = useCustomerAuth();

  const [addr1Draft, setAddr1Draft] = useState<string | null>(null);
  const [addr2Draft, setAddr2Draft] = useState<string | null>(null);
  const [addr3Draft, setAddr3Draft] = useState<string | null>(null);
  const [cityDraft, setCityDraft] = useState<string | null>(null);
  const [stateDraft, setStateDraft] = useState<string | null>(null);
  const [countryDraft, setCountryDraft] = useState<string | null>(null);
  const [pinDraft, setPinDraft] = useState<string | null>(null);
  const [phoneDraft, setPhoneDraft] = useState<string | null>(null);

  const addressLine1 = addr1Draft ?? user?.address_line_1 ?? "";
  const addressLine2 = addr2Draft ?? user?.address_line_2 ?? "";
  const addressLine3 = addr3Draft ?? user?.address_line_3 ?? "";
  const city = cityDraft ?? user?.city ?? "";
  const stateName = stateDraft ?? user?.state ?? "";
  const country = countryDraft ?? user?.country ?? "India";
  const pincode = pinDraft ?? user?.pincode ?? "";
  const phone = phoneDraft ?? user?.phone_number ?? "";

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
          address_line_1: addressLine1 || null,
          address_line_2: addressLine2 || null,
          address_line_3: addressLine3 || null,
          city: city || null,
          state: stateName || null,
          country: country || "India",
          pincode: pincode || null,
          phone_number: phone || null,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Could not update address in Supabase.");
      } else {
        await refreshUser();
        setSaved(true);
      }
    } catch {
      setError("Network error updating shipping address.");
    } finally {
      setSaving(false);
    }
  };

  const formattedSummary = [
    addressLine1,
    addressLine2,
    addressLine3,
    city,
    stateName,
    pincode,
    country,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <AccountShell
      title="Saved Addresses"
      subtitle="Manage your primary shipping dock and GST billing address synced with Supabase."
    >
      <div className="space-y-6">
        <div className="rounded-3xl border border-[#EAEAEA] bg-[#F7F7F5] p-6">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#EAEAEA] bg-white">
              <MapPin className="h-4 w-4 text-[#111111]" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm font-bold text-[#111111]">
                  Default Shipping &amp; Receiving Address
                </p>
                <span className="rounded-full bg-[#F5B900] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#111111]">
                  Primary
                </span>
              </div>
              <p className="mt-1 text-xs text-[#777777]">
                {formattedSummary ||
                  "No shipping address saved yet. Complete the form below."}
              </p>
              {phone && (
                <p className="mt-1 font-mono text-xs text-[#111111]">
                  Contact: {phone}
                </p>
              )}
            </div>
          </div>
        </div>

        <form
          onSubmit={handleSave}
          className="rounded-3xl border border-[#EAEAEA] bg-white p-6 sm:p-8 space-y-5"
        >
          <div className="flex items-center justify-between border-b border-[#EAEAEA] pb-4">
            <h2 className="text-base font-bold text-[#111111]">
              Edit Delivery Address
            </h2>
            {saved && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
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
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#111111]">
                Street Address / Lab Building / Plot *
              </label>
              <input
                required
                type="text"
                value={addressLine1}
                onChange={(e) => setAddr1Draft(e.target.value)}
                placeholder="Plot / Building / Industrial Estate"
                className="mt-1.5 h-11 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-4 text-sm focus:border-[#111111] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#111111]">
                Address Line 2 (Optional)
              </label>
              <input
                type="text"
                value={addressLine2}
                onChange={(e) => setAddr2Draft(e.target.value)}
                placeholder="Floor / Wing / Department"
                className="mt-1.5 h-11 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-4 text-sm focus:border-[#111111] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#111111]">
                Landmark / Line 3 (Optional)
              </label>
              <input
                type="text"
                value={addressLine3}
                onChange={(e) => setAddr3Draft(e.target.value)}
                placeholder="Near Industrial Area / Park"
                className="mt-1.5 h-11 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-4 text-sm focus:border-[#111111] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#111111]">
                City *
              </label>
              <input
                required
                type="text"
                value={city}
                onChange={(e) => setCityDraft(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-4 text-sm focus:border-[#111111] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#111111]">
                State *
              </label>
              <input
                required
                type="text"
                value={stateName}
                onChange={(e) => setStateDraft(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-4 text-sm focus:border-[#111111] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#111111]">
                PIN Code *
              </label>
              <input
                required
                type="text"
                maxLength={10}
                value={pincode}
                onChange={(e) => setPinDraft(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-4 font-mono text-sm focus:border-[#111111] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#111111]">
                Delivery Contact Phone
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhoneDraft(e.target.value)}
                placeholder="+91 98XXXXXXXX"
                className="mt-1.5 h-11 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-4 text-sm focus:border-[#111111] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#111111]">
                Country
              </label>
              <input
                type="text"
                value={country}
                onChange={(e) => setCountryDraft(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-4 text-sm focus:border-[#111111] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-full bg-[#F5B900] px-7 py-3 text-sm font-bold text-[#111111] transition hover:bg-[#E0A800] disabled:opacity-60"
          >
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            {saving ? "Saving Address..." : "Save Shipping Address"}
          </button>
        </form>
      </div>
    </AccountShell>
  );
}
