import { notFound, redirect } from "next/navigation";
import { getAllSubcategories, getSubcategoryByOnlySlug } from "@/lib/data/catalog-service";

export async function generateStaticParams() {
  const subs = await getAllSubcategories();
  return subs.map((s) => ({ slug: s.slug }));
}

export default async function SubcategoryAliasPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const resolved = await getSubcategoryByOnlySlug(slug);
  if (!resolved) notFound();
  redirect(`/categories/${resolved.category.slug}/${resolved.subcategory.slug}`);
}
