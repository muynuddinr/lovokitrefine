import { NextResponse } from "next/server";
import {
  getAllBrands,
  getAllCategories,
  getAllProducts,
  getAllSubcategories,
} from "@/lib/data/catalog-service";

export async function GET() {
  try {
    const [brands, categories, subcategories, products] = await Promise.all([
      getAllBrands(),
      getAllCategories(),
      getAllSubcategories(),
      getAllProducts(),
    ]);

    return NextResponse.json(
      { brands, categories, subcategories, products },
      {
        headers: {
          "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60",
        },
      }
    );
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Unable to load live catalog.",
      },
      { status: 500 }
    );
  }
}
