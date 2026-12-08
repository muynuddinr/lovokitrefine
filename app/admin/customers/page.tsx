"use client";

import Link from "next/link";
import { useState } from "react";
import { Eye, Search, Users } from "lucide-react";
import { AdminPagination } from "@/components/admin/AdminPagination";
import { useAdminStore } from "@/components/admin/AdminStoreProvider";
import { formatINR } from "@/lib/utils";

const PAGE_SIZE = 15;

export default function AdminCustomersPage() {
  const { customers } = useAdminStore();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [page, setPage] = useState(1);

  const filtered = customers.filter((c) => {
    if (statusFilter !== "All" && c.status !== statusFilter) return false;
    if (search.trim()) {
      const text = [c.name, c.email, c.organization, c.gstin]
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
          Customers Directory
        </h1>
        <p className="mt-1 text-xs text-[#777777] sm:text-sm">
          View B2B accounts, engineering labs, GSTINs, order volume, and lifetime spend.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[240px] max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777777]" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search customer, email, company, GSTIN..."
            className="h-10 w-full rounded-full border border-[#EAEAEA] bg-white pl-10 pr-4 text-xs focus:border-[#111111] focus:outline-none"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="h-10 rounded-full border border-[#EAEAEA] bg-white px-4 text-xs font-semibold text-[#111111]"
        >
          <option value="All">All Statuses</option>
          <option value="VIP B2B">VIP B2B</option>
          <option value="Active">Active</option>
          <option value="Suspended">Suspended</option>
        </select>
      </div>

      <div className="overflow-hidden rounded-3xl border border-[#EAEAEA] bg-white">
        {paginated.length === 0 ? (
          <div className="p-12 text-center text-sm text-[#777777]">
            <Users className="mx-auto mb-2 h-8 w-8 text-[#777777]" />
            No customers match the current filter.
          </div>
        ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#EAEAEA] bg-[#F7F7F5] font-mono text-[10px] uppercase text-[#777777]">
              <tr>
                <th className="px-5 py-3.5">Customer</th>
                <th className="px-4 py-3.5">Contact</th>
                <th className="px-4 py-3.5">Registered</th>
                <th className="px-4 py-3.5">Orders</th>
                <th className="px-4 py-3.5">Total Spend</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Profile</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAEAEA]">
              {paginated.map((cust) => (
                <tr key={cust.id} className="hover:bg-[#F7F7F5]/60">
                  <td className="px-5 py-4">
                    <Link
                      href={`/admin/customers/${cust.id}`}
                      className="font-semibold text-[#111111] hover:underline"
                    >
                      {cust.name}
                    </Link>
                    <p className="text-[11px] text-[#777777]">{cust.organization}</p>
                  </td>
                  <td className="px-4 py-4">
                    <p className="text-[#111111]">{cust.email}</p>
                    <p className="font-mono text-[10px] text-[#777777]">{cust.phone}</p>
                  </td>
                  <td className="px-4 py-4 font-mono text-[11px] text-[#777777]">
                    {new Date(cust.registeredAt).toLocaleDateString("en-IN", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                  </td>
                  <td className="px-4 py-4 font-mono font-semibold">
                    {cust.totalOrders}
                  </td>
                  <td className="px-4 py-4 font-mono font-bold text-[#111111]">
                    {formatINR(cust.totalSpent)}
                  </td>
                  <td className="px-4 py-4">
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold ${
                        cust.status === "VIP B2B"
                          ? "bg-[#F5B900] text-[#111111]"
                          : cust.status === "Active"
                          ? "bg-[#111111] text-white"
                          : "bg-red-50 text-red-700"
                      }`}
                    >
                      {cust.status}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <Link
                      href={`/admin/customers/${cust.id}`}
                      className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[#EAEAEA] bg-white px-3 text-xs font-semibold text-[#111111] hover:border-[#111111]"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      View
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
          itemLabel="customers"
          onPageChange={setPage}
        />
      </div>
    </div>
  );
}
