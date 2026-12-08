import { fetchCachedLiveCatalog } from "@/lib/supabase/catalogueServer";
import { DEMO_BRANDS, DEMO_CATEGORIES, DEMO_PRODUCTS } from "./demo-catalog";
import { INDUSTRY_SOLUTIONS } from "./solutions";
import type {
  CatalogBrand,
  CatalogCategory,
  CatalogProduct,
  CatalogSubcategory,
  IndustrySolution,
} from "@/lib/types/catalog";

async function loadCatalog() {
  try {
    return await fetchCachedLiveCatalog();
  } catch (err) {
    console.warn("[LOVOKIT] Falling back to demo catalog snapshot:", err);
    return {
      brands: DEMO_BRANDS,
      categories: DEMO_CATEGORIES,
      subcategories: DEMO_CATEGORIES.flatMap((c) => c.subcategories ?? []),
      products: DEMO_PRODUCTS,
      allProducts: DEMO_PRODUCTS,
      source: "demo-fallback" as const,
    };
  }
}

interface CanonicalRule {
  key: string;
  displayName: string;
  canonicalSlug: string;
}

const CANONICAL_CATEGORY_RULES: Record<string, CanonicalRule> = {
  "digital-oscilloscopes": {
    key: "digital-oscilloscopes",
    displayName: "Digital Oscilloscopes",
    canonicalSlug: "digital-oscilloscopes",
  },
  "digital-oscilloscope": {
    key: "digital-oscilloscopes",
    displayName: "Digital Oscilloscopes",
    canonicalSlug: "digital-oscilloscopes",
  },
  "digital-oscilloscope-2": {
    key: "digital-oscilloscopes",
    displayName: "Digital Oscilloscopes",
    canonicalSlug: "digital-oscilloscopes",
  },
  "digital-multimeters": {
    key: "digital-multimeters",
    displayName: "Digital Multimeters",
    canonicalSlug: "digital-multimeters",
  },
  "digital-multimeter": {
    key: "digital-multimeters",
    displayName: "Digital Multimeters",
    canonicalSlug: "digital-multimeters",
  },
  "electronics-load": {
    key: "electronic-load",
    displayName: "Electronic Loads",
    canonicalSlug: "electronic-load",
  },
  "electronic-load": {
    key: "electronic-load",
    displayName: "Electronic Loads",
    canonicalSlug: "electronic-load",
  },
  "power-meter": {
    key: "power-meter",
    displayName: "Power Meters",
    canonicalSlug: "power-meter",
  },
  "power-meter-2": {
    key: "power-meter",
    displayName: "Power Meters",
    canonicalSlug: "power-meter",
  },
  lcr: {
    key: "lcr-meter",
    displayName: "LCR Meters",
    canonicalSlug: "lcr-meter",
  },
  "lcr-meter": {
    key: "lcr-meter",
    displayName: "LCR Meters",
    canonicalSlug: "lcr-meter",
  },
};

function canonicalizeCategories(raw: CatalogCategory[]): CatalogCategory[] {
  const groups = new Map<string, CatalogCategory>();

  for (const cat of raw) {
    const subCount = cat.subcategories?.length ?? 0;
    const prodCount = cat.productCount ?? 0;
    if (cat.slug === "discontinued-products" && prodCount === 0 && subCount === 0) {
      continue;
    }

    const rule = CANONICAL_CATEGORY_RULES[cat.slug];
    const groupKey = rule ? rule.key : cat.slug;
    const existing = groups.get(groupKey);

    if (!existing) {
      groups.set(groupKey, {
        ...cat,
        name: rule ? rule.displayName : cat.name,
        slug: rule ? rule.canonicalSlug : cat.slug,
        mergedCategoryIds: [cat.id],
        mergedSlugs: [cat.slug],
        brandIds: [...(cat.brandIds ?? [])],
        subcategories: [...(cat.subcategories ?? [])],
      });
    } else {
      const mergedIds = Array.from(
        new Set([...(existing.mergedCategoryIds ?? [existing.id]), cat.id])
      );
      const mergedSlugs = Array.from(
        new Set([...(existing.mergedSlugs ?? [existing.slug]), cat.slug])
      );
      const brandIds = Array.from(
        new Set([...(existing.brandIds ?? []), ...(cat.brandIds ?? [])])
      );
      const subMap = new Map<string, CatalogSubcategory>();
      for (const s of [...(existing.subcategories ?? []), ...(cat.subcategories ?? [])]) {
        if (!subMap.has(s.slug)) subMap.set(s.slug, s);
      }

      // Prefer primary canonical slug row's ID/image if it matches the canonicalSlug cleanly
      const preferThisPrimary = rule && cat.slug === rule.canonicalSlug;
      groups.set(groupKey, {
        ...(preferThisPrimary ? cat : existing),
        id: preferThisPrimary ? cat.id : existing.id,
        name: rule ? rule.displayName : existing.name,
        slug: rule ? rule.canonicalSlug : existing.slug,
        imageUrl: preferThisPrimary
          ? cat.imageUrl || existing.imageUrl
          : existing.imageUrl || cat.imageUrl,
        description: preferThisPrimary
          ? cat.description || existing.description
          : existing.description || cat.description,
        productCount: (existing.productCount ?? 0) + (cat.productCount ?? 0),
        brandIds,
        mergedCategoryIds: mergedIds,
        mergedSlugs,
        subcategories: Array.from(subMap.values()),
      });
    }
  }

  return Array.from(groups.values()).sort(
    (a, b) => (b.productCount ?? 0) - (a.productCount ?? 0)
  );
}

export async function getRawCategories(): Promise<CatalogCategory[]> {
  const { categories } = await loadCatalog();
  return categories;
}

export async function getAllCategories(): Promise<CatalogCategory[]> {
  const { categories } = await loadCatalog();
  return canonicalizeCategories(categories);
}

export async function getCategoriesForBrand(
  brandId: string
): Promise<CatalogCategory[]> {
  const { categories } = await loadCatalog();
  return categories
    .filter(
      (c) =>
        (c.brandIds ?? []).includes(brandId) &&
        !(c.slug === "discontinued-products" && (c.productCount ?? 0) === 0)
    )
    .sort((a, b) => (b.productCount ?? 0) - (a.productCount ?? 0));
}

const CATEGORY_SLUG_ALIASES: Record<string, string> = {
  "dc-power-supplies": "dc-power-supply",
  "multimeters-lcr-meters": "digital-multimeters",
  "signal-rf-analyzers": "spectrum-analyzers",
  "safety-environmental": "electrical-safety-tester",
  "safety-environmental-testers": "electrical-safety-tester",
  "power-supplies-loads": "power-supplies",
  "educational-lab-equipment": "digital-oscilloscopes",
};

export async function getCategoryBySlug(
  slug: string
): Promise<CatalogCategory | null> {
  const { categories: rawCategories } = await loadCatalog();
  const canonicalList = canonicalizeCategories(rawCategories);

  // 1. Direct canonical match
  const canonicalMatch = canonicalList.find(
    (c) => c.slug === slug || (c.mergedSlugs ?? []).includes(slug)
  );
  // If user requested a specific raw brand-duplicate slug (like matrix "digital-oscilloscope" or "lcr"),
  // check if canonical group should handle it or direct raw slug; wait:
  // If canonical rule exists for this slug, return canonical merged group OR if direct slug like discontinued-products exists in raw:
  if (canonicalMatch) return canonicalMatch;

  const rawDirect = rawCategories.find((c) => c.slug === slug);
  if (rawDirect) return rawDirect;

  const aliasTarget = CATEGORY_SLUG_ALIASES[slug];
  if (!aliasTarget) return null;
  return (
    canonicalList.find((c) => c.slug === aliasTarget) ??
    rawCategories.find((c) => c.slug === aliasTarget) ??
    null
  );
}

export async function getAllCategorySlugParams(): Promise<string[]> {
  const { categories } = await loadCatalog();
  const canonical = canonicalizeCategories(categories);
  return [
    ...new Set([
      ...canonical.map((c) => c.slug),
      ...categories.map((c) => c.slug),
      ...Object.keys(CATEGORY_SLUG_ALIASES),
    ]),
  ];
}

export async function getAllSubcategories(): Promise<
  (CatalogSubcategory & { categorySlug: string; categoryName: string })[]
> {
  const categories = await getAllCategories();
  return categories.flatMap((cat) =>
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
  const categories = await getAllCategories();
  for (const cat of categories) {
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
  const { brands } = await loadCatalog();
  return brands;
}

export async function getBrandBySlug(slug: string): Promise<CatalogBrand | null> {
  const { brands } = await loadCatalog();
  return brands.find((b) => b.slug === slug) ?? null;
}

export async function getAllProducts(): Promise<CatalogProduct[]> {
  const { products } = await loadCatalog();
  return products;
}

export async function getProductBySlug(
  slug: string
): Promise<CatalogProduct | null> {
  const { products } = await loadCatalog();
  return products.find((p) => p.slug === slug) ?? null;
}

export async function getProductsByIds(ids: string[]): Promise<CatalogProduct[]> {
  const { products } = await loadCatalog();
  const set = new Set(ids);
  return products.filter((p) => set.has(p.id));
}

export async function getFeaturedProducts(): Promise<CatalogProduct[]> {
  const { products } = await loadCatalog();
  const featured = products.filter((p) => p.isFeatured);
  return featured.length > 0 ? featured : products.slice(0, 8);
}

export async function getBestSellerProducts(): Promise<CatalogProduct[]> {
  const { products } = await loadCatalog();
  const best = products.filter((p) => p.isBestSeller);
  return best.length > 0 ? best : products.slice(0, 8);
}

export async function getNewArrivalProducts(): Promise<CatalogProduct[]> {
  const { products } = await loadCatalog();
  const arr = products.filter((p) => p.isNewArrival);
  return arr.length > 0 ? arr : products.slice(0, 8);
}

export async function getTrendingProducts(): Promise<CatalogProduct[]> {
  const { products } = await loadCatalog();
  const arr = products.filter((p) => p.isTrending);
  return arr.length > 0 ? arr : products.slice(0, 8);
}

export async function getDealProducts(): Promise<CatalogProduct[]> {
  const { products } = await loadCatalog();
  return products.filter(
    (p) => p.price && p.compareAtPrice && p.compareAtPrice > p.price
  );
}

export async function getRelatedProducts(
  product: CatalogProduct,
  limit = 4
): Promise<CatalogProduct[]> {
  const { products } = await loadCatalog();
  return products
    .filter(
      (p) =>
        p.id !== product.id &&
        (p.category?.id === product.category?.id ||
          p.brand?.id === product.brand?.id)
    )
    .slice(0, limit)
    .concat(
      products.filter(
        (p) =>
          p.id !== product.id &&
          p.category?.id !== product.category?.id &&
          p.brand?.id !== product.brand?.id
      )
    )
    .slice(0, limit);
}

export async function searchCatalogProducts(
  query: string
): Promise<CatalogProduct[]> {
  const { products } = await loadCatalog();
  const q = query.trim().toLowerCase();
  if (!q) return products;
  return products.filter((p) => {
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

export async function getSolutionBySlug(
  slug: string
): Promise<IndustrySolution | null> {
  return INDUSTRY_SOLUTIONS.find((s) => s.slug === slug) ?? null;
}
