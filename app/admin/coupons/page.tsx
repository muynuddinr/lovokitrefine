"use client";

import Link from "next/link";
import { useState } from "react";
import { Edit2, Plus, Tag, Trash2, X } from "lucide-react";
import { useAdminStore } from "@/components/admin/AdminStoreProvider";
import { ConfirmModal } from "@/components/admin/ConfirmModal";
import type { AdminCoupon } from "@/lib/types/admin";
import { formatINR } from "@/lib/utils";

export default function AdminCouponsPage() {
  const { coupons, saveCoupon, deleteCoupon } = useAdminStore();
  const [editing, setEditing] = useState<AdminCoupon | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminCoupon | null>(null);

  const openNew = () => {
    setEditing({
      id: `cpn-${Date.now()}`,
      code: "",
      discountType: "percentage",
      discountValue: 10,
      minOrderAmount: 10000,
      maxDiscount: 5000,
      expiryDate: "2027-03-31",
      usageLimit: 100,
      usedCount: 0,
      active: true,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111111]">
            Coupons &amp; Promotions
          </h1>
          <p className="mt-1 text-xs text-[#777777] sm:text-sm">
            Create percentage or fixed discount codes and manage homepage promotional
            banners.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/admin/banners"
            className="inline-flex h-10 items-center rounded-full border border-[#EAEAEA] bg-white px-4 text-xs font-semibold text-[#111111] hover:border-[#111111]"
          >
            Manage Homepage Banners
          </Link>
          <button
            type="button"
            onClick={openNew}
            className="inline-flex h-10 items-center gap-2 rounded-full bg-[#F5B900] px-5 text-xs font-semibold text-[#111111] transition hover:bg-[#E0A800]"
          >
            <Plus className="h-4 w-4" />
            Create Coupon
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-3xl border border-[#EAEAEA] bg-white">
        {coupons.length === 0 ? (
          <div className="p-12 text-center text-sm text-[#777777]">
            No coupons created yet. Use <strong className="text-[#111111]">Create Coupon</strong> to configure promotional codes.
          </div>
        ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#EAEAEA] bg-[#F7F7F5] font-mono text-[10px] uppercase text-[#777777]">
              <tr>
                <th className="px-5 py-3.5">Coupon Code</th>
                <th className="px-4 py-3.5">Discount</th>
                <th className="px-4 py-3.5">Min Order</th>
                <th className="px-4 py-3.5">Usage</th>
                <th className="px-4 py-3.5">Expiry</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAEAEA]">
              {coupons.map((cpn) => (
                <tr key={cpn.id} className="hover:bg-[#F7F7F5]/60">
                  <td className="px-5 py-4">
                    <span className="inline-flex items-center gap-1.5 rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-3 py-1 font-mono text-xs font-bold text-[#111111]">
                      <Tag className="h-3 w-3 text-[#F5B900]" />
                      {cpn.code}
                    </span>
                  </td>
                  <td className="px-4 py-4 font-mono font-bold text-[#111111]">
                    {cpn.discountType === "percentage"
                      ? `${cpn.discountValue}% OFF`
                      : `${formatINR(cpn.discountValue)} OFF`}
                    {cpn.maxDiscount && (
                      <span className="block text-[10px] font-normal text-[#777777]">
                        Cap: {formatINR(cpn.maxDiscount)}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-4 font-mono">{formatINR(cpn.minOrderAmount)}</td>
                  <td className="px-4 py-4 font-mono">
                    {cpn.usedCount} / {cpn.usageLimit}
                  </td>
                  <td className="px-4 py-4 font-mono text-[#777777]">{cpn.expiryDate}</td>
                  <td className="px-4 py-4">
                    <button
                      type="button"
                      onClick={() => saveCoupon({ ...cpn, active: !cpn.active })}
                      className={`rounded-full px-3 py-1 font-mono text-[10px] font-bold ${
                        cpn.active
                          ? "bg-[#111111] text-white"
                          : "border border-[#EAEAEA] bg-[#F7F7F5] text-[#777777]"
                      }`}
                    >
                      {cpn.active ? "Active" : "Inactive"}
                    </button>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setEditing(cpn)}
                        className="flex h-8 w-8 items-center justify-center rounded-full border border-[#EAEAEA] hover:border-[#111111]"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(cpn)}
                        className="flex h-8 w-8 items-center justify-center rounded-full border border-[#EAEAEA] text-[#777777] hover:border-red-500 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        )}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#111111]/45"
            onClick={() => setEditing(null)}
          />
          <form
            onSubmit={(e) => {
              e.preventDefault();
              saveCoupon({ ...editing, code: editing.code.toUpperCase().trim() });
              setEditing(null);
            }}
            className="relative z-10 w-full max-w-md rounded-3xl border border-[#EAEAEA] bg-white p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#EAEAEA] pb-3">
              <h2 className="text-lg font-bold text-[#111111]">Configure Coupon</h2>
              <button type="button" onClick={() => setEditing(null)}>
                <X className="h-4 w-4 text-[#777777]" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <label className="block text-xs font-semibold">Coupon Code *</label>
                <input
                  required
                  value={editing.code}
                  onChange={(e) =>
                    setEditing({ ...editing, code: e.target.value.toUpperCase() })
                  }
                  placeholder="LAB10"
                  className="mt-1 h-10 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-3.5 font-mono text-sm uppercase"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold">Discount Type</label>
                <select
                  value={editing.discountType}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      discountType: e.target.value as "percentage" | "fixed",
                    })
                  }
                  className="mt-1 h-10 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-3 text-xs"
                >
                  <option value="percentage">Percentage (%)</option>
                  <option value="fixed">Fixed Amount (₹)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold">Discount Value</label>
                <input
                  required
                  type="number"
                  min={1}
                  value={editing.discountValue}
                  onChange={(e) =>
                    setEditing({ ...editing, discountValue: Number(e.target.value) })
                  }
                  className="mt-1 h-10 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-3 font-mono text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold">Min Order (₹)</label>
                <input
                  type="number"
                  min={0}
                  value={editing.minOrderAmount}
                  onChange={(e) =>
                    setEditing({ ...editing, minOrderAmount: Number(e.target.value) })
                  }
                  className="mt-1 h-10 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-3 font-mono text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold">Max Discount (₹)</label>
                <input
                  type="number"
                  min={0}
                  value={editing.maxDiscount ?? ""}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      maxDiscount: e.target.value ? Number(e.target.value) : null,
                    })
                  }
                  className="mt-1 h-10 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-3 font-mono text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold">Expiry Date</label>
                <input
                  type="date"
                  value={editing.expiryDate}
                  onChange={(e) => setEditing({ ...editing, expiryDate: e.target.value })}
                  className="mt-1 h-10 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-3 font-mono text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold">Usage Limit</label>
                <input
                  type="number"
                  min={1}
                  value={editing.usageLimit}
                  onChange={(e) =>
                    setEditing({ ...editing, usageLimit: Number(e.target.value) })
                  }
                  className="mt-1 h-10 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-3 font-mono text-xs"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="h-10 rounded-full border border-[#EAEAEA] px-5 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-10 rounded-full bg-[#F5B900] px-6 text-xs font-semibold text-[#111111]"
              >
                Save Coupon
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Coupon"
        description={`Delete coupon "${deleteTarget?.code}"?`}
        onConfirm={() => {
          if (deleteTarget) deleteCoupon(deleteTarget.id);
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
