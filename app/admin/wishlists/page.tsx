"use client";

import { useState } from "react";
import { Heart, Search } from "lucide-react";
import { useAdminStore } from "@/components/admin/AdminStoreProvider";

export default function AdminWishlistsPage() {
  const { wishlists } = useAdminStore();
  const [query, setQuery] = useState("");

  const filtered = wishlists.filter((w) => {
    const q = query.trim().toLowerCase();
    return (
      !q ||
      w.customerName.toLowerCase().includes(q) ||
      w.organization.toLowerCase().includes(q) ||
      w.products.some(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.modelNumber.toLowerCase().includes(q)
      )
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111111]">
            Customer Wishlists
          </h1>
          <p className="text-sm text-[#777777]">
            Demand intelligence showing instruments saved by procurement teams and researchers.
          </p>
        </div>
        <div className="rounded-full border border-[#EAEAEA] bg-white px-4 py-2 text-xs font-bold text-[#111111]">
          Saved Lists: <span className="font-mono">{wishlists.length}</span>
        </div>
      </div>

      <div className="rounded-3xl border border-[#EAEAEA] bg-white p-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777777]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search customer or saved product name..."
            className="h-10 w-full rounded-full border border-[#EAEAEA] bg-[#F7F7F5] pl-10 pr-4 text-xs focus:border-[#111111] focus:outline-none"
          />
        </div>
      </div>

      <div className="rounded-3xl border border-[#EAEAEA] bg-white p-6">
        {filtered.length === 0 ? (
          <div className="py-12 text-center text-sm text-[#777777]">
            <Heart className="mx-auto mb-2 h-8 w-8 text-[#777777]" />
            No wishlists found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#EAEAEA] text-[11px] font-semibold uppercase tracking-wider text-[#777777]">
                  <th className="py-3 pr-3">Customer</th>
                  <th className="py-3 pr-3">Organization</th>
                  <th className="py-3 pr-3">Saved Instruments</th>
                  <th className="py-3">Last Updated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAEAEA]">
                {filtered.map((w) => (
                  <tr key={w.id}>
                    <td className="py-3 pr-3 font-bold text-[#111111]">
                      {w.customerName}
                    </td>
                    <td className="py-3 pr-3 text-[#777777]">{w.organization}</td>
                    <td className="py-3 pr-3">
                      <div className="flex flex-wrap gap-1.5">
                        {w.products.map((prod) => (
                          <span
                            key={`${w.id}-${prod.modelNumber}`}
                            className="rounded-full border border-[#EAEAEA] bg-[#F7F7F5] px-2.5 py-0.5 text-[11px] font-medium text-[#111111]"
                          >
                            {prod.name} ({prod.modelNumber})
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="py-3 font-mono text-[#777777]">
                      {new Date(w.updatedAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
