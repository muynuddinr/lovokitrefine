"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { AdminPagination } from "@/components/admin/AdminPagination";
import { useAdminStore } from "@/components/admin/AdminStoreProvider";
import { formatINR } from "@/lib/utils";

const PAGE_SIZE = 15;

export default function AdminCollectionsPage() {
  const { products, brands, saveProduct, saveBrand } = useAdminStore();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return products;
    return products.filter((p) =>
      [p.name, p.modelNumber, p.sku, p.brand?.name]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(q)
    );
  }, [products, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#111111]">
          Featured Collections &amp; Merchandising
        </h1>
        <p className="mt-1 text-xs text-[#777777] sm:text-sm">
          Toggle which instruments appear in Featured, Best Sellers, and New Arrivals on
          the storefront homepage.
        </p>
      </div>

      {/* Product Merchandising Flags */}
      <div className="overflow-hidden rounded-3xl border border-[#EAEAEA] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EAEAEA] bg-[#F7F7F5] px-6 py-4">
          <h2 className="text-base font-bold text-[#111111]">
            Product Homepage Collections ({filtered.length})
          </h2>
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#777777]" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search model, name, or brand..."
              className="h-9 w-full rounded-full border border-[#EAEAEA] bg-white pl-9 pr-4 text-xs focus:border-[#111111] focus:outline-none"
            />
          </div>
        </div>
        {paginated.length === 0 ? (
          <div className="p-10 text-center text-xs text-[#777777]">
            No products match your search.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#EAEAEA] font-mono text-[10px] uppercase text-[#777777]">
                <tr>
                  <th className="px-5 py-3.5">Instrument</th>
                  <th className="px-4 py-3.5">Price</th>
                  <th className="px-4 py-3.5 text-center">Featured</th>
                  <th className="px-4 py-3.5 text-center">Best Seller</th>
                  <th className="px-4 py-3.5 text-center">New Arrival</th>
                  <th className="px-5 py-3.5 text-center">Trending</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAEAEA]">
                {paginated.map((prod) => (
                  <tr key={prod.id} className="hover:bg-[#F7F7F5]/60">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="relative h-10 w-10 shrink-0 rounded-xl border border-[#EAEAEA] bg-[#F7F7F5]">
                          {prod.images[0] && (
                            <Image
                              src={prod.images[0]}
                              alt={prod.name}
                              fill
                              sizes="40px"
                              className="object-contain p-1"
                            />
                          )}
                        </div>
                        <div className="min-w-0 max-w-xs">
                          <p className="truncate font-semibold text-[#111111]">
                            {prod.name}
                          </p>
                          <p className="font-mono text-[10px] text-[#777777]">
                            {prod.brand?.name} · {prod.modelNumber}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 font-mono font-bold">
                      {formatINR(prod.price)}
                    </td>
                    {(
                      [
                        "isFeatured",
                        "isBestSeller",
                        "isNewArrival",
                        "isTrending",
                      ] as const
                    ).map((field) => {
                      const active = Boolean(prod[field]);
                      return (
                        <td key={field} className="px-4 py-3.5 text-center">
                          <button
                            type="button"
                            onClick={() =>
                              saveProduct({ ...prod, [field]: !active })
                            }
                            className={`rounded-full px-3 py-1 font-mono text-[10px] font-bold transition ${
                              active
                                ? "bg-[#F5B900] text-[#111111]"
                                : "border border-[#EAEAEA] bg-[#F7F7F5] text-[#777777]"
                            }`}
                          >
                            {active ? "Yes" : "No"}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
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

      {/* Featured Brands Toggle */}
      <div className="rounded-3xl border border-[#EAEAEA] bg-white p-6">
        <h2 className="mb-4 text-base font-bold text-[#111111]">
          Featured Brands on Homepage
        </h2>
        {brands.length === 0 ? (
          <p className="text-xs text-[#777777]">No brands available.</p>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {brands.map((brand) => (
              <button
                key={brand.id}
                type="button"
                onClick={() => saveBrand({ ...brand, featured: !brand.featured })}
                className={`rounded-2xl border p-4 text-left transition ${
                  brand.featured
                    ? "border-[#111111] bg-[#111111] text-white"
                    : "border-[#EAEAEA] bg-[#F7F7F5] text-[#111111]"
                }`}
              >
                <p className="font-mono text-sm font-bold">{brand.name}</p>
                <p
                  className={`mt-1 text-[11px] ${
                    brand.featured ? "text-[#F5B900]" : "text-[#777777]"
                  }`}
                >
                  {brand.featured ? "Featured on Homepage" : "Hidden from Spotlight"}
                </p>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
