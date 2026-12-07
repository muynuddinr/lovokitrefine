import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ProductCatalogClient } from "@/components/catalog/ProductCatalogClient";
import {
  getAllBrands,
  getAllCategories,
  getFeaturedProducts,
} from "@/lib/data/catalog-service";

export const metadata: Metadata = {
  title: "Featured Products",
  description: "Flagship oscilloscopes, power supplies, electronic loads, and safety testers at LOVOKIT.",
};

export default async function FeaturedPage() {
  const [products, categories, brands] = await Promise.all([
    getFeaturedProducts(),
    getAllCategories(),
    getAllBrands(),
  ]);

  return (
    <div className="bg-white">
      <section className="border-b border-[#EAEAEA] bg-[#F7F7F5] py-10 lg:py-14">
        <div className="container-shell">
          <Breadcrumbs items={[{ label: "Featured Products" }]} />
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-[#111111] sm:text-4xl">
            Featured Instrumentation
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#777777] sm:text-base">
            Engineer-recommended benchtop instruments delivering exceptional resolution,
            low noise, and long-term calibration stability.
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
