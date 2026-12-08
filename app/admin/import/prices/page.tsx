"use client";

import Link from "next/link";
import { useState } from "react";
import * as XLSX from "xlsx";
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  History,
  Upload,
} from "lucide-react";
import { useAdminStore } from "@/components/admin/AdminStoreProvider";
import { cn, formatINR } from "@/lib/utils";

type MatchStatus = "Matched" | "Unmatched" | "Duplicate" | "Invalid";

interface ParsedPriceRow {
  rowIndex: number;
  rawModel: string;
  rawPrice: string;
  parsedPrice: number | null;
  status: MatchStatus;
  selected: boolean;
  productId: string | null;
  productName: string;
  brandName: string;
  currentPrice: number | null;
  note: string;
}

export default function AdminPriceImporterPage() {
  const { products, adminUser, applyPriceUpdates, addImportHistory } =
    useAdminStore();

  const [fileName, setFileName] = useState("");
  const [rows, setRows] = useState<ParsedPriceRow[]>([]);
  const [filterStatus, setFilterStatus] = useState<"ALL" | MatchStatus>("ALL");
  const [parseError, setParseError] = useState("");
  const [appliedCount, setAppliedCount] = useState<number | null>(null);

  const normalizeKey = (val: string) =>
    val.trim().toUpperCase().replace(/\s+/g, "");

  const findProductByModelOrSku = (code: string) => {
    const key = normalizeKey(code);
    if (!key) return null;
    return (
      products.find((p) => {
        const modelKey = normalizeKey(p.modelNumber ?? "");
        const skuKey = normalizeKey(p.sku ?? "");
        return (modelKey && modelKey === key) || (skuKey && skuKey === key);
      }) ?? null
    );
  };

  const processSheetRows = (sheetObjects: Record<string, unknown>[], sourceName: string) => {
    setFileName(sourceName);
    setAppliedCount(null);
    setParseError("");

    const seenKeys = new Map<string, number>();
    const evaluated: ParsedPriceRow[] = [];

    sheetObjects.forEach((rawRow, idx) => {
      const normalizedEntries = Object.entries(rawRow).reduce<Record<string, unknown>>(
        (acc, [k, v]) => {
          acc[k.trim().toLowerCase()] = v;
          return acc;
        },
        {}
      );

      const modelCell =
        normalizedEntries["model number"] ??
        normalizedEntries["model"] ??
        normalizedEntries["sku"] ??
        normalizedEntries["model / sku"] ??
        Object.values(rawRow)[0];

      const priceCell =
        normalizedEntries["price"] ??
        normalizedEntries["selling price"] ??
        normalizedEntries["new price"] ??
        normalizedEntries["rate"] ??
        Object.values(rawRow)[1];

      const rawModel = modelCell !== undefined && modelCell !== null ? String(modelCell).trim() : "";
      const rawPrice = priceCell !== undefined && priceCell !== null ? String(priceCell).trim() : "";

      if (!rawModel && !rawPrice) return;

      const numericStr = rawPrice.replace(/[₹$,\s]+/g, "");
      const parsedNum = numericStr ? Number(numericStr) : NaN;
      const validPrice = Number.isFinite(parsedNum) && parsedNum > 0 ? parsedNum : null;

      const normKey = normalizeKey(rawModel);
      const count = (seenKeys.get(normKey) ?? 0) + 1;
      seenKeys.set(normKey, count);

      if (!validPrice) {
        const matchedProd = findProductByModelOrSku(rawModel);
        evaluated.push({
          rowIndex: idx + 2,
          rawModel,
          rawPrice,
          parsedPrice: null,
          status: "Invalid",
          selected: false,
          productId: matchedProd?.id ?? null,
          productName: matchedProd?.name ?? "-",
          brandName: matchedProd?.brand?.name ?? "-",
          currentPrice: matchedProd?.price ?? null,
          note: rawPrice
            ? "Non-numeric or <= 0 price. Existing price preserved."
            : "Blank price cell. Existing price will not be overwritten.",
        });
        return;
      }

      if (count > 1) {
        const matchedProd = findProductByModelOrSku(rawModel);
        evaluated.push({
          rowIndex: idx + 2,
          rawModel,
          rawPrice,
          parsedPrice: validPrice,
          status: "Duplicate",
          selected: false,
          productId: matchedProd?.id ?? null,
          productName: matchedProd?.name ?? "-",
          brandName: matchedProd?.brand?.name ?? "-",
          currentPrice: matchedProd?.price ?? null,
          note: "Duplicate Model/SKU row in uploaded sheet.",
        });
        return;
      }

      const match = findProductByModelOrSku(rawModel);
      if (!match) {
        evaluated.push({
          rowIndex: idx + 2,
          rawModel,
          rawPrice,
          parsedPrice: validPrice,
          status: "Unmatched",
          selected: false,
          productId: null,
          productName: "Not found in catalog",
          brandName: "-",
          currentPrice: null,
          note: "No existing catalog product matches this Model/SKU. Will NOT create product.",
        });
        return;
      }

      evaluated.push({
        rowIndex: idx + 2,
        rawModel,
        rawPrice,
        parsedPrice: validPrice,
        status: "Matched",
        selected: true,
        productId: match.id,
        productName: match.name,
        brandName: match.brand?.name ?? "-",
        currentPrice: match.price,
        note: "Ready to update price only.",
      });
    });

    if (evaluated.length === 0) {
      setParseError(
        "No valid rows found. Ensure columns are named 'Model Number' (or 'SKU') and 'Price'."
      );
      setRows([]);
      return;
    }

    setRows(evaluated);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: "array" });
      const firstSheet = workbook.SheetNames[0];
      if (!firstSheet) {
        setParseError("Uploaded file contains no worksheets.");
        return;
      }
      const sheet = workbook.Sheets[firstSheet];
      const json = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
        defval: "",
      });
      processSheetRows(json, file.name);
    } catch {
      setParseError("Failed to read Excel/CSV file. Upload a valid .xlsx, .xls, or .csv.");
    }
  };

  const handleDownloadSample = () => {
    const templateRows = products.slice(0, 10).map((p) => ({
      "Model Number": p.modelNumber || p.sku || p.name,
      Price: p.price ?? 0,
    }));
    const rowsToWrite =
      templateRows.length > 0
        ? templateRows
        : [{ "Model Number": "MODEL-SKU", Price: 0 }];
    const ws = XLSX.utils.json_to_sheet(rowsToWrite);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "PriceUpdate");
    XLSX.writeFile(wb, "lovokit-price-update-template.xlsx");
  };

  const handleConfirmPriceUpdates = () => {
    const updates = rows
      .filter(
        (r) =>
          r.selected &&
          r.status === "Matched" &&
          r.productId &&
          r.parsedPrice !== null
      )
      .map((r) => ({
        productId: r.productId as string,
        newPrice: r.parsedPrice as number,
      }));

    if (updates.length === 0) return;

    applyPriceUpdates(updates, fileName || "Excel Price Upload");
    const unmatchedOrFailed = rows.filter((r) => r.status !== "Matched").length;
    addImportHistory({
      id: `imp-price-${Date.now()}`,
      type: "Price Excel",
      sourceLabel: fileName || "price-sheet.xlsx",
      totalProcessed: rows.length,
      importedCount: updates.length,
      skippedCount: rows.length - updates.length - unmatchedOrFailed,
      failedCount: unmatchedOrFailed,
      status: unmatchedOrFailed > 0 ? "Partial" : "Completed",
      actor: adminUser?.email || "Administrator",
      timestamp: new Date().toISOString(),
      notes: `Updated pricing on ${updates.length} matched product(s); descriptions/images untouched.`,
    });

    setAppliedCount(updates.length);
  };

  const handleExportUnmatched = () => {
    const problemRows = rows.filter((r) => r.status !== "Matched");
    if (problemRows.length === 0) return;
    const exportData = problemRows.map((r) => ({
      "Row #": r.rowIndex,
      "Model Number": r.rawModel,
      "Excel Price": r.rawPrice,
      Status: r.status,
      Notes: r.note,
    }));
    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "UnmatchedRows");
    XLSX.writeFile(wb, "lovokit-unmatched-price-rows.xlsx");
  };

  const matchedCount = rows.filter((r) => r.status === "Matched").length;
  const unmatchedCount = rows.filter((r) => r.status === "Unmatched").length;
  const duplicateCount = rows.filter((r) => r.status === "Duplicate").length;
  const invalidCount = rows.filter((r) => r.status === "Invalid").length;

  const displayedRows =
    filterStatus === "ALL" ? rows : rows.filter((r) => r.status === filterStatus);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111111]">
            Excel Price Importer
          </h1>
          <p className="text-sm text-[#777777]">
            Upload `.xlsx`, `.xls`, or `.csv` price sheets. Strictly matches by Model Number / SKU
            and updates only product pricing.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadSample}
            className="inline-flex h-10 items-center gap-2 rounded-full border border-[#EAEAEA] bg-white px-4 text-xs font-semibold text-[#111111] hover:border-[#111111]"
          >
            <Download className="h-3.5 w-3.5" />
            Download Excel Template
          </button>
          <Link
            href="/admin/import/history"
            className="inline-flex h-10 items-center gap-2 rounded-full border border-[#EAEAEA] bg-white px-4 text-xs font-semibold text-[#111111] hover:border-[#111111]"
          >
            <History className="h-3.5 w-3.5" />
            Import History
          </Link>
        </div>
      </div>

      {/* Upload Dropzone */}
      <div className="rounded-3xl border border-[#EAEAEA] bg-white p-6 space-y-4">
        <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#EAEAEA] bg-[#F7F7F5] p-8 text-center">
          <FileSpreadsheet className="h-10 w-10 text-[#111111]" />
          <p className="mt-3 text-sm font-bold text-[#111111]">
            Upload Excel Price Sheet (.xlsx, .xls, .csv)
          </p>
          <p className="mt-1 max-w-md text-xs text-[#777777]">
            Required columns: <code className="font-mono text-[#111111]">Model Number</code> (or{" "}
            <code className="font-mono text-[#111111]">SKU</code>) and{" "}
            <code className="font-mono text-[#111111]">Price</code>. Unmatched SKUs will never
            auto-create products.
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-[#F5B900] px-5 text-xs font-bold text-[#111111] hover:bg-[#eab100]">
              <Upload className="h-3.5 w-3.5" />
              Choose Excel File
              <input
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
          </div>
          {fileName && (
            <p className="mt-3 text-xs font-medium text-[#111111]">
              Loaded: <span className="font-mono">{fileName}</span>
            </p>
          )}
        </div>

        {parseError && (
          <div className="flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            {parseError}
          </div>
        )}

        {appliedCount !== null && (
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-900">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-700" />
              Successfully updated pricing on {appliedCount} catalog product(s).
            </span>
            <Link href="/admin/products" className="underline">
              Verify in Products
            </Link>
          </div>
        )}
      </div>

      {/* Preview Table */}
      {rows.length > 0 && (
        <div className="rounded-3xl border border-[#EAEAEA] bg-white p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: "ALL", label: `All (${rows.length})` },
                  { id: "Matched", label: `Matched (${matchedCount})` },
                  { id: "Unmatched", label: `Unmatched (${unmatchedCount})` },
                  { id: "Duplicate", label: `Duplicate (${duplicateCount})` },
                  { id: "Invalid", label: `Invalid (${invalidCount})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilterStatus(tab.id)}
                  className={cn(
                    "rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors",
                    filterStatus === tab.id
                      ? "bg-[#111111] text-white"
                      : "border border-[#EAEAEA] bg-[#F7F7F5] text-[#777777] hover:text-[#111111]"
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {unmatchedCount + duplicateCount + invalidCount > 0 && (
                <button
                  type="button"
                  onClick={handleExportUnmatched}
                  className="inline-flex h-10 items-center gap-2 rounded-full border border-[#EAEAEA] bg-white px-4 text-xs font-semibold text-[#111111] hover:border-[#111111]"
                >
                  <Download className="h-3.5 w-3.5" />
                  Export Unmatched / Invalid
                </button>
              )}
              <button
                type="button"
                disabled={matchedCount === 0}
                onClick={handleConfirmPriceUpdates}
                className="inline-flex h-10 items-center gap-2 rounded-full bg-[#F5B900] px-5 text-xs font-bold text-[#111111] hover:bg-[#eab100] disabled:opacity-50"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                Confirm Price Update
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#EAEAEA] text-[11px] font-semibold uppercase tracking-wider text-[#777777]">
                  <th className="py-3 pr-3">Apply</th>
                  <th className="py-3 pr-3">Model / SKU</th>
                  <th className="py-3 pr-3">Catalog Product</th>
                  <th className="py-3 pr-3">Brand</th>
                  <th className="py-3 pr-3">Existing Price</th>
                  <th className="py-3 pr-3">Excel New Price</th>
                  <th className="py-3 pr-3">Match Status</th>
                  <th className="py-3">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAEAEA]">
                {displayedRows.map((row) => (
                  <tr key={`${row.rowIndex}-${row.rawModel}`}>
                    <td className="py-3 pr-3">
                      <input
                        type="checkbox"
                        disabled={row.status !== "Matched"}
                        checked={row.selected}
                        onChange={(e) =>
                          setRows((prev) =>
                            prev.map((r) =>
                              r.rowIndex === row.rowIndex
                                ? { ...r, selected: e.target.checked }
                                : r
                            )
                          )
                        }
                      />
                    </td>
                    <td className="py-3 pr-3 font-mono font-bold text-[#111111]">
                      {row.rawModel || "-"}
                    </td>
                    <td className="py-3 pr-3 font-medium text-[#111111]">
                      {row.productName}
                    </td>
                    <td className="py-3 pr-3 text-[#777777]">{row.brandName}</td>
                    <td className="py-3 pr-3 font-mono text-[#777777]">
                      {row.currentPrice !== null ? formatINR(row.currentPrice) : "RFQ / Unset"}
                    </td>
                    <td className="py-3 pr-3 font-mono font-bold text-[#111111]">
                      {row.parsedPrice !== null ? formatINR(row.parsedPrice) : row.rawPrice || "-"}
                    </td>
                    <td className="py-3 pr-3">
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase",
                          row.status === "Matched"
                            ? "bg-emerald-50 text-emerald-700"
                            : row.status === "Unmatched"
                              ? "bg-[#F5B900]/20 text-[#111111]"
                              : "bg-red-50 text-red-700"
                        )}
                      >
                        {row.status}
                      </span>
                    </td>
                    <td className="py-3 text-[#777777]">{row.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
