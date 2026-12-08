"use client";

import { useState } from "react";
import { Check, Plus, Shield, Trash2, X } from "lucide-react";
import { useAdminStore } from "@/components/admin/AdminStoreProvider";
import { ConfirmModal } from "@/components/admin/ConfirmModal";
import type { AdminRole, AdminUserRecord } from "@/lib/types/admin";

const ROLES: AdminRole[] = [
  "Super Admin",
  "Admin",
  "Product Manager",
  "Order Manager",
  "Support Staff",
];

const RBAC_MATRIX: { capability: string; allowed: AdminRole[] }[] = [
  {
    capability: "Products, Categories, Brands & Inventory",
    allowed: ["Super Admin", "Admin", "Product Manager"],
  },
  {
    capability: "Orders, Refunds & Shipment Updates",
    allowed: ["Super Admin", "Admin", "Order Manager"],
  },
  {
    capability: "Enquiries, Quotes & Customer Support",
    allowed: ["Super Admin", "Admin", "Order Manager", "Support Staff"],
  },
  {
    capability: "Website Banners, Collections & Content",
    allowed: ["Super Admin", "Admin", "Product Manager"],
  },
  {
    capability: "Analytics, GST Reports & Financial Exports",
    allowed: ["Super Admin", "Admin"],
  },
  {
    capability: "Admin Users, Roles, Payment & Security Settings",
    allowed: ["Super Admin"],
  },
];

export default function AdminUsersPage() {
  const { adminUsers, saveAdminUser, removeAdminUser } = useAdminStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<AdminRole>("Product Manager");
  const [deleteTarget, setDeleteTarget] = useState<AdminUserRecord | null>(null);

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    saveAdminUser({
      id: `adm-${Date.now()}`,
      name: name.trim(),
      email: email.trim(),
      role,
      status: "Invited",
      lastActive: "Pending invite",
    });
    setName("");
    setEmail("");
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111111]">
            Admin Users &amp; Access Control
          </h1>
          <p className="mt-1 text-xs text-[#777777] sm:text-sm">
            Manage team roles across Super Admin, Admin, Product Manager, Order Manager,
            and Support Staff.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex h-10 items-center gap-2 rounded-full bg-[#F5B900] px-5 text-xs font-semibold text-[#111111] transition hover:bg-[#E0A800]"
        >
          <Plus className="h-4 w-4" />
          Invite Admin User
        </button>
      </div>

      {/* Team Table */}
      <div className="overflow-hidden rounded-3xl border border-[#EAEAEA] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#EAEAEA] bg-[#F7F7F5] font-mono text-[10px] uppercase text-[#777777]">
              <tr>
                <th className="px-5 py-3.5">Team Member</th>
                <th className="px-4 py-3.5">Role</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Last Active</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAEAEA]">
              {adminUsers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-8 text-center text-[#777777]">
                    No administrator accounts returned from Supabase.
                  </td>
                </tr>
              ) : (
              adminUsers.map((usr) => (
                <tr key={usr.id} className="hover:bg-[#F7F7F5]/60">
                  <td className="px-5 py-4">
                    <p className="font-semibold text-[#111111]">{usr.name}</p>
                    <p className="font-mono text-[11px] text-[#777777]">{usr.email}</p>
                  </td>
                  <td className="px-4 py-4">
                    <select
                      value={usr.role}
                      onChange={(e) =>
                        saveAdminUser({ ...usr, role: e.target.value as AdminRole })
                      }
                      className="h-8 rounded-full border border-[#EAEAEA] bg-[#F7F7F5] px-3 font-mono text-[11px] font-semibold"
                    >
                      {ROLES.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-4">
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold ${
                        usr.status === "Active"
                          ? "bg-[#111111] text-white"
                          : "bg-[#F5B900]/30 text-[#111111]"
                      }`}
                    >
                      {usr.status}
                    </span>
                  </td>
                  <td className="px-4 py-4 font-mono text-[11px] text-[#777777]">
                    {usr.lastActive}
                  </td>
                  <td className="px-5 py-4 text-right">
                    <button
                      type="button"
                      disabled={usr.role === "Super Admin"}
                      onClick={() => setDeleteTarget(usr)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#EAEAEA] text-[#777777] hover:border-red-500 hover:text-red-600 disabled:opacity-30"
                      aria-label={`Remove ${usr.name}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* RBAC Matrix */}
      <div className="overflow-hidden rounded-3xl border border-[#EAEAEA] bg-white">
        <div className="border-b border-[#EAEAEA] bg-[#F7F7F5] px-6 py-4">
          <h2 className="flex items-center gap-2 text-base font-bold text-[#111111]">
            <Shield className="h-4 w-4 text-[#F5B900]" />
            Roles &amp; Permissions Matrix
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#EAEAEA] font-mono text-[10px] uppercase text-[#777777]">
              <tr>
                <th className="px-5 py-3.5">Capability Module</th>
                {ROLES.map((r) => (
                  <th key={r} className="px-3 py-3.5 text-center">
                    {r}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAEAEA]">
              {RBAC_MATRIX.map((row) => (
                <tr key={row.capability}>
                  <td className="px-5 py-3.5 font-medium text-[#111111]">
                    {row.capability}
                  </td>
                  {ROLES.map((r) => (
                    <td key={r} className="px-3 py-3.5 text-center">
                      {row.allowed.includes(r) ? (
                        <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#F5B900] text-[#111111]">
                          <Check className="h-3 w-3" />
                        </span>
                      ) : (
                        <span className="text-[#EAEAEA]">—</span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#111111]/45"
            onClick={() => setModalOpen(false)}
          />
          <form
            onSubmit={handleInvite}
            className="relative z-10 w-full max-w-md rounded-3xl border border-[#EAEAEA] bg-white p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#EAEAEA] pb-3">
              <h2 className="text-lg font-bold text-[#111111]">Invite Admin User</h2>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="h-4 w-4 text-[#777777]" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-semibold">Full Name *</label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-3.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold">Work Email *</label>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-3.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold">Assigned Role</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as AdminRole)}
                className="mt-1 h-10 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-3 text-sm"
              >
                {ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="h-10 rounded-full border border-[#EAEAEA] px-5 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-10 rounded-full bg-[#F5B900] px-6 text-xs font-semibold text-[#111111]"
              >
                Send Invite
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Remove Admin Access"
        description={`Revoke admin portal access for ${deleteTarget?.name}?`}
        onConfirm={() => {
          if (deleteTarget) removeAdminUser(deleteTarget.id);
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
