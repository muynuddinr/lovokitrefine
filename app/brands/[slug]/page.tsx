import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ProductCatalogClient } from "@/components/catalog/ProductCatalogClient";
import {
  getAllBrands,
  getAllCategories,
  getAllProducts,
  getBrandBySlug,
} from "@/lib/data/catalog-service";

export async function generateStaticParams() {
  const brands = await getAllBrands();
  return brands.map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const brand = await getBrandBySlug(slug);
  if (!brand) return { title: "Brand Not Found" };
  return {
    title: `${brand.name} Instruments`,
    description: brand.description || brand.tagline || `${brand.name} products at LOVOKIT`,
  };
}

export default async function BrandDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const brand = await getBrandBySlug(slug);
  if (!brand) notFound();

  const [allProducts, allCategories] = await Promise.all([
    getAllProducts(),
    getAllCategories(),
  ]);

  const products = allProducts.filter((p) => p.brand?.id === brand.id);
  const catIds = new Set(
    products.map((p) => p.category?.id).filter((id): id is string => Boolean(id))
  );
  const brandCategories = allCategories.filter((c) => catIds.has(c.id));

  return (
    <div className="bg-white">
      <section className="border-b border-[#EAEAEA] bg-[#F7F7F5] py-12 lg:py-16">
        <div className="container-shell">
          <Breadcrumbs
            items={[
              { label: "Brands", href: "/brands" },
              { label: brand.name },
            ]}
          />

          <div className="mt-6 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#EAEAEA] bg-white px-3.5 py-1 font-mono text-xs font-semibold text-[#111111]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#F5B900]" />
                {brand.origin || "Authorized Partner"}
              </div>
              <h1 className="mt-4 text-3xl font-bold tracking-tight text-[#111111] sm:text-5xl">
                {brand.name}
              </h1>
              {brand.tagline && (
                <p className="mt-2 text-base font-medium text-[#111111]">
                  {brand.tagline}
                </p>
              )}
              {brand.description && (
                <p className="mt-3 text-sm leading-relaxed text-[#777777] sm:text-base">
                  {brand.description}
                </p>
              )}
            </div>

            <div className="rounded-2xl border border-[#EAEAEA] bg-white px-5 py-4 font-mono text-xs">
              <p className="text-[#777777]">AVAILABLE CATALOGUE</p>
              <p className="mt-1 text-lg font-bold text-[#111111]">
                {products.length} {products.length === 1 ? "Model" : "Models"}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-10 lg:py-14">
        <div className="container-shell">
          <ProductCatalogClient
            products={products}
            categories={brandCategories}
            hideBrandFilter
          />
        </div>
      </section>
    </div>
  );
}
