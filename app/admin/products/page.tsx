"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import * as XLSX from "xlsx";
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Edit2,
  EyeOff,
  Loader2,
  Package,
  Plus,
  Power,
  PowerOff,
  Search,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import { AdminPagination } from "@/components/admin/AdminPagination";
import { useAdminStore } from "@/components/admin/AdminStoreProvider";
import { ConfirmModal } from "@/components/admin/ConfirmModal";
import type { AdminProduct, ProductStatus } from "@/lib/types/admin";
import { cn, formatINR } from "@/lib/utils";

const PAGE_SIZE = 20;

type StatusFilterValue = "all" | "Active" | "Inactive" | "Draft";
type PriceFilterValue = "all" | "with-price" | "without-price";
type StockFilterValue = "all" | "with-stock" | "without-stock";

interface BulkReviewModalState {
  title: string;
  subtitle: string;
  targetStatus: ProductStatus;
  items: AdminProduct[];
  checkedIds: string[];
}

interface ToastMessage {
  id: number;
  type: "success" | "error";
  title: string;
  detail?: string;
}

function hasValidPrice(p: AdminProduct): boolean {
  return p.price !== null && Number.isFinite(p.price) && p.price > 0;
}

function hasAvailableStock(p: AdminProduct): boolean {
  return Boolean(p.inStock) && (p.stockQuantity ?? 0) > 0;
}

export default function AdminProductsPage() {
  const {
    products,
    categories,
    brands,
    deleteProduct,
    updateProductStatus,
    bulkUpdateProductStatus,
    bulkDeleteProducts,
  } = useAdminStore();

  const [search, setSearch] = useState("");
  const [brandFilter, setBrandFilter] = useState("all");
  const [catFilter, setCatFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilterValue>("all");
  const [priceFilter, setPriceFilter] = useState<PriceFilterValue>("all");
  const [stockFilter, setStockFilter] = useState<StockFilterValue>("all");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [page, setPage] = useState(1);

  const [rowBusyIds, setRowBusyIds] = useState<Record<string, boolean>>({});
  const [bulkBusy, setBulkBusy] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const [bulkDeleteConfirm, setBulkDeleteConfirm] = useState(false);
  const [reviewModal, setReviewModal] = useState<BulkReviewModalState | null>(null);

  const toastSeq = useRef(0);

  const pushToast = (type: "success" | "error", title: string, detail?: string) => {
    toastSeq.current += 1;
    const id = toastSeq.current;
    setToast({ id, type, title, detail });
    setTimeout(() => {
      setToast((curr) => (curr?.id === id ? null : curr));
    }, 5000);
  };

  // Dynamic statistics computed strictly from Supabase-hydrated products
  const stats = useMemo(() => {
    let active = 0;
    let inactive = 0;
    let draft = 0;
    let withPrice = 0;
    let withoutPrice = 0;
    let withStock = 0;
    let withoutStock = 0;
    let activeWithoutPrice = 0;
    let inactiveWithPrice = 0;

    for (const p of products) {
      if (p.status === "Active") active++;
      else if (p.status === "Draft") draft++;
      else inactive++;

      const priced = hasValidPrice(p);
      if (priced) {
        withPrice++;
        if (p.status !== "Active") inactiveWithPrice++;
      } else {
        withoutPrice++;
        if (p.status === "Active") activeWithoutPrice++;
      }

      if (hasAvailableStock(p)) withStock++;
      else withoutStock++;
    }

    return {
      total: products.length,
      active,
      inactive,
      draft,
      withPrice,
      withoutPrice,
      withStock,
      withoutStock,
      activeWithoutPrice,
      inactiveWithPrice,
    };
  }, [products]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (q) {
        const text = [
          p.name,
          p.modelNumber,
          p.sku,
          p.brand?.name,
          p.category?.name,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!text.includes(q)) return false;
      }
      if (brandFilter !== "all" && p.brand?.id !== brandFilter) return false;
      if (catFilter !== "all" && p.category?.id !== catFilter) return false;
      if (statusFilter !== "all" && p.status !== statusFilter) return false;
      if (priceFilter === "with-price" && !hasValidPrice(p)) return false;
      if (priceFilter === "without-price" && hasValidPrice(p)) return false;
      if (stockFilter === "with-stock" && !hasAvailableStock(p)) return false;
      if (stockFilter === "without-stock" && hasAvailableStock(p)) return false;
      return true;
    });
  }, [
    products,
    search,
    brandFilter,
    catFilter,
    statusFilter,
    priceFilter,
    stockFilter,
  ]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);
  const allOnPageSelected =
    paginated.length > 0 && paginated.every((p) => selectedSet.has(p.id));

  const withoutPriceFiltered = useMemo(
    () => filtered.filter((p) => !hasValidPrice(p)),
    [filtered]
  );
  const inactiveFiltered = useMemo(
    () => filtered.filter((p) => p.status !== "Active"),
    [filtered]
  );
  const activeFiltered = useMemo(
    () => filtered.filter((p) => p.status === "Active"),
    [filtered]
  );

  const toggleSelectAllOnPage = () => {
    if (allOnPageSelected) {
      const pageSet = new Set(paginated.map((p) => p.id));
      setSelectedIds((prev) => prev.filter((id) => !pageSet.has(id)));
    } else {
      setSelectedIds(
        Array.from(new Set([...selectedIds, ...paginated.map((p) => p.id)]))
      );
    }
  };

  const resetAllFilters = () => {
    setSearch("");
    setBrandFilter("all");
    setCatFilter("all");
    setStatusFilter("all");
    setPriceFilter("all");
    setStockFilter("all");
    setPage(1);
  };

  const handleToggleSingleStatus = async (prod: AdminProduct) => {
    if (rowBusyIds[prod.id]) return;
    const nextStatus: ProductStatus =
      prod.status === "Active" ? "Inactive" : "Active";
    setRowBusyIds((prev) => ({ ...prev, [prod.id]: true }));
    const res = await updateProductStatus(prod.id, nextStatus);
    setRowBusyIds((prev) => ({ ...prev, [prod.id]: false }));
    if (res.ok) {
      pushToast(
        "success",
        `${prod.name} marked ${nextStatus}`,
        "Updated in Supabase products table."
      );
    } else {
      pushToast("error", `Failed to update ${prod.name}`, res.error);
    }
  };

  const openBulkReviewForIds = (
    ids: string[],
    targetStatus: ProductStatus,
    title: string,
    subtitle: string
  ) => {
    const idSet = new Set(ids);
    const matched = products.filter((p) => idSet.has(p.id));
    if (matched.length === 0) {
      pushToast("error", "No matching products", "Select or adjust filters first.");
      return;
    }
    setReviewModal({
      title,
      subtitle,
      targetStatus,
      items: matched,
      checkedIds: matched.map((m) => m.id),
    });
  };

  const handleOpenDeactivateWithoutPrice = () => {
    const activeNoPrice = products.filter(
      (p) => p.status === "Active" && !hasValidPrice(p)
    );
    const allNoPrice = products.filter((p) => !hasValidPrice(p));
    const targetList = activeNoPrice.length > 0 ? activeNoPrice : allNoPrice;

    if (targetList.length === 0) {
      pushToast(
        "success",
        "All products have selling prices",
        "Zero products are missing prices in the catalogue."
      );
      return;
    }

    setReviewModal({
      title: "Deactivate All Products Without Price",
      subtitle:
        activeNoPrice.length > 0
          ? `${activeNoPrice.length} currently Active product(s) have missing/zero pricing (${allNoPrice.length} total without price in Supabase). Review before deactivating.`
          : `All ${allNoPrice.length} product(s) without pricing are already checked below. Confirm to ensure all are set to Inactive.`,
      targetStatus: "Inactive",
      items: targetList,
      checkedIds: targetList.map((p) => p.id),
    });
  };

  const handleOpenActivateWithPrice = () => {
    const targetList = products.filter(
      (p) => p.status !== "Active" && hasValidPrice(p)
    );
    if (targetList.length === 0) {
      pushToast(
        "success",
        "No inactive priced products found",
        "Every product with a valid price is already Active."
      );
      return;
    }
    setReviewModal({
      title: "Activate All Products With Price",
      subtitle: `${targetList.length} Inactive/Draft product(s) have valid selling prices (> ₹0). Review before activating them for storefront visibility.`,
      targetStatus: "Active",
      items: targetList,
      checkedIds: targetList.map((p) => p.id),
    });
  };

  const handleConfirmReviewModal = async () => {
    if (!reviewModal || bulkBusy || reviewModal.checkedIds.length === 0) return;
    setBulkBusy(true);
    const countTarget = reviewModal.checkedIds.length;
    const statusTarget = reviewModal.targetStatus;
    const res = await bulkUpdateProductStatus(
      reviewModal.checkedIds,
      statusTarget
    );
    setBulkBusy(false);
    setReviewModal(null);
    setSelectedIds([]);

    if (res.failureCount === 0 && res.ok) {
      pushToast(
        "success",
        `Updated ${res.successCount} product(s) to ${statusTarget}`,
        `0 failures across ${countTarget} requested items. Specifications, images, and stock preserved.`
      );
    } else {
      pushToast(
        res.successCount > 0 ? "success" : "error",
        `Bulk update finished: ${res.successCount} succeeded, ${res.failureCount} failed`,
        res.error || "Check Supabase logs for failed rows."
      );
    }
  };

  const handleExportSelected = () => {
    const chosen = products.filter((p) => selectedSet.has(p.id));
    if (chosen.length === 0) return;
    const rows = chosen.map((p) => ({
      ID: p.id,
      Name: p.name,
      Model: p.modelNumber ?? "",
      SKU: p.sku ?? "",
      Brand: p.brand?.name ?? "",
      Category: p.category?.name ?? "",
      Subcategory: p.subcategory?.name ?? "",
      Price_INR: p.price ?? 0,
      MRP_INR: p.compareAtPrice ?? p.price ?? 0,
      Stock: p.stockQuantity ?? 0,
      Status: p.status,
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "SelectedProducts");
    XLSX.writeFile(wb, `lovokit-products-export-${chosen.length}.xlsx`);
    pushToast("success", `Exported ${chosen.length} product(s) to Excel`);
  };

  const activeFilterSummaryCount =
    (statusFilter !== "all" ? 1 : 0) +
    (priceFilter !== "all" ? 1 : 0) +
    (stockFilter !== "all" ? 1 : 0) +
    (brandFilter !== "all" ? 1 : 0) +
    (catFilter !== "all" ? 1 : 0) +
    (search.trim() ? 1 : 0);

  return (
    <div className="space-y-6">
      {/* Header & Top Quick Actions */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111111]">
            Products Catalogue &amp; Visibility Control
          </h1>
          <p className="mt-1 text-xs text-[#777777] sm:text-sm">
            Manage {stats.total} Supabase instruments — individual activation,
            controlled bulk operations, and price-gated visibility.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={bulkBusy}
            onClick={handleOpenDeactivateWithoutPrice}
            className="inline-flex h-10 items-center gap-2 rounded-full border border-[#111111] bg-white px-4 text-xs font-semibold text-[#111111] transition hover:bg-[#111111] hover:text-white disabled:opacity-50"
          >
            <PowerOff className="h-3.5 w-3.5 text-amber-600" />
            Deactivate All Without Price
            <span className="rounded-full bg-amber-100 px-2 py-0.5 font-mono text-[10px] font-bold text-[#111111]">
              {stats.activeWithoutPrice} active / {stats.withoutPrice}
            </span>
          </button>

          <button
            type="button"
            disabled={bulkBusy}
            onClick={handleOpenActivateWithPrice}
            className="inline-flex h-10 items-center gap-2 rounded-full border border-[#EAEAEA] bg-white px-4 text-xs font-semibold text-[#111111] transition hover:border-[#111111] disabled:opacity-50"
          >
            <Power className="h-3.5 w-3.5 text-emerald-600" />
            Activate All With Price
            <span className="rounded-full bg-emerald-50 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-700">
              {stats.inactiveWithPrice}
            </span>
          </button>

          <Link
            href="/admin/products/new"
            className="inline-flex h-10 items-center gap-2 rounded-full bg-[#F5B900] px-5 text-xs font-semibold text-[#111111] transition hover:bg-[#E0A800]"
          >
            <Plus className="h-4 w-4" />
            Add New Product
          </Link>
        </div>
      </div>

      {/* 7 Live Product Status Statistic Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-7">
        {[
          {
            label: "Total Products",
            value: stats.total,
            sub: "Supabase rows",
            activeCard:
              statusFilter === "all" &&
              priceFilter === "all" &&
              stockFilter === "all",
            onClick: resetAllFilters,
            tone: "text-[#111111]",
          },
          {
            label: "Active",
            value: stats.active,
            sub: "Visible on store",
            activeCard: statusFilter === "Active",
            onClick: () => {
              setStatusFilter(statusFilter === "Active" ? "all" : "Active");
              setPage(1);
            },
            tone: "text-emerald-700",
          },
          {
            label: "Inactive",
            value: stats.inactive,
            sub: stats.draft > 0 ? `+ ${stats.draft} draft` : "Hidden on store",
            activeCard: statusFilter === "Inactive",
            onClick: () => {
              setStatusFilter(statusFilter === "Inactive" ? "all" : "Inactive");
              setPage(1);
            },
            tone: "text-zinc-700",
          },
          {
            label: "With Price",
            value: stats.withPrice,
            sub: "Price > ₹0",
            activeCard: priceFilter === "with-price",
            onClick: () => {
              setPriceFilter(
                priceFilter === "with-price" ? "all" : "with-price"
              );
              setPage(1);
            },
            tone: "text-[#111111]",
          },
          {
            label: "Without Price",
            value: stats.withoutPrice,
            sub: `${stats.activeWithoutPrice} active now`,
            activeCard: priceFilter === "without-price",
            onClick: () => {
              setPriceFilter(
                priceFilter === "without-price" ? "all" : "without-price"
              );
              setPage(1);
            },
            tone: "text-amber-700",
          },
          {
            label: "With Stock",
            value: stats.withStock,
            sub: "In stock > 0",
            activeCard: stockFilter === "with-stock",
            onClick: () => {
              setStockFilter(stockFilter === "with-stock" ? "all" : "with-stock");
              setPage(1);
            },
            tone: "text-emerald-700",
          },
          {
            label: "Without Stock",
            value: stats.withoutStock,
            sub: "Out of stock",
            activeCard: stockFilter === "without-stock",
            onClick: () => {
              setStockFilter(
                stockFilter === "without-stock" ? "all" : "without-stock"
              );
              setPage(1);
            },
            tone: "text-red-700",
          },
        ].map((card) => (
          <button
            key={card.label}
            type="button"
            onClick={card.onClick}
            className={cn(
              "rounded-2xl border p-4 text-left transition",
              card.activeCard
                ? "border-[#111111] bg-[#111111] text-white"
                : "border-[#EAEAEA] bg-white hover:border-[#111111]"
            )}
          >
            <p
              className={cn(
                "text-[11px] font-medium",
                card.activeCard ? "text-white/75" : "text-[#777777]"
              )}
            >
              {card.label}
            </p>
            <p
              className={cn(
                "mt-1.5 font-mono text-xl font-bold",
                card.activeCard ? "text-[#F5B900]" : card.tone
              )}
            >
              {card.value}
            </p>
            <p
              className={cn(
                "mt-0.5 text-[10px]",
                card.activeCard ? "text-white/70" : "text-[#777777]"
              )}
            >
              {card.sub}
            </p>
          </button>
        ))}
      </div>

      {/* Advanced Combinable Filters + Quick Presets */}
      <div className="space-y-3 rounded-3xl border border-[#EAEAEA] bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {[
              {
                label: "All Products",
                active:
                  statusFilter === "all" &&
                  priceFilter === "all" &&
                  stockFilter === "all",
                onClick: () => {
                  setStatusFilter("all");
                  setPriceFilter("all");
                  setStockFilter("all");
                  setPage(1);
                },
              },
              {
                label: `Active (${stats.active})`,
                active: statusFilter === "Active" && priceFilter === "all",
                onClick: () => {
                  setStatusFilter("Active");
                  setPage(1);
                },
              },
              {
                label: `Inactive (${stats.inactive})`,
                active: statusFilter === "Inactive" && priceFilter === "all",
                onClick: () => {
                  setStatusFilter("Inactive");
                  setPage(1);
                },
              },
              {
                label: `With Price (${stats.withPrice})`,
                active: priceFilter === "with-price",
                onClick: () => {
                  setPriceFilter(
                    priceFilter === "with-price" ? "all" : "with-price"
                  );
                  setPage(1);
                },
              },
              {
                label: `Without Price (${stats.withoutPrice})`,
                active: priceFilter === "without-price",
                onClick: () => {
                  setPriceFilter(
                    priceFilter === "without-price" ? "all" : "without-price"
                  );
                  setPage(1);
                },
              },
              {
                label: `With Stock (${stats.withStock})`,
                active: stockFilter === "with-stock",
                onClick: () => {
                  setStockFilter(
                    stockFilter === "with-stock" ? "all" : "with-stock"
                  );
                  setPage(1);
                },
              },
              {
                label: `Without Stock (${stats.withoutStock})`,
                active: stockFilter === "without-stock",
                onClick: () => {
                  setStockFilter(
                    stockFilter === "without-stock" ? "all" : "without-stock"
                  );
                  setPage(1);
                },
              },
            ].map((pill) => (
              <button
                key={pill.label}
                type="button"
                onClick={pill.onClick}
                className={cn(
                  "rounded-full px-3 py-1 text-[11px] font-semibold transition",
                  pill.active
                    ? "bg-[#111111] text-white"
                    : "border border-[#EAEAEA] bg-[#F7F7F5] text-[#555555] hover:border-[#111111] hover:text-[#111111]"
                )}
              >
                {pill.label}
              </button>
            ))}
          </div>

          {activeFilterSummaryCount > 0 && (
            <button
              type="button"
              onClick={resetAllFilters}
              className="text-[11px] font-semibold text-[#111111] underline"
            >
              Reset all filters ({activeFilterSummaryCount})
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-6">
          <div className="relative lg:col-span-2">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777777]" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search name, model, SKU, brand..."
              className="h-10 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] pl-10 pr-4 text-xs focus:border-[#111111] focus:bg-white focus:outline-none"
            />
          </div>

          <select
            value={brandFilter}
            onChange={(e) => {
              setBrandFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by brand"
            className="h-10 rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-3 text-xs"
          >
            <option value="all">All Brands</option>
            {brands.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>

          <select
            value={catFilter}
            onChange={(e) => {
              setCatFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by category"
            className="h-10 rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-3 text-xs"
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as StatusFilterValue);
              setPage(1);
            }}
            aria-label="Filter by status"
            className="h-10 rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-3 text-xs"
          >
            <option value="all">Status: All</option>
            <option value="Active">Active Products</option>
            <option value="Inactive">Inactive Products</option>
            <option value="Draft">Draft</option>
          </select>

          <div className="grid grid-cols-2 gap-2">
            <select
              value={priceFilter}
              onChange={(e) => {
                setPriceFilter(e.target.value as PriceFilterValue);
                setPage(1);
              }}
              aria-label="Filter by pricing"
              className="h-10 rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-2.5 text-xs"
            >
              <option value="all">Price: All</option>
              <option value="with-price">With Price</option>
              <option value="without-price">Without Price</option>
            </select>

            <select
              value={stockFilter}
              onChange={(e) => {
                setStockFilter(e.target.value as StockFilterValue);
                setPage(1);
              }}
              aria-label="Filter by stock"
              className="h-10 rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-2.5 text-xs"
            >
              <option value="all">Stock: All</option>
              <option value="with-stock">With Stock</option>
              <option value="without-stock">Without Stock</option>
            </select>
          </div>
        </div>

        {/* Cross-Filter Bulk Selection Helpers */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#EAEAEA] pt-3 text-[11px]">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-semibold text-[#777777] mr-1">
              Quick Select:
            </span>
            <button
              type="button"
              onClick={() => setSelectedIds(filtered.map((p) => p.id))}
              className="rounded-full border border-[#EAEAEA] bg-[#F7F7F5] px-3 py-1 font-semibold text-[#111111] hover:border-[#111111]"
            >
              All Filtered ({filtered.length})
            </button>
            <button
              type="button"
              onClick={() =>
                setSelectedIds(withoutPriceFiltered.map((p) => p.id))
              }
              className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 font-semibold text-amber-800 hover:border-amber-500"
            >
              Without Price ({withoutPriceFiltered.length})
            </button>
            <button
              type="button"
              onClick={() => setSelectedIds(inactiveFiltered.map((p) => p.id))}
              className="rounded-full border border-[#EAEAEA] bg-[#F7F7F5] px-3 py-1 font-semibold text-[#555555] hover:border-[#111111]"
            >
              Inactive ({inactiveFiltered.length})
            </button>
            <button
              type="button"
              onClick={() => setSelectedIds(activeFiltered.map((p) => p.id))}
              className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 font-semibold text-emerald-700 hover:border-emerald-500"
            >
              Active ({activeFiltered.length})
            </button>
          </div>

          {selectedIds.length > 0 && (
            <button
              type="button"
              onClick={() => setSelectedIds([])}
              className="inline-flex items-center gap-1 font-semibold text-[#777777] hover:text-[#111111]"
            >
              <X className="h-3.5 w-3.5" />
              Clear Selection ({selectedIds.length})
            </button>
          )}
        </div>
      </div>

      {/* Enterprise Bulk Action Toolbar */}
      {selectedIds.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#111111] bg-[#111111] px-5 py-3.5 text-white text-xs shadow-lg">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F5B900] px-3 py-1 font-mono font-bold text-[#111111]">
              {selectedIds.length} Selected
            </span>
            <span className="text-white/80 hidden sm:inline">
              Preserves specs, images, PDFs, prices &amp; stock on status updates.
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={bulkBusy}
              onClick={() =>
                openBulkReviewForIds(
                  selectedIds,
                  "Active",
                  "Activate Selected Products",
                  `Review ${selectedIds.length} selected product(s) before activating them on the LOVOKIT storefront.`
                )
              }
              className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500 px-4 py-1.5 font-semibold text-white transition hover:bg-emerald-600 disabled:opacity-50"
            >
              <Power className="h-3.5 w-3.5" />
              Activate Selected
            </button>

            <button
              type="button"
              disabled={bulkBusy}
              onClick={() =>
                openBulkReviewForIds(
                  selectedIds,
                  "Inactive",
                  "Deactivate Selected Products",
                  `Review ${selectedIds.length} selected product(s) before marking them Inactive in Supabase.`
                )
              }
              className="inline-flex items-center gap-1.5 rounded-full bg-[#F5B900] px-4 py-1.5 font-semibold text-[#111111] transition hover:bg-[#E0A800] disabled:opacity-50"
            >
              <EyeOff className="h-3.5 w-3.5" />
              Deactivate Selected
            </button>

            <button
              type="button"
              onClick={handleExportSelected}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/30 px-4 py-1.5 font-semibold text-white transition hover:bg-white/10"
            >
              <Download className="h-3.5 w-3.5" />
              Export Selected
            </button>

            <button
              type="button"
              disabled={bulkBusy}
              onClick={() => setBulkDeleteConfirm(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-red-600 px-4 py-1.5 font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete Selected
            </button>

            <button
              type="button"
              onClick={() => setSelectedIds([])}
              className="rounded-full px-3 py-1.5 text-white/70 hover:text-white"
            >
              Clear
            </button>
          </div>
        </div>
      )}

      {/* Product Table */}
      <div className="overflow-hidden rounded-3xl border border-[#EAEAEA] bg-white">
        {paginated.length === 0 ? (
          <div className="p-12 text-center">
            <Package className="mx-auto mb-2 h-8 w-8 text-[#777777]" />
            <p className="text-sm font-bold text-[#111111]">No matching products</p>
            <p className="mt-1 text-xs text-[#777777]">
              Adjust your active filters or search query.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#EAEAEA] bg-[#F7F7F5] font-mono text-[10px] uppercase text-[#777777]">
                <tr>
                  <th className="pl-5 pr-2 py-3.5">
                    <input
                      type="checkbox"
                      checked={allOnPageSelected}
                      onChange={toggleSelectAllOnPage}
                      className="h-4 w-4 accent-[#111111]"
                      aria-label="Select all on page"
                    />
                  </th>
                  <th className="px-3 py-3.5">Instrument</th>
                  <th className="px-4 py-3.5">SKU / Model</th>
                  <th className="px-4 py-3.5">Category &amp; Subcategory</th>
                  <th className="px-4 py-3.5">Selling Price</th>
                  <th className="px-4 py-3.5">Stock</th>
                  <th className="px-4 py-3.5">Visibility Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAEAEA]">
                {paginated.map((prod) => {
                  const qty = prod.stockQuantity ?? 0;
                  const checked = selectedSet.has(prod.id);
                  const rowBusy = Boolean(rowBusyIds[prod.id]);
                  const priced = hasValidPrice(prod);

                  return (
                    <tr
                      key={prod.id}
                      className={cn(
                        "transition-colors hover:bg-[#F7F7F5]/60",
                        checked && "bg-[#F5B900]/5"
                      )}
                    >
                      <td className="pl-5 pr-2 py-3.5">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setSelectedIds((prev) =>
                              checked
                                ? prev.filter((id) => id !== prod.id)
                                : [...prev, prod.id]
                            )
                          }
                          className="h-4 w-4 accent-[#111111]"
                          aria-label={`Select ${prod.name}`}
                        />
                      </td>
                      <td className="px-3 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="relative h-11 w-11 shrink-0 rounded-xl border border-[#EAEAEA] bg-[#F7F7F5]">
                            {prod.images[0] && (
                              <Image
                                src={prod.images[0]}
                                alt={prod.name}
                                fill
                                sizes="44px"
                                className="object-contain p-1"
                              />
                            )}
                          </div>
                          <div className="min-w-0 max-w-xs">
                            <Link
                              href={`/admin/products/${prod.id}`}
                              className="line-clamp-1 font-semibold text-[#111111] hover:underline"
                            >
                              {prod.name}
                            </Link>
                            <p className="text-[11px] text-[#777777]">
                              {prod.brand?.name || "Unbranded"}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 font-mono">
                        <p className="font-semibold text-[#111111]">
                          {prod.modelNumber}
                        </p>
                        <p className="text-[10px] text-[#777777]">{prod.sku}</p>
                      </td>
                      <td className="px-4 py-3.5 text-[#777777]">
                        <p className="font-medium text-[#111111]">
                          {prod.category?.name}
                        </p>
                        <p className="text-[10px]">{prod.subcategory?.name}</p>
                      </td>
                      <td className="px-4 py-3.5 font-mono">
                        {priced ? (
                          <span className="font-bold text-[#111111]">
                            {formatINR(prod.price)}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[10px] font-bold text-amber-800">
                            <Tag className="h-2.5 w-2.5" />
                            No Price
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 font-mono">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                            qty === 0
                              ? "bg-red-50 text-red-700"
                              : qty <= prod.lowStockThreshold
                                ? "bg-[#F5B900]/30 text-[#111111]"
                                : "bg-emerald-50 text-emerald-700"
                          }`}
                        >
                          {qty} units
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2">
                          <span
                            className={cn(
                              "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold",
                              prod.status === "Active"
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                : prod.status === "Draft"
                                  ? "bg-amber-50 text-amber-800 border border-amber-200"
                                  : "bg-zinc-100 text-zinc-700 border border-zinc-200"
                            )}
                          >
                            <span
                              className={cn(
                                "h-1.5 w-1.5 rounded-full",
                                prod.status === "Active"
                                  ? "bg-emerald-600"
                                  : prod.status === "Draft"
                                    ? "bg-amber-500"
                                    : "bg-zinc-400"
                              )}
                            />
                            {prod.status}
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={rowBusy || bulkBusy}
                            onClick={() => void handleToggleSingleStatus(prod)}
                            className={cn(
                              "inline-flex h-8 items-center gap-1 rounded-full border px-3 text-[11px] font-semibold transition disabled:opacity-50",
                              prod.status === "Active"
                                ? "border-[#EAEAEA] bg-white text-[#555555] hover:border-[#111111] hover:text-[#111111]"
                                : "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                            )}
                            title={
                              prod.status === "Active"
                                ? `Deactivate ${prod.name}`
                                : `Activate ${prod.name}`
                            }
                          >
                            {rowBusy ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : prod.status === "Active" ? (
                              <PowerOff className="h-3 w-3" />
                            ) : (
                              <Power className="h-3 w-3" />
                            )}
                            {prod.status === "Active" ? "Deactivate" : "Activate"}
                          </button>

                          <Link
                            href={`/admin/products/${prod.id}`}
                            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#EAEAEA] text-[#111111] hover:border-[#111111]"
                            aria-label={`Edit ${prod.name}`}
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </Link>
                          <button
                            type="button"
                            onClick={() =>
                              setDeleteTarget({ id: prod.id, name: prod.name })
                            }
                            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#EAEAEA] text-[#777777] hover:border-red-500 hover:text-red-600"
                            aria-label={`Delete ${prod.name}`}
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
        )}

        <AdminPagination
          page={safePage}
          totalPages={totalPages}
          totalItems={filtered.length}
          itemLabel="products"
          onPageChange={setPage}
        />
      </div>

      {/* Review & Confirm Modal for Controlled Bulk Activation / Deactivation */}
      {reviewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#111111]/50 backdrop-blur-[2px]"
            onClick={() => {
              if (!bulkBusy) setReviewModal(null);
            }}
          />
          <div className="relative z-10 flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-[#EAEAEA] bg-white shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-[#EAEAEA] p-6">
              <div>
                <h2 className="text-lg font-bold text-[#111111]">
                  {reviewModal.title}
                </h2>
                <p className="mt-1 text-xs text-[#777777]">
                  {reviewModal.subtitle}
                </p>
              </div>
              <button
                type="button"
                disabled={bulkBusy}
                onClick={() => setReviewModal(null)}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#EAEAEA] text-[#777777] hover:text-[#111111]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex items-center justify-between border-b border-[#EAEAEA] bg-[#F7F7F5] px-6 py-3 text-xs">
              <span className="font-mono font-bold text-[#111111]">
                {reviewModal.checkedIds.length} of {reviewModal.items.length} ready
                for{" "}
                <span
                  className={
                    reviewModal.targetStatus === "Active"
                      ? "text-emerald-700"
                      : "text-amber-700"
                  }
                >
                  {reviewModal.targetStatus}
                </span>
              </span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setReviewModal({
                      ...reviewModal,
                      checkedIds: reviewModal.items.map((i) => i.id),
                    })
                  }
                  className="font-semibold text-[#111111] underline"
                >
                  Select All
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setReviewModal({ ...reviewModal, checkedIds: [] })
                  }
                  className="font-semibold text-[#777777] hover:text-[#111111]"
                >
                  Deselect All
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-3">
              <table className="w-full text-left text-xs">
                <thead className="sticky top-0 bg-white border-b border-[#EAEAEA] font-mono text-[10px] uppercase text-[#777777]">
                  <tr>
                    <th className="py-2 pr-3">Include</th>
                    <th className="py-2 pr-3">Product / Brand</th>
                    <th className="py-2 pr-3">Price</th>
                    <th className="py-2">Current</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAEAEA]">
                  {reviewModal.items.map((item) => {
                    const isChecked = reviewModal.checkedIds.includes(item.id);
                    return (
                      <tr key={item.id}>
                        <td className="py-2.5 pr-3">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() =>
                              setReviewModal({
                                ...reviewModal,
                                checkedIds: isChecked
                                  ? reviewModal.checkedIds.filter(
                                      (x) => x !== item.id
                                    )
                                  : [...reviewModal.checkedIds, item.id],
                              })
                            }
                            className="h-4 w-4 accent-[#111111]"
                          />
                        </td>
                        <td className="py-2.5 pr-3">
                          <p className="font-semibold text-[#111111]">
                            {item.name}
                          </p>
                          <p className="text-[10px] text-[#777777]">
                            {item.brand?.name || "-"} · {item.category?.name || "-"}
                          </p>
                        </td>
                        <td className="py-2.5 pr-3 font-mono">
                          {hasValidPrice(item) ? formatINR(item.price) : "No Price"}
                        </td>
                        <td className="py-2.5 font-mono text-[10px]">
                          {item.status}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-[#EAEAEA] bg-white px-6 py-4">
              <span className="text-[11px] text-[#777777]">
                No products will be deleted. Existing specs, images &amp; PDFs stay
                intact.
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={bulkBusy}
                  onClick={() => setReviewModal(null)}
                  className="h-10 rounded-full border border-[#EAEAEA] px-5 text-xs font-semibold text-[#111111]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={bulkBusy || reviewModal.checkedIds.length === 0}
                  onClick={() => void handleConfirmReviewModal()}
                  className={cn(
                    "inline-flex h-10 items-center gap-2 rounded-full px-6 text-xs font-bold transition disabled:opacity-50",
                    reviewModal.targetStatus === "Active"
                      ? "bg-emerald-600 text-white hover:bg-emerald-700"
                      : "bg-[#F5B900] text-[#111111] hover:bg-[#E0A800]"
                  )}
                >
                  {bulkBusy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Confirm {reviewModal.targetStatus} (
                  {reviewModal.checkedIds.length})
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Product"
        description={`Are you sure you want to remove "${deleteTarget?.name}" from the catalogue?`}
        onConfirm={() => {
          if (deleteTarget) deleteProduct(deleteTarget.id);
          setDeleteTarget(null);
        }}
        onCancel={() => setDeleteTarget(null)}
      />

      <ConfirmModal
        open={bulkDeleteConfirm}
        title="Delete Selected Products"
        description={`Permanently delete all ${selectedIds.length} selected products from Supabase? Consider Deactivate instead if you only want to hide them from customers.`}
        confirmLabel={`Delete ${selectedIds.length} Product(s)`}
        onConfirm={() => {
          void (async () => {
            setBulkBusy(true);
            const res = await bulkDeleteProducts(selectedIds);
            setBulkBusy(false);
            setSelectedIds([]);
            setBulkDeleteConfirm(false);
            pushToast(
              res.ok ? "success" : "error",
              `Deleted ${res.successCount} product(s)`,
              res.failureCount > 0 ? `${res.failureCount} failed` : undefined
            );
          })();
        }}
        onCancel={() => setBulkDeleteConfirm(false)}
      />

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex max-w-sm items-start gap-3 rounded-2xl border border-[#111111] bg-[#111111] p-4 text-white shadow-2xl">
          {toast.type === "success" ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#F5B900]" />
          ) : (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
          )}
          <div className="min-w-0 flex-1 text-xs">
            <p className="font-bold">{toast.title}</p>
            {toast.detail && (
              <p className="mt-0.5 text-white/75">{toast.detail}</p>
            )}
          </div>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="text-white/60 hover:text-white"
            aria-label="Dismiss notification"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
