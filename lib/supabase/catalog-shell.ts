import type {
  CatalogBrand,
  CatalogCategory,
  CatalogProduct,
} from "@/lib/types/catalog";
import {
  getAllBrands,
  getAllCategories,
  getAllProducts,
} from "@/lib/data/catalog-service";

/**
 * Navigation shell data loader.
 * Backed by the centralized catalog service (demo-catalog now, Supabase when connected).
 */
export async function getNavigationCatalog(): Promise<{
  categories: CatalogCategory[];
  brands: CatalogBrand[];
  products: CatalogProduct[];
}> {
  const [categories, brands, products] = await Promise.all([
    getAllCategories(),
    getAllBrands(),
    getAllProducts(),
  ]);
  return { categories, brands, products };
}
