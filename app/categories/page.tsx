import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ProductCard } from "@/components/ui/ProductCard";
import { SectionHeader } from "@/components/ui/SectionHeader";
import {
  getAllBrands,
  getAllCategories,
  getBestSellerProducts,
} from "@/lib/data/catalog-service";

export const metadata: Metadata = {
  title: "Equipment Categories",
  description:
    "Explore LOVOKIT instrumentation categories: Digital Oscilloscopes, Power Supplies, Electronic Loads, Multimeters, RF Analyzers, Safety Testers & Trainer Kits.",
};

export default async function CategoriesPage() {
  const [categories, brands, popularProducts] = await Promise.all([
    getAllCategories(),
    getAllBrands(),
    getBestSellerProducts(),
  ]);

  return (
    <div className="bg-white">
      {/* Premium Category Hero Banner */}
      <section className="pt-4 pb-10 sm:pt-6">
        <div className="container-shell">
          <Breadcrumbs items={[{ label: "Categories" }]} />
          <div className="mt-5 overflow-hidden rounded-[28px] border border-[#EAEAEA] bg-[#F7F7F5]">
            <div className="grid grid-cols-1 items-center lg:grid-cols-12">
              <div className="p-7 sm:p-10 lg:col-span-7 lg:p-12">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#EAEAEA] bg-white px-3.5 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#111111]">
                  <span className="h-2 w-2 rounded-full bg-[#F5B900]" />
                  Equipment Taxonomy
                </span>
                <h1 className="mt-4 text-3xl font-bold tracking-tight text-[#111111] sm:text-5xl">
                  Explore Instrumentation by Category
                </h1>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#777777] sm:text-base">
                  Navigate from primary instrument families into specialized subcategories,
                  compare authorized brands, and inspect full technical datasheets.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link
                    href="/subcategories"
                    className="inline-flex h-11 items-center gap-2 rounded-full bg-[#F5B900] px-6 text-sm font-semibold text-[#111111] transition hover:bg-[#E0A800]"
                  >
                    Browse All Subcategories
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/shop"
                    className="inline-flex h-11 items-center rounded-full border border-[#111111] bg-white px-6 text-sm font-semibold text-[#111111] transition hover:bg-[#111111] hover:text-white"
                  >
                    View All Products
                  </Link>
                </div>
              </div>

              <div className="relative min-h-[240px] sm:min-h-[300px] lg:col-span-5 lg:min-h-[360px]">
                <Image
                  src="/images/hero-bench.jpg"
                  alt="LOVOKIT instrumentation equipment categories"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 480px"
                  className="object-cover object-right"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Category Grid */}
      <section className="py-10 lg:py-14">
        <div className="container-shell grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="flex flex-col justify-between rounded-3xl border border-[#EAEAEA] bg-white p-6 transition hover:border-[#111111] hover:shadow-[0_14px_34px_rgba(17,17,17,0.06)]"
            >
              <div>
                <Link
                  href={`/categories/${cat.slug}`}
                  className="group block overflow-hidden rounded-2xl border border-[#EAEAEA] bg-[#F7F7F5]"
                >
                  <div className="relative aspect-[16/10] w-full">
                    {cat.imageUrl && (
                      <Image
                        src={cat.imageUrl}
                        alt={cat.name}
                        fill
                        sizes="(max-width: 768px) 100vw, 380px"
                        className="object-contain p-5 transition-transform duration-300 group-hover:scale-105"
                      />
                    )}
                    <span className="absolute right-3 top-3 rounded-full bg-white/95 border border-[#EAEAEA] px-3 py-1 font-mono text-[11px] font-bold text-[#111111]">
                      {cat.productCount ?? 0} Products
                    </span>
                  </div>
                </Link>

                <div className="mt-5">
                  <Link href={`/categories/${cat.slug}`}>
                    <h2 className="text-xl font-bold text-[#111111] hover:underline">
                      {cat.name}
                    </h2>
                  </Link>
                  {cat.description && (
                    <p className="mt-2 text-sm leading-relaxed text-[#777777]">
                      {cat.description}
                    </p>
                  )}
                </div>

                {cat.subcategories && cat.subcategories.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {cat.subcategories.map((sub) => (
                      <Link
                        key={sub.id}
                        href={`/categories/${cat.slug}/${sub.slug}`}
                        className="rounded-full border border-[#EAEAEA] bg-[#F7F7F5] px-3 py-1 text-xs font-medium text-[#111111] transition hover:border-[#111111] hover:bg-[#F5B900]"
                      >
                        {sub.name}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              <Link
                href={`/categories/${cat.slug}`}
                className="mt-6 inline-flex h-10 items-center justify-center gap-2 rounded-full bg-[#111111] px-5 text-xs font-semibold text-white transition hover:bg-[#F5B900] hover:text-[#111111]"
              >
                Explore {cat.name}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Brands Strip */}
      <section className="border-y border-[#EAEAEA] bg-[#F7F7F5] py-12 lg:py-16">
        <div className="container-shell">
          <SectionHeader
            eyebrow="Authorized Partners"
            title="Featured Brands Across Categories"
            actionHref="/brands"
            actionLabel="All Brands"
          />

          <div className="mt-7 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {brands.map((brand) => (
              <Link
                key={brand.id}
                href={`/brands/${brand.slug}`}
                className="group flex flex-col justify-between rounded-2xl border border-[#EAEAEA] bg-white p-5 transition hover:border-[#111111]"
              >
                <div>
                  <span className="font-mono text-lg font-bold text-[#111111]">
                    {brand.name}
                  </span>
                  <p className="mt-1 text-xs text-[#777777] line-clamp-2">
                    {brand.tagline}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#111111]">
                  {brand.productCount ?? 0} models
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Products */}
      <section className="py-12 lg:py-16">
        <div className="container-shell">
          <SectionHeader
            eyebrow="Popular Instruments"
            title="Top Rated Equipment Across Categories"
            actionHref="/best-sellers"
            actionLabel="View Best Sellers"
          />
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {popularProducts.slice(0, 4).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
