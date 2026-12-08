"use client";

import { useState } from "react";
import { Download, FileSpreadsheet } from "lucide-react";
import { AdminPagination } from "@/components/admin/AdminPagination";
import { useAdminStore } from "@/components/admin/AdminStoreProvider";
import { formatINR } from "@/lib/utils";

type ReportType = "sales" | "gst" | "inventory" | "customers";
const PAGE_SIZE = 20;

export default function AdminReportsPage() {
  const { orders, products, customers } = useAdminStore();
  const [selectedReport, setSelectedReport] = useState<ReportType>("sales");
  const [page, setPage] = useState(1);

  const activeRowsCount =
    selectedReport === "inventory"
      ? products.length
      : selectedReport === "customers"
        ? customers.length
        : orders.length;
  const totalPages = Math.max(1, Math.ceil(activeRowsCount / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * PAGE_SIZE;
  const end = safePage * PAGE_SIZE;

  const downloadCsv = (filename: string, rows: string[][]) => {
    const csv = rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExport = () => {
    if (selectedReport === "sales" || selectedReport === "gst") {
      downloadCsv(`lovokit-${selectedReport}-report.csv`, [
        ["OrderNumber", "Date", "Customer", "GSTIN", "Subtotal", "GST_18", "Total", "Status"],
        ...orders.map((o) => [
          o.orderNumber,
          o.createdAt,
          o.customerName,
          o.gstin || "",
          String(o.subtotal),
          String(o.gstAmount),
          String(o.totalAmount),
          o.orderStatus,
        ]),
      ]);
    } else if (selectedReport === "inventory") {
      downloadCsv("lovokit-inventory-valuation.csv", [
        ["SKU", "Model", "Name", "StockQty", "UnitPrice", "StockValuation"],
        ...products.map((p) => [
          p.sku || "",
          p.modelNumber || "",
          p.name,
          String(p.stockQuantity ?? 0),
          String(p.price ?? 0),
          String((p.stockQuantity ?? 0) * (p.price ?? 0)),
        ]),
      ]);
    } else {
      downloadCsv("lovokit-customers-report.csv", [
        ["Name", "Email", "Organization", "GSTIN", "Orders", "TotalSpent", "Status"],
        ...customers.map((c) => [
          c.name,
          c.email,
          c.organization,
          c.gstin || "",
          String(c.totalOrders),
          String(c.totalSpent),
          c.status,
        ]),
      ]);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111111]">
            Business &amp; GST Reports
          </h1>
          <p className="mt-1 text-xs text-[#777777] sm:text-sm">
            Generate and export structured CSV datasets for accounting, GST filing, and
            inventory audits.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExport}
          className="inline-flex h-10 items-center gap-2 rounded-full bg-[#F5B900] px-5 text-xs font-semibold text-[#111111] transition hover:bg-[#E0A800]"
        >
          <Download className="h-4 w-4" />
          Download Selected CSV
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { key: "sales", title: "Sales & Order Ledger", desc: "All orders, payment modes & totals" },
          { key: "gst", title: "GST Tax Invoice Register", desc: "Taxable base, 18% GST & buyer GSTINs" },
          { key: "inventory", title: "Inventory Valuation", desc: "Stock quantities & asset value per SKU" },
          { key: "customers", title: "Customer Spend Report", desc: "B2B accounts, order counts & LTV" },
        ].map((rep) => (
          <button
            key={rep.key}
            type="button"
            onClick={() => {
              setSelectedReport(rep.key as ReportType);
              setPage(1);
            }}
            className={`rounded-2xl border p-5 text-left transition ${
              selectedReport === rep.key
                ? "border-[#111111] bg-[#111111] text-white"
                : "border-[#EAEAEA] bg-white hover:border-[#111111]"
            }`}
          >
            <FileSpreadsheet
              className={`h-5 w-5 ${
                selectedReport === rep.key ? "text-[#F5B900]" : "text-[#111111]"
              }`}
            />
            <p className="mt-3 text-sm font-bold">{rep.title}</p>
            <p
              className={`mt-1 text-xs ${
                selectedReport === rep.key ? "text-white/75" : "text-[#777777]"
              }`}
            >
              {rep.desc}
            </p>
          </button>
        ))}
      </div>

      {/* Report Preview Table */}
      <div className="rounded-3xl border border-[#EAEAEA] bg-white p-6">
        <h2 className="mb-4 text-base font-bold text-[#111111]">
          Live Report Preview
        </h2>
        <div className="overflow-x-auto">
          {(selectedReport === "sales" || selectedReport === "gst") && (
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#EAEAEA] font-mono text-[10px] uppercase text-[#777777]">
                <tr>
                  <th className="py-2.5 pr-4">Order #</th>
                  <th className="py-2.5 pr-4">Customer</th>
                  <th className="py-2.5 pr-4">GSTIN</th>
                  <th className="py-2.5 pr-4">Taxable</th>
                  <th className="py-2.5 pr-4">GST (18%)</th>
                  <th className="py-2.5 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAEAEA]">
                {orders.slice(start, end).map((o) => (
                  <tr key={o.id}>
                    <td className="py-3 pr-4 font-mono font-bold">{o.orderNumber}</td>
                    <td className="py-3 pr-4">{o.customerName}</td>
                    <td className="py-3 pr-4 font-mono text-[#777777]">{o.gstin || "—"}</td>
                    <td className="py-3 pr-4 font-mono">{formatINR(o.subtotal)}</td>
                    <td className="py-3 pr-4 font-mono">{formatINR(o.gstAmount)}</td>
                    <td className="py-3 text-right font-mono font-bold">
                      {formatINR(o.totalAmount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {selectedReport === "inventory" && (
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#EAEAEA] font-mono text-[10px] uppercase text-[#777777]">
                <tr>
                  <th className="py-2.5 pr-4">SKU</th>
                  <th className="py-2.5 pr-4">Instrument</th>
                  <th className="py-2.5 pr-4">Stock</th>
                  <th className="py-2.5 pr-4">Unit Price</th>
                  <th className="py-2.5 text-right">Stock Valuation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAEAEA]">
                {products.slice(start, end).map((p) => (
                  <tr key={p.id}>
                    <td className="py-3 pr-4 font-mono">{p.sku}</td>
                    <td className="py-3 pr-4 font-medium">{p.name}</td>
                    <td className="py-3 pr-4 font-mono">{p.stockQuantity ?? 0}</td>
                    <td className="py-3 pr-4 font-mono">{formatINR(p.price)}</td>
                    <td className="py-3 text-right font-mono font-bold">
                      {formatINR((p.stockQuantity ?? 0) * (p.price ?? 0))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {selectedReport === "customers" && (
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#EAEAEA] font-mono text-[10px] uppercase text-[#777777]">
                <tr>
                  <th className="py-2.5 pr-4">Customer</th>
                  <th className="py-2.5 pr-4">Organization</th>
                  <th className="py-2.5 pr-4">GSTIN</th>
                  <th className="py-2.5 pr-4">Orders</th>
                  <th className="py-2.5 text-right">Total Spent</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAEAEA]">
                {customers.slice(start, end).map((c) => (
                  <tr key={c.id}>
                    <td className="py-3 pr-4 font-semibold">{c.name}</td>
                    <td className="py-3 pr-4 text-[#777777]">{c.organization}</td>
                    <td className="py-3 pr-4 font-mono">{c.gstin || "—"}</td>
                    <td className="py-3 pr-4 font-mono">{c.totalOrders}</td>
                    <td className="py-3 text-right font-mono font-bold">
                      {formatINR(c.totalSpent)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        <AdminPagination
          page={safePage}
          totalPages={totalPages}
          totalItems={activeRowsCount}
          itemLabel="records"
          onPageChange={setPage}
        />
      </div>
    </div>
  );
}
