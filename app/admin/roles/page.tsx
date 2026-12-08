"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, Shield, Users } from "lucide-react";
import { useAdminStore } from "@/components/admin/AdminStoreProvider";
import type { AdminRole } from "@/lib/types/admin";
import { cn } from "@/lib/utils";

interface RoleMatrixRow {
  module: string;
  capabilities: Record<AdminRole, boolean>;
}

const INITIAL_MATRIX: RoleMatrixRow[] = [
  {
    module: "Overview Analytics & Revenue KPIs",
    capabilities: {
      "Super Admin": true,
      Admin: true,
      "Product Manager": true,
      "Order Manager": true,
      "Support Staff": false,
    },
  },
  {
    module: "Catalog (Brands, Categories, Subcategories, Products)",
    capabilities: {
      "Super Admin": true,
      Admin: true,
      "Product Manager": true,
      "Order Manager": false,
      "Support Staff": false,
    },
  },
  {
    module: "Product & Excel Price Importers",
    capabilities: {
      "Super Admin": true,
      Admin: true,
      "Product Manager": true,
      "Order Manager": false,
      "Support Staff": false,
    },
  },
  {
    module: "Orders, Returns & Dispatch Logistics",
    capabilities: {
      "Super Admin": true,
      Admin: true,
      "Product Manager": false,
      "Order Manager": true,
      "Support Staff": true,
    },
  },
  {
    module: "Enquiries, Tickets & Review Moderation",
    capabilities: {
      "Super Admin": true,
      Admin: true,
      "Product Manager": false,
      "Order Manager": true,
      "Support Staff": true,
    },
  },
  {
    module: "System Settings, Admin Users & Roles",
    capabilities: {
      "Super Admin": true,
      Admin: false,
      "Product Manager": false,
      "Order Manager": false,
      "Support Staff": false,
    },
  },
];

const ROLES: AdminRole[] = [
  "Super Admin",
  "Admin",
  "Product Manager",
  "Order Manager",
  "Support Staff",
];

export default function AdminRolesPage() {
  const { currentRole, setCurrentRole, adminUsers, logActivity } = useAdminStore();
  const [matrix, setMatrix] = useState<RoleMatrixRow[]>(INITIAL_MATRIX);

  const toggleCapability = (moduleName: string, role: AdminRole) => {
    if (role === "Super Admin") return;
    setMatrix((prev) =>
      prev.map((row) =>
        row.module === moduleName
          ? {
              ...row,
              capabilities: {
                ...row.capabilities,
                [role]: !row.capabilities[role],
              },
            }
          : row
      )
    );
    logActivity("Updated Permission", "Roles & Permissions", `${role}: ${moduleName}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111111]">
            Roles &amp; Access Control Matrix
          </h1>
          <p className="text-sm text-[#777777]">
            Configure module-level permissions across LOVOKIT operations roles.
          </p>
        </div>
        <Link
          href="/admin/users"
          className="inline-flex h-10 items-center gap-2 rounded-full border border-[#EAEAEA] bg-white px-4 text-xs font-semibold text-[#111111] hover:border-[#111111]"
        >
          <Users className="h-3.5 w-3.5" />
          Manage Admin Users ({adminUsers.length})
        </Link>
      </div>

      {/* Role Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {ROLES.map((role) => {
          const isCurrent = currentRole === role;
          const count = adminUsers.filter((u) => u.role === role).length;
          return (
            <div
              key={role}
              className={cn(
                "rounded-3xl border bg-white p-5 transition-all",
                isCurrent ? "border-2 border-[#111111]" : "border-[#EAEAEA]"
              )}
            >
              <div className="flex items-center justify-between">
                <Shield className="h-4 w-4 text-[#111111]" />
                <span className="font-mono text-xs text-[#777777]">
                  {count} user{count !== 1 ? "s" : ""}
                </span>
              </div>
              <p className="mt-3 text-sm font-bold text-[#111111]">{role}</p>
              <button
                type="button"
                onClick={() => setCurrentRole(role)}
                className={cn(
                  "mt-3 h-8 w-full rounded-full text-[11px] font-bold transition-colors",
                  isCurrent
                    ? "bg-[#F5B900] text-[#111111]"
                    : "border border-[#EAEAEA] bg-[#F7F7F5] text-[#111111] hover:border-[#111111]"
                )}
              >
                {isCurrent ? "Active Role View" : "Preview Role"}
              </button>
            </div>
          );
        })}
      </div>

      {/* Matrix */}
      <div className="rounded-3xl border border-[#EAEAEA] bg-white p-6">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#EAEAEA] text-[11px] font-semibold uppercase tracking-wider text-[#777777]">
                <th className="py-3 pr-4">Admin Module</th>
                {ROLES.map((role) => (
                  <th key={role} className="py-3 px-3 text-center">
                    {role}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAEAEA]">
              {matrix.map((row) => (
                <tr key={row.module}>
                  <td className="py-3.5 pr-4 font-semibold text-[#111111]">
                    {row.module}
                  </td>
                  {ROLES.map((role) => {
                    const enabled = row.capabilities[role];
                    return (
                      <td key={role} className="py-3.5 px-3 text-center">
                        <button
                          type="button"
                          disabled={role === "Super Admin"}
                          onClick={() => toggleCapability(row.module, role)}
                          className={cn(
                            "mx-auto flex h-7 w-7 items-center justify-center rounded-lg border transition-colors",
                            enabled
                              ? "border-[#111111] bg-[#111111] text-white"
                              : "border-[#EAEAEA] bg-[#F7F7F5] text-transparent",
                            role === "Super Admin" && "cursor-not-allowed opacity-80"
                          )}
                          aria-label={`${role} access to ${row.module}`}
                        >
                          <Check className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
