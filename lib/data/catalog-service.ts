import { DEMO_BRANDS, DEMO_CATEGORIES, DEMO_PRODUCTS } from "./demo-catalog";
import { INDUSTRY_SOLUTIONS } from "./solutions";
import type {
  CatalogBrand,
  CatalogCategory,
  CatalogProduct,
  CatalogSubcategory,
  IndustrySolution,
} from "@/lib/types/catalog";

/**
 * Centralized catalog data access layer.
 * Currently backed by structured industrial demo data (lib/data/demo-catalog.ts).
 * Designed as a clean 1:1 seam to swap in Supabase queries once .env.local & schema are connected.
 */

export async function getAllCategories(): Promise<CatalogCategory[]> {
  return DEMO_CATEGORIES;
}

const CATEGORY_SLUG_ALIASES: Record<string, string> = {
  "dc-power-supplies": "power-supplies-loads",
  "safety-environmental-testers": "safety-environmental",
  "educational-lab-equipment": "educational-lab-kits",
};

export async function getCategoryBySlug(slug: string): Promise<CatalogCategory | null> {
  const canonical = CATEGORY_SLUG_ALIASES[slug] ?? slug;
  return DEMO_CATEGORIES.find((c) => c.slug === canonical) ?? null;
}

export async function getAllCategorySlugParams(): Promise<string[]> {
  return [
    ...DEMO_CATEGORIES.map((c) => c.slug),
    ...Object.keys(CATEGORY_SLUG_ALIASES),
  ];
}

export async function getAllSubcategories(): Promise<
  (CatalogSubcategory & { categorySlug: string; categoryName: string })[]
> {
  return DEMO_CATEGORIES.flatMap((cat) =>
    (cat.subcategories ?? []).map((sub) => ({
      ...sub,
      categorySlug: cat.slug,
      categoryName: cat.name,
    }))
  );
}

export async function getSubcategoryByOnlySlug(
  subSlug: string
): Promise<{ category: CatalogCategory; subcategory: CatalogSubcategory } | null> {
  for (const cat of DEMO_CATEGORIES) {
    const sub = cat.subcategories?.find((s) => s.slug === subSlug);
    if (sub) {
      return { category: cat, subcategory: sub };
    }
  }
  return null;
}

export async function getSubcategoryBySlug(
  categorySlug: string,
  subSlug: string
): Promise<{ category: CatalogCategory; subcategory: CatalogSubcategory } | null> {
  const category = await getCategoryBySlug(categorySlug);
  if (!category) return null;
  const subcategory = category.subcategories?.find((s) => s.slug === subSlug);
  if (!subcategory) return null;
  return { category, subcategory };
}

export async function getAllBrands(): Promise<CatalogBrand[]> {
  return DEMO_BRANDS;
}

export async function getBrandBySlug(slug: string): Promise<CatalogBrand | null> {
  return DEMO_BRANDS.find((b) => b.slug === slug) ?? null;
}

export async function getAllProducts(): Promise<CatalogProduct[]> {
  return DEMO_PRODUCTS;
}

export async function getProductBySlug(slug: string): Promise<CatalogProduct | null> {
  return DEMO_PRODUCTS.find((p) => p.slug === slug) ?? null;
}

export async function getProductsByIds(ids: string[]): Promise<CatalogProduct[]> {
  const set = new Set(ids);
  return DEMO_PRODUCTS.filter((p) => set.has(p.id));
}

export async function getFeaturedProducts(): Promise<CatalogProduct[]> {
  return DEMO_PRODUCTS.filter((p) => p.isFeatured);
}

export async function getBestSellerProducts(): Promise<CatalogProduct[]> {
  return DEMO_PRODUCTS.filter((p) => p.isBestSeller);
}

export async function getNewArrivalProducts(): Promise<CatalogProduct[]> {
  return DEMO_PRODUCTS.filter((p) => p.isNewArrival);
}

export async function getTrendingProducts(): Promise<CatalogProduct[]> {
  return DEMO_PRODUCTS.filter((p) => p.isTrending);
}

export async function getDealProducts(): Promise<CatalogProduct[]> {
  return DEMO_PRODUCTS.filter(
    (p) => p.price && p.compareAtPrice && p.compareAtPrice > p.price
  );
}

export async function getRelatedProducts(
  product: CatalogProduct,
  limit = 4
): Promise<CatalogProduct[]> {
  return DEMO_PRODUCTS.filter(
    (p) =>
      p.id !== product.id &&
      (p.category?.id === product.category?.id || p.brand?.id === product.brand?.id)
  )
    .slice(0, limit)
    .concat(
      DEMO_PRODUCTS.filter(
        (p) =>
          p.id !== product.id &&
          p.category?.id !== product.category?.id &&
          p.brand?.id !== product.brand?.id
      )
    )
    .slice(0, limit);
}

export async function searchCatalogProducts(query: string): Promise<CatalogProduct[]> {
  const q = query.trim().toLowerCase();
  if (!q) return DEMO_PRODUCTS;
  return DEMO_PRODUCTS.filter((p) => {
    const haystack = [
      p.name,
      p.modelNumber,
      p.sku,
      p.shortDescription,
      p.brand?.name,
      p.category?.name,
      p.subcategory?.name,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return haystack.includes(q);
  });
}

export async function getAllSolutions(): Promise<IndustrySolution[]> {
  return INDUSTRY_SOLUTIONS;
}

export async function getSolutionBySlug(slug: string): Promise<IndustrySolution | null> {
  return INDUSTRY_SOLUTIONS.find((s) => s.slug === slug) ?? null;
}
