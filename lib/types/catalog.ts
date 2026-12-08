export interface CatalogCategory {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  imageUrl?: string | null;
  productCount?: number;
  brandIds?: string[];
  mergedCategoryIds?: string[];
  mergedSlugs?: string[];
  subcategories?: CatalogSubcategory[];
}

export interface CatalogSubcategory {
  id: string;
  categoryId: string;
  brandIds?: string[];
  name: string;
  slug: string;
  description?: string | null;
  imageUrl?: string | null;
  productCount?: number;
}

export interface CatalogBrand {
  id: string;
  name: string;
  slug: string;
  tagline?: string | null;
  description?: string | null;
  origin?: string | null;
  logoUrl?: string | null;
  bannerUrl?: string | null;
  categoryIds?: string[];
  productCount?: number;
}

export interface ProductSpecification {
  label: string;
  value: string;
  group?: string;
}

export interface ProductDocument {
  title: string;
  url: string;
  type?: string;
  size?: string;
}

export interface CatalogProduct {
  id: string;
  slug: string;
  name: string;
  modelNumber?: string | null;
  sku?: string | null;
  shortDescription?: string | null;
  description?: string | null;
  price: number | null;
  compareAtPrice?: number | null;
  gstRate?: number | null;
  gstIncluded?: boolean;
  inStock: boolean;
  stockQuantity?: number | null;
  badge?: string | null;
  warranty?: string | null;
  leadTime?: string | null;
  isFeatured?: boolean;
  isTrending?: boolean;
  isBestSeller?: boolean;
  isNewArrival?: boolean;
  images: string[];
  brand?: CatalogBrand | null;
  category?: CatalogCategory | null;
  subcategory?: CatalogSubcategory | null;
  keyFeatures?: string[];
  applications?: string[];
  specifications?: ProductSpecification[];
  documents?: ProductDocument[];
}

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  modelNumber?: string | null;
  brandName?: string | null;
  imageUrl?: string | null;
  price: number;
  gstRate?: number | null;
  quantity: number;
  inStock?: boolean;
}

export interface IndustrySolution {
  id: string;
  slug: string;
  code: string;
  title: string;
  subtitle: string;
  heroImage: string;
  summary: string;
  overview: string;
  challenges: string[];
  recommendedEquipment: string[];
  productSlugs: string[];
  metrics: { label: string; value: string }[];
}
