import type {
  CatalogBrand,
  CatalogCategory,
  CatalogProduct,
} from "@/lib/types/catalog";
import {
  getAllBrands,
  getAllCategories,
  getAllProducts,
  getRawCategories,
} from "@/lib/data/catalog-service";

/**
 * Navigation shell data loader backed by live Supabase catalog.
 * Returns deduplicated canonical categories + brand-scoped raw categories + lightweight product summaries.
 */
export async function getNavigationCatalog(): Promise<{
  categories: CatalogCategory[];
  rawCategories: CatalogCategory[];
  brands: CatalogBrand[];
  products: CatalogProduct[];
}> {
  const [categories, rawCategories, brands, rawProducts] = await Promise.all([
    getAllCategories(),
    getRawCategories(),
    getAllBrands(),
    getAllProducts(),
  ]);

  const products: CatalogProduct[] = rawProducts.map((p) => ({
    id: p.id,
    slug: p.slug,
    name: p.name,
    modelNumber: p.modelNumber,
    sku: p.sku,
    shortDescription: p.shortDescription,
    description: null,
    price: p.price,
    compareAtPrice: p.compareAtPrice,
    inStock: p.inStock,
    isFeatured: p.isFeatured,
    images: p.images.slice(0, 1),
    brand: p.brand,
    category: p.category
      ? {
          id: p.category.id,
          name: p.category.name,
          slug: p.category.slug,
          brandIds: p.category.brandIds,
        }
      : null,
    subcategory: p.subcategory,
  }));

  return { categories, rawCategories, brands, products };
}
