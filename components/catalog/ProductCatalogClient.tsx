"use client";

import { useMemo, useState } from "react";
import { LayoutGrid, List, Search, SlidersHorizontal, X } from "lucide-react";
import type { CatalogBrand, CatalogCategory, CatalogProduct } from "@/lib/types/catalog";
import { ProductCard } from "@/components/ui/ProductCard";
import { cn } from "@/lib/utils";

interface ProductCatalogClientProps {
  products: CatalogProduct[];
  categories?: CatalogCategory[];
  brands?: CatalogBrand[];
  initialSearch?: string;
  hideCategoryFilter?: boolean;
  hideBrandFilter?: boolean;
}

type SortOption = "featured" | "price-asc" | "price-desc" | "name-asc";

export function ProductCatalogClient({
  products,
  categories = [],
  brands = [],
  initialSearch = "",
  hideCategoryFilter = false,
  hideBrandFilter = false,
}: ProductCatalogClientProps) {
  const [search, setSearch] = useState(initialSearch);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [maxPrice, setMaxPrice] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState<SortOption>("featured");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(12);

  const toggleItem = (list: string[], setList: (v: string[]) => void, id: string) => {
    setList(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = products.filter((p) => {
      if (q) {
        const hay = [
          p.name,
          p.modelNumber,
          p.sku,
          p.shortDescription,
          p.brand?.name,
          p.category?.name,
          p.subcategory?.name,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (selectedCategories.length > 0) {
        const expandedCatIds = new Set<string>();
        for (const selId of selectedCategories) {
          expandedCatIds.add(selId);
          const foundCat = categories.find((c) => c.id === selId);
          for (const mid of foundCat?.mergedCategoryIds ?? []) {
            expandedCatIds.add(mid);
          }
        }
        if (!p.category || !expandedCatIds.has(p.category.id)) {
          return false;
        }
      }
      if (
        selectedBrands.length > 0 &&
        (!p.brand || !selectedBrands.includes(p.brand.id))
      ) {
        return false;
      }
      if (inStockOnly && !p.inStock) return false;
      if (maxPrice !== null && (p.price ?? 0) > maxPrice) return false;
      return true;
    });

    const sorted = [...list];
    if (sortBy === "price-asc") {
      sorted.sort((a, b) => (a.price ?? 0) - (b.price ?? 0));
    } else if (sortBy === "price-desc") {
      sorted.sort((a, b) => (b.price ?? 0) - (a.price ?? 0));
    } else if (sortBy === "name-asc") {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    } else {
      sorted.sort((a, b) => Number(Boolean(b.isFeatured)) - Number(Boolean(a.isFeatured)));
    }
    return sorted;
  }, [products, categories, search, selectedCategories, selectedBrands, inStockOnly, maxPrice, sortBy]);

  const hasActiveFilters =
    Boolean(search.trim()) ||
    selectedCategories.length > 0 ||
    selectedBrands.length > 0 ||
    inStockOnly ||
    maxPrice !== null;

  const clearFilters = () => {
    setSearch("");
    setSelectedCategories([]);
    setSelectedBrands([]);
    setInStockOnly(false);
    setMaxPrice(null);
  };

  const visibleProducts = filtered.slice(0, visibleCount);

  const FilterPanel = (
    <div className="space-y-6">
      {/* Search inside results */}
      <div>
        <label className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#777777]">
          Keyword / Model
        </label>
        <div className="relative mt-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777777]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="e.g. XDS3104AE, 100MHz..."
            className="h-10 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] pl-9 pr-3 text-xs text-[#111111] placeholder:text-[#777777] focus:border-[#111111] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {/* Categories */}
      {!hideCategoryFilter && categories.length > 0 && (
        <div className="border-t border-[#EAEAEA] pt-5">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#777777]">
            Categories
          </p>
          <div className="mt-3 space-y-2">
            {categories.map((cat) => (
              <label
                key={cat.id}
                className="flex cursor-pointer items-center justify-between gap-2 text-xs text-[#111111]"
              >
                <span className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={selectedCategories.includes(cat.id)}
                    onChange={() =>
                      toggleItem(selectedCategories, setSelectedCategories, cat.id)
                    }
                    className="h-4 w-4 rounded border-[#EAEAEA] accent-[#111111]"
                  />
                  <span>{cat.name}</span>
                </span>
                <span className="font-mono text-[11px] text-[#777777]">
                  {cat.productCount ?? 0}
                </span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Brands */}
      {!hideBrandFilter && brands.length > 0 && (
        <div className="border-t border-[#EAEAEA] pt-5">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#777777]">
            Brands
          </p>
          <div className="mt-3 space-y-2">
            {brands.map((brand) => (
              <label
                key={brand.id}
                className="flex cursor-pointer items-center justify-between gap-2 text-xs text-[#111111]"
              >
                <span className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={selectedBrands.includes(brand.id)}
                    onChange={() =>
                      toggleItem(selectedBrands, setSelectedBrands, brand.id)
                    }
                    className="h-4 w-4 rounded border-[#EAEAEA] accent-[#111111]"
                  />
                  <span>{brand.name}</span>
                </span>
                <span className="font-mono text-[11px] text-[#777777]">
                  {brand.productCount ?? 0}
                </span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Price Ceiling */}
      <div className="border-t border-[#EAEAEA] pt-5">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#777777]">
          Price Budget
        </p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {[
            { label: "All Prices", val: null },
            { label: "Under ₹15,000", val: 15000 },
            { label: "Under ₹35,000", val: 35000 },
            { label: "Under ₹60,000", val: 60000 },
          ].map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => setMaxPrice(preset.val)}
              className={cn(
                "rounded-full border px-3 py-1.5 text-[11px] font-medium transition",
                maxPrice === preset.val
                  ? "border-[#111111] bg-[#F5B900] text-[#111111] font-semibold"
                  : "border-[#EAEAEA] bg-white text-[#777777] hover:border-[#111111] hover:text-[#111111]"
              )}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Availability */}
      <div className="border-t border-[#EAEAEA] pt-5">
        <label className="flex cursor-pointer items-center justify-between text-xs font-medium text-[#111111]">
          <span>In Stock Only</span>
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => setInStockOnly(e.target.checked)}
            className="h-4 w-4 rounded border-[#EAEAEA] accent-[#111111]"
          />
        </label>
      </div>

      {hasActiveFilters && (
        <button
          type="button"
          onClick={clearFilters}
          className="w-full rounded-full border border-[#111111] py-2.5 text-xs font-semibold text-[#111111] transition hover:bg-[#111111] hover:text-white"
        >
          Reset All Filters
        </button>
      )}
    </div>
  );

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block lg:col-span-3">
        <div className="sticky top-28 rounded-2xl border border-[#EAEAEA] bg-white p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#111111]">Filter Instruments</h2>
            <SlidersHorizontal className="h-4 w-4 text-[#777777]" />
          </div>
          {FilterPanel}
        </div>
      </aside>

      {/* Main Content */}
      <div className="lg:col-span-9">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EAEAEA] bg-[#F7F7F5] px-4 py-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#EAEAEA] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#111111] lg:hidden"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Filters
            </button>
            <p className="text-xs text-[#777777]">
              Showing{" "}
              <span className="font-mono font-semibold text-[#111111]">
                {filtered.length}
              </span>{" "}
              {filtered.length === 1 ? "instrument" : "instruments"}
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sort products"
              className="h-9 rounded-full border border-[#EAEAEA] bg-white px-3.5 text-xs font-medium text-[#111111] focus:border-[#111111] focus:outline-none"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="name-asc">Name: A to Z</option>
            </select>

            <div className="hidden sm:flex items-center rounded-full border border-[#EAEAEA] bg-white p-0.5">
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                className={cn(
                  "flex h-7 w-7 items-center justify-center rounded-full transition",
                  viewMode === "grid"
                    ? "bg-[#111111] text-white"
                    : "text-[#777777] hover:text-[#111111]"
                )}
                aria-label="Grid view"
              >
                <LayoutGrid className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("list")}
                className={cn(
                  "flex h-7 w-7 items-center justify-center rounded-full transition",
                  viewMode === "list"
                    ? "bg-[#111111] text-white"
                    : "text-[#777777] hover:text-[#111111]"
                )}
                aria-label="List view"
              >
                <List className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Product Grid / List */}
        {visibleProducts.length === 0 ? (
          <div className="mt-6 rounded-3xl border border-[#EAEAEA] bg-[#F7F7F5] p-12 text-center">
            <p className="text-base font-semibold text-[#111111]">
              No matching instruments found
            </p>
            <p className="mt-1.5 text-sm text-[#777777]">
              Try clearing your filters or searching by model number (e.g. XDS3104AE, MEL-3030).
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="mt-5 rounded-full bg-[#F5B900] px-6 py-2.5 text-xs font-semibold text-[#111111]"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div
            className={cn(
              "mt-6",
              viewMode === "grid"
                ? "grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3"
                : "grid grid-cols-1 gap-4"
            )}
          >
            {visibleProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                variant={viewMode === "list" ? "horizontal" : "default"}
              />
            ))}
          </div>
        )}

        {filtered.length > visibleCount && (
          <div className="mt-10 flex justify-center">
            <button
              type="button"
              onClick={() => setVisibleCount((c) => c + 12)}
              className="rounded-full border border-[#111111] bg-white px-7 py-3 text-xs font-semibold text-[#111111] transition hover:bg-[#111111] hover:text-white"
            >
              Load More Instruments ({filtered.length - visibleCount} remaining)
            </button>
          </div>
        )}
      </div>

      {/* Mobile Filters Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-[#111111]/40"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative z-10 flex h-full w-full max-w-xs flex-col bg-white p-6 overflow-y-auto">
            <div className="mb-5 flex items-center justify-between border-b border-[#EAEAEA] pb-4">
              <h2 className="text-base font-bold text-[#111111]">Filters</h2>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[#EAEAEA]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {FilterPanel}
          </div>
        </div>
      )}
    </div>
  );
}
