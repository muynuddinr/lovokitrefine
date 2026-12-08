"use client";

import Image from "next/image";
import { useState } from "react";
import { Edit2, Eye, EyeOff, Plus, Search, Trash2, X } from "lucide-react";
import { useAdminStore } from "@/components/admin/AdminStoreProvider";
import { ConfirmModal } from "@/components/admin/ConfirmModal";
import type { AdminCategory } from "@/lib/types/admin";
import { slugify } from "@/lib/utils";

export default function AdminCategoriesPage() {
  const {
    categories,
    subcategories,
    brands,
    products,
    saveCategory,
    deleteCategory,
  } = useAdminStore();
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<AdminCategory | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<AdminCategory | null>(null);

  const openNew = () => {
    setIsNew(true);
    setEditing({
      id: `cat-${Date.now()}`,
      name: "",
      slug: "",
      description: "",
      imageUrl: "/images/prod-oscilloscope-owon.jpg",
      bannerUrl: "/images/hero-bench.jpg",
      brandIds: [],
      published: true,
      seoTitle: "",
      seoDescription: "",
    });
  };

  const toggleBrandOnCategory = (brandId: string) => {
    if (!editing) return;
    const exists = editing.brandIds.includes(brandId);
    setEditing({
      ...editing,
      brandIds: exists
        ? editing.brandIds.filter((id) => id !== brandId)
        : [...editing.brandIds, brandId],
    });
  };

  const filtered = categories.filter((c) =>
    c.name.toLowerCase().includes(search.trim().toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111111]">
            Categories Management
          </h1>
          <p className="mt-1 text-xs text-[#777777] sm:text-sm">
            Organize instrumentation categories, associated brands, subcategories, banners,
            and SEO settings.
          </p>
        </div>

        <button
          type="button"
          onClick={openNew}
          className="inline-flex h-10 items-center gap-2 rounded-full bg-[#F5B900] px-5 text-xs font-semibold text-[#111111] transition hover:bg-[#E0A800]"
        >
          <Plus className="h-4 w-4" />
          Add Category
        </button>
      </div>

      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777777]" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search categories..."
          className="h-10 w-full rounded-full border border-[#EAEAEA] bg-white pl-10 pr-4 text-xs focus:border-[#111111] focus:outline-none"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((cat) => {
          const subCount = subcategories.filter((s) => s.categoryId === cat.id).length;
          const prodCount = products.filter((p) => p.category?.id === cat.id).length;
          const assocBrands = brands.filter((b) => cat.brandIds.includes(b.id));
          return (
            <div
              key={cat.id}
              className="flex flex-col justify-between rounded-3xl border border-[#EAEAEA] bg-white p-5"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-2xl border border-[#EAEAEA] bg-[#F7F7F5]">
                      {cat.imageUrl && (
                        <Image
                          src={cat.imageUrl}
                          alt={cat.name}
                          fill
                          sizes="56px"
                          className="object-contain p-1.5"
                        />
                      )}
                    </div>
                    <div>
                      <h2 className="text-base font-bold text-[#111111]">{cat.name}</h2>
                      <p className="font-mono text-[11px] text-[#777777]">/{cat.slug}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => saveCategory({ ...cat, published: !cat.published })}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-mono text-[10px] font-semibold ${
                      cat.published
                        ? "bg-[#111111] text-white"
                        : "border border-[#EAEAEA] bg-[#F7F7F5] text-[#777777]"
                    }`}
                  >
                    {cat.published ? (
                      <>
                        <Eye className="h-3 w-3 text-[#F5B900]" /> Published
                      </>
                    ) : (
                      <>
                        <EyeOff className="h-3 w-3" /> Hidden
                      </>
                    )}
                  </button>
                </div>

                <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-[#777777]">
                  {cat.description}
                </p>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {assocBrands.map((b) => (
                    <span
                      key={b.id}
                      className="rounded-full border border-[#EAEAEA] bg-[#F7F7F5] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#111111]"
                    >
                      {b.name}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[#EAEAEA] pt-3.5 text-xs">
                <div className="flex gap-3 font-mono text-[11px] text-[#777777]">
                  <span>{subCount} subcategories</span>
                  <span>·</span>
                  <span>{prodCount} products</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setIsNew(false);
                      setEditing(cat);
                    }}
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-[#EAEAEA] text-[#111111] hover:border-[#111111]"
                    aria-label="Edit category"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(cat)}
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-[#EAEAEA] text-[#777777] hover:border-red-500 hover:text-red-600"
                    aria-label="Delete category"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#111111]/45"
            onClick={() => setEditing(null)}
          />
          <form
            onSubmit={(e) => {
              e.preventDefault();
              saveCategory({
                ...editing,
                slug: editing.slug.trim() || slugify(editing.name),
              });
              setEditing(null);
            }}
            className="relative z-10 w-full max-w-lg rounded-3xl border border-[#EAEAEA] bg-white p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-[#EAEAEA] pb-3">
              <h2 className="text-lg font-bold text-[#111111]">
                {isNew ? "Add Category" : `Edit ${editing.name}`}
              </h2>
              <button type="button" onClick={() => setEditing(null)}>
                <X className="h-4 w-4 text-[#777777]" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold">Category Name *</label>
                <input
                  required
                  value={editing.name}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      name: e.target.value,
                      slug: isNew ? slugify(e.target.value) : editing.slug,
                    })
                  }
                  className="mt-1 h-10 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-3.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold">Slug</label>
                <input
                  value={editing.slug}
                  onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                  className="mt-1 h-10 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-3.5 font-mono text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">
                  Associated Brands
                </label>
                <div className="grid grid-cols-2 gap-1.5 rounded-2xl border border-[#EAEAEA] bg-[#F7F7F5] p-3 sm:grid-cols-3">
                  {brands.map((b) => (
                    <label
                      key={b.id}
                      className="flex cursor-pointer items-center gap-2 text-xs text-[#111111]"
                    >
                      <input
                        type="checkbox"
                        checked={editing.brandIds.includes(b.id)}
                        onChange={() => toggleBrandOnCategory(b.id)}
                        className="h-4 w-4 accent-[#111111]"
                      />
                      <span>{b.name}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold">Thumbnail Image</label>
                  <input
                    value={editing.imageUrl ?? ""}
                    onChange={(e) => setEditing({ ...editing, imageUrl: e.target.value })}
                    className="mt-1 h-10 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-3 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold">Banner Image</label>
                  <input
                    value={editing.bannerUrl ?? ""}
                    onChange={(e) => setEditing({ ...editing, bannerUrl: e.target.value })}
                    className="mt-1 h-10 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-3 text-xs"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold">Description</label>
                <textarea
                  rows={2}
                  value={editing.description ?? ""}
                  onChange={(e) =>
                    setEditing({ ...editing, description: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] p-3 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold">SEO Title</label>
                <input
                  value={editing.seoTitle ?? ""}
                  onChange={(e) => setEditing({ ...editing, seoTitle: e.target.value })}
                  className="mt-1 h-10 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-3 text-xs"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="h-10 rounded-full border border-[#EAEAEA] px-5 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-10 rounded-full bg-[#F5B900] px-6 text-xs font-semibold text-[#111111]"
              >
                Save Category
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Category"
        description={`Delete "${deleteTarget?.name}"?`}
        onConfirm={() => {
          if (deleteTarget) deleteCategory(deleteTarget.id);
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
