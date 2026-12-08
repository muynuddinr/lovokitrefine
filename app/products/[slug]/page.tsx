import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Breadcrumbs, type BreadcrumbItem } from "@/components/ui/Breadcrumbs";
import { ProductDetailClient } from "@/components/product/ProductDetailClient";
import { ProductCard } from "@/components/ui/ProductCard";
import { SectionHeader } from "@/components/ui/SectionHeader";
import {
  getAllProducts,
  getProductBySlug,
  getRelatedProducts,
} from "@/lib/data/catalog-service";

export async function generateStaticParams() {
  const products = await getAllProducts();
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) {
    return { title: "Instrument Not Found" };
  }
  return {
    title: product.name,
    description: product.shortDescription || product.description || product.name,
  };
}

async function ProductDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) {
    notFound();
  }

  const related = await getRelatedProducts(product, 4);

  const breadcrumbs: BreadcrumbItem[] = [{ label: "Shop", href: "/shop" }];
  if (product.category) {
    breadcrumbs.push({
      label: product.category.name,
      href: `/categories/${product.category.slug}`,
    });
  }
  if (product.subcategory && product.category) {
    breadcrumbs.push({
      label: product.subcategory.name,
      href: `/categories/${product.category.slug}/${product.subcategory.slug}`,
    });
  }
  breadcrumbs.push({ label: product.modelNumber || product.name });

  return (
    <div className="bg-white">
      <div className="border-b border-[#EAEAEA] bg-[#F7F7F5] py-4">
        <div className="container-shell">
          <Breadcrumbs items={breadcrumbs} />
        </div>
      </div>

      <section className="py-10 lg:py-14">
        <div className="container-shell">
          <ProductDetailClient product={product} />
        </div>
      </section>

      {related.length > 0 && (
        <section className="border-t border-[#EAEAEA] bg-[#F7F7F5] py-14 lg:py-16">
          <div className="container-shell">
            <SectionHeader
              eyebrow="Compatible Hardware"
              title="Related Instruments"
              actionHref="/shop"
              actionLabel="Browse All"
            />
            <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="container-shell py-20 text-center text-sm text-[#777777]">
          Loading instrument specifications...
        </div>
      }
    >
      <ProductDetailContent params={params} />
    </Suspense>
  );
}
