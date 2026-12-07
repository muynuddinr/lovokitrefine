import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ProductCatalogClient } from "@/components/catalog/ProductCatalogClient";
import {
  getAllBrands,
  getAllCategories,
  getAllProducts,
} from "@/lib/data/catalog-service";

export const metadata: Metadata = {
  title: "Shop All Instruments",
  description:
    "Browse digital oscilloscopes, DC power supplies, electronic loads, multimeters, spectrum analyzers, and educational trainer kits.",
};

export default async function ShopPage() {
  const [products, categories, brands] = await Promise.all([
    getAllProducts(),
    getAllCategories(),
    getAllBrands(),
  ]);

  return (
    <div className="bg-white">
      <section className="border-b border-[#EAEAEA] bg-[#F7F7F5] py-10 lg:py-14">
        <div className="container-shell">
          <Breadcrumbs items={[{ label: "Shop All Products" }]} />
          <div className="mt-4 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-[#111111] sm:text-4xl">
                Industrial Equipment Catalogue
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-[#777777] sm:text-base">
                Filter by equipment category, authorized brand, price budget, and live
                stock availability.
              </p>
            </div>
            <div className="inline-flex items-center gap-2 self-start rounded-full border border-[#EAEAEA] bg-white px-4 py-2 font-mono text-xs font-semibold text-[#111111]">
              <span className="h-2 w-2 rounded-full bg-[#F5B900]" />
              {products.length} Instruments Available
            </div>
          </div>
        </div>
      </section>

      <section className="py-10 lg:py-14">
        <div className="container-shell">
          <ProductCatalogClient
            products={products}
            categories={categories}
            brands={brands}
          />
        </div>
      </section>
    </div>
  );
}
