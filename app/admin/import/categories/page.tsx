"use client";

import Link from "next/link";
import { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  FolderTree,
  Globe,
  History,
  Loader2,
  Plus,
  Upload,
} from "lucide-react";
import { useAdminStore } from "@/components/admin/AdminStoreProvider";
import type { UrlExtractResult } from "@/app/api/admin/import/extract/route";
import type { AdminCategory } from "@/lib/types/admin";
import { slugify } from "@/lib/utils";

interface CategoryDraft {
  tempId: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  brandIds: string[];
  selected: boolean;
  exists: boolean;
}

export default function AdminCategoryImporterPage() {
  const { brands, categories, adminUser, saveCategory, addImportHistory } =
    useAdminStore();

  const [sourceUrl, setSourceUrl] = useState("");
  const [defaultBrandIds, setDefaultBrandIds] = useState<string[]>(
    brands[0] ? [brands[0].id] : []
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [drafts, setDrafts] = useState<CategoryDraft[]>([]);
  const [importedCount, setImportedCount] = useState<number | null>(null);
  const [manualText, setManualText] = useState("");

  const toggleDefaultBrand = (id: string) => {
    setDefaultBrandIds((prev) =>
      prev.includes(id) ? prev.filter((b) => b !== id) : [...prev, id]
    );
  };

  const buildDrafts = (
    items: { name: string; slug?: string; description?: string; image?: string }[]
  ): CategoryDraft[] => {
    return items.map((item, idx) => {
      const sl = slugify(item.slug || item.name);
      const exists = categories.some(
        (c) => c.slug === sl || c.name.toLowerCase() === item.name.toLowerCase()
      );
      return {
        tempId: `cat-imp-${sl}-${idx}`,
        name: item.name,
        slug: sl,
        description:
          item.description || `${item.name} precision industrial instrumentation.`,
        image: item.image || "/images/prod-oscilloscope-owon.jpg",
        brandIds: defaultBrandIds,
        selected: !exists,
        exists,
      };
    });
  };

  const handleExtractUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sourceUrl.trim()) {
      setError("Enter a manufacturer category directory URL.");
      return;
    }
    setLoading(true);
    setError("");
    setImportedCount(null);

    try {
      const res = await fetch("/api/admin/import/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "category", urls: [sourceUrl.trim()] }),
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
        setError(first?.error ?? "Unable to extract categories from URL.");
        return;
      }
      const found = first.categoryCandidates ?? [];
      if (found.length === 0) {
        setError(
          "No category links discovered on that page. Try entering category names manually below."
        );
        return;
      }
      setDrafts(buildDrafts(found));
    } catch {
      setError("Network error communicating with extraction API.");
    } finally {
      setLoading(false);
    }
  };

  const handleParseManualLines = () => {
    const names = manualText
      .split(/\n+/)
      .map((line) => line.trim())
      .filter(Boolean);
    if (names.length === 0) return;
    setError("");
    setImportedCount(null);
    setDrafts(buildDrafts(names.map((name) => ({ name }))));
  };

  const handleImportSelected = () => {
    const chosen = drafts.filter((d) => d.selected && d.name.trim());
    if (chosen.length === 0) return;

    chosen.forEach((d, idx) => {
      const cat: AdminCategory = {
        id: `cat-${d.slug}-${Date.now().toString().slice(-3)}-${idx}`,
        slug: d.slug || slugify(d.name),
        name: d.name.trim(),
        description: d.description.trim(),
        imageUrl: d.image || "/images/prod-oscilloscope-owon.jpg",
        bannerUrl: "/images/industry-rd-lab.jpg",
        brandIds: d.brandIds,
        published: true,
      };
      saveCategory(cat);
    });

    addImportHistory({
      id: `imp-cat-${Date.now()}`,
      type: "Category Importer",
      sourceLabel: sourceUrl.trim() || "Bulk Category Lines",
      totalProcessed: drafts.length,
      importedCount: chosen.length,
      skippedCount: drafts.length - chosen.length,
      failedCount: 0,
      status: "Completed",
      actor: adminUser?.email || "Administrator",
      timestamp: new Date().toISOString(),
      notes: `Imported ${chosen.length} categories linked to ${defaultBrandIds.length} brand(s).`,
    });

    setImportedCount(chosen.length);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111111]">
            Category Importer
          </h1>
          <p className="text-sm text-[#777777]">
            Extract categories from manufacturer menus or batch-create structured categories mapped
            to LOVOKIT brands.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/admin/categories"
            className="inline-flex h-10 items-center gap-2 rounded-full border border-[#EAEAEA] bg-white px-4 text-xs font-semibold text-[#111111] hover:border-[#111111]"
          >
            <FolderTree className="h-3.5 w-3.5" />
            Manage Categories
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

      {/* Default Brand Associations */}
      <div className="rounded-3xl border border-[#EAEAEA] bg-white p-6 space-y-5">
        <div>
          <p className="text-xs font-bold text-[#111111]">
            1. Link Imported Categories to Brand(s)
          </p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {brands.map((b) => {
              const active = defaultBrandIds.includes(b.id);
              return (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => toggleDefaultBrand(b.id)}
                  className={
                    active
                      ? "rounded-full bg-[#111111] px-3.5 py-1.5 text-xs font-semibold text-white"
                      : "rounded-full border border-[#EAEAEA] bg-[#F7F7F5] px-3.5 py-1.5 text-xs font-medium text-[#777777] hover:text-[#111111]"
                  }
                >
                  {b.name}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 border-t border-[#EAEAEA] pt-5 lg:grid-cols-2">
          <form onSubmit={handleExtractUrl} className="space-y-3">
            <label className="block text-xs font-bold text-[#111111]">
              2A. Extract Categories from Manufacturer URL
            </label>
            <div className="flex gap-2">
              <input
                type="url"
                value={sourceUrl}
                onChange={(e) => setSourceUrl(e.target.value)}
                placeholder="https://www.owon.com.hk/products"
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
              2B. Or Batch Paste Category Names (One Per Line)
            </label>
            <div className="flex gap-2">
              <textarea
                rows={2}
                value={manualText}
                onChange={(e) => setManualText(e.target.value)}
                placeholder={"Spectrum Analyzers\nFunction Generators\nThermal Imagers"}
                className="flex-1 rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-3.5 py-2 text-xs"
              />
              <button
                type="button"
                onClick={handleParseManualLines}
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
              Imported {importedCount} new category record(s).
            </span>
            <Link href="/admin/categories" className="underline">
              Open Categories
            </Link>
          </div>
        )}
      </div>

      {drafts.length > 0 && (
        <div className="rounded-3xl border border-[#EAEAEA] bg-white p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-bold text-[#111111]">
              Review Categories ({drafts.length})
            </h2>
            <button
              type="button"
              onClick={handleImportSelected}
              className="inline-flex h-10 items-center gap-2 rounded-full bg-[#F5B900] px-5 text-xs font-bold text-[#111111] hover:bg-[#eab100]"
            >
              <Upload className="h-3.5 w-3.5" />
              Save Selected Categories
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
