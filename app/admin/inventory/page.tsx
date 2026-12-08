"use client";

import { useState } from "react";
import { AlertTriangle, Boxes, Minus, Plus, Search, XCircle } from "lucide-react";
import { AdminPagination } from "@/components/admin/AdminPagination";
import { useAdminStore } from "@/components/admin/AdminStoreProvider";
import { formatINR } from "@/lib/utils";

type StockTab = "all" | "low" | "out";
const PAGE_SIZE = 20;

export default function AdminInventoryPage() {
  const { products, inventoryLogs, adjustStock } = useAdminStore();
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState<StockTab>("all");
  const [reasons, setReasons] = useState<Record<string, string>>({});
  const [page, setPage] = useState(1);

  const totalUnits = products.reduce((sum, p) => sum + (p.stockQuantity ?? 0), 0);
  const lowStockCount = products.filter(
    (p) => (p.stockQuantity ?? 0) > 0 && (p.stockQuantity ?? 0) <= p.lowStockThreshold
  ).length;
  const outOfStockCount = products.filter((p) => (p.stockQuantity ?? 0) === 0).length;

  const filtered = products.filter((p) => {
    const qty = p.stockQuantity ?? 0;
    if (tab === "low" && !(qty > 0 && qty <= p.lowStockThreshold)) return false;
    if (tab === "out" && qty !== 0) return false;
    if (search.trim()) {
      const text = [p.name, p.sku, p.modelNumber].filter(Boolean).join(" ").toLowerCase();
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
          Inventory &amp; SKU Stock Control
        </h1>
        <p className="mt-1 text-xs text-[#777777] sm:text-sm">
          Track unit counts, low-stock alerts, out-of-stock SKUs, and live adjustment logs.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#EAEAEA] bg-white p-5">
          <Boxes className="h-4 w-4 text-[#111111]" />
          <p className="mt-3 font-mono text-2xl font-bold text-[#111111]">
            {totalUnits} Units
          </p>
          <p className="text-xs text-[#777777]">Total Stock Across {products.length} SKUs</p>
        </div>
        <div className="rounded-2xl border border-[#EAEAEA] bg-white p-5">
          <AlertTriangle className="h-4 w-4 text-[#F5B900]" />
          <p className="mt-3 font-mono text-2xl font-bold text-[#111111]">
            {lowStockCount} SKUs
          </p>
          <p className="text-xs text-[#777777]">Low Stock Alerts (≤ threshold)</p>
        </div>
        <div className="rounded-2xl border border-[#EAEAEA] bg-white p-5">
          <XCircle className="h-4 w-4 text-red-600" />
          <p className="mt-3 font-mono text-2xl font-bold text-[#111111]">
            {outOfStockCount} SKUs
          </p>
          <p className="text-xs text-[#777777]">Out of Stock</p>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-full border border-[#EAEAEA] bg-white p-1">
          {[
            { key: "all", label: `All (${products.length})` },
            { key: "low", label: `Low Stock (${lowStockCount})` },
            { key: "out", label: `Out of Stock (${outOfStockCount})` },
          ].map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => {
                setTab(item.key as StockTab);
                setPage(1);
              }}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                tab === item.key
                  ? "bg-[#111111] text-white"
                  : "text-[#777777] hover:text-[#111111]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777777]" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Filter by SKU or model..."
            className="h-10 w-full rounded-full border border-[#EAEAEA] bg-white pl-10 pr-4 text-xs focus:border-[#111111] focus:outline-none"
          />
        </div>
      </div>

      {/* Inventory Table */}
      <div className="overflow-hidden rounded-3xl border border-[#EAEAEA] bg-white">
        {paginated.length === 0 ? (
          <div className="p-12 text-center text-sm text-[#777777]">
            No inventory items match the selected filter.
          </div>
        ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#EAEAEA] bg-[#F7F7F5] font-mono text-[10px] uppercase text-[#777777]">
              <tr>
                <th className="px-5 py-3.5">SKU / Model</th>
                <th className="px-4 py-3.5">Instrument</th>
                <th className="px-4 py-3.5">Unit Price</th>
                <th className="px-4 py-3.5">Stock Level</th>
                <th className="px-4 py-3.5">Adjustment Reason</th>
                <th className="px-5 py-3.5 text-right">Quick Adjust</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAEAEA]">
              {paginated.map((p) => {
                const qty = p.stockQuantity ?? 0;
                const reason = reasons[p.id] ?? "";
                return (
                  <tr key={p.id} className="hover:bg-[#F7F7F5]/60">
                    <td className="px-5 py-3.5 font-mono">
                      <p className="font-bold text-[#111111]">{p.sku}</p>
                      <p className="text-[10px] text-[#777777]">{p.modelNumber}</p>
                    </td>
                    <td className="px-4 py-3.5 font-medium text-[#111111] max-w-xs truncate">
                      {p.name}
                    </td>
                    <td className="px-4 py-3.5 font-mono">{formatINR(p.price)}</td>
                    <td className="px-4 py-3.5 font-mono">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          qty === 0
                            ? "bg-red-50 text-red-700"
                            : qty <= p.lowStockThreshold
                            ? "bg-[#F5B900]/30 text-[#111111]"
                            : "bg-emerald-50 text-emerald-700"
                        }`}
                      >
                        {qty} units
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <input
                        type="text"
                        value={reason}
                        onChange={(e) =>
                          setReasons((prev) => ({ ...prev, [p.id]: e.target.value }))
                        }
                        placeholder="Restock / Audit / RMA..."
                        className="h-8 w-44 rounded-lg border border-[#EAEAEA] bg-[#F7F7F5] px-2.5 text-xs"
                      />
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            adjustStock(p.id, -1, reason || "Manual decrement")
                          }
                          className="flex h-8 w-8 items-center justify-center rounded-full border border-[#EAEAEA] bg-white hover:border-[#111111]"
                          aria-label="Decrease stock by 1"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            adjustStock(p.id, 1, reason || "Manual restock +1")
                          }
                          className="flex h-8 w-8 items-center justify-center rounded-full border border-[#EAEAEA] bg-white hover:border-[#111111]"
                          aria-label="Increase stock by 1"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            adjustStock(p.id, 5, reason || "Batch restock +5")
                          }
                          className="h-8 rounded-full bg-[#F5B900] px-3 font-mono text-[11px] font-bold text-[#111111]"
                        >
                          +5
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        )}
        <AdminPagination
          page={safePage}
          totalPages={totalPages}
          totalItems={filtered.length}
          itemLabel="SKUs"
          onPageChange={setPage}
        />
      </div>

      {/* Inventory Audit Log */}
      <div className="rounded-3xl border border-[#EAEAEA] bg-white p-6">
        <h2 className="mb-4 text-base font-bold text-[#111111]">
          Inventory Adjustment History
        </h2>
        {inventoryLogs.length === 0 ? (
          <p className="py-6 text-center text-xs text-[#777777]">
            No manual stock adjustments logged in Supabase yet.
          </p>
        ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#EAEAEA] font-mono text-[10px] uppercase text-[#777777]">
              <tr>
                <th className="py-2.5 pr-4">Timestamp</th>
                <th className="py-2.5 pr-4">SKU</th>
                <th className="py-2.5 pr-4">Product</th>
                <th className="py-2.5 pr-4">Change</th>
                <th className="py-2.5 pr-4">New Stock</th>
                <th className="py-2.5 pr-4">Reason</th>
                <th className="py-2.5">Actor</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAEAEA]">
              {inventoryLogs.map((log) => (
                <tr key={log.id}>
                  <td className="py-3 pr-4 font-mono text-[11px] text-[#777777]">
                    {new Date(log.timestamp).toLocaleString("en-IN")}
                  </td>
                  <td className="py-3 pr-4 font-mono font-semibold">{log.sku}</td>
                  <td className="py-3 pr-4 max-w-xs truncate">{log.productName}</td>
                  <td className="py-3 pr-4 font-mono font-bold">
                    <span className={log.delta >= 0 ? "text-emerald-700" : "text-red-600"}>
                      {log.delta >= 0 ? `+${log.delta}` : log.delta}
                    </span>
                  </td>
                  <td className="py-3 pr-4 font-mono">{log.newQty}</td>
                  <td className="py-3 pr-4 text-[#777777]">{log.reason}</td>
                  <td className="py-3 font-medium">{log.actor}</td>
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
