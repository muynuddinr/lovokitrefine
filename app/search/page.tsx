import type { Metadata } from "next";
import { Suspense } from "react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ProductCatalogClient } from "@/components/catalog/ProductCatalogClient";
import {
  getAllBrands,
  getAllCategories,
  getAllProducts,
} from "@/lib/data/catalog-service";

export const metadata: Metadata = {
  title: "Search Catalogue",
  description: "Search LOVOKIT test, measurement, power, and lab instruments by keyword or model number.",
};

async function SearchResultsContent({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const [products, categories, brands] = await Promise.all([
    getAllProducts(),
    getAllCategories(),
    getAllBrands(),
  ]);

  return (
    <>
      <section className="border-b border-[#EAEAEA] bg-[#F7F7F5] py-10 lg:py-14">
        <div className="container-shell">
          <Breadcrumbs items={[{ label: "Search" }]} />
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-[#111111] sm:text-4xl">
            {q ? `Search Results for “${q}”` : "Search LOVOKIT Catalogue"}
          </h1>
          <p className="mt-2 text-sm text-[#777777]">
            Filter across models, categories, brands, and technical keywords.
          </p>
        </div>
      </section>

      <section className="py-10 lg:py-14">
        <div className="container-shell">
          <ProductCatalogClient
            products={products}
            categories={categories}
            brands={brands}
            initialSearch={q}
          />
        </div>
      </section>
    </>
  );
}

export default function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  return (
    <div className="bg-white">
      <Suspense
        fallback={
          <div className="container-shell py-16 text-sm text-[#777777]">
            Loading search results...
          </div>
        }
      >
        <SearchResultsContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
