import { cacheLife, cacheTag } from "next/cache";
import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  CatalogBrand,
  CatalogCategory,
  CatalogProduct,
  CatalogSubcategory,
  ProductDocument,
  ProductSpecification,
} from "@/lib/types/catalog";
import type {
  AdminBrand,
  AdminCategory,
  AdminProduct,
  AdminSubcategory,
} from "@/lib/types/admin";
import { getSupabaseAdminClient } from "./clients";

export interface SupabaseBrandRow {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface SupabaseCategoryRow {
  id: string;
  brand_id: string;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface SupabaseSubcategoryRow {
  id: string;
  brand_id: string;
  category_id: string;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface SupabaseProductRow {
  id: string;
  brand_id: string;
  category_id: string;
  subcategory_id: string;
  name: string;
  slug: string;
  price: number | string | null;
  mrp: number | string | null;
  currency_code?: string | null;
  stock_quantity: number | null;
  stock_status: string | null;
  description: string | null;
  main_image_url: string | null;
  hero_images: unknown;
  catalog_url: string | null;
  technical_specifications: unknown;
  features: unknown;
  is_hot_deal: boolean | null;
  status: string | null;
  series_id?: string | null;
  series_name?: string | null;
  created_at?: string;
  updated_at?: string;
}

const FALLBACK_PRODUCT_IMG = "/images/prod-oscilloscope-owon.jpg";
const FALLBACK_BANNER_IMG = "/images/industry-rd-lab.jpg";

function cleanUrl(value: string | null | undefined): string {
  return typeof value === "string" ? value.trim() : "";
}

const SCRAPED_NAV_FEATURE_EXACT = new Set([
  "company profile",
  "product milestone",
  "global corporation",
  "new products",
  "benchtop oscilloscopes",
  "handheld oscilloscopes",
  "virtual oscilloscopes",
  "tablet oscilloscope",
  "automotive oscilloscope",
  "high voltage probe",
  "current probe",
  "single channel dc power supply",
  "dual channel dc power supply",
  "triple channel dc power supply",
  "four channel dc power supply",
  "five channel dc power supply",
  "high-power dc power supply",
  "battery simulator",
  "ac power source",
  "power meter",
  "temperature recorder",
  "electronic load",
  "lcr meter",
  "electrical safety tester",
  "digital multimeter",
]);

function normalizeSpecs(raw: unknown): ProductSpecification[] {
  if (!Array.isArray(raw)) return [];
  const specs: ProductSpecification[] = [];
  const seen = new Set<string>();
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const obj = item as Record<string, unknown>;
    const label = String(obj.name ?? obj.label ?? "").trim();
    const value = String(obj.value ?? "").trim();
    const group = obj.group ? String(obj.group).trim() : "Technical";
    if (!label || !value) continue;
    if (
      label.startsWith("*") ||
      /confirmation code|please leave a message|^\*?\s*comment/i.test(
        `${label} ${value}`
      )
    ) {
      continue;
    }
    const key = label.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    specs.push({ group, label, value });
  }
  return specs;
}

function normalizeFeatures(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((x) => (typeof x === "string" ? x.trim() : ""))
    .filter((x) => {
      if (!x) return false;
      const lower = x.toLowerCase();
      if (SCRAPED_NAV_FEATURE_EXACT.has(lower)) return false;
      if (
        /about owon|company profile|global corporation|product milestone/i.test(
          lower
        )
      ) {
        return false;
      }
      if (/digital oscilloscopes benchtop oscilloscopes/i.test(lower)) return false;
      return true;
    })
    .slice(0, 12);
}

function titleCaseLabel(key: string): string {
  const cleaned = key.trim().replace(/^[\-*•\s]+/, "");
  if (!cleaned) return "";
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

function parseBulletProductCopy(input: {
  rawDesc: string;
  brandName: string;
  categoryName: string;
  seriesValue: string;
  existingFeatures: string[];
  existingSpecs: ProductSpecification[];
}): {
  description: string;
  shortDescription: string;
  features: string[];
  specs: ProductSpecification[];
} {
  const rawDesc = input.rawDesc;
  const specKeys = new Set(
    input.existingSpecs.map((s) => s.label.toLowerCase())
  );
  const mergedSpecs = [...input.existingSpecs];

  if (!rawDesc.includes("•")) {
    let clean = rawDesc
      .replace(/^find the\s+/i, "")
      .replace(
        /\s+in stock here with our professional manufacturers[\s\S]*$/i,
        "."
      )
      .replace(/\s+/g, " ")
      .trim();
    if (!clean && input.seriesValue) {
      clean = `${input.seriesValue} — ${input.categoryName || "Test Instrument"} from ${input.brandName || "LOVOKIT"}.`;
    }
    const shortDescription =
      clean.length > 160 ? `${clean.slice(0, 157)}...` : clean;
    return {
      description: clean,
      shortDescription,
      features: input.existingFeatures,
      specs: mergedSpecs,
    };
  }

  const firstBulletIdx = rawDesc.indexOf("•");
  const introProse =
    firstBulletIdx > 0 ? rawDesc.slice(0, firstBulletIdx).trim() : "";
  const bulletChunks = rawDesc
    .slice(firstBulletIdx)
    .split(/\s*•\s*/)
    .map((s) => s.trim())
    .filter(Boolean);

  const extractedFeatures: string[] = [];

  for (const chunk of bulletChunks) {
    const colonParts = chunk
      .split(";")
      .map((p) => p.trim())
      .filter(Boolean);
    const kvPairs: { label: string; value: string }[] = [];

    for (const part of colonParts) {
      const subParts =
        !part.includes(";") &&
        (part.match(/:/g) || []).length >= 2 &&
        part.length < 160
          ? part.split(",").map((p) => p.trim())
          : [part];

      for (const sp of subParts) {
        const m = sp.match(/^([A-Za-z][A-Za-z0-9\s\-()/]{1,42}):\s*(.+)$/);
        if (m) {
          const label = titleCaseLabel(m[1]);
          const value = m[2].trim();
          if (
            label &&
            value &&
            !/^parameters$/i.test(label) &&
            value.length <= 90
          ) {
            kvPairs.push({ label, value });
          }
        }
      }
    }

    if (kvPairs.length >= 2) {
      for (const kv of kvPairs) {
        const lowerKey = kv.label.toLowerCase();
        const isMultiVariant = kv.value.includes("/") && kv.value.split("/").length >= 3;
        const alreadyCovered =
          specKeys.has(lowerKey) ||
          (isMultiVariant &&
            ((lowerKey.includes("voltage") &&
              [...specKeys].some((k) => k.includes("voltage"))) ||
              (lowerKey.includes("current") &&
                [...specKeys].some((k) => k.includes("current"))) ||
              (lowerKey.includes("power") &&
                [...specKeys].some((k) => k.includes("power")))));

        if (!alreadyCovered) {
          specKeys.add(lowerKey);
          mergedSpecs.push({ group: "Technical", label: kv.label, value: kv.value });
        }
      }
    } else {
      extractedFeatures.push(chunk);
    }
  }

  const combinedFeatures = [
    ...new Set([...input.existingFeatures, ...extractedFeatures]),
  ].slice(0, 14);
  const overviewDescription =
    introProse ||
    (input.seriesValue
      ? `${input.seriesValue} — Precision ${input.categoryName || "instrumentation"} engineered by ${input.brandName || "LOVOKIT"}.`
      : `Precision ${input.categoryName || "industrial test instrument"} by ${input.brandName || "LOVOKIT"}.`);

  return {
    description: overviewDescription,
    shortDescription:
      overviewDescription.length > 160
        ? `${overviewDescription.slice(0, 157)}...`
        : overviewDescription,
    features: combinedFeatures,
    specs: mergedSpecs,
  };
}

async function fetchAllProductsPaginated(
  client: SupabaseClient
): Promise<SupabaseProductRow[]> {
  const all: SupabaseProductRow[] = [];
  const pageSize = 1000;
  let from = 0;

  while (true) {
    const { data, error } = await client
      .from("products")
      .select(
        "id,brand_id,category_id,subcategory_id,name,slug,price,mrp,currency_code,stock_quantity,stock_status,description,main_image_url,hero_images,catalog_url,technical_specifications,features,is_hot_deal,status,series_id,series_name,created_at,updated_at"
      )
      .order("name", { ascending: true })
      .range(from, from + pageSize - 1);

    if (error) throw error;
    const chunk = (data || []) as SupabaseProductRow[];
    all.push(...chunk);
    if (chunk.length < pageSize) break;
    from += pageSize;
  }

  return all;
}

export interface MappedSupabaseCatalogue {
  brands: CatalogBrand[];
  categories: CatalogCategory[];
  subcategories: CatalogSubcategory[];
  products: CatalogProduct[];
  allProducts: CatalogProduct[];
  adminBrands: AdminBrand[];
  adminCategories: AdminCategory[];
  adminSubcategories: AdminSubcategory[];
  adminProducts: AdminProduct[];
  source: "supabase";
}

function buildMappedCatalogue(input: {
  brands: SupabaseBrandRow[];
  categories: SupabaseCategoryRow[];
  subcategories: SupabaseSubcategoryRow[];
  products: SupabaseProductRow[];
}): MappedSupabaseCatalogue {
  const rawCats = input.categories;
  const rawSubs = input.subcategories;

  const categoryIdsByBrand = new Map<string, string[]>();
  for (const cat of rawCats) {
    if (!cat.brand_id) continue;
    const arr = categoryIdsByBrand.get(cat.brand_id) || [];
    arr.push(cat.id);
    categoryIdsByBrand.set(cat.brand_id, arr);
  }

  const countByBrand = new Map<string, number>();
  const countByCategory = new Map<string, number>();
  const countBySubcategory = new Map<string, number>();
  for (const p of input.products) {
    if (p.brand_id) countByBrand.set(p.brand_id, (countByBrand.get(p.brand_id) || 0) + 1);
    if (p.category_id)
      countByCategory.set(p.category_id, (countByCategory.get(p.category_id) || 0) + 1);
    if (p.subcategory_id)
      countBySubcategory.set(
        p.subcategory_id,
        (countBySubcategory.get(p.subcategory_id) || 0) + 1
      );
  }

  const brands: CatalogBrand[] = input.brands.map((row) => ({
    id: row.id,
    name: row.name,
    slug: row.slug,
    tagline: `${row.name} Authorized Instrumentation`,
    description:
      cleanUrl(row.description) ||
      `${row.name} precision test, measurement, and laboratory equipment.`,
    origin: row.name.toLowerCase().includes("lovosis") ? "India" : "Global OEM",
    logoUrl: cleanUrl(row.image_url) || null,
    bannerUrl: cleanUrl(row.image_url) || FALLBACK_BANNER_IMG,
    categoryIds: categoryIdsByBrand.get(row.id) || [],
    productCount: countByBrand.get(row.id) || 0,
  }));

  const brandById = new Map(brands.map((b) => [b.id, b]));

  const subcategories: CatalogSubcategory[] = rawSubs.map((row) => ({
    id: row.id,
    categoryId: row.category_id,
    brandIds: row.brand_id ? [row.brand_id] : [],
    name: row.name,
    slug: row.slug,
    description:
      cleanUrl(row.description) || `${row.name} instrumentation models.`,
    imageUrl: cleanUrl(row.image_url) || null,
    productCount: countBySubcategory.get(row.id) || 0,
  }));

  const subsByCatId = new Map<string, CatalogSubcategory[]>();
  for (const sub of subcategories) {
    const arr = subsByCatId.get(sub.categoryId) || [];
    arr.push(sub);
    subsByCatId.set(sub.categoryId, arr);
  }

  const categories: CatalogCategory[] = rawCats.map((row) => ({
    id: row.id,
    name: row.name,
    slug: row.slug,
    description:
      cleanUrl(row.description) ||
      `${row.name} instruments from ${brandById.get(row.brand_id)?.name || "LOVOKIT"}.`,
    imageUrl: cleanUrl(row.image_url) || FALLBACK_PRODUCT_IMG,
    productCount: countByCategory.get(row.id) || 0,
    brandIds: row.brand_id ? [row.brand_id] : [],
    subcategories: subsByCatId.get(row.id) || [],
  }));

  const categoryById = new Map(categories.map((c) => [c.id, c]));
  const subById = new Map(subcategories.map((s) => [s.id, s]));

  const featuredSlugs = new Set([
    "ads3502a",
    "sp6103",
    "mps-6020p",
    "xdg2100",
    "hpc71a",
    "hds2102-s",
    "ads914a",
    "spe3103",
    "sds1102",
    "sds1202",
  ]);

  const sortedRaw = [...input.products].sort((a, b) =>
    (b.updated_at || b.created_at || "").localeCompare(
      a.updated_at || a.created_at || ""
    )
  );

  let newestAssigned = 0;
  let trendingAssigned = 0;
  let bestSellerAssigned = 0;

  const adminProducts: AdminProduct[] = sortedRaw.map((row) => {
    const brandObj = brandById.get(row.brand_id) || null;
    const catObj = categoryById.get(row.category_id) || null;
    const subObj = subById.get(row.subcategory_id) || null;

    const heroRaw = Array.isArray(row.hero_images)
      ? row.hero_images.filter(
          (u): u is string => typeof u === "string" && u.trim().length > 0
        )
      : [];
    const mainImg = cleanUrl(row.main_image_url);
    const mergedImages = [...new Set([mainImg, ...heroRaw].filter(Boolean))];
    const images = mergedImages.length ? mergedImages : [FALLBACK_PRODUCT_IMG];

    const numericQty = Number(row.stock_quantity ?? 0);
    const stockStr = (row.stock_status || "").toLowerCase();
    const inStock =
      stockStr !== "out-of-stock" && stockStr !== "out_of_stock" && numericQty > 0;

    const rawPrice = Number(row.price);
    const price = Number.isFinite(rawPrice) && rawPrice > 0 ? rawPrice : null;
    const rawMrp = Number(row.mrp);
    const compareAtPrice =
      Number.isFinite(rawMrp) && rawMrp > (price ?? 0) ? rawMrp : null;

    const rawStatus = (row.status || "active").toLowerCase();
    const mappedStatus: AdminProduct["status"] =
      rawStatus === "active"
        ? "Active"
        : rawStatus === "draft"
          ? "Draft"
          : "Inactive";
    const isActive = mappedStatus === "Active";
    const isFeatured =
      Boolean(row.is_hot_deal) ||
      featuredSlugs.has((row.slug || "").toLowerCase());

    const isNewArrival = isActive && newestAssigned < 12;
    if (isNewArrival) newestAssigned++;

    const isBestSeller =
      isActive &&
      (featuredSlugs.has((row.slug || "").toLowerCase()) ||
        (bestSellerAssigned < 8 && price !== null && inStock));
    if (isBestSeller) bestSellerAssigned++;

    const isTrending =
      isActive && trendingAssigned < 8 && Boolean(cleanUrl(row.catalog_url));
    if (isTrending) trendingAssigned++;

    const rawDesc = cleanUrl(row.description);
    const rawSpecs = normalizeSpecs(row.technical_specifications);
    const rawFeatures = normalizeFeatures(row.features);
    const seriesSpec =
      cleanUrl(row.series_name) ||
      rawSpecs.find((s) => s.label.toLowerCase() === "series")?.value ||
      "";

    const parsedCopy = parseBulletProductCopy({
      rawDesc,
      brandName: brandObj?.name || "",
      categoryName: catObj?.name || "",
      seriesValue: seriesSpec,
      existingFeatures: rawFeatures,
      existingSpecs: rawSpecs,
    });

    const catalogUrl = cleanUrl(row.catalog_url);
    const documents: ProductDocument[] = catalogUrl
      ? [
          {
            title: `${row.name} Official Technical Datasheet`,
            url: catalogUrl,
            type: "PDF",
            size: "Manufacturer PDF",
          },
        ]
      : [];

    return {
      id: row.id,
      slug: row.slug,
      name: row.name,
      modelNumber: row.name,
      sku: (row.slug || row.name).toUpperCase(),
      shortDescription: parsedCopy.shortDescription || null,
      description: parsedCopy.description || null,
      price,
      compareAtPrice,
      gstRate: 18,
      gstIncluded: false,
      inStock,
      stockQuantity: numericQty,
      badge: row.is_hot_deal
        ? "Hot Deal"
        : isFeatured
          ? "Featured"
          : null,
      warranty: "2 Years Manufacturer Warranty",
      leadTime: inStock ? "Dispatches in 24 hrs" : "Available on Request",
      isFeatured,
      isTrending,
      isBestSeller,
      isNewArrival,
      images,
      brand: brandObj,
      category: catObj,
      subcategory: subObj,
      keyFeatures: parsedCopy.features,
      applications: catObj ? [`${catObj.name} Testing & Calibration`] : [],
      specifications: parsedCopy.specs,
      documents,
      status: mappedStatus,
      lowStockThreshold: 5,
      seoTitle: `${row.name} | ${brandObj?.name || "LOVOKIT"}`,
      seoDescription: parsedCopy.shortDescription || undefined,
      updatedAt: row.updated_at || row.created_at || new Date().toISOString(),
    };
  });

  // Storefront exposes Active products so admin activation/deactivation directly controls visibility
  const products = adminProducts.filter((p) => p.status === "Active");

  const adminBrands: AdminBrand[] = brands.map((b) => ({
    ...b,
    categoryIds: b.categoryIds ?? [],
    featured: true,
    seoTitle: `${b.name} Instruments | LOVOKIT`,
  }));

  const adminCategories: AdminCategory[] = categories.map((c) => ({
    ...c,
    bannerUrl: c.imageUrl,
    brandIds: c.brandIds ?? [],
    published: true,
    seoTitle: `${c.name} | LOVOKIT`,
  }));

  const adminSubcategories: AdminSubcategory[] = subcategories.map((s) => ({
    ...s,
    brandIds: s.brandIds ?? [],
    published: true,
    seoTitle: `${s.name} | LOVOKIT`,
  }));

  return {
    brands,
    categories,
    subcategories,
    products,
    allProducts: adminProducts,
    adminBrands,
    adminCategories,
    adminSubcategories,
    adminProducts,
    source: "supabase",
  };
}

export async function fetchCachedLiveCatalog(): Promise<MappedSupabaseCatalogue> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");

  const client = getSupabaseAdminClient();
  const [brandsRes, categoriesRes, subcategoriesRes, productsRows] =
    await Promise.all([
      client
        .from("brands")
        .select("id,name,slug,description,image_url,created_at,updated_at")
        .order("name", { ascending: true }),
      client
        .from("categories")
        .select(
          "id,brand_id,name,slug,description,image_url,created_at,updated_at"
        )
        .order("name", { ascending: true }),
      client
        .from("subcategories")
        .select(
          "id,brand_id,category_id,name,slug,description,image_url,created_at,updated_at"
        )
        .order("name", { ascending: true }),
      fetchAllProductsPaginated(client),
    ]);

  if (brandsRes.error) throw brandsRes.error;
  if (categoriesRes.error) throw categoriesRes.error;
  if (subcategoriesRes.error) throw subcategoriesRes.error;

  return buildMappedCatalogue({
    brands: (brandsRes.data || []) as SupabaseBrandRow[],
    categories: (categoriesRes.data || []) as SupabaseCategoryRow[],
    subcategories: (subcategoriesRes.data || []) as SupabaseSubcategoryRow[],
    products: productsRows,
  });
}

export async function fetchUncachedAdminCatalog(): Promise<MappedSupabaseCatalogue> {
  const client = getSupabaseAdminClient();
  const [brandsRes, categoriesRes, subcategoriesRes, productsRows] =
    await Promise.all([
      client
        .from("brands")
        .select("id,name,slug,description,image_url,created_at,updated_at")
        .order("name", { ascending: true }),
      client
        .from("categories")
        .select(
          "id,brand_id,name,slug,description,image_url,created_at,updated_at"
        )
        .order("name", { ascending: true }),
      client
        .from("subcategories")
        .select(
          "id,brand_id,category_id,name,slug,description,image_url,created_at,updated_at"
        )
        .order("name", { ascending: true }),
      fetchAllProductsPaginated(client),
    ]);

  if (brandsRes.error) throw brandsRes.error;
  if (categoriesRes.error) throw categoriesRes.error;
  if (subcategoriesRes.error) throw subcategoriesRes.error;

  return buildMappedCatalogue({
    brands: (brandsRes.data || []) as SupabaseBrandRow[],
    categories: (categoriesRes.data || []) as SupabaseCategoryRow[],
    subcategories: (subcategoriesRes.data || []) as SupabaseSubcategoryRow[],
    products: productsRows,
  });
}
