"use client";

import Link from "next/link";
import { useState } from "react";
import * as XLSX from "xlsx";
import {
  Download,
  FileSpreadsheet,
  Globe,
  History,
  Search,
} from "lucide-react";
import { AdminPagination } from "@/components/admin/AdminPagination";
import { useAdminStore } from "@/components/admin/AdminStoreProvider";
import type { ImportHistoryEntry } from "@/lib/types/admin";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 15;

export default function AdminImportHistoryPage() {
  const { importHistory } = useAdminStore();
  const [typeFilter, setTypeFilter] = useState<string>("ALL");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  const filtered = importHistory.filter((item) => {
    const matchesType = typeFilter === "ALL" || item.type === typeFilter;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      item.sourceLabel.toLowerCase().includes(q) ||
      (item.brandName ?? "").toLowerCase().includes(q) ||
      (item.notes ?? "").toLowerCase().includes(q);
    return matchesType && matchesQuery;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const handleExportLogs = () => {
    const exportRows = filtered.map((entry: ImportHistoryEntry) => ({
      ID: entry.id,
      Type: entry.type,
      Source: entry.sourceLabel,
      Brand: entry.brandName ?? "-",
      Category: entry.categoryName ?? "-",
      Subcategory: entry.subcategoryName ?? "-",
      Total: entry.totalProcessed,
      Imported: entry.importedCount,
      Skipped: entry.skippedCount,
      Failed: entry.failedCount,
      Status: entry.status,
      Operator: entry.actor,
      Timestamp: entry.timestamp,
      Notes: entry.notes ?? "",
    }));
    const ws = XLSX.utils.json_to_sheet(exportRows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "ImportHistory");
    XLSX.writeFile(wb, "lovokit-import-history.xlsx");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111111]">
            Import History &amp; Audit Logs
          </h1>
          <p className="text-sm text-[#777777]">
            Complete log of URL extractions, series discoveries, and Excel SKU price updates.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/admin/import/products"
            className="inline-flex h-10 items-center gap-2 rounded-full border border-[#EAEAEA] bg-white px-4 text-xs font-semibold text-[#111111] hover:border-[#111111]"
          >
            <Globe className="h-3.5 w-3.5" />
            Product Importer
          </Link>
          <Link
            href="/admin/import/prices"
            className="inline-flex h-10 items-center gap-2 rounded-full border border-[#EAEAEA] bg-white px-4 text-xs font-semibold text-[#111111] hover:border-[#111111]"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            Price Importer
          </Link>
          <button
            type="button"
            onClick={handleExportLogs}
            className="inline-flex h-10 items-center gap-2 rounded-full bg-[#F5B900] px-4 text-xs font-bold text-[#111111] hover:bg-[#eab100]"
          >
            <Download className="h-3.5 w-3.5" />
            Export Logs (.xlsx)
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-[#EAEAEA] bg-white p-4">
        <div className="relative min-w-[240px] flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777777]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by source URL, filename, brand, or notes..."
            className="h-10 w-full rounded-full border border-[#EAEAEA] bg-[#F7F7F5] pl-10 pr-4 text-xs focus:border-[#111111] focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {[
            "ALL",
            "Product URL",
            "Price Excel",
            "Category Importer",
            "Subcategory Importer",
          ].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTypeFilter(t)}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors",
                typeFilter === t
                  ? "bg-[#111111] text-white"
                  : "border border-[#EAEAEA] bg-[#F7F7F5] text-[#777777] hover:text-[#111111]"
              )}
            >
              {t === "ALL" ? "All Types" : t}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="rounded-3xl border border-[#EAEAEA] bg-white p-6">
        {filtered.length === 0 ? (
          <div className="py-12 text-center text-sm text-[#777777]">
            <History className="mx-auto mb-2 h-8 w-8 text-[#777777]" />
            No import records match your filter criteria.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#EAEAEA] text-[11px] font-semibold uppercase tracking-wider text-[#777777]">
                  <th className="py-3 pr-3">Type</th>
                  <th className="py-3 pr-3">Source / Hierarchy</th>
                  <th className="py-3 pr-3">Processed</th>
                  <th className="py-3 pr-3">Imported</th>
                  <th className="py-3 pr-3">Skipped</th>
                  <th className="py-3 pr-3">Failed</th>
                  <th className="py-3 pr-3">Status</th>
                  <th className="py-3 pr-3">Operator</th>
                  <th className="py-3">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAEAEA]">
                {paginated.map((entry) => (
                  <tr key={entry.id}>
                    <td className="py-3 pr-3 font-bold text-[#111111]">
                      {entry.type}
                    </td>
                    <td className="py-3 pr-3">
                      <p className="font-mono text-[#111111]">
                        {entry.sourceLabel}
                      </p>
                      {(entry.brandName || entry.categoryName) && (
                        <p className="text-[11px] text-[#777777]">
                          {[entry.brandName, entry.categoryName, entry.subcategoryName]
                            .filter(Boolean)
                            .join(" -> ")}
                        </p>
                      )}
                    </td>
                    <td className="py-3 pr-3 font-mono">{entry.totalProcessed}</td>
                    <td className="py-3 pr-3 font-mono">{entry.importedCount}</td>
                    <td className="py-3 pr-3 font-mono text-[#777777]">
                      {entry.skippedCount}
                    </td>
                    <td className="py-3 pr-3 font-mono text-red-600">
                      {entry.failedCount}
                    </td>
                    <td className="py-3 pr-3">
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase",
                          entry.status === "Completed"
                            ? "bg-emerald-50 text-emerald-700"
                            : entry.status === "Partial"
                              ? "bg-[#F5B900]/20 text-[#111111]"
                              : "bg-red-50 text-red-700"
                        )}
                      >
                        {entry.status}
                      </span>
                    </td>
                    <td className="py-3 pr-3 text-[#777777]">
                      <p>{entry.actor}</p>
                      <p className="font-mono text-[10px]">
                        {new Date(entry.timestamp).toLocaleString()}
                      </p>
                    </td>
                    <td className="py-3 text-[#777777]">{entry.notes ?? "-"}</td>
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
          itemLabel="import runs"
          onPageChange={setPage}
        />
      </div>
    </div>
  );
}
