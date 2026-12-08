"use client";

import Link from "next/link";
import { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  GitBranch,
  Globe,
  History,
  Loader2,
  Plus,
  Upload,
} from "lucide-react";
import { useAdminStore } from "@/components/admin/AdminStoreProvider";
import type { UrlExtractResult } from "@/app/api/admin/import/extract/route";
import type { AdminSubcategory } from "@/lib/types/admin";
import { slugify } from "@/lib/utils";

interface SubcategoryDraft {
  tempId: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  selected: boolean;
  exists: boolean;
}

export default function AdminSubcategoryImporterPage() {
  const {
    brands,
    categories,
    subcategories,
    adminUser,
    saveSubcategory,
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

  const [sourceUrl, setSourceUrl] = useState("");
  const [manualText, setManualText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [drafts, setDrafts] = useState<SubcategoryDraft[]>([]);
  const [importedCount, setImportedCount] = useState<number | null>(null);

  const stageItems = (
    items: { name: string; slug?: string; description?: string; image?: string }[]
  ): SubcategoryDraft[] => {
    return items.map((item, idx) => {
      const sl = slugify(item.slug || item.name);
      const exists = subcategories.some(
        (s) => s.slug === sl && s.categoryId === effectiveCategoryId
      );
      return {
        tempId: `sub-imp-${sl}-${idx}`,
        name: item.name,
        slug: sl,
        description:
          item.description ||
          `${item.name} specialized lineup for ${selectedBrand?.name ?? "industrial"} labs.`,
        image: item.image || "/images/prod-oscilloscope-owon.jpg",
        selected: !exists,
        exists,
      };
    });
  };

  const handleExtractUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sourceUrl.trim()) {
      setError("Enter a category URL containing subcategory links.");
      return;
    }
    setLoading(true);
    setError("");
    setImportedCount(null);

    try {
      const res = await fetch("/api/admin/import/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "subcategory", urls: [sourceUrl.trim()] }),
      });
      const data = (await res.json()) as {
        error?: string;
        results?: UrlExtractResult[];
      };
      if (!res.ok) {
        setError(data.error ?? "Extraction failed.");
        return;
      }
      const first = data.results?.[0];
      if (!first || first.status === "failed") {
        setError(first?.error ?? "Unable to extract subcategories from URL.");
        return;
      }
      const found = first.categoryCandidates ?? [];
      if (found.length === 0) {
        setError(
          "No subcategory links detected on that URL. Stage manually one line at a time below."
        );
        return;
      }
      setDrafts(stageItems(found));
    } catch {
      setError("Network error communicating with extraction API.");
    } finally {
      setLoading(false);
    }
  };

  const handleStageManual = () => {
    const names = manualText
      .split(/\n+/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (names.length === 0) return;
    setError("");
    setImportedCount(null);
    setDrafts(stageItems(names.map((name) => ({ name }))));
  };

  const handleImportSelected = () => {
    const chosen = drafts.filter((d) => d.selected && d.name.trim());
    if (chosen.length === 0 || !effectiveCategoryId) return;

    const parentCat = categories.find((c) => c.id === effectiveCategoryId);

    chosen.forEach((d, idx) => {
      const sub: AdminSubcategory = {
        id: `sub-${d.slug}-${Date.now().toString().slice(-3)}-${idx}`,
        slug: d.slug || slugify(d.name),
        name: d.name.trim(),
        categoryId: effectiveCategoryId,
        brandIds: effectiveBrandId ? [effectiveBrandId] : [],
        description: d.description.trim(),
        imageUrl: d.image || "/images/prod-oscilloscope-owon.jpg",
        published: true,
      };
      saveSubcategory(sub);
    });

    addImportHistory({
      id: `imp-sub-${Date.now()}`,
      type: "Subcategory Importer",
      sourceLabel: sourceUrl.trim() || "Bulk Subcategory Lines",
      brandName: selectedBrand?.name,
      categoryName: parentCat?.name,
      totalProcessed: drafts.length,
      importedCount: chosen.length,
      skippedCount: drafts.length - chosen.length,
      failedCount: 0,
      status: "Completed",
      actor: adminUser?.email || "Administrator",
      timestamp: new Date().toISOString(),
      notes: `Mapped to ${selectedBrand?.name ?? "Brand"} -> ${parentCat?.name ?? "Category"}.`,
    });

    setImportedCount(chosen.length);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111111]">
            Subcategory Importer
          </h1>
          <p className="text-sm text-[#777777]">
            Extract or stage subcategories strictly bound to a Brand + Parent Category pair.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/admin/subcategories"
            className="inline-flex h-10 items-center gap-2 rounded-full border border-[#EAEAEA] bg-white px-4 text-xs font-semibold text-[#111111] hover:border-[#111111]"
          >
            <GitBranch className="h-3.5 w-3.5" />
            Manage Subcategories
          </Link>
          <Link
            href="/admin/import/history"
            className="inline-flex h-10 items-center gap-2 rounded-full border border-[#EAEAEA] bg-white px-4 text-xs font-semibold text-[#111111] hover:border-[#111111]"
          >
            <History className="h-3.5 w-3.5" />
            History
          </Link>
        </div>
      </div>

      <div className="rounded-3xl border border-[#EAEAEA] bg-white p-6 space-y-5">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="block text-xs font-bold text-[#111111]">
              Step 1 · Select Brand
            </label>
            <select
              value={effectiveBrandId}
              onChange={(e) => setBrandId(e.target.value)}
              className="mt-1.5 h-11 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-3.5 text-sm font-medium"
            >
              {brands.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-[#111111]">
              Step 2 · Parent Category (Filtered by Brand)
            </label>
            <select
              value={effectiveCategoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="mt-1.5 h-11 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-3.5 text-sm font-medium"
            >
              {filteredCategories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 border-t border-[#EAEAEA] pt-5 lg:grid-cols-2">
          <form onSubmit={handleExtractUrl} className="space-y-3">
            <label className="block text-xs font-bold text-[#111111]">
              3A. Extract Subcategories from URL
            </label>
            <div className="flex gap-2">
              <input
                type="url"
                value={sourceUrl}
                onChange={(e) => setSourceUrl(e.target.value)}
                placeholder="https://manufacturer.com/oscilloscopes"
                className="h-11 flex-1 rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-3.5 font-mono text-xs"
              />
              <button
                type="submit"
                disabled={loading}
                className="inline-flex h-11 items-center gap-2 rounded-full bg-[#F5B900] px-5 text-xs font-bold text-[#111111] hover:bg-[#eab100] disabled:opacity-60"
              >
                {loading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Globe className="h-3.5 w-3.5" />
                )}
                Extract
              </button>
            </div>
          </form>

          <div className="space-y-3">
            <label className="block text-xs font-bold text-[#111111]">
              3B. Or Batch Paste Subcategory Names
            </label>
            <div className="flex gap-2">
              <textarea
                rows={2}
                value={manualText}
                onChange={(e) => setManualText(e.target.value)}
                placeholder={"8-Bit Economical Oscilloscopes\n12-Bit High-Resolution DSO"}
                className="flex-1 rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-3.5 py-2 text-xs"
              />
              <button
                type="button"
                onClick={handleStageManual}
                className="inline-flex h-11 items-center gap-1.5 rounded-full border border-[#EAEAEA] bg-white px-4 text-xs font-semibold text-[#111111] hover:border-[#111111]"
              >
                <Plus className="h-3.5 w-3.5" />
                Stage
              </button>
            </div>
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            {error}
          </div>
        )}

        {importedCount !== null && (
          <div className="flex items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-900">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-700" />
              Saved {importedCount} subcategory record(s).
            </span>
            <Link href="/admin/subcategories" className="underline">
              Open Subcategories
            </Link>
          </div>
        )}
      </div>

      {drafts.length > 0 && (
        <div className="rounded-3xl border border-[#EAEAEA] bg-white p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-bold text-[#111111]">
              Staged Subcategories ({drafts.length})
            </h2>
            <button
              type="button"
              onClick={handleImportSelected}
              className="inline-flex h-10 items-center gap-2 rounded-full bg-[#F5B900] px-5 text-xs font-bold text-[#111111] hover:bg-[#eab100]"
            >
              <Upload className="h-3.5 w-3.5" />
              Save Selected Subcategories
            </button>
          </div>

          <div className="space-y-2.5">
            {drafts.map((d) => (
              <div
                key={d.tempId}
                className="grid grid-cols-1 gap-3 rounded-2xl border border-[#EAEAEA] bg-[#F7F7F5]/60 p-3.5 md:grid-cols-12 md:items-center"
              >
                <div className="flex items-center gap-3 md:col-span-4">
                  <input
                    type="checkbox"
                    checked={d.selected}
                    onChange={(e) =>
                      setDrafts((prev) =>
                        prev.map((x) =>
                          x.tempId === d.tempId
                            ? { ...x, selected: e.target.checked }
                            : x
                        )
                      )
                    }
                  />
                  <input
                    type="text"
                    value={d.name}
                    onChange={(e) =>
                      setDrafts((prev) =>
                        prev.map((x) =>
                          x.tempId === d.tempId
                            ? { ...x, name: e.target.value, slug: slugify(e.target.value) }
                            : x
                        )
                      )
                    }
                    className="h-9 flex-1 rounded-lg border border-[#EAEAEA] bg-white px-2.5 text-xs font-bold"
                  />
                </div>
                <input
                  type="text"
                  value={d.slug}
                  onChange={(e) =>
                    setDrafts((prev) =>
                      prev.map((x) =>
                        x.tempId === d.tempId ? { ...x, slug: e.target.value } : x
                      )
                    )
                  }
                  className="h-9 rounded-lg border border-[#EAEAEA] bg-white px-2.5 font-mono text-xs md:col-span-3"
                />
                <input
                  type="text"
                  value={d.description}
                  onChange={(e) =>
                    setDrafts((prev) =>
                      prev.map((x) =>
                        x.tempId === d.tempId
                          ? { ...x, description: e.target.value }
                          : x
                      )
                    )
                  }
                  className="h-9 rounded-lg border border-[#EAEAEA] bg-white px-2.5 text-xs md:col-span-4"
                />
                <span className="text-right text-[10px] font-bold uppercase md:col-span-1">
                  {d.exists ? (
                    <span className="text-[#777777]">Exists</span>
                  ) : (
                    <span className="text-emerald-700">New</span>
                  )}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
