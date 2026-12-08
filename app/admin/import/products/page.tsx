"use client";

import Link from "next/link";
import { useState } from "react";
import * as XLSX from "xlsx";
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  FileText,
  Globe,
  History,
  Layers,
  Loader2,
  RefreshCw,
  SlidersHorizontal,
  Upload,
} from "lucide-react";
import { useAdminStore } from "@/components/admin/AdminStoreProvider";
import type {
  ExtractedCandidateItem,
  ExtractMode,
  UrlExtractResult,
} from "@/app/api/admin/import/extract/route";
import type { AdminProduct } from "@/lib/types/admin";
import { cn, formatINR, slugify } from "@/lib/utils";

type PipelineStage = "FETCH" | "DISCOVER" | "RECONCILE" | "REVIEW" | "IMPORT";

interface ReviewCandidate extends ExtractedCandidateItem {
  selected: boolean;
  existingProductId: string | null;
  action: "create" | "update" | "skip";
  overwriteFields: {
    price: boolean;
    specs: boolean;
    description: boolean;
    images: boolean;
  };
  customPdfUrl: string;
  customPdfTitle: string;
}

const PIPELINE_STAGES: { id: PipelineStage; label: string }[] = [
  { id: "FETCH", label: "Fetch" },
  { id: "DISCOVER", label: "Discover" },
  { id: "RECONCILE", label: "Reconcile" },
  { id: "REVIEW", label: "Review" },
  { id: "IMPORT", label: "Import" },
];

export default function AdminProductImporterPage() {
  const {
    brands,
    categories,
    subcategories,
    products,
    adminUser,
    saveProduct,
    addImportHistory,
  } = useAdminStore();

  const [brandId, setBrandId] = useState(brands[0]?.id ?? "");
  const selectedBrand =
    brands.find((b) => b.id === brandId) ?? brands[0] ?? null;
  const effectiveBrandId = selectedBrand?.id ?? "";

  const filteredCategories =
    selectedBrand && selectedBrand.categoryIds.length > 0
      ? categories.filter((c) => selectedBrand.categoryIds.includes(c.id))
      : categories;

  const [categoryId, setCategoryId] = useState(filteredCategories[0]?.id ?? "");
  const effectiveCategoryId = filteredCategories.some((c) => c.id === categoryId)
    ? categoryId
    : filteredCategories[0]?.id ?? "";

  const filteredSubcategories = subcategories.filter((s) => {
    if (s.categoryId !== effectiveCategoryId) return false;
    if (!effectiveBrandId) return true;
    return !s.brandIds || s.brandIds.length === 0 || s.brandIds.includes(effectiveBrandId);
  });

  const [subcategoryId, setSubcategoryId] = useState(
    filteredSubcategories[0]?.id ?? ""
  );
  const effectiveSubcategoryId = filteredSubcategories.some(
    (s) => s.id === subcategoryId
  )
    ? subcategoryId
    : filteredSubcategories[0]?.id ?? "";

  const [mode, setMode] = useState<ExtractMode>("product");
  const [urlInput, setUrlInput] = useState("");
  const [stage, setStage] = useState<PipelineStage>("FETCH");
  const [loading, setLoading] = useState(false);
  const [globalError, setGlobalError] = useState("");
  const [fetchResults, setFetchResults] = useState<UrlExtractResult[]>([]);
  const [candidates, setCandidates] = useState<ReviewCandidate[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [importSummary, setImportSummary] = useState<{
    created: number;
    updated: number;
    skipped: number;
  } | null>(null);

  const reconcileItems = (items: ExtractedCandidateItem[]): ReviewCandidate[] => {
    return items.map((item) => {
      const normModel = item.modelNumber.trim().toLowerCase();
      const normSku = item.sku.trim().toLowerCase();
      const normSlug = slugify(item.name);

      const match = products.find((p) => {
        const pModel = (p.modelNumber ?? "").trim().toLowerCase();
        const pSku = (p.sku ?? "").trim().toLowerCase();
        return (
          (normModel && pModel && normModel === pModel) ||
          (normSku && pSku && normSku === pSku) ||
          p.slug === normSlug
        );
      });

      return {
        ...item,
        selected: !match,
        existingProductId: match?.id ?? null,
        action: match ? "skip" : "create",
        overwriteFields: {
          price: false,
          specs: true,
          description: false,
          images: true,
        },
        customPdfUrl: item.documents[0]?.url ?? "",
        customPdfTitle: item.documents[0]?.title ?? "Technical Datasheet",
      };
    });
  };

  const runExtraction = async (urlsToRun: string[]) => {
    setLoading(true);
    setGlobalError("");
    setImportSummary(null);
    setStage("FETCH");

    try {
      const res = await fetch("/api/admin/import/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          urls: urlsToRun,
        }),
      });

      const data = (await res.json()) as {
        error?: string;
        results?: UrlExtractResult[];
      };

      if (!res.ok) {
        setGlobalError(data.error ?? "Extraction request failed.");
        setLoading(false);
        return;
      }

      const results = data.results ?? [];
      setFetchResults(results);
      setStage("DISCOVER");

      const allItems = results.flatMap((r) => r.items);
      setStage("RECONCILE");
      const reconciled = reconcileItems(allItems);
      setCandidates(reconciled);
      setStage("REVIEW");
    } catch {
      setGlobalError("Unable to reach extraction endpoint. Check your connection.");
    } finally {
      setLoading(false);
    }
  };

  const handleStartExtract = async (e: React.FormEvent) => {
    e.preventDefault();
    const urls = urlInput
      .split(/\n+/)
      .map((line) => line.trim())
      .filter(Boolean);
    if (urls.length === 0) {
      setGlobalError("Enter one or more manufacturer product or series URLs.");
      return;
    }
    await runExtraction(urls);
  };

  const handleRetryFailed = async () => {
    const failedUrls = fetchResults
      .filter((r) => r.status === "failed")
      .map((r) => r.url);
    if (failedUrls.length === 0) return;
    await runExtraction(failedUrls);
  };

  const updateCandidate = (
    tempId: string,
    patch: Partial<ReviewCandidate>
  ) => {
    setCandidates((prev) =>
      prev.map((c) => (c.tempId === tempId ? { ...c, ...patch } : c))
    );
  };

  const handleConfirmImport = () => {
    const chosenBrand = selectedBrand;
    const chosenCat =
      categories.find((c) => c.id === effectiveCategoryId) ?? null;
    const chosenSub =
      subcategories.find((s) => s.id === effectiveSubcategoryId) ?? null;

    let created = 0;
    let updated = 0;
    let skipped = 0;
    const nowIso = new Date().toISOString();

    for (const item of candidates) {
      if (!item.selected || item.action === "skip") {
        skipped += 1;
        continue;
      }

      const docs = item.customPdfUrl.trim()
        ? [
            {
              title: item.customPdfTitle.trim() || "Technical Datasheet",
              url: item.customPdfUrl.trim(),
              type: "PDF" as const,
              size: "Attached PDF",
            },
          ]
        : item.documents;

      if (item.existingProductId && item.action === "update") {
        const existing = products.find((p) => p.id === item.existingProductId);
        if (existing) {
          const merged: AdminProduct = {
            ...existing,
            name: item.name.trim() || existing.name,
            price: item.overwriteFields.price ? item.price : existing.price,
            description: item.overwriteFields.description
              ? item.description
              : existing.description,
            specifications: item.overwriteFields.specs
              ? item.specifications
              : existing.specifications,
            images: item.overwriteFields.images
              ? [item.selectedImage || "/images/prod-oscilloscope-owon.jpg"]
              : existing.images,
            documents: docs.length > 0 ? docs : existing.documents,
            sourceUrl: item.sourceUrl,
            updatedAt: nowIso,
          };
          saveProduct(merged);
          updated += 1;
          continue;
        }
      }

      const newProd: AdminProduct = {
        id: `prod-imp-${slugify(item.modelNumber || item.name)}-${Date.now().toString().slice(-4)}`,
        slug: slugify(item.name || item.modelNumber),
        name: item.name.trim(),
        modelNumber: item.modelNumber.trim() || null,
        sku: item.sku.trim() || item.modelNumber.trim() || null,
        shortDescription: item.shortDescription.trim() || null,
        description: item.description.trim() || item.shortDescription.trim() || null,
        price: item.price,
        compareAtPrice: null,
        gstRate: 18,
        gstIncluded: false,
        inStock: true,
        stockQuantity: 10,
        lowStockThreshold: 5,
        status: "Draft",
        isFeatured: false,
        isTrending: false,
        isBestSeller: false,
        isNewArrival: true,
        warranty: "2 Years Manufacturer Warranty",
        leadTime: "Dispatches in 24 hrs",
        images: item.selectedImage
          ? [item.selectedImage, ...item.images.filter((img) => img !== item.selectedImage)].slice(0, 5)
          : ["/images/prod-oscilloscope-owon.jpg"],
        brand: chosenBrand,
        category: chosenCat,
        subcategory: chosenSub,
        specifications: item.specifications,
        keyFeatures: item.keyFeatures,
        applications: [],
        documents: docs,
        seoTitle: item.name.trim(),
        seoDescription: item.shortDescription.trim() || undefined,
        sourceUrl: item.sourceUrl,
        updatedAt: nowIso,
      };
      saveProduct(newProd);
      created += 1;
    }

    const failedUrls = fetchResults.filter((r) => r.status === "failed").length;
    addImportHistory({
      id: `imp-prod-${Date.now()}`,
      type: "Product URL",
      sourceLabel: `${fetchResults.length} URL(s) · ${chosenBrand?.name ?? "Catalog"}`,
      brandName: chosenBrand?.name,
      categoryName: chosenCat?.name,
      subcategoryName: chosenSub?.name,
      totalProcessed: candidates.length,
      importedCount: created + updated,
      skippedCount: skipped,
      failedCount: failedUrls,
      status: failedUrls > 0 ? "Partial" : "Completed",
      actor: adminUser?.email || "Administrator",
      timestamp: nowIso,
      notes: `Created ${created}, updated ${updated} into ${chosenBrand?.name ?? "-"} -> ${chosenCat?.name ?? "-"} -> ${chosenSub?.name ?? "-"}`,
    });

    setStage("IMPORT");
    setImportSummary({ created, updated, skipped });
  };

  const handleExportReviewed = () => {
    if (candidates.length === 0) return;
    const rows = candidates.map((c) => ({
      "Model Number": c.modelNumber,
      SKU: c.sku,
      Name: c.name,
      Brand: selectedBrand?.name ?? "",
      Category: categories.find((x) => x.id === effectiveCategoryId)?.name ?? "",
      Subcategory:
        subcategories.find((x) => x.id === effectiveSubcategoryId)?.name ?? "",
      Price: c.price ?? "",
      "Specs Count": c.specifications.length,
      "Source URL": c.sourceUrl,
      Status: c.existingProductId ? "Existing Match" : "New",
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "ExtractedProducts");
    XLSX.writeFile(wb, `lovokit-extracted-products.xlsx`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111111]">
            Product URL &amp; Series Importer
          </h1>
          <p className="text-sm text-[#777777]">
            Extract real specifications, datasheets, and series models strictly mapped into Brand
            &rarr; Category &rarr; Subcategory.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/admin/import/prices"
            className="inline-flex h-10 items-center gap-2 rounded-full border border-[#EAEAEA] bg-white px-4 text-xs font-semibold text-[#111111] hover:border-[#111111]"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            Price Importer (Excel)
          </Link>
          <Link
            href="/admin/import/history"
            className="inline-flex h-10 items-center gap-2 rounded-full border border-[#EAEAEA] bg-white px-4 text-xs font-semibold text-[#111111] hover:border-[#111111]"
          >
            <History className="h-3.5 w-3.5" />
            Import History
          </Link>
        </div>
      </div>

      {/* 5-Stage Progress Pipeline */}
      <div className="rounded-3xl border border-[#EAEAEA] bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {PIPELINE_STAGES.map((st, idx) => {
            const activeIndex = PIPELINE_STAGES.findIndex((x) => x.id === stage);
            const isCompleted = idx < activeIndex || stage === "IMPORT";
            const isCurrent = idx === activeIndex;
            return (
              <div key={st.id} className="flex flex-1 items-center gap-2.5">
                <div
                  className={cn(
                    "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-colors",
                    isCompleted
                      ? "bg-[#111111] text-white"
                      : isCurrent
                        ? "bg-[#F5B900] text-[#111111]"
                        : "bg-[#F7F7F5] text-[#777777] border border-[#EAEAEA]"
                  )}
                >
                  {idx + 1}
                </div>
                <div>
                  <p className="text-[10px] font-mono uppercase tracking-wider text-[#777777]">
                    {st.id}
                  </p>
                  <p className="text-xs font-bold text-[#111111]">{st.label}</p>
                </div>
                {idx < PIPELINE_STAGES.length - 1 && (
                  <div className="hidden h-px flex-1 bg-[#EAEAEA] sm:block" />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Step 1-4 Target Hierarchy & URL Input */}
      <form
        onSubmit={handleStartExtract}
        className="rounded-3xl border border-[#EAEAEA] bg-white p-6 space-y-5"
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label className="block text-xs font-bold text-[#111111]">
              Step 1 · Select Brand
            </label>
            <select
              value={effectiveBrandId}
              onChange={(e) => setBrandId(e.target.value)}
              className="mt-1.5 h-11 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-3.5 text-sm font-medium text-[#111111]"
            >
              {brands.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name} ({b.categoryIds.length} categories)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#111111]">
              Step 2 · Select Category (Brand Filtered)
            </label>
            <select
              value={effectiveCategoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="mt-1.5 h-11 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-3.5 text-sm font-medium text-[#111111]"
            >
              {filteredCategories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#111111]">
              Step 3 · Select Subcategory (Brand + Category)
            </label>
            <select
              value={effectiveSubcategoryId}
              onChange={(e) => setSubcategoryId(e.target.value)}
              className="mt-1.5 h-11 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-3.5 text-sm font-medium text-[#111111]"
            >
              {filteredSubcategories.length === 0 ? (
                <option value="">No mapped subcategories</option>
              ) : (
                filteredSubcategories.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))
              )}
            </select>
          </div>
        </div>

        <div className="border-t border-[#EAEAEA] pt-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <label className="block text-xs font-bold text-[#111111]">
                Step 4 · Extraction Mode &amp; Manufacturer URL(s)
              </label>
              <p className="text-[11px] text-[#777777]">
                Server-side extraction only returns genuine parsed tables, metadata, PDFs, and
                images. Missing specs remain empty rather than guessed.
              </p>
            </div>
            <div className="flex rounded-full border border-[#EAEAEA] bg-[#F7F7F5] p-1">
              {(
                [
                  { id: "product", label: "Single / Multi URLs" },
                  { id: "series", label: "Series / Family URL" },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMode(m.id)}
                  className={cn(
                    "rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors",
                    mode === m.id
                      ? "bg-[#111111] text-white"
                      : "text-[#777777] hover:text-[#111111]"
                  )}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <textarea
            rows={3}
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder={
              mode === "series"
                ? "https://www.owon.com.hk/products_ads800_series_oscilloscope"
                : "https://manufacturer.com/product-a\nhttps://manufacturer.com/product-b"
            }
            className="w-full rounded-2xl border border-[#EAEAEA] bg-[#F7F7F5] p-4 font-mono text-xs text-[#111111] focus:border-[#111111] focus:outline-none"
          />

          {globalError && (
            <div className="flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              {globalError}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-3">
            <button
              type="submit"
              disabled={loading}
              className="inline-flex h-11 items-center gap-2 rounded-full bg-[#F5B900] px-6 text-xs font-bold text-[#111111] hover:bg-[#eab100] disabled:opacity-60"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Globe className="h-4 w-4" />
              )}
              {loading ? "Extracting Manufacturer Pages..." : "Start Live Extraction"}
            </button>
          </div>
        </div>
      </form>

      {/* Fetch Diagnostics & Retry */}
      {fetchResults.length > 0 && (
        <div className="rounded-3xl border border-[#EAEAEA] bg-white p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#111111]">
              Fetch Log ({fetchResults.length} URL{fetchResults.length > 1 ? "s" : ""})
            </h2>
            {fetchResults.some((r) => r.status === "failed") && (
              <button
                type="button"
                onClick={handleRetryFailed}
                disabled={loading}
                className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[#EAEAEA] bg-[#F7F7F5] px-3 text-xs font-semibold text-[#111111] hover:border-[#111111]"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Retry Failed URLs
              </button>
            )}
          </div>
          <div className="space-y-2">
            {fetchResults.map((res) => (
              <div
                key={res.url}
                className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#EAEAEA] bg-[#F7F7F5] px-4 py-2.5 text-xs"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate font-mono text-[#111111]">{res.url}</p>
                  {res.error && (
                    <p className="mt-0.5 text-[11px] font-medium text-red-700">
                      {res.error}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-[#777777]">
                    {res.discoveredCount} item(s)
                  </span>
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase",
                      res.status === "ok"
                        ? "bg-emerald-50 text-emerald-700"
                        : res.status === "partial"
                          ? "bg-[#F5B900]/20 text-[#111111]"
                          : "bg-red-50 text-red-700"
                    )}
                  >
                    {res.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Import Completion Banner */}
      {importSummary && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-900">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-700" />
            <div>
              <p className="font-bold">Catalog Import Completed</p>
              <p className="text-xs">
                Created: {importSummary.created} · Updated: {importSummary.updated} · Skipped:{" "}
                {importSummary.skipped}
              </p>
            </div>
          </div>
          <Link
            href="/admin/products"
            className="inline-flex h-9 items-center rounded-full bg-[#111111] px-4 text-xs font-semibold text-white"
          >
            View Products Catalog
          </Link>
        </div>
      )}

      {/* Review & Reconciliation Table */}
      {candidates.length > 0 && (
        <div className="rounded-3xl border border-[#EAEAEA] bg-white p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-[#111111]">
                Review Extracted Items ({candidates.length})
              </h2>
              <p className="text-xs text-[#777777]">
                Target: {selectedBrand?.name} &rarr;{" "}
                {categories.find((c) => c.id === effectiveCategoryId)?.name} &rarr;{" "}
                {subcategories.find((s) => s.id === effectiveSubcategoryId)?.name}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleExportReviewed}
                className="inline-flex h-10 items-center gap-2 rounded-full border border-[#EAEAEA] bg-white px-4 text-xs font-semibold text-[#111111] hover:border-[#111111]"
              >
                <Download className="h-3.5 w-3.5" />
                Export Preview (.xlsx)
              </button>
              <button
                type="button"
                onClick={handleConfirmImport}
                className="inline-flex h-10 items-center gap-2 rounded-full bg-[#F5B900] px-5 text-xs font-bold text-[#111111] hover:bg-[#eab100]"
              >
                <Upload className="h-3.5 w-3.5" />
                Import Selected to Catalog
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {candidates.map((cand) => {
              const isExpanded = expandedId === cand.tempId;
              return (
                <div
                  key={cand.tempId}
                  className="rounded-2xl border border-[#EAEAEA] bg-[#F7F7F5]/60 p-4 space-y-3"
                >
                  <div className="grid grid-cols-1 gap-3 lg:grid-cols-12 lg:items-center">
                    <div className="flex items-center gap-3 lg:col-span-4">
                      <input
                        type="checkbox"
                        checked={cand.selected}
                        onChange={(e) =>
                          updateCandidate(cand.tempId, {
                            selected: e.target.checked,
                            action:
                              e.target.checked && cand.existingProductId
                                ? "update"
                                : e.target.checked
                                  ? "create"
                                  : "skip",
                          })
                        }
                        className="h-4 w-4 rounded border-[#111111]"
                      />
                      <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-[#EAEAEA] bg-white flex items-center justify-center">
                        {cand.selectedImage ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={cand.selectedImage}
                            alt={cand.name}
                            className="h-full w-full object-contain p-1"
                          />
                        ) : (
                          <Layers className="h-4 w-4 text-[#777777]" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <input
                          type="text"
                          value={cand.name}
                          onChange={(e) =>
                            updateCandidate(cand.tempId, { name: e.target.value })
                          }
                          className="h-8 w-full rounded-lg border border-[#EAEAEA] bg-white px-2.5 text-xs font-bold text-[#111111]"
                        />
                        <div className="mt-1 flex items-center gap-2">
                          <span
                            className={cn(
                              "rounded-full px-2 py-0.5 text-[10px] font-bold",
                              cand.existingProductId
                                ? "bg-[#F5B900]/25 text-[#111111]"
                                : "bg-emerald-50 text-emerald-700"
                            )}
                          >
                            {cand.existingProductId
                              ? "Duplicate SKU Match"
                              : "New Product"}
                          </span>
                          <span className="text-[10px] text-[#777777]">
                            {cand.specifications.length} specs
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 lg:col-span-5">
                      <div>
                        <span className="text-[10px] font-semibold text-[#777777]">
                          Model
                        </span>
                        <input
                          type="text"
                          value={cand.modelNumber}
                          onChange={(e) =>
                            updateCandidate(cand.tempId, {
                              modelNumber: e.target.value,
                            })
                          }
                          className="mt-0.5 h-8 w-full rounded-lg border border-[#EAEAEA] bg-white px-2 font-mono text-xs"
                        />
                      </div>
                      <div>
                        <span className="text-[10px] font-semibold text-[#777777]">
                          SKU
                        </span>
                        <input
                          type="text"
                          value={cand.sku}
                          onChange={(e) =>
                            updateCandidate(cand.tempId, { sku: e.target.value })
                          }
                          className="mt-0.5 h-8 w-full rounded-lg border border-[#EAEAEA] bg-white px-2 font-mono text-xs"
                        />
                      </div>
                      <div>
                        <span className="text-[10px] font-semibold text-[#777777]">
                          Price (₹)
                        </span>
                        <input
                          type="number"
                          min={0}
                          value={cand.price ?? ""}
                          placeholder="RFQ"
                          onChange={(e) =>
                            updateCandidate(cand.tempId, {
                              price: e.target.value ? Number(e.target.value) : null,
                            })
                          }
                          className="mt-0.5 h-8 w-full rounded-lg border border-[#EAEAEA] bg-white px-2 font-mono text-xs"
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-2 lg:col-span-3">
                      {cand.existingProductId && (
                        <select
                          value={cand.action}
                          onChange={(e) =>
                            updateCandidate(cand.tempId, {
                              action: e.target.value as "create" | "update" | "skip",
                              selected: e.target.value !== "skip",
                            })
                          }
                          className="h-8 rounded-lg border border-[#EAEAEA] bg-white px-2 text-xs font-semibold"
                        >
                          <option value="skip">Skip Existing</option>
                          <option value="update">Update Existing</option>
                          <option value="create">Create Separate Copy</option>
                        </select>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedId(isExpanded ? null : cand.tempId)
                        }
                        className="inline-flex h-8 items-center gap-1 rounded-full border border-[#EAEAEA] bg-white px-3 text-[11px] font-semibold text-[#111111]"
                      >
                        <SlidersHorizontal className="h-3 w-3" />
                        {isExpanded ? "Hide Details" : "Inspect"}
                      </button>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="grid grid-cols-1 gap-4 border-t border-[#EAEAEA] pt-3 lg:grid-cols-2">
                      <div className="space-y-3">
                        <div>
                          <label className="block text-[11px] font-bold text-[#111111]">
                            Select Primary Image ({cand.images.length} discovered)
                          </label>
                          <div className="mt-1.5 flex flex-wrap gap-2">
                            {cand.images.slice(0, 6).map((imgUrl) => (
                              <button
                                key={imgUrl}
                                type="button"
                                onClick={() =>
                                  updateCandidate(cand.tempId, {
                                    selectedImage: imgUrl,
                                  })
                                }
                                className={cn(
                                  "h-14 w-14 overflow-hidden rounded-xl border bg-white p-1",
                                  cand.selectedImage === imgUrl
                                    ? "border-2 border-[#F5B900]"
                                    : "border-[#EAEAEA]"
                                )}
                              >
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={imgUrl}
                                  alt="Candidate"
                                  className="h-full w-full object-contain"
                                />
                              </button>
                            ))}
                            <button
                              type="button"
                              onClick={() =>
                                updateCandidate(cand.tempId, {
                                  selectedImage: "/images/prod-oscilloscope-owon.jpg",
                                })
                              }
                              className="h-14 rounded-xl border border-dashed border-[#EAEAEA] bg-white px-3 text-[10px] font-semibold text-[#777777]"
                            >
                              Use Studio Placeholder
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="flex items-center gap-1 text-[11px] font-bold text-[#111111]">
                              <FileText className="h-3 w-3" />
                              Manual Datasheet PDF URL
                            </label>
                            <input
                              type="text"
                              value={cand.customPdfUrl}
                              onChange={(e) =>
                                updateCandidate(cand.tempId, {
                                  customPdfUrl: e.target.value,
                                })
                              }
                              placeholder="https://.../datasheet.pdf"
                              className="mt-1 h-8 w-full rounded-lg border border-[#EAEAEA] bg-white px-2.5 text-xs"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-bold text-[#111111]">
                              Document Title
                            </label>
                            <input
                              type="text"
                              value={cand.customPdfTitle}
                              onChange={(e) =>
                                updateCandidate(cand.tempId, {
                                  customPdfTitle: e.target.value,
                                })
                              }
                              className="mt-1 h-8 w-full rounded-lg border border-[#EAEAEA] bg-white px-2.5 text-xs"
                            />
                          </div>
                        </div>

                        {cand.existingProductId && cand.action === "update" && (
                          <div className="rounded-xl border border-[#EAEAEA] bg-white p-3">
                            <p className="text-[11px] font-bold text-[#111111]">
                              Field Overwrite Rules (Existing Product Match)
                            </p>
                            <div className="mt-2 flex flex-wrap gap-3 text-xs">
                              {(
                                [
                                  ["price", "Overwrite Price"],
                                  ["specs", "Overwrite Specs"],
                                  ["description", "Overwrite Description"],
                                  ["images", "Overwrite Image"],
                                ] as const
                              ).map(([fieldKey, label]) => (
                                <label
                                  key={fieldKey}
                                  className="inline-flex items-center gap-1.5"
                                >
                                  <input
                                    type="checkbox"
                                    checked={cand.overwriteFields[fieldKey]}
                                    onChange={(e) =>
                                      updateCandidate(cand.tempId, {
                                        overwriteFields: {
                                          ...cand.overwriteFields,
                                          [fieldKey]: e.target.checked,
                                        },
                                      })
                                    }
                                  />
                                  <span>{label}</span>
                                </label>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="rounded-xl border border-[#EAEAEA] bg-white p-3">
                        <p className="text-[11px] font-bold text-[#111111]">
                          Extracted Technical Specifications ({cand.specifications.length})
                        </p>
                        {cand.specifications.length === 0 ? (
                          <p className="mt-2 text-xs text-[#777777]">
                            No HTML specification rows found on page. Edit specs after importing
                            or attach PDF datasheet.
                          </p>
                        ) : (
                          <div className="mt-2 max-h-40 overflow-y-auto divide-y divide-[#EAEAEA] text-xs">
                            {cand.specifications.map((sp, i) => (
                              <div
                                key={`${sp.label}-${i}`}
                                className="flex justify-between gap-3 py-1.5"
                              >
                                <span className="text-[#777777]">{sp.label}</span>
                                <span className="font-mono font-medium text-[#111111]">
                                  {sp.value}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                        {cand.price !== null && (
                          <p className="mt-2 text-[11px] font-semibold text-[#111111]">
                            Parsed Price: {formatINR(cand.price)}
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
