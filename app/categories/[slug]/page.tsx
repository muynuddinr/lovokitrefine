import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ProductCatalogClient } from "@/components/catalog/ProductCatalogClient";
import { ProductCard } from "@/components/ui/ProductCard";
import { SectionHeader } from "@/components/ui/SectionHeader";
import {
  getAllBrands,
  getAllCategorySlugParams,
  getAllProducts,
  getCategoryBySlug,
} from "@/lib/data/catalog-service";

export async function generateStaticParams() {
  const slugs = await getAllCategorySlugParams();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) return { title: "Category Not Found" };
  return {
    title: category.name,
    description: category.description || `${category.name} industrial instruments at LOVOKIT`,
  };
}

export default async function CategoryDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) notFound();

  const [allProducts, allBrands] = await Promise.all([
    getAllProducts(),
    getAllBrands(),
  ]);

  const categoryIdSet = new Set(category.mergedCategoryIds ?? [category.id]);
  const products = allProducts.filter(
    (p) => p.category && categoryIdSet.has(p.category.id)
  );
  const featuredInCat = products.filter((p) => p.isFeatured || p.isBestSeller).slice(0, 2);
  const relevantBrandIds = new Set(
    products.map((p) => p.brand?.id).filter((id): id is string => Boolean(id))
  );
  const relevantBrands = allBrands.filter((b) => relevantBrandIds.has(b.id));

  return (
    <div className="bg-white">
      {/* Category Hero Banner */}
      <section className="border-b border-[#EAEAEA] bg-[#F7F7F5] py-10 lg:py-14">
        <div className="container-shell">
          <Breadcrumbs
            items={[
              { label: "Categories", href: "/categories" },
              { label: category.name },
            ]}
          />

          <div className="mt-6 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#EAEAEA] bg-white px-3.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#111111]">
                <span className="h-2 w-2 rounded-full bg-[#F5B900]" />
                {products.length} {products.length === 1 ? "Instrument" : "Instruments"}
              </span>
              <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#111111] sm:text-5xl">
                {category.name}
              </h1>
              {category.description && (
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#777777] sm:text-base">
                  {category.description}
                </p>
              )}

              {relevantBrands.length > 0 && (
                <div className="mt-6 flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-[#777777]">
                    Popular Brands:
                  </span>
                  {relevantBrands.map((brand) => (
                    <Link
                      key={brand.id}
                      href={`/brands/${brand.slug}`}
                      className="rounded-full border border-[#EAEAEA] bg-white px-3.5 py-1 text-xs font-semibold text-[#111111] transition hover:border-[#111111] hover:bg-[#F5B900]"
                    >
                      {brand.name}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {category.imageUrl && (
              <div className="lg:col-span-5">
                <div className="relative aspect-[16/10] overflow-hidden rounded-3xl border border-[#EAEAEA] bg-white">
                  <Image
                    src={category.imageUrl}
                    alt={category.name}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 440px"
                    className="object-contain p-6"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Subcategory Visual Cards */}
      {category.subcategories && category.subcategories.length > 0 && (
        <section className="border-b border-[#EAEAEA] py-10 lg:py-12">
          <div className="container-shell">
            <SectionHeader
              eyebrow="Subcategories"
              title={`Browse ${category.name} by Type`}
            />
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {category.subcategories.map((sub) => (
                <Link
                  key={sub.id}
                  href={`/categories/${category.slug}/${sub.slug}`}
                  className="group flex items-center gap-4 rounded-2xl border border-[#EAEAEA] bg-[#F7F7F5] p-4 transition hover:border-[#111111] hover:bg-white"
                >
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-[#EAEAEA] bg-white">
                    {sub.imageUrl && (
                      <Image
                        src={sub.imageUrl}
                        alt={sub.name}
                        fill
                        sizes="80px"
                        className="object-contain p-2 transition-transform duration-300 group-hover:scale-105"
                      />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="truncate text-sm font-bold text-[#111111]">
                        {sub.name}
                      </h2>
                      <span className="rounded-full bg-white border border-[#EAEAEA] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#111111]">
                        {sub.productCount ?? 0}
                      </span>
                    </div>
                    {sub.description && (
                      <p className="mt-1 line-clamp-2 text-xs text-[#777777]">
                        {sub.description}
                      </p>
                    )}
                    <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-[#111111] group-hover:underline">
                      Explore Subcategory
                      <ArrowRight className="h-3 w-3" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Featured Instruments Spotlight in this Category */}
      {featuredInCat.length > 0 && (
        <section className="border-b border-[#EAEAEA] bg-[#F7F7F5] py-10 lg:py-12">
          <div className="container-shell">
            <SectionHeader
              eyebrow="Top Pick"
              title={`Featured in ${category.name}`}
            />
            <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-2">
              {featuredInCat.map((item) => (
                <ProductCard key={item.id} product={item} variant="horizontal" />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Full Filterable Category Product Listing */}
      <section className="py-10 lg:py-14">
        <div className="container-shell">
          <ProductCatalogClient
            products={products}
            brands={relevantBrands}
            hideCategoryFilter
          />
        </div>
      </section>
    </div>
  );
}
