"use client";

import { useState } from "react";
import { CheckCircle2, ShieldCheck } from "lucide-react";
import { AccountShell } from "@/components/account/AccountShell";

export default function AccountSettingsPage() {
  const [orderAlerts, setOrderAlerts] = useState(true);
  const [datasheetAlerts, setDatasheetAlerts] = useState(true);
  const [gstAutoInclude, setGstAutoInclude] = useState(true);
  const [saved, setSaved] = useState(false);

  return (
    <AccountShell
      title="Account Settings"
      subtitle="Manage GST invoice defaults, technical notifications, and security preferences."
    >
      <div className="rounded-3xl border border-[#EAEAEA] bg-white p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between border-b border-[#EAEAEA] pb-4">
          <h2 className="text-lg font-bold text-[#111111]">Procurement Preferences</h2>
          {saved && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F5B900] px-3 py-1 text-xs font-semibold text-[#111111]">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Preferences Updated
            </span>
          )}
        </div>

        <div className="space-y-4">
          {[
            {
              label: "Automatically include GSTIN on checkout invoices",
              desc: "Pre-fills your company GSTIN and legal entity name at checkout.",
              checked: gstAutoInclude,
              toggle: () => setGstAutoInclude((v) => !v),
            },
            {
              label: "Order dispatch & courier SMS/email alerts",
              desc: "Receive tracking AWB updates when equipment leaves our warehouse.",
              checked: orderAlerts,
              toggle: () => setOrderAlerts((v) => !v),
            },
            {
              label: "Technical firmware & datasheet bulletins",
              desc: "Get notified about calibration advisories and new instrument releases.",
              checked: datasheetAlerts,
              toggle: () => setDatasheetAlerts((v) => !v),
            },
          ].map((pref) => (
            <label
              key={pref.label}
              className="flex cursor-pointer items-start justify-between gap-4 rounded-2xl border border-[#EAEAEA] bg-[#F7F7F5] p-4"
            >
              <div>
                <p className="text-sm font-semibold text-[#111111]">{pref.label}</p>
                <p className="mt-0.5 text-xs text-[#777777]">{pref.desc}</p>
              </div>
              <input
                type="checkbox"
                checked={pref.checked}
                onChange={pref.toggle}
                className="mt-1 h-4 w-4 accent-[#111111]"
              />
            </label>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#EAEAEA] pt-5">
          <span className="inline-flex items-center gap-2 text-xs text-[#777777]">
            <ShieldCheck className="h-4 w-4 text-[#111111]" />
            Connected auth provider ready for Firebase Google &amp; JWT sessions
          </span>
          <button
            type="button"
            onClick={() => {
              setSaved(true);
              setTimeout(() => setSaved(false), 2000);
            }}
            className="rounded-full bg-[#F5B900] px-6 py-2.5 text-sm font-semibold text-[#111111] transition hover:bg-[#E0A800]"
          >
            Save Preferences
          </button>
        </div>
      </div>
    </AccountShell>
  );
}
