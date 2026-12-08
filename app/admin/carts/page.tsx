"use client";

import { useState } from "react";
import { ShoppingBag, Search } from "lucide-react";
import { useAdminStore } from "@/components/admin/AdminStoreProvider";
import { formatINR } from "@/lib/utils";

export default function AdminCartsPage() {
  const { carts } = useAdminStore();
  const [query, setQuery] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(carts[0]?.id ?? null);

  const filtered = carts.filter((c) => {
    const q = query.trim().toLowerCase();
    return (
      !q ||
      c.customerName.toLowerCase().includes(q) ||
      c.customerEmail.toLowerCase().includes(q) ||
      c.items.some((i) => i.productName.toLowerCase().includes(q))
    );
  });

  const totalPipelineValue = carts.reduce((sum, c) => sum + c.cartValue, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111111]">
            Active Customer Carts
          </h1>
          <p className="text-sm text-[#777777]">
            Inspect active B2B and engineering customer shopping carts to follow up on high-value
            RFQs.
          </p>
        </div>
        <div className="rounded-full border border-[#EAEAEA] bg-white px-4 py-2 text-xs font-bold text-[#111111]">
          Cart Pipeline: <span className="font-mono">{formatINR(totalPipelineValue)}</span>
        </div>
      </div>

      <div className="rounded-3xl border border-[#EAEAEA] bg-white p-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777777]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search customer name, email, or instrument in cart..."
            className="h-10 w-full rounded-full border border-[#EAEAEA] bg-[#F7F7F5] pl-10 pr-4 text-xs focus:border-[#111111] focus:outline-none"
          />
        </div>
      </div>

      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="rounded-3xl border border-[#EAEAEA] bg-white py-12 text-center text-sm text-[#777777]">
            <ShoppingBag className="mx-auto mb-2 h-8 w-8 text-[#777777]" />
            No active customer carts found.
          </div>
        ) : (
          filtered.map((cart) => {
            const isOpen = expandedId === cart.id;
            return (
              <div
                key={cart.id}
                className="rounded-3xl border border-[#EAEAEA] bg-white p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-[#111111]">
                      {cart.customerName}
                    </p>
                    <p className="text-xs text-[#777777]">
                      {cart.customerEmail} · {cart.organization} · Last active{" "}
                      {new Date(cart.lastUpdated).toLocaleString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <p className="font-mono text-sm font-bold text-[#111111]">
                        {formatINR(cart.cartValue)}
                      </p>
                      <p className="text-[11px] text-[#777777]">
                        {cart.items.reduce((s, i) => s + i.quantity, 0)} unit(s)
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setExpandedId(isOpen ? null : cart.id)}
                      className="inline-flex h-9 items-center rounded-full border border-[#EAEAEA] bg-[#F7F7F5] px-4 text-xs font-semibold text-[#111111] hover:border-[#111111]"
                    >
                      {isOpen ? "Hide Items" : "Inspect Cart"}
                    </button>
                  </div>
                </div>

                {isOpen && (
                  <div className="mt-4 border-t border-[#EAEAEA] pt-3">
                    <div className="divide-y divide-[#EAEAEA] text-xs">
                      {cart.items.map((item) => (
                        <div
                          key={`${cart.id}-${item.modelNumber}`}
                          className="flex items-center justify-between py-2"
                        >
                          <span className="font-medium text-[#111111]">
                            {item.productName} ({item.modelNumber}){" "}
                            <span className="text-[#777777]">× {item.quantity}</span>
                          </span>
                          <span className="font-mono font-bold text-[#111111]">
                            {formatINR(item.unitPrice * item.quantity)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
