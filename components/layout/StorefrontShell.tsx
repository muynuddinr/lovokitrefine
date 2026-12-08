"use client";

import { usePathname } from "next/navigation";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { CartDrawer } from "@/components/cart/CartDrawer";
import type {
  CatalogBrand,
  CatalogCategory,
  CatalogProduct,
} from "@/lib/types/catalog";

interface StorefrontShellProps {
  categories: CatalogCategory[];
  rawCategories: CatalogCategory[];
  brands: CatalogBrand[];
  products: CatalogProduct[];
  children: React.ReactNode;
}

export function StorefrontShell({
  categories,
  rawCategories,
  brands,
  products,
  children,
}: StorefrontShellProps) {
  const pathname = usePathname();
  const isAdmin = pathname === "/admin" || pathname.startsWith("/admin/");

  if (isAdmin) {
    return <>{children}</>;
  }

  return (
    <>
      <AnnouncementBar />
      <SiteHeader
        categories={categories}
        rawCategories={rawCategories}
        brands={brands}
        products={products}
      />
      <main className="flex-1">{children}</main>
      <SiteFooter categories={categories} brands={brands} />
      <CartDrawer />
    </>
  );
}
