import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ProductCatalogClient } from "@/components/catalog/ProductCatalogClient";
import { SectionHeader } from "@/components/ui/SectionHeader";
import {
  getAllBrands,
  getAllCategories,
  getAllProducts,
  getAllSubcategories,
} from "@/lib/data/catalog-service";

export const metadata: Metadata = {
  title: "All Subcategories",
  description:
    "Browse every specialized industrial equipment subcategory at LOVOKIT with brand, price, and availability filters.",
};

export default async function SubcategoriesListingPage() {
  const [subcategories, products, categories, brands] = await Promise.all([
    getAllSubcategories(),
    getAllProducts(),
    getAllCategories(),
    getAllBrands(),
  ]);

  return (
    <div className="bg-white">
      {/* Subcategories Hero Banner */}
      <section className="pt-4 pb-10 sm:pt-6">
        <div className="container-shell">
          <Breadcrumbs
            items={[
              { label: "Categories", href: "/categories" },
              { label: "Subcategories" },
            ]}
          />
          <div className="mt-5 overflow-hidden rounded-[28px] border border-[#EAEAEA] bg-[#F7F7F5]">
            <div className="grid grid-cols-1 items-center lg:grid-cols-12">
              <div className="p-7 sm:p-10 lg:col-span-7 lg:p-12">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#EAEAEA] bg-white px-3.5 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#111111]">
                  <span className="h-2 w-2 rounded-full bg-[#F5B900]" />
                  {subcategories.length} Specialized Lines
                </span>
                <h1 className="mt-4 text-3xl font-bold tracking-tight text-[#111111] sm:text-5xl">
                  Specialized Equipment Subcategories
                </h1>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#777777] sm:text-base">
                  Jump directly into benchtop DSOs, programmable DC loads, LCR bridges,
                  RF spectrum analyzers, Hipot safety testers, and lab trainer kits.
                </p>
              </div>
              <div className="relative min-h-[240px] lg:col-span-5 lg:min-h-[320px]">
                <Image
                  src="/images/industry-rd-lab.jpg"
                  alt="Industrial R&D benchtop instrumentation"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 480px"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* All Subcategories Directory */}
      <section className="border-b border-[#EAEAEA] py-10 lg:py-14">
        <div className="container-shell">
          <SectionHeader
            eyebrow="Directory"
            title="All Instrumentation Subcategories"
          />

          <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {subcategories.map((sub) => (
              <Link
                key={sub.id}
                href={`/categories/${sub.categorySlug}/${sub.slug}`}
                className="group flex flex-col justify-between rounded-2xl border border-[#EAEAEA] bg-white p-4 transition hover:border-[#111111] hover:shadow-[0_12px_28px_rgba(17,17,17,0.05)]"
              >
                <div>
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#F7F7F5]">
                    {sub.imageUrl && (
                      <Image
                        src={sub.imageUrl}
                        alt={sub.name}
                        fill
                        sizes="280px"
                        className="object-contain p-4 transition-transform duration-300 group-hover:scale-105"
                      />
                    )}
                    <span className="absolute left-2.5 top-2.5 rounded-full bg-white/95 border border-[#EAEAEA] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#111111]">
                      {sub.categoryName}
                    </span>
                  </div>
                  <h2 className="mt-3.5 text-sm font-bold text-[#111111]">
                    {sub.name}
                  </h2>
                  {sub.description && (
                    <p className="mt-1 line-clamp-2 text-xs text-[#777777]">
                      {sub.description}
                    </p>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[#EAEAEA] pt-3 text-xs font-semibold text-[#111111]">
                  <span>{sub.productCount ?? 0} instruments</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Filterable Product Grid */}
      <section className="py-10 lg:py-14">
        <div className="container-shell">
          <SectionHeader
            eyebrow="Full Inventory"
            title="Filter Instruments Across Subcategories"
          />
          <div className="mt-7">
            <ProductCatalogClient
              products={products}
              categories={categories}
              brands={brands}
            />
          </div>
        </div>
      </section>
    </div>
  );
}
