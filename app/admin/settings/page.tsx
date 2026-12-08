"use client";

import { useState } from "react";
import {
  Bell,
  Building2,
  CheckCircle2,
  CreditCard,
  FileText,
  KeyRound,
  Lock,
  Save,
  Truck,
  User,
} from "lucide-react";
import { useAdminStore } from "@/components/admin/AdminStoreProvider";

type SettingsTab =
  | "profile"
  | "store"
  | "tax"
  | "shipping"
  | "payment"
  | "notifications"
  | "security";

const TABS: {
  key: SettingsTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { key: "profile", label: "Admin Profile", icon: User },
  { key: "store", label: "Store Info", icon: Building2 },
  { key: "tax", label: "Tax / GST", icon: FileText },
  { key: "shipping", label: "Shipping", icon: Truck },
  { key: "payment", label: "Payments", icon: CreditCard },
  { key: "notifications", label: "Notifications", icon: Bell },
  { key: "security", label: "Security", icon: Lock },
];

export default function AdminSettingsPage() {
  const { settings, updateSettings, currentRole, adminUser, updateAdminProfile } =
    useAdminStore();
  const [tab, setTab] = useState<SettingsTab>("store");
  const [draftOverride, setDraftOverride] = useState<typeof settings | null>(null);
  const [adminNameOverride, setAdminNameOverride] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const draft = draftOverride ?? settings;
  const setDraft = (next: typeof settings) => setDraftOverride(next);
  const adminName = adminNameOverride ?? adminUser?.name ?? "Admin";

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwStatus, setPwStatus] = useState<{
    type: "ok" | "error";
    text: string;
  } | null>(null);
  const [pwSaving, setPwSaving] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (tab === "profile") {
      updateAdminProfile(adminName);
    } else if (tab !== "security") {
      updateSettings(draft);
    }
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handlePasswordChange = async () => {
    setPwStatus(null);
    if (!currentPassword || newPassword.length < 8) {
      setPwStatus({
        type: "error",
        text: "Enter your current password and a new password of at least 8 characters.",
      });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwStatus({
        type: "error",
        text: "New password and confirmation do not match.",
      });
      return;
    }

    setPwSaving(true);
    try {
      const res = await fetch("/api/admin/auth/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setPwStatus({
          type: "error",
          text: data.error || "Unable to change administrator password.",
        });
      } else {
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
        setPwStatus({
          type: "ok",
          text: "Administrator password updated and active session rotated.",
        });
      }
    } catch {
      setPwStatus({
        type: "error",
        text: "Network error updating password.",
      });
    } finally {
      setPwSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111111]">
            Admin &amp; Store Settings
          </h1>
          <p className="mt-1 text-xs text-[#777777] sm:text-sm">
            Configure GST rules, freight thresholds, Razorpay mode, admin profile,
            and security controls stored in Supabase.
          </p>
        </div>

        {saved && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F5B900] px-4 py-1.5 text-xs font-semibold text-[#111111]">
            <CheckCircle2 className="h-4 w-4" />
            Settings Saved to Supabase
          </span>
        )}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1.5">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = tab === t.key;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition ${
                active
                  ? "bg-[#111111] text-white"
                  : "border border-[#EAEAEA] bg-white text-[#777777] hover:border-[#111111] hover:text-[#111111]"
              }`}
            >
              <Icon className={`h-3.5 w-3.5 ${active ? "text-[#F5B900]" : ""}`} />
              {t.label}
            </button>
          );
        })}
      </div>

      <form
        onSubmit={handleSave}
        className="rounded-3xl border border-[#EAEAEA] bg-white p-6 sm:p-8 space-y-6"
      >
        {tab === "profile" && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold">Admin Display Name</label>
              <input
                value={adminName}
                onChange={(e) => setAdminNameOverride(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-4 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold">
                Authenticated Admin Email
              </label>
              <input
                type="email"
                readOnly
                value={adminUser?.email || "sales@lovosis.in"}
                className="mt-1.5 h-11 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-4 font-mono text-sm text-[#777777]"
              />
            </div>
            <div className="sm:col-span-2 rounded-2xl border border-[#EAEAEA] bg-[#F7F7F5] p-4 text-xs">
              Active Session Role:{" "}
              <strong className="font-mono text-[#111111]">{currentRole}</strong>
            </div>
          </div>
        )}

        {tab === "store" && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold">Store Name</label>
              <input
                value={draft.storeName}
                onChange={(e) => setDraft({ ...draft, storeName: e.target.value })}
                className="mt-1.5 h-11 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-4 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold">Support Email</label>
              <input
                type="email"
                value={draft.supportEmail}
                onChange={(e) => setDraft({ ...draft, supportEmail: e.target.value })}
                className="mt-1.5 h-11 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-4 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold">Support Phone</label>
              <input
                value={draft.supportPhone}
                onChange={(e) => setDraft({ ...draft, supportPhone: e.target.value })}
                placeholder="Enter official support phone"
                className="mt-1.5 h-11 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-4 font-mono text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold">
                Warehouse &amp; Registered Office Address
              </label>
              <textarea
                rows={2}
                value={draft.address}
                onChange={(e) => setDraft({ ...draft, address: e.target.value })}
                placeholder="Enter registered office / warehouse address"
                className="mt-1.5 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] p-3.5 text-sm"
              />
            </div>
          </div>
        )}

        {tab === "tax" && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold">Company GSTIN</label>
              <input
                value={draft.companyGstin}
                onChange={(e) =>
                  setDraft({ ...draft, companyGstin: e.target.value.toUpperCase() })
                }
                placeholder="Enter GSTIN"
                className="mt-1.5 h-11 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-4 font-mono text-sm uppercase"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold">Default GST Rate (%)</label>
              <input
                type="number"
                value={draft.defaultGstRate}
                onChange={(e) =>
                  setDraft({ ...draft, defaultGstRate: Number(e.target.value) })
                }
                className="mt-1.5 h-11 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-4 font-mono text-sm"
              />
            </div>
          </div>
        )}

        {tab === "shipping" && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold">
                Free Insured Freight Threshold (₹)
              </label>
              <input
                type="number"
                value={draft.freeShippingThreshold}
                onChange={(e) =>
                  setDraft({ ...draft, freeShippingThreshold: Number(e.target.value) })
                }
                className="mt-1.5 h-11 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-4 font-mono text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold">
                Standard Industrial Shipping Fee (₹)
              </label>
              <input
                type="number"
                value={draft.standardShippingFee}
                onChange={(e) =>
                  setDraft({ ...draft, standardShippingFee: Number(e.target.value) })
                }
                className="mt-1.5 h-11 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-4 font-mono text-sm"
              />
            </div>
          </div>
        )}

        {tab === "payment" && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold">
                Razorpay Gateway Environment
              </label>
              <select
                value={draft.razorpayMode}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    razorpayMode: e.target.value as "Live" | "Test",
                  })
                }
                className="mt-1.5 h-11 w-full max-w-xs rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-4 text-sm font-semibold"
              >
                <option value="Test">Test / Sandbox Mode</option>
                <option value="Live">Live Production Mode</option>
              </select>
              <p className="mt-1.5 text-xs text-[#777777]">
                API secrets remain exclusively server-side in `.env.local` and are
                never exposed to client components.
              </p>
            </div>
            <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-[#EAEAEA] bg-[#F7F7F5] p-4 text-xs font-semibold">
              <span>Allow Institutional Purchase Order (PO / NEFT) Checkout</span>
              <input
                type="checkbox"
                checked={draft.enablePoCheckout}
                onChange={(e) =>
                  setDraft({ ...draft, enablePoCheckout: e.target.checked })
                }
                className="h-4 w-4 accent-[#111111]"
              />
            </label>
          </div>
        )}

        {tab === "notifications" && (
          <div className="space-y-3">
            {[
              {
                key: "notifyNewOrders" as const,
                label: "Notify operations on every new paid or PO order",
              },
              {
                key: "notifyLowStock" as const,
                label: "Send daily low-stock & out-of-stock SKU digest",
              },
              {
                key: "notifyEnquiries" as const,
                label: "Alert sales engineering immediately on bulk / lab quotes",
              },
            ].map((item) => (
              <label
                key={item.key}
                className="flex cursor-pointer items-center justify-between rounded-2xl border border-[#EAEAEA] bg-[#F7F7F5] p-4 text-xs font-semibold"
              >
                <span>{item.label}</span>
                <input
                  type="checkbox"
                  checked={draft[item.key]}
                  onChange={(e) =>
                    setDraft({ ...draft, [item.key]: e.target.checked })
                  }
                  className="h-4 w-4 accent-[#111111]"
                />
              </label>
            ))}
          </div>
        )}

        {tab === "security" && (
          <div className="space-y-6">
            <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-[#EAEAEA] bg-[#F7F7F5] p-4 text-xs font-semibold">
              <span>Enforce Verified Admin Session &amp; Password Hashing</span>
              <input
                type="checkbox"
                checked={draft.require2FaForAdmins}
                onChange={(e) =>
                  setDraft({ ...draft, require2FaForAdmins: e.target.checked })
                }
                className="h-4 w-4 accent-[#111111]"
              />
            </label>

            <div className="rounded-2xl border border-[#EAEAEA] bg-[#F7F7F5] p-5 space-y-4">
              <div className="flex items-center gap-2">
                <KeyRound className="h-4 w-4 text-[#111111]" />
                <h3 className="text-sm font-bold text-[#111111]">
                  Rotate Administrator Password
                </h3>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Current password"
                  className="h-10 rounded-xl border border-[#EAEAEA] bg-white px-3.5 text-xs"
                />
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="New password (min 8 chars)"
                  className="h-10 rounded-xl border border-[#EAEAEA] bg-white px-3.5 text-xs"
                />
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm new password"
                  className="h-10 rounded-xl border border-[#EAEAEA] bg-white px-3.5 text-xs"
                />
              </div>
              {pwStatus && (
                <p
                  className={`text-xs font-semibold ${
                    pwStatus.type === "ok" ? "text-emerald-700" : "text-red-600"
                  }`}
                >
                  {pwStatus.text}
                </p>
              )}
              <button
                type="button"
                disabled={pwSaving}
                onClick={() => void handlePasswordChange()}
                className="inline-flex h-9 items-center gap-2 rounded-full bg-[#111111] px-5 text-xs font-semibold text-white hover:bg-black disabled:opacity-50"
              >
                {pwSaving ? "Updating Hash..." : "Update Password"}
              </button>
            </div>

            <p className="text-xs text-[#777777]">
              Supabase Service Role keys, bcrypt password hashes, JWT signing secrets,
              and Firebase Admin credentials remain strictly server-side and are never
              returned to browser code.
            </p>
          </div>
        )}

        <div className="border-t border-[#EAEAEA] pt-5">
          <button
            type="submit"
            className="inline-flex h-11 items-center gap-2 rounded-full bg-[#F5B900] px-7 text-xs font-semibold text-[#111111] transition hover:bg-[#E0A800]"
          >
            <Save className="h-4 w-4" />
            Save Settings
          </button>
        </div>
      </form>
    </div>
  );
}
