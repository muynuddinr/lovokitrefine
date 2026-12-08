"use client";

import Image from "next/image";
import { useState } from "react";
import { Edit2, ExternalLink, Plus, Star, Trash2, X } from "lucide-react";
import { useAdminStore } from "@/components/admin/AdminStoreProvider";
import { ConfirmModal } from "@/components/admin/ConfirmModal";
import type { AdminBrand } from "@/lib/types/admin";
import { slugify } from "@/lib/utils";

export default function AdminBrandsPage() {
  const { brands, categories, products, saveBrand, deleteBrand } = useAdminStore();
  const [editing, setEditing] = useState<AdminBrand | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<AdminBrand | null>(null);

  const openNew = () => {
    setIsNew(true);
    setEditing({
      id: `brand-${Date.now()}`,
      name: "",
      slug: "",
      origin: "Authorized OEM Partner",
      tagline: "",
      description: "",
      website: "https://",
      bannerUrl: "/images/prod-oscilloscope-owon.jpg",
      categoryIds: [],
      featured: true,
      seoTitle: "",
      seoDescription: "",
    });
  };

  const toggleCategoryOnBrand = (catId: string) => {
    if (!editing) return;
    const exists = editing.categoryIds.includes(catId);
    setEditing({
      ...editing,
      categoryIds: exists
        ? editing.categoryIds.filter((id) => id !== catId)
        : [...editing.categoryIds, catId],
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111111]">
            Brands &amp; Category Associations
          </h1>
          <p className="mt-1 text-xs text-[#777777] sm:text-sm">
            Manage OWON, MATRIX, Hantek, Lovosis, UNI-T, and assign exact categories
            available under each brand.
          </p>
        </div>

        <button
          type="button"
          onClick={openNew}
          className="inline-flex h-10 items-center gap-2 rounded-full bg-[#F5B900] px-5 text-xs font-semibold text-[#111111] transition hover:bg-[#E0A800]"
        >
          <Plus className="h-4 w-4" />
          Add Brand
        </button>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {brands.map((brand) => {
          const brandProds = products.filter((p) => p.brand?.id === brand.id);
          const brandCats = categories.filter((c) => brand.categoryIds.includes(c.id));
          return (
            <div
              key={brand.id}
              className="flex flex-col justify-between rounded-3xl border border-[#EAEAEA] bg-white p-6"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-2xl border border-[#EAEAEA] bg-[#F7F7F5]">
                      {brand.bannerUrl && (
                        <Image
                          src={brand.bannerUrl}
                          alt={brand.name}
                          fill
                          sizes="56px"
                          className="object-contain p-1.5"
                        />
                      )}
                    </div>
                    <div>
                      <h2 className="font-mono text-lg font-bold text-[#111111]">
                        {brand.name}
                      </h2>
                      <p className="text-[11px] text-[#777777]">{brand.origin}</p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => saveBrand({ ...brand, featured: !brand.featured })}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-mono text-[10px] font-bold ${
                      brand.featured
                        ? "bg-[#F5B900] text-[#111111]"
                        : "border border-[#EAEAEA] bg-[#F7F7F5] text-[#777777]"
                    }`}
                  >
                    <Star className="h-3 w-3" />
                    {brand.featured ? "Featured" : "Standard"}
                  </button>
                </div>

                <p className="mt-3 text-xs font-semibold text-[#111111]">
                  {brand.tagline}
                </p>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#777777]">
                  {brand.description}
                </p>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {brandCats.map((c) => (
                    <span
                      key={c.id}
                      className="rounded-full border border-[#EAEAEA] bg-[#F7F7F5] px-2.5 py-0.5 text-[10px] font-medium text-[#111111]"
                    >
                      {c.name}
                    </span>
                  ))}
                </div>

                {brand.website && (
                  <a
                    href={brand.website}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 inline-flex items-center gap-1 font-mono text-[11px] text-[#777777] hover:text-[#111111]"
                  >
                    {brand.website}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[#EAEAEA] pt-3.5 text-xs">
                <span className="font-mono text-[11px] font-semibold text-[#111111]">
                  {brandCats.length} categories · {brandProds.length} products
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setIsNew(false);
                      setEditing(brand);
                    }}
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-[#EAEAEA] text-[#111111] hover:border-[#111111]"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(brand)}
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-[#EAEAEA] text-[#777777] hover:border-red-500 hover:text-red-600"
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
              saveBrand({
                ...editing,
                slug: editing.slug.trim() || slugify(editing.name),
              });
              setEditing(null);
            }}
            className="relative z-10 w-full max-w-lg rounded-3xl border border-[#EAEAEA] bg-white p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-[#EAEAEA] pb-3">
              <h2 className="text-lg font-bold text-[#111111]">
                {isNew ? "Add Brand" : `Edit ${editing.name}`}
              </h2>
              <button type="button" onClick={() => setEditing(null)}>
                <X className="h-4 w-4 text-[#777777]" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold">Brand Name *</label>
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
                <label className="block text-xs font-semibold mb-1.5">
                  Associated Categories (Brand → Category Hierarchy)
                </label>
                <div className="grid grid-cols-1 gap-1.5 rounded-2xl border border-[#EAEAEA] bg-[#F7F7F5] p-3 sm:grid-cols-2">
                  {categories.map((cat) => (
                    <label
                      key={cat.id}
                      className="flex cursor-pointer items-center gap-2 text-xs text-[#111111]"
                    >
                      <input
                        type="checkbox"
                        checked={editing.categoryIds.includes(cat.id)}
                        onChange={() => toggleCategoryOnBrand(cat.id)}
                        className="h-4 w-4 accent-[#111111]"
                      />
                      <span>{cat.name}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold">Origin / Role</label>
                  <input
                    value={editing.origin ?? ""}
                    onChange={(e) => setEditing({ ...editing, origin: e.target.value })}
                    className="mt-1 h-10 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-3 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold">Official Website</label>
                  <input
                    value={editing.website ?? ""}
                    onChange={(e) => setEditing({ ...editing, website: e.target.value })}
                    className="mt-1 h-10 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-3 text-xs"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold">Logo / Banner URL</label>
                <input
                  value={editing.bannerUrl ?? ""}
                  onChange={(e) => setEditing({ ...editing, bannerUrl: e.target.value })}
                  className="mt-1 h-10 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-3 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold">Tagline</label>
                <input
                  value={editing.tagline ?? ""}
                  onChange={(e) => setEditing({ ...editing, tagline: e.target.value })}
                  className="mt-1 h-10 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-3 text-xs"
                />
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
                Save Brand
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Brand"
        description={`Remove "${deleteTarget?.name}" from active brands?`}
        onConfirm={() => {
          if (deleteTarget) deleteBrand(deleteTarget.id);
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
