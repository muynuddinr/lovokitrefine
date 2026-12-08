"use client";

import Link from "next/link";
import { useState } from "react";
import { Eye, Search } from "lucide-react";
import { AdminPagination } from "@/components/admin/AdminPagination";
import { useAdminStore } from "@/components/admin/AdminStoreProvider";
import type { OrderStatus } from "@/lib/types/admin";
import { formatINR } from "@/lib/utils";

const PAGE_SIZE = 15;

const STATUS_TABS: ("All" | OrderStatus)[] = [
  "All",
  "New",
  "Processing",
  "Confirmed",
  "Shipped",
  "Delivered",
  "Cancelled",
  "Refunded",
];

export default function AdminOrdersPage() {
  const { orders, updateOrderStatus } = useAdminStore();
  const [statusTab, setStatusTab] = useState<"All" | OrderStatus>("All");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const filtered = orders.filter((ord) => {
    if (statusTab !== "All" && ord.orderStatus !== statusTab) return false;
    if (search.trim()) {
      const text = [
        ord.orderNumber,
        ord.customerName,
        ord.customerEmail,
        ord.organization,
        ord.gstin,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      if (!text.includes(search.trim().toLowerCase())) return false;
    }
    return true;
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
          Orders Management
        </h1>
        <p className="mt-1 text-xs text-[#777777] sm:text-sm">
          Track Razorpay settlements, institutional POs, GST invoicing, and dispatch
          progress.
        </p>
      </div>

      {/* Status Tabs */}
      <div className="flex flex-wrap items-center gap-1.5">
        {STATUS_TABS.map((tab) => {
          const count =
            tab === "All"
              ? orders.length
              : orders.filter((o) => o.orderStatus === tab).length;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => {
                setStatusTab(tab);
                setPage(1);
              }}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                statusTab === tab
                  ? "bg-[#111111] text-white"
                  : "border border-[#EAEAEA] bg-white text-[#777777] hover:border-[#111111] hover:text-[#111111]"
              }`}
            >
              {tab} ({count})
            </button>
          );
        })}
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777777]" />
        <input
          type="search"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search order #, customer, company, GSTIN..."
          className="h-10 w-full rounded-full border border-[#EAEAEA] bg-white pl-10 pr-4 text-xs focus:border-[#111111] focus:outline-none"
        />
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-3xl border border-[#EAEAEA] bg-white">
        {filtered.length === 0 ? (
          <div className="p-12 text-center text-sm text-[#777777]">
            No orders match the current filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#EAEAEA] bg-[#F7F7F5] font-mono text-[10px] uppercase text-[#777777]">
                <tr>
                  <th className="px-5 py-3.5">Order #</th>
                  <th className="px-4 py-3.5">Date</th>
                  <th className="px-4 py-3.5">Customer &amp; GSTIN</th>
                  <th className="px-4 py-3.5">Items</th>
                  <th className="px-4 py-3.5">Payment</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5 text-right">Total</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAEAEA]">
                {paginated.map((ord) => (
                  <tr key={ord.id} className="hover:bg-[#F7F7F5]/60">
                    <td className="px-5 py-4 font-mono font-bold text-[#111111]">
                      <Link href={`/admin/orders/${ord.id}`} className="hover:underline">
                        {ord.orderNumber}
                      </Link>
                    </td>
                    <td className="px-4 py-4 font-mono text-[11px] text-[#777777]">
                      {new Date(ord.createdAt).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="px-4 py-4">
                      <p className="font-semibold text-[#111111]">{ord.customerName}</p>
                      <p className="text-[11px] text-[#777777]">
                        {ord.organization} {ord.gstin ? `· ${ord.gstin}` : ""}
                      </p>
                    </td>
                    <td className="px-4 py-4 font-mono">
                      {ord.items.reduce((s, i) => s + i.quantity, 0)} unit(s)
                    </td>
                    <td className="px-4 py-4">
                      <p className="font-medium text-[#111111]">{ord.paymentStatus}</p>
                      <p className="text-[10px] text-[#777777]">{ord.paymentMethod}</p>
                    </td>
                    <td className="px-4 py-4">
                      <select
                        value={ord.orderStatus}
                        onChange={(e) =>
                          updateOrderStatus(ord.id, e.target.value as OrderStatus)
                        }
                        className="h-8 rounded-full border border-[#EAEAEA] bg-[#F7F7F5] px-2.5 font-mono text-[11px] font-semibold text-[#111111]"
                      >
                        {STATUS_TABS.filter((t) => t !== "All").map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-4 text-right font-mono font-bold text-[#111111]">
                      {formatINR(ord.totalAmount)}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <Link
                        href={`/admin/orders/${ord.id}`}
                        className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[#EAEAEA] bg-white px-3 text-xs font-semibold text-[#111111] hover:border-[#111111]"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Details
                      </Link>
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
          itemLabel="orders"
          onPageChange={setPage}
        />
      </div>
    </div>
  );
}
