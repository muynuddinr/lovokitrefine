"use client";

import { useState } from "react";
import { RotateCcw, Search } from "lucide-react";
import { AdminPagination } from "@/components/admin/AdminPagination";
import { useAdminStore } from "@/components/admin/AdminStoreProvider";
import type { AdminReturnRequest } from "@/lib/types/admin";
import { cn, formatINR } from "@/lib/utils";

const PAGE_SIZE = 15;

const RETURN_STATUSES: AdminReturnRequest["returnStatus"][] = [
  "Requested",
  "Approved",
  "Received",
  "Rejected",
];

const REFUND_STATUSES: AdminReturnRequest["refundStatus"][] = [
  "Pending",
  "Initiated",
  "Refunded",
  "Not Applicable",
];

export default function AdminReturnsPage() {
  const { returns, updateReturnStatus } = useAdminStore();
  const [query, setQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("ALL");
  const [page, setPage] = useState(1);

  const filtered = returns.filter((r) => {
    const matchesStatus =
      filterStatus === "ALL" || r.returnStatus === filterStatus;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      r.orderNumber.toLowerCase().includes(q) ||
      r.customerName.toLowerCase().includes(q) ||
      r.productName.toLowerCase().includes(q) ||
      r.reason.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#111111]">
          Returns &amp; Refunds
        </h1>
        <p className="text-sm text-[#777777]">
          Review industrial RMA return requests, inspection pickup statuses, and refund payouts.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: "Total RMA Requests", value: returns.length },
          {
            label: "Pending Review",
            value: returns.filter((r) => r.returnStatus === "Requested").length,
          },
          {
            label: "Approved / Received",
            value: returns.filter(
              (r) => r.returnStatus === "Approved" || r.returnStatus === "Received"
            ).length,
          },
          {
            label: "Total Refund Value",
            value: formatINR(returns.reduce((sum, r) => sum + r.amount, 0)),
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-3xl border border-[#EAEAEA] bg-white p-5"
          >
            <p className="text-xs font-medium text-[#777777]">{stat.label}</p>
            <p className="mt-2 font-mono text-xl font-bold text-[#111111]">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-[#EAEAEA] bg-white p-4">
        <div className="relative min-w-[240px] flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777777]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search order #, customer, product, or RMA reason..."
            className="h-10 w-full rounded-full border border-[#EAEAEA] bg-[#F7F7F5] pl-10 pr-4 text-xs focus:border-[#111111] focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {["ALL", ...RETURN_STATUSES].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilterStatus(st)}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors",
                filterStatus === st
                  ? "bg-[#111111] text-white"
                  : "border border-[#EAEAEA] bg-[#F7F7F5] text-[#777777] hover:text-[#111111]"
              )}
            >
              {st === "ALL" ? "All Requests" : st}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="rounded-3xl border border-[#EAEAEA] bg-white p-6">
        {filtered.length === 0 ? (
          <div className="py-12 text-center text-sm text-[#777777]">
            <RotateCcw className="mx-auto mb-2 h-8 w-8 text-[#777777]" />
            No return requests match your filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#EAEAEA] text-[11px] font-semibold uppercase tracking-wider text-[#777777]">
                  <th className="py-3 pr-3">Order #</th>
                  <th className="py-3 pr-3">Customer</th>
                  <th className="py-3 pr-3">Instrument</th>
                  <th className="py-3 pr-3">RMA Reason</th>
                  <th className="py-3 pr-3">Refund Amount</th>
                  <th className="py-3 pr-3">Return Status</th>
                  <th className="py-3">Refund Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAEAEA]">
                {paginated.map((ret) => (
                  <tr key={ret.id}>
                    <td className="py-3 pr-3 font-mono font-bold text-[#111111]">
                      {ret.orderNumber}
                    </td>
                    <td className="py-3 pr-3 font-medium text-[#111111]">
                      {ret.customerName}
                      <p className="text-[11px] text-[#777777]">
                        {new Date(ret.createdAt).toLocaleDateString()}
                      </p>
                    </td>
                    <td className="py-3 pr-3 text-[#111111]">{ret.productName}</td>
                    <td className="py-3 pr-3 text-[#777777]">{ret.reason}</td>
                    <td className="py-3 pr-3 font-mono font-bold text-[#111111]">
                      {formatINR(ret.amount)}
                    </td>
                    <td className="py-3 pr-3">
                      <select
                        value={ret.returnStatus}
                        onChange={(e) =>
                          updateReturnStatus(
                            ret.id,
                            e.target.value as AdminReturnRequest["returnStatus"],
                            ret.refundStatus
                          )
                        }
                        className="h-8 rounded-lg border border-[#EAEAEA] bg-[#F7F7F5] px-2.5 text-xs font-semibold text-[#111111]"
                      >
                        {RETURN_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3">
                      <select
                        value={ret.refundStatus}
                        onChange={(e) =>
                          updateReturnStatus(
                            ret.id,
                            ret.returnStatus,
                            e.target.value as AdminReturnRequest["refundStatus"]
                          )
                        }
                        className="h-8 rounded-lg border border-[#EAEAEA] bg-[#F7F7F5] px-2.5 text-xs font-semibold text-[#111111]"
                      >
                        {REFUND_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <AdminPagination
          page={safePage}
          totalPages={totalPages}
          totalItems={filtered.length}
          itemLabel="returns"
          onPageChange={setPage}
        />
      </div>
    </div>
  );
}
