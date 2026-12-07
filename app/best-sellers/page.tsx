import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ProductCatalogClient } from "@/components/catalog/ProductCatalogClient";
import {
  getAllBrands,
  getAllCategories,
  getBestSellerProducts,
} from "@/lib/data/catalog-service";

export const metadata: Metadata = {
  title: "Best Sellers",
  description: "Top-selling industrial oscilloscopes, power supplies, and lab equipment at LOVOKIT.",
};

export default async function BestSellersPage() {
  const [products, categories, brands] = await Promise.all([
    getBestSellerProducts(),
    getAllCategories(),
    getAllBrands(),
  ]);

  return (
    <div className="bg-white">
      <section className="border-b border-[#EAEAEA] bg-[#F7F7F5] py-10 lg:py-14">
        <div className="container-shell">
          <Breadcrumbs items={[{ label: "Best Sellers" }]} />
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-[#111111] sm:text-4xl">
            Best Selling Instruments
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#777777] sm:text-base">
            Most frequently procured test equipment across R&amp;D laboratories,
            manufacturing plants, and engineering institutions.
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
