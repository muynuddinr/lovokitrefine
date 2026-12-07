import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ProductCatalogClient } from "@/components/catalog/ProductCatalogClient";
import {
  getAllBrands,
  getAllCategories,
  getDealProducts,
} from "@/lib/data/catalog-service";

export const metadata: Metadata = {
  title: "Featured Deals",
  description: "Promotional industrial pricing across oscilloscopes, power supplies, and lab kits.",
};

export default async function DealsPage() {
  const [products, categories, brands] = await Promise.all([
    getDealProducts(),
    getAllCategories(),
    getAllBrands(),
  ]);

  return (
    <div className="bg-white">
      <section className="border-b border-[#EAEAEA] bg-[#F7F7F5] py-10 lg:py-14">
        <div className="container-shell">
          <Breadcrumbs items={[{ label: "Deals" }]} />
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-[#111111] sm:text-4xl">
            Featured Lab &amp; Industrial Deals
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#777777] sm:text-base">
            Special seasonal savings on in-stock OWON, MATRIX, Hantek, and UNI-T
            instrumentation — all with full OEM warranty and GST invoice.
          </p>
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
