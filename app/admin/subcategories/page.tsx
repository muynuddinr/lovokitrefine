"use client";

import Image from "next/image";
import { useState } from "react";
import { Edit2, Eye, EyeOff, Plus, Search, Trash2, X } from "lucide-react";
import { useAdminStore } from "@/components/admin/AdminStoreProvider";
import { ConfirmModal } from "@/components/admin/ConfirmModal";
import type { AdminSubcategory } from "@/lib/types/admin";
import { slugify } from "@/lib/utils";

export default function AdminSubcategoriesPage() {
  const {
    brands,
    categories,
    subcategories,
    products,
    saveSubcategory,
    deleteSubcategory,
  } = useAdminStore();

  const [search, setSearch] = useState("");
  const [parentFilter, setParentFilter] = useState("all");
  const [brandFilter, setBrandFilter] = useState("all");
  const [editing, setEditing] = useState<AdminSubcategory | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<AdminSubcategory | null>(null);

  const openNew = () => {
    setIsNew(true);
    const defaultBrand = brands[0];
    const allowedCats = categories.filter((c) =>
      defaultBrand ? defaultBrand.categoryIds.includes(c.id) : true
    );
    setEditing({
      id: `sub-${Date.now()}`,
      categoryId: allowedCats[0]?.id ?? categories[0]?.id ?? "",
      brandIds: defaultBrand ? [defaultBrand.id] : [],
      name: "",
      slug: "",
      description: "",
      imageUrl: "/images/prod-oscilloscope-owon.jpg",
      published: true,
      seoTitle: "",
      seoDescription: "",
    });
  };

  const toggleBrandOnSub = (brandId: string) => {
    if (!editing) return;
    const exists = editing.brandIds.includes(brandId);
    setEditing({
      ...editing,
      brandIds: exists
        ? editing.brandIds.filter((id) => id !== brandId)
        : [...editing.brandIds, brandId],
    });
  };

  const filtered = subcategories.filter((sub) => {
    if (parentFilter !== "all" && sub.categoryId !== parentFilter) return false;
    if (brandFilter !== "all" && !sub.brandIds.includes(brandFilter)) return false;
    if (search.trim()) {
      return sub.name.toLowerCase().includes(search.trim().toLowerCase());
    }
    return true;
  });

  // Valid parent categories for the brands currently selected in the modal
  const validCategoriesForEdit =
    editing && editing.brandIds.length > 0
      ? categories.filter((cat) =>
          editing.brandIds.some((bid) =>
            brands.find((b) => b.id === bid)?.categoryIds.includes(cat.id)
          )
        )
      : categories;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111111]">
            Subcategories Management
          </h1>
          <p className="mt-1 text-xs text-[#777777] sm:text-sm">
            Enforce strict Brand → Category → Subcategory relationships across{" "}
            {subcategories.length} subcategories.
          </p>
        </div>

        <button
          type="button"
          onClick={openNew}
          className="inline-flex h-10 items-center gap-2 rounded-full bg-[#F5B900] px-5 text-xs font-semibold text-[#111111] transition hover:bg-[#E0A800]"
        >
          <Plus className="h-4 w-4" />
          Add Subcategory
        </button>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777777]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search subcategories..."
            className="h-10 w-full rounded-full border border-[#EAEAEA] bg-white pl-10 pr-4 text-xs focus:border-[#111111] focus:outline-none"
          />
        </div>

        <select
          value={brandFilter}
          onChange={(e) => setBrandFilter(e.target.value)}
          className="h-10 rounded-full border border-[#EAEAEA] bg-white px-4 text-xs font-semibold text-[#111111]"
        >
          <option value="all">All Brands</option>
          {brands.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </select>

        <select
          value={parentFilter}
          onChange={(e) => setParentFilter(e.target.value)}
          className="h-10 rounded-full border border-[#EAEAEA] bg-white px-4 text-xs font-semibold text-[#111111]"
        >
          <option value="all">All Parent Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <div className="overflow-hidden rounded-3xl border border-[#EAEAEA] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#EAEAEA] bg-[#F7F7F5] font-mono text-[10px] uppercase text-[#777777]">
              <tr>
                <th className="px-5 py-3.5">Subcategory</th>
                <th className="px-4 py-3.5">Parent Category</th>
                <th className="px-4 py-3.5">Brands</th>
                <th className="px-4 py-3.5">Products</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAEAEA]">
              {filtered.map((sub) => {
                const parent = categories.find((c) => c.id === sub.categoryId);
                const subBrands = brands.filter((b) => sub.brandIds.includes(b.id));
                const prodCount = products.filter(
                  (p) => p.subcategory?.id === sub.id
                ).length;

                return (
                  <tr key={sub.id} className="hover:bg-[#F7F7F5]/60">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="relative h-10 w-10 shrink-0 rounded-xl border border-[#EAEAEA] bg-[#F7F7F5]">
                          {sub.imageUrl && (
                            <Image
                              src={sub.imageUrl}
                              alt={sub.name}
                              fill
                              sizes="40px"
                              className="object-contain p-1"
                            />
                          )}
                        </div>
                        <div>
                          <p className="font-semibold text-[#111111]">{sub.name}</p>
                          <p className="font-mono text-[10px] text-[#777777]">
                            /{sub.slug}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 font-medium text-[#111111]">
                      {parent?.name || "Unassigned"}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex flex-wrap gap-1">
                        {subBrands.map((b) => (
                          <span
                            key={b.id}
                            className="rounded-full border border-[#EAEAEA] bg-[#F7F7F5] px-2 py-0.5 font-mono text-[10px] font-semibold"
                          >
                            {b.name}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 font-mono">{prodCount}</td>
                    <td className="px-4 py-3.5">
                      <button
                        type="button"
                        onClick={() =>
                          saveSubcategory({ ...sub, published: !sub.published })
                        }
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-mono text-[10px] font-semibold ${
                          sub.published
                            ? "bg-[#111111] text-white"
                            : "border border-[#EAEAEA] bg-[#F7F7F5] text-[#777777]"
                        }`}
                      >
                        {sub.published ? (
                          <>
                            <Eye className="h-3 w-3 text-[#F5B900]" /> Active
                          </>
                        ) : (
                          <>
                            <EyeOff className="h-3 w-3" /> Inactive
                          </>
                        )}
                      </button>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setIsNew(false);
                            setEditing(sub);
                          }}
                          className="flex h-8 w-8 items-center justify-center rounded-full border border-[#EAEAEA] text-[#111111] hover:border-[#111111]"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(sub)}
                          className="flex h-8 w-8 items-center justify-center rounded-full border border-[#EAEAEA] text-[#777777] hover:border-red-500 hover:text-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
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
              saveSubcategory({
                ...editing,
                slug: editing.slug.trim() || slugify(editing.name),
              });
              setEditing(null);
            }}
            className="relative z-10 w-full max-w-lg rounded-3xl border border-[#EAEAEA] bg-white p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-[#EAEAEA] pb-3">
              <h2 className="text-lg font-bold text-[#111111]">
                {isNew ? "Add Subcategory" : `Edit ${editing.name}`}
              </h2>
              <button type="button" onClick={() => setEditing(null)}>
                <X className="h-4 w-4 text-[#777777]" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold mb-1.5">
                  Select Brand(s) Carrying This Subcategory *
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
                        onChange={() => toggleBrandOnSub(b.id)}
                        className="h-4 w-4 accent-[#111111]"
                      />
                      <span>{b.name}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold">
                  Parent Category (filtered to valid brand categories) *
                </label>
                <select
                  value={editing.categoryId}
                  onChange={(e) =>
                    setEditing({ ...editing, categoryId: e.target.value })
                  }
                  className="mt-1 h-10 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-3 text-sm"
                >
                  {(validCategoriesForEdit.length > 0
                    ? validCategoriesForEdit
                    : categories
                  ).map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold">Subcategory Name *</label>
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
                <label className="block text-xs font-semibold">Image Path / URL</label>
                <input
                  value={editing.imageUrl ?? ""}
                  onChange={(e) => setEditing({ ...editing, imageUrl: e.target.value })}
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
                Save Subcategory
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Subcategory"
        description={`Remove subcategory "${deleteTarget?.name}"?`}
        onConfirm={() => {
          if (deleteTarget) deleteSubcategory(deleteTarget.id);
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
