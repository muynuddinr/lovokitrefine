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
  getAllCategories,
  getAllProducts,
  getSubcategoryBySlug,
} from "@/lib/data/catalog-service";

export async function generateStaticParams() {
  const categories = await getAllCategories();
  return categories.flatMap((cat) =>
    (cat.subcategories ?? []).map((sub) => ({
      slug: cat.slug,
      subSlug: sub.slug,
    }))
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; subSlug: string }>;
}): Promise<Metadata> {
  const { slug, subSlug } = await params;
  const resolved = await getSubcategoryBySlug(slug, subSlug);
  if (!resolved) return { title: "Subcategory Not Found" };
  return {
    title: `${resolved.subcategory.name} | ${resolved.category.name}`,
    description: resolved.subcategory.description || resolved.category.description || "",
  };
}

export default async function SubcategoryPage({
  params,
}: {
  params: Promise<{ slug: string; subSlug: string }>;
}) {
  const { slug, subSlug } = await params;
  const resolved = await getSubcategoryBySlug(slug, subSlug);
  if (!resolved) notFound();

  const { category, subcategory } = resolved;
  const [allProducts, allBrands, allCategories] = await Promise.all([
    getAllProducts(),
    getAllBrands(),
    getAllCategories(),
  ]);

  const products = allProducts.filter((p) => p.subcategory?.id === subcategory.id);
  const relevantBrandIds = new Set(
    products.map((p) => p.brand?.id).filter((id): id is string => Boolean(id))
  );
  const relevantBrands = allBrands.filter((b) => relevantBrandIds.has(b.id));

  // Technical spec highlights across this subcategory's instruments
  const techHighlights = products
    .flatMap((p) =>
      (p.specifications ?? []).slice(0, 2).map((spec) => ({
        model: p.modelNumber || p.name,
        label: spec.label,
        value: spec.value,
        slug: p.slug,
      }))
    )
    .slice(0, 6);

  // Related subcategories (siblings first, then complementary)
  const siblingSubs = (category.subcategories ?? [])
    .filter((s) => s.id !== subcategory.id)
    .map((s) => ({ ...s, parentSlug: category.slug, parentName: category.name }));

  const otherSubs = allCategories
    .filter((c) => c.id !== category.id)
    .flatMap((c) =>
      (c.subcategories ?? []).slice(0, 1).map((s) => ({
        ...s,
        parentSlug: c.slug,
        parentName: c.name,
      }))
    );

  const relatedSubcategories = [...siblingSubs, ...otherSubs].slice(0, 4);

  const catIdSet = new Set(category.mergedCategoryIds ?? [category.id]);
  // Related products from same parent category outside this subcategory
  const relatedProducts = allProducts
    .filter(
      (p) =>
        p.subcategory?.id !== subcategory.id &&
        ((p.category && catIdSet.has(p.category.id)) || p.isFeatured)
    )
    .slice(0, 4);

  return (
    <div className="bg-white">
      {/* Subcategory Hero */}
      <section className="border-b border-[#EAEAEA] bg-[#F7F7F5] py-10 lg:py-14">
        <div className="container-shell">
          <Breadcrumbs
            items={[
              { label: "Categories", href: "/categories" },
              { label: category.name, href: `/categories/${category.slug}` },
              { label: subcategory.name },
            ]}
          />

          <div className="mt-6 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href={`/categories/${category.slug}`}
                  className="rounded-full bg-[#111111] px-3 py-1 font-mono text-[11px] font-semibold text-white transition hover:bg-[#F5B900] hover:text-[#111111]"
                >
                  {category.name}
                </Link>
                <span className="rounded-full bg-[#F5B900] px-3 py-1 font-mono text-[11px] font-bold text-[#111111]">
                  {products.length} {products.length === 1 ? "Product" : "Products"}
                </span>
              </div>
              <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#111111] sm:text-4xl">
                {subcategory.name}
              </h1>
              {subcategory.description && (
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#777777] sm:text-base">
                  {subcategory.description}
                </p>
              )}

              {category.subcategories && category.subcategories.length > 1 && (
                <div className="mt-5 flex flex-wrap gap-2">
                  {category.subcategories.map((sibling) => (
                    <Link
                      key={sibling.id}
                      href={`/categories/${category.slug}/${sibling.slug}`}
                      className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                        sibling.id === subcategory.id
                          ? "border-[#111111] bg-[#111111] text-white"
                          : "border-[#EAEAEA] bg-white text-[#111111] hover:border-[#111111]"
                      }`}
                    >
                      {sibling.name}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {subcategory.imageUrl && (
              <div className="lg:col-span-4">
                <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-[#EAEAEA] bg-white">
                  <Image
                    src={subcategory.imageUrl}
                    alt={subcategory.name}
                    fill
                    priority
                    sizes="340px"
                    className="object-contain p-5"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Main Filterable Product Grid */}
      <section className="py-10 lg:py-14">
        <div className="container-shell">
          <ProductCatalogClient
            products={products}
            brands={relevantBrands}
            hideCategoryFilter
          />
        </div>
      </section>

      {/* Technical Product Information Overview */}
      {techHighlights.length > 0 && (
        <section className="border-t border-[#EAEAEA] bg-[#F7F7F5] py-12">
          <div className="container-shell">
            <SectionHeader
              eyebrow="Technical Parameters"
              title={`Key Specifications in ${subcategory.name}`}
              description="Quick technical reference across instruments in this subcategory."
            />
            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {techHighlights.map((item, idx) => (
                <Link
                  key={`${item.model}-${item.label}-${idx}`}
                  href={`/products/${item.slug}`}
                  className="rounded-2xl border border-[#EAEAEA] bg-white p-4 transition hover:border-[#111111]"
                >
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#777777]">
                    {item.model} · {item.label}
                  </p>
                  <p className="mt-1 font-mono text-sm font-bold text-[#111111]">
                    {item.value}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Related Subcategories */}
      {relatedSubcategories.length > 0 && (
        <section className="border-t border-[#EAEAEA] py-12">
          <div className="container-shell">
            <SectionHeader
              eyebrow="Continue Browsing"
              title="Related Subcategories"
              actionHref="/subcategories"
              actionLabel="All Subcategories"
            />
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {relatedSubcategories.map((rel) => (
                <Link
                  key={rel.id}
                  href={`/categories/${rel.parentSlug}/${rel.slug}`}
                  className="group flex items-center gap-3.5 rounded-2xl border border-[#EAEAEA] bg-[#F7F7F5] p-4 transition hover:border-[#111111] hover:bg-white"
                >
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-[#EAEAEA] bg-white">
                    {rel.imageUrl && (
                      <Image
                        src={rel.imageUrl}
                        alt={rel.name}
                        fill
                        sizes="56px"
                        className="object-contain p-1.5"
                      />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-[10px] uppercase text-[#777777]">
                      {rel.parentName}
                    </p>
                    <p className="truncate text-xs font-bold text-[#111111]">
                      {rel.name}
                    </p>
                    <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-[#111111] group-hover:underline">
                      Browse
                      <ArrowRight className="h-3 w-3" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="border-t border-[#EAEAEA] bg-[#F7F7F5] py-12 lg:py-16">
          <div className="container-shell">
            <SectionHeader
              eyebrow="Complementary Gear"
              title="Related Instruments"
              actionHref="/shop"
              actionLabel="View Catalogue"
            />
            <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {relatedProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
