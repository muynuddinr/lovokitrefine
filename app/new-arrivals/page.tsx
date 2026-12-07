import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ProductCatalogClient } from "@/components/catalog/ProductCatalogClient";
import {
  getAllBrands,
  getAllCategories,
  getNewArrivalProducts,
} from "@/lib/data/catalog-service";

export const metadata: Metadata = {
  title: "New Arrivals",
  description: "Latest releases in RF spectrum analysis, benchtop multimeters, LCR meters, and AC sources.",
};

export default async function NewArrivalsPage() {
  const [products, categories, brands] = await Promise.all([
    getNewArrivalProducts(),
    getAllCategories(),
    getAllBrands(),
  ]);

  return (
    <div className="bg-white">
      <section className="border-b border-[#EAEAEA] bg-[#F7F7F5] py-10 lg:py-14">
        <div className="container-shell">
          <Breadcrumbs items={[{ label: "New Arrivals" }]} />
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-[#111111] sm:text-4xl">
            New Arrivals
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#777777] sm:text-base">
            The latest test, measurement, and programmable power additions to the LOVOKIT
            catalogue.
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
