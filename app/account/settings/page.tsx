"use client";

import { useState } from "react";
import { AlertTriangle, CheckCircle2, Loader2, ShieldCheck } from "lucide-react";
import { AccountShell } from "@/components/account/AccountShell";
import { useCustomerAuth } from "@/components/auth/CustomerAuthProvider";

export default function AccountSettingsPage() {
  const { user, refreshUser } = useCustomerAuth();

  const [companyDraft, setCompanyDraft] = useState<string | null>(null);
  const [gstDraft, setGstDraft] = useState<string | null>(null);
  const [subscribeNewsletter, setSubscribeNewsletter] = useState(true);

  const companyName = companyDraft ?? user?.company_name ?? "";
  const gstNumber = gstDraft ?? user?.gst_number ?? "";

  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");
  const [error, setError] = useState("");

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg("");
    setError("");
    try {
      const profileRes = await fetch("/api/account/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          company_name: companyName.trim() || null,
          gst_number: gstNumber.trim().toUpperCase() || null,
        }),
      });
      if (!profileRes.ok) {
        const d = (await profileRes.json()) as { error?: string };
        setError(d.error || "Unable to save GST / billing settings.");
        setSaving(false);
        return;
      }

      if (subscribeNewsletter && user?.email) {
        await fetch("/api/newsletter", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: user.email }),
        }).catch(() => {});
      }

      await refreshUser();
      setSavedMsg("Billing & notification settings saved in Supabase.");
    } catch {
      setError("Network error saving preferences.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AccountShell
      title="Account Settings"
      subtitle="Manage B2B GST invoice defaults and technical bulletin preferences in Supabase."
    >
      <form
        onSubmit={handleSave}
        className="rounded-3xl border border-[#EAEAEA] bg-white p-6 sm:p-8 space-y-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EAEAEA] pb-4">
          <h2 className="text-lg font-bold text-[#111111]">
            GST Billing &amp; Preferences
          </h2>
          {savedMsg && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {savedMsg}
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
              Default B2B Entity / University Name
            </label>
            <input
              type="text"
              value={companyName}
              onChange={(e) => setCompanyDraft(e.target.value)}
              placeholder="e.g. Apex Power & R&D Labs Pvt. Ltd."
              className="mt-1.5 h-11 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-4 text-sm focus:border-[#111111] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#111111]">
              Default 15-Digit GSTIN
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
        </div>

        <label className="flex cursor-pointer items-start justify-between gap-4 rounded-2xl border border-[#EAEAEA] bg-[#F7F7F5] p-4">
          <div>
            <p className="text-sm font-semibold text-[#111111]">
              Subscribe {user?.email || "account email"} to LOVOKIT Bench Notes
            </p>
            <p className="mt-0.5 text-xs text-[#777777]">
              Receive firmware updates, datasheets, and institutional equipment notices.
            </p>
          </div>
          <input
            type="checkbox"
            checked={subscribeNewsletter}
            onChange={(e) => setSubscribeNewsletter(e.target.checked)}
            className="mt-1 h-4 w-4 accent-[#111111]"
          />
        </label>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#EAEAEA] pt-5">
          <span className="inline-flex items-center gap-2 text-xs text-[#777777]">
            <ShieldCheck className="h-4 w-4 text-[#111111]" />
            Synced directly to your Supabase customer record
          </span>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-full bg-[#F5B900] px-6 py-2.5 text-sm font-bold text-[#111111] transition hover:bg-[#E0A800] disabled:opacity-60"
          >
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            {saving ? "Saving..." : "Save Settings"}
          </button>
        </div>
      </form>
    </AccountShell>
  );
}
