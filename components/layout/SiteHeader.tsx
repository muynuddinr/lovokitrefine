"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  ChevronDown,
  ChevronRight,
  Heart,
  LayoutGrid,
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import type {
  CatalogBrand,
  CatalogCategory,
  CatalogProduct,
} from "@/lib/types/catalog";
import { useCustomerAuth } from "@/components/auth/CustomerAuthProvider";
import { useCart } from "@/components/cart/CartProvider";
import { useWishlist } from "@/components/wishlist/WishlistProvider";
import { cn, formatINR } from "@/lib/utils";

interface SiteHeaderProps {
  categories: CatalogCategory[];
  rawCategories?: CatalogCategory[];
  brands: CatalogBrand[];
  products?: CatalogProduct[];
}

type ActiveMenu = "categories" | "brands" | null;

const STATIC_NAV_LINKS = [
  { href: "/shop", label: "Shop" },
  { href: "/solutions", label: "Industry Solutions" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact Us" },
];

export function SiteHeader({
  categories,
  rawCategories = categories,
  brands,
  products = [],
}: SiteHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user: customerUser } = useCustomerAuth();
  const { totalItems, openCart } = useCart();
  const { count: wishlistCount } = useWishlist();

  const [activeMenu, setActiveMenu] = useState<ActiveMenu>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeCategoryId, setActiveCategoryId] = useState<string | null>(
    categories[0]?.id ?? null
  );
  const [hoveredSubcategoryId, setHoveredSubcategoryId] = useState<string | null>(
    null
  );
  const [hoveredProductId, setHoveredProductId] = useState<string | null>(null);
  const [activeBrandId, setActiveBrandId] = useState<string | null>(
    brands[0]?.id ?? null
  );
  const [expandedMobileCat, setExpandedMobileCat] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [prevPathname, setPrevPathname] = useState(pathname);

  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    if (activeMenu !== null) setActiveMenu(null);
    if (mobileOpen) setMobileOpen(false);
  }

  const headerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(event: MouseEvent) {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
        setActiveMenu(null);
      }
    }
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setActiveMenu(null);
        setMobileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, []);

  const activeCategory =
    categories.find((c) => c.id === activeCategoryId) ?? categories[0] ?? null;

  const activeSubcategories = activeCategory?.subcategories ?? [];
  const hoveredSubcategory =
    activeSubcategories.find((s) => s.id === hoveredSubcategoryId) ?? null;

  const activeCategoryDirectProducts = useMemo(() => {
    if (!activeCategory) return [];
    const catIdSet = new Set(
      activeCategory.mergedCategoryIds ?? [activeCategory.id]
    );
    return products
      .filter((p) => p.category && catIdSet.has(p.category.id))
      .slice(0, 8);
  }, [activeCategory, products]);

  const hoveredSubProducts = useMemo(() => {
    if (!hoveredSubcategory) return [];
    return products
      .filter((p) => p.subcategory?.id === hoveredSubcategory.id)
      .slice(0, 3);
  }, [hoveredSubcategory, products]);

  const hoveredDirectProduct =
    activeCategoryDirectProducts.find((p) => p.id === hoveredProductId) ?? null;

  const activeBrand =
    brands.find((b) => b.id === activeBrandId) ?? brands[0] ?? null;

  const activeBrandCategories = useMemo(() => {
    if (!activeBrand) return [];
    return rawCategories
      .filter(
        (cat) =>
          (cat.brandIds ?? []).includes(activeBrand.id) &&
          !(cat.slug === "discontinued-products" && (cat.productCount ?? 0) === 0)
      )
      .sort((a, b) => (b.productCount ?? 0) - (a.productCount ?? 0));
  }, [activeBrand, rawCategories]);

  const activeBrandProducts = useMemo(() => {
    if (!activeBrand) return [];
    return products.filter((p) => p.brand?.id === activeBrand.id).slice(0, 4);
  }, [activeBrand, products]);

  const handleSelectCategory = (id: string) => {
    setActiveCategoryId(id);
    setHoveredSubcategoryId(null);
    setHoveredProductId(null);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      router.push("/shop");
      return;
    }
    router.push(`/search?q=${encodeURIComponent(trimmed)}`);
  };

  // Column 3 Dynamic Preview Resolution for Categories Menu
  const previewTitle =
    hoveredSubcategory?.name ??
    hoveredDirectProduct?.name ??
    activeCategory?.name ??
    "";
  const previewDescription =
    hoveredSubcategory?.description ??
    hoveredDirectProduct?.shortDescription ??
    activeCategory?.description ??
    "";
  const previewImage =
    hoveredSubcategory?.imageUrl ||
    hoveredDirectProduct?.images[0] ||
    activeCategory?.imageUrl ||
    "/images/prod-oscilloscope-owon.jpg";
  const previewCount = hoveredSubcategory
    ? hoveredSubcategory.productCount ?? hoveredSubProducts.length
    : activeCategory?.productCount ?? 0;
  const previewHref = hoveredSubcategory
    ? `/categories/${activeCategory?.slug}/${hoveredSubcategory.slug}`
    : hoveredDirectProduct
      ? `/products/${hoveredDirectProduct.slug}`
      : `/categories/${activeCategory?.slug ?? ""}`;
  const previewCta = hoveredSubcategory
    ? `Explore ${hoveredSubcategory.name}`
    : hoveredDirectProduct
      ? `View ${hoveredDirectProduct.modelNumber || hoveredDirectProduct.name}`
      : `Explore ${activeCategory?.name ?? "Category"}`;

  return (
    <header
      ref={headerRef}
      onMouseLeave={() => setActiveMenu(null)}
      className="sticky top-0 z-40 border-b border-[#EAEAEA] bg-white/95 backdrop-blur-md"
    >
      {/* Top Main Bar */}
      <div className="container-shell flex h-16 lg:h-[68px] items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#EAEAEA] text-[#111111] transition hover:bg-[#F7F7F5] lg:hidden"
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" />
          </button>

          <Link
            href="/"
            className="flex shrink-0 items-center focus:outline-none"
            aria-label="LOVOKIT Home"
          >
            <Image
              src="/logo.png"
              alt="LOVOKIT"
              width={164}
              height={44}
              className="h-8 w-auto sm:h-9 object-contain"
              priority
            />
          </Link>
        </div>

        {/* Desktop Search Bar */}
        <form
          onSubmit={handleSearchSubmit}
          className="hidden md:flex flex-1 max-w-xl items-center"
          role="search"
        >
          <div className="relative flex w-full items-center">
            <Search className="pointer-events-none absolute left-4 h-4 w-4 text-[#777777]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search oscilloscopes, multimeters, model numbers, brands..."
              className="h-10 w-full rounded-full border border-[#EAEAEA] bg-[#F7F7F5] pl-11 pr-24 text-sm text-[#111111] placeholder:text-[#777777] transition focus:border-[#111111] focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              className="absolute right-1.5 h-7 rounded-full bg-[#111111] px-4 text-xs font-semibold text-white transition hover:bg-[#F5B900] hover:text-[#111111]"
            >
              Search
            </button>
          </div>
        </form>

        {/* Utility Icons */}
        <div className="flex items-center gap-1.5 sm:gap-2.5">
          <Link
            href={customerUser ? "/account" : "/auth/signin"}
            className="inline-flex h-9 items-center gap-2 rounded-full border border-[#EAEAEA] px-3 text-xs font-medium text-[#111111] transition hover:border-[#111111] hover:bg-[#F7F7F5]"
            aria-label="Customer Account"
          >
            <User className="h-4 w-4" />
            <span className="hidden xl:inline">
              {customerUser
                ? customerUser.full_name.split(" ")[0] || "Account"
                : "Sign In"}
            </span>
          </Link>

          <Link
            href="/wishlist"
            className="relative inline-flex h-9 w-9 sm:w-auto items-center justify-center gap-2 rounded-full border border-[#EAEAEA] sm:px-3 text-xs font-medium text-[#111111] transition hover:border-[#111111] hover:bg-[#F7F7F5]"
            aria-label="Wishlist"
          >
            <Heart className="h-4 w-4" />
            <span className="hidden xl:inline">Wishlist</span>
            {wishlistCount > 0 && (
              <span className="absolute -right-1 -top-1 sm:static flex h-4 min-w-4 items-center justify-center rounded-full bg-[#111111] px-1 font-mono text-[10px] font-semibold text-white">
                {wishlistCount}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={openCart}
            className="relative inline-flex h-9 items-center gap-2 rounded-full bg-[#111111] px-3.5 text-xs font-semibold text-white transition hover:bg-[#262626]"
            aria-label="Open shopping cart"
          >
            <ShoppingBag className="h-4 w-4 text-[#F5B900]" />
            <span className="hidden sm:inline">Cart</span>
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#F5B900] px-1.5 font-mono text-[11px] font-bold text-[#111111]">
              {totalItems}
            </span>
          </button>
        </div>
      </div>

      {/* Desktop Secondary Navigation + Mega Menu Triggers */}
      <div className="hidden lg:block border-t border-[#EAEAEA] bg-white">
        <div className="container-shell flex h-11 items-center justify-between">
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() =>
                setActiveMenu((prev) => (prev === "categories" ? null : "categories"))
              }
              onMouseEnter={() => setActiveMenu("categories")}
              className={cn(
                "inline-flex h-7 items-center gap-2 rounded-full px-3 text-xs font-semibold transition",
                activeMenu === "categories"
                  ? "bg-[#F5B900] text-[#111111]"
                  : "bg-[#111111] text-white hover:bg-[#262626]"
              )}
              aria-expanded={activeMenu === "categories"}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span>All Categories</span>
              <ChevronDown
                className={cn(
                  "h-3.5 w-3.5 transition-transform",
                  activeMenu === "categories" && "rotate-180"
                )}
              />
            </button>

            <nav aria-label="Primary navigation" className="flex items-center gap-6">
              <Link
                href="/shop"
                onMouseEnter={() => setActiveMenu(null)}
                className={cn(
                  "relative py-2.5 text-[13px] font-medium transition-colors",
                  pathname === "/shop"
                    ? "text-[#111111]"
                    : "text-[#777777] hover:text-[#111111]"
                )}
              >
                Shop
                {pathname === "/shop" && (
                  <span className="absolute inset-x-0 bottom-0 h-[2px] bg-[#F5B900]" />
                )}
              </Link>

              <Link
                href="/categories"
                onMouseEnter={() => setActiveMenu("categories")}
                className={cn(
                  "relative inline-flex items-center gap-1 py-2.5 text-[13px] font-medium transition-colors",
                  activeMenu === "categories" || pathname.startsWith("/categories")
                    ? "text-[#111111]"
                    : "text-[#777777] hover:text-[#111111]"
                )}
              >
                Categories
                <ChevronDown
                  className={cn(
                    "h-3.5 w-3.5 transition-transform",
                    activeMenu === "categories" && "rotate-180"
                  )}
                />
                {(activeMenu === "categories" || pathname.startsWith("/categories")) && (
                  <span className="absolute inset-x-0 bottom-0 h-[2px] bg-[#F5B900]" />
                )}
              </Link>

              <Link
                href="/brands"
                onMouseEnter={() => setActiveMenu("brands")}
                className={cn(
                  "relative inline-flex items-center gap-1 py-2.5 text-[13px] font-medium transition-colors",
                  activeMenu === "brands" || pathname.startsWith("/brands")
                    ? "text-[#111111]"
                    : "text-[#777777] hover:text-[#111111]"
                )}
              >
                Brands
                <ChevronDown
                  className={cn(
                    "h-3.5 w-3.5 transition-transform",
                    activeMenu === "brands" && "rotate-180"
                  )}
                />
                {(activeMenu === "brands" || pathname.startsWith("/brands")) && (
                  <span className="absolute inset-x-0 bottom-0 h-[2px] bg-[#F5B900]" />
                )}
              </Link>

              {STATIC_NAV_LINKS.slice(1).map((link) => {
                const isActive =
                  pathname === link.href || pathname.startsWith(`${link.href}/`);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onMouseEnter={() => setActiveMenu(null)}
                    className={cn(
                      "relative py-2.5 text-[13px] font-medium transition-colors",
                      isActive
                        ? "text-[#111111]"
                        : "text-[#777777] hover:text-[#111111]"
                    )}
                  >
                    {link.label}
                    {isActive && (
                      <span className="absolute inset-x-0 bottom-0 h-[2px] bg-[#F5B900]" />
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-5 text-xs font-medium text-[#777777]">
            <Link href="/subcategories" className="transition hover:text-[#111111]">
              Subcategories
            </Link>
            <Link href="/new-arrivals" className="transition hover:text-[#111111]">
              New Arrivals
            </Link>
            <Link href="/best-sellers" className="transition hover:text-[#111111]">
              Best Sellers
            </Link>
            <Link
              href="/deals"
              className="inline-flex items-center gap-1 font-semibold text-[#111111] transition hover:text-[#777777]"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#F5B900]" />
              Deals
            </Link>
          </div>
        </div>
      </div>

      {/* Mobile Search Bar */}
      <div className="border-t border-[#EAEAEA] bg-white px-4 py-2.5 md:hidden">
        <form onSubmit={handleSearchSubmit} className="relative flex items-center" role="search">
          <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#777777]" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search instruments, models, brands..."
            className="h-10 w-full rounded-full border border-[#EAEAEA] bg-[#F7F7F5] pl-10 pr-20 text-sm text-[#111111] placeholder:text-[#777777] focus:border-[#111111] focus:bg-white focus:outline-none"
          />
          <button
            type="submit"
            className="absolute right-1.5 h-7 rounded-full bg-[#111111] px-3 text-[11px] font-semibold text-white"
          >
            Go
          </button>
        </form>
      </div>

      {/* COMPACT 3-COLUMN CATEGORIES MEGA MENU */}
      {activeMenu === "categories" && categories.length > 0 && (
        <div className="hidden lg:block absolute inset-x-0 top-full z-50 border-b border-[#EAEAEA] bg-white/98 shadow-[0_18px_45px_rgba(17,17,17,0.10)]">
          <div className="mx-auto max-w-[1120px] px-6 py-4">
            <div className="grid grid-cols-12 gap-5">
              {/* COLUMN 1: Compact Deduplicated Categories */}
              <div className="col-span-4 border-r border-[#EAEAEA] pr-4">
                <div className="mb-2 flex items-center justify-between px-1.5">
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#777777]">
                    Categories ({categories.length})
                  </p>
                  <Link
                    href="/categories"
                    className="text-[11px] font-semibold text-[#111111] hover:underline"
                  >
                    View All →
                  </Link>
                </div>

                <ul className="max-h-[340px] space-y-1 overflow-y-auto pr-1">
                  {categories.map((category) => {
                    const isSelected = activeCategory?.id === category.id;
                    return (
                      <li key={category.id}>
                        <Link
                          href={`/categories/${category.slug}`}
                          onMouseEnter={() => handleSelectCategory(category.id)}
                          className={cn(
                            "flex items-center justify-between rounded-xl border px-2.5 py-1.5 transition-all",
                            isSelected
                              ? "border-[#111111] bg-[#F7F7F5]"
                              : "border-transparent hover:bg-[#F7F7F5]"
                          )}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="relative h-8 w-8 shrink-0 overflow-hidden rounded-lg border border-[#EAEAEA] bg-white">
                              {category.imageUrl && (
                                <Image
                                  src={category.imageUrl}
                                  alt={category.name}
                                  fill
                                  sizes="32px"
                                  className="object-contain p-0.5"
                                />
                              )}
                            </div>
                            <p
                              className={cn(
                                "truncate text-[13px]",
                                isSelected
                                  ? "font-bold text-[#111111]"
                                  : "font-medium text-[#111111]"
                              )}
                            >
                              {category.name}
                            </p>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <span className="rounded-full bg-white px-2 py-0.5 font-mono text-[10px] font-semibold text-[#777777] border border-[#EAEAEA]">
                              {category.productCount ?? 0}
                            </span>
                            <ChevronRight
                              className={cn(
                                "h-3.5 w-3.5 transition-transform",
                                isSelected
                                  ? "translate-x-0.5 text-[#111111]"
                                  : "text-[#999999]"
                              )}
                            />
                          </div>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* COLUMN 2: Case A (Subcategories) OR Case B (Direct Products) */}
              <div className="col-span-4 border-r border-[#EAEAEA] pr-4">
                {activeCategory && activeSubcategories.length > 0 ? (
                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#777777]">
                        Subcategories ({activeSubcategories.length})
                      </p>
                      <Link
                        href={`/categories/${activeCategory.slug}`}
                        className="text-[11px] font-semibold text-[#111111] hover:underline"
                      >
                        All in {activeCategory.name} →
                      </Link>
                    </div>

                    <div className="max-h-[340px] space-y-1.5 overflow-y-auto pr-1">
                      {activeSubcategories.map((sub) => {
                        const isHovered = hoveredSubcategoryId === sub.id;
                        return (
                          <Link
                            key={sub.id}
                            href={`/categories/${activeCategory.slug}/${sub.slug}`}
                            onMouseEnter={() => {
                              setHoveredSubcategoryId(sub.id);
                              setHoveredProductId(null);
                            }}
                            className={cn(
                              "group flex items-center gap-2.5 rounded-xl border p-2 transition-all",
                              isHovered
                                ? "border-[#111111] bg-[#F7F7F5]"
                                : "border-[#EAEAEA] bg-white hover:border-[#111111] hover:bg-[#F7F7F5]"
                            )}
                          >
                            <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-[#EAEAEA] bg-[#F7F7F5]">
                              {sub.imageUrl && (
                                <Image
                                  src={sub.imageUrl}
                                  alt={sub.name}
                                  fill
                                  sizes="36px"
                                  className="object-contain p-0.5"
                                />
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-xs font-semibold text-[#111111] group-hover:underline">
                                {sub.name}
                              </p>
                              <p className="font-mono text-[10px] text-[#777777]">
                                {sub.productCount ?? 0} models
                              </p>
                            </div>
                            <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#999999] group-hover:text-[#111111]" />
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  activeCategory && (
                    <div>
                      <div className="mb-2 flex items-center justify-between">
                        <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#777777]">
                          Instruments in {activeCategory.name}
                        </p>
                        <Link
                          href={`/categories/${activeCategory.slug}`}
                          className="text-[11px] font-semibold text-[#111111] hover:underline"
                        >
                          View All →
                        </Link>
                      </div>

                      {activeCategoryDirectProducts.length === 0 ? (
                        <div className="rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] p-4 text-xs text-[#777777]">
                          Explore {activeCategory.name} specifications cleanly.
                        </div>
                      ) : (
                        <div className="max-h-[340px] space-y-1.5 overflow-y-auto pr-1">
                          {activeCategoryDirectProducts.map((prod) => {
                            const isHovered = hoveredProductId === prod.id;
                            return (
                              <Link
                                key={prod.id}
                                href={`/products/${prod.slug}`}
                                onMouseEnter={() => {
                                  setHoveredProductId(prod.id);
                                  setHoveredSubcategoryId(null);
                                }}
                                className={cn(
                                  "group flex items-center gap-2.5 rounded-xl border p-2 transition-all",
                                  isHovered
                                    ? "border-[#111111] bg-[#F7F7F5]"
                                    : "border-[#EAEAEA] bg-white hover:border-[#111111] hover:bg-[#F7F7F5]"
                                )}
                              >
                                <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-[#EAEAEA] bg-[#F7F7F5]">
                                  {prod.images[0] && (
                                    <Image
                                      src={prod.images[0]}
                                      alt={prod.name}
                                      fill
                                      sizes="36px"
                                      className="object-contain p-0.5"
                                    />
                                  )}
                                </div>
                                <div className="min-w-0 flex-1">
                                  <p className="truncate text-xs font-semibold text-[#111111] group-hover:underline">
                                    {prod.name}
                                  </p>
                                  <p className="font-mono text-[10px] text-[#777777]">
                                    {prod.brand?.name ? `${prod.brand.name} · ` : ""}
                                    {formatINR(prod.price)}
                                  </p>
                                </div>
                                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#999999] group-hover:text-[#111111]" />
                              </Link>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )
                )}
              </div>

              {/* COLUMN 3: Compact Dynamic Hover Preview Card */}
              <div className="col-span-4">
                {activeCategory && (
                  <div
                    key={hoveredSubcategory?.id ?? hoveredDirectProduct?.id ?? activeCategory.id}
                    className="flex h-full flex-col justify-between rounded-2xl border border-[#EAEAEA] bg-[#F7F7F5] p-4 transition-all duration-200"
                  >
                    <div className="space-y-3">
                      <div className="relative h-36 w-full overflow-hidden rounded-xl border border-[#EAEAEA] bg-white">
                        <Image
                          src={previewImage}
                          alt={previewTitle}
                          fill
                          sizes="300px"
                          className="object-contain p-3 transition-transform duration-300 hover:scale-105"
                        />
                        <span className="absolute left-2.5 top-2.5 rounded-full bg-[#F5B900] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#111111]">
                          {previewCount} {previewCount === 1 ? "Model" : "Models"}
                        </span>
                      </div>

                      <div>
                        <h4 className="line-clamp-1 text-sm font-bold text-[#111111]">
                          {previewTitle}
                        </h4>
                        {previewDescription && (
                          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#777777]">
                            {previewDescription}
                          </p>
                        )}
                      </div>

                      {/* When hovering a subcategory with Case A, show compact sample products inside it */}
                      {hoveredSubcategory && hoveredSubProducts.length > 0 && (
                        <div className="space-y-1 border-t border-[#EAEAEA] pt-2">
                          <p className="font-mono text-[9px] uppercase tracking-wider text-[#777777]">
                            Popular in {hoveredSubcategory.name}
                          </p>
                          {hoveredSubProducts.map((sp) => (
                            <Link
                              key={sp.id}
                              href={`/products/${sp.slug}`}
                              className="flex items-center justify-between gap-2 rounded-lg bg-white px-2 py-1 text-[11px] hover:bg-[#111111] hover:text-white transition"
                            >
                              <span className="truncate font-medium">{sp.name}</span>
                              <span className="shrink-0 font-mono font-bold">
                                {formatINR(sp.price)}
                              </span>
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>

                    <Link
                      href={previewHref}
                      className="mt-3 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-full bg-[#F5B900] px-4 text-xs font-bold text-[#111111] transition hover:bg-[#E0A800]"
                    >
                      <span className="truncate">{previewCta}</span>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* COMPACT 3-COLUMN BRANDS MEGA MENU */}
      {activeMenu === "brands" && brands.length > 0 && (
        <div className="hidden lg:block absolute inset-x-0 top-full z-50 border-b border-[#EAEAEA] bg-white/98 shadow-[0_18px_45px_rgba(17,17,17,0.10)]">
          <div className="mx-auto max-w-[1120px] px-6 py-4">
            <div className="grid grid-cols-12 gap-5">
              {/* COLUMN 1: Brands */}
              <div className="col-span-4 border-r border-[#EAEAEA] pr-4">
                <div className="mb-2 flex items-center justify-between px-1.5">
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#777777]">
                    Authorized Brands ({brands.length})
                  </p>
                  <Link
                    href="/brands"
                    className="text-[11px] font-semibold text-[#111111] hover:underline"
                  >
                    All Brands →
                  </Link>
                </div>

                <ul className="space-y-1.5">
                  {brands.map((brand) => {
                    const isSelected = activeBrand?.id === brand.id;
                    return (
                      <li key={brand.id}>
                        <Link
                          href={`/brands/${brand.slug}`}
                          onMouseEnter={() => setActiveBrandId(brand.id)}
                          className={cn(
                            "flex items-center justify-between rounded-xl border px-3 py-2 transition-all",
                            isSelected
                              ? "border-[#111111] bg-[#F7F7F5]"
                              : "border-transparent hover:bg-[#F7F7F5]"
                          )}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="relative h-8 w-8 shrink-0 overflow-hidden rounded-lg border border-[#EAEAEA] bg-white">
                              {(brand.logoUrl || brand.bannerUrl) && (
                                <Image
                                  src={brand.logoUrl || brand.bannerUrl || ""}
                                  alt={brand.name}
                                  fill
                                  sizes="32px"
                                  className="object-contain p-0.5"
                                />
                              )}
                            </div>
                            <div className="min-w-0">
                              <span className="font-mono text-[13px] font-bold text-[#111111]">
                                {brand.name}
                              </span>
                              <p className="truncate text-[10px] text-[#777777]">
                                {brand.origin || "Global OEM"}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <span className="rounded-full border border-[#EAEAEA] bg-white px-2 py-0.5 font-mono text-[10px] font-semibold text-[#111111]">
                              {brand.productCount ?? 0}
                            </span>
                            <ChevronRight className="h-3.5 w-3.5 text-[#777777]" />
                          </div>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* COLUMN 2: Real Categories & Products strictly belonging to Active Brand */}
              <div className="col-span-4 border-r border-[#EAEAEA] pr-4">
                {activeBrand && (
                  <div className="max-h-[340px] space-y-3 overflow-y-auto pr-1">
                    <div>
                      <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#777777]">
                        {activeBrand.name} Categories ({activeBrandCategories.length})
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {activeBrandCategories.map((cat) => (
                          <Link
                            key={cat.id}
                            href={`/categories/${cat.slug}`}
                            className="inline-flex items-center gap-1 rounded-full border border-[#EAEAEA] bg-[#F7F7F5] px-2.5 py-1 text-[11px] font-semibold text-[#111111] transition hover:border-[#111111] hover:bg-[#F5B900]"
                          >
                            <span>{cat.name}</span>
                            <span className="font-mono text-[9px] text-[#777777]">
                              ({cat.productCount ?? 0})
                            </span>
                          </Link>
                        ))}
                      </div>
                    </div>

                    <div>
                      <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#777777]">
                        {activeBrand.name} Instruments
                      </p>
                      <div className="mt-1.5 space-y-1.5">
                        {activeBrandProducts.map((prod) => (
                          <Link
                            key={prod.id}
                            href={`/products/${prod.slug}`}
                            className="group flex items-center gap-2.5 rounded-xl border border-[#EAEAEA] bg-white p-2 transition hover:border-[#111111] hover:bg-[#F7F7F5]"
                          >
                            <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-[#EAEAEA] bg-[#F7F7F5]">
                              {prod.images[0] && (
                                <Image
                                  src={prod.images[0]}
                                  alt={prod.name}
                                  fill
                                  sizes="36px"
                                  className="object-contain p-0.5"
                                />
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-xs font-semibold text-[#111111] group-hover:underline">
                                {prod.name}
                              </p>
                              <p className="font-mono text-[10px] text-[#777777]">
                                {formatINR(prod.price)}
                              </p>
                            </div>
                            <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#999999] group-hover:text-[#111111]" />
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* COLUMN 3: Dynamic Brand Featured Card */}
              <div className="col-span-4">
                {activeBrand && (
                  <div
                    key={activeBrand.id}
                    className="flex h-full flex-col justify-between rounded-2xl border border-[#EAEAEA] bg-[#F7F7F5] p-4 transition-all duration-200"
                  >
                    <div className="space-y-3">
                      <div className="relative h-36 w-full overflow-hidden rounded-xl border border-[#EAEAEA] bg-white">
                        <Image
                          src={
                            activeBrand.logoUrl ||
                            activeBrand.bannerUrl ||
                            activeBrandProducts[0]?.images[0] ||
                            "/images/hero-bench.jpg"
                          }
                          alt={activeBrand.name}
                          fill
                          sizes="300px"
                          className="object-contain p-4 transition-transform duration-300 hover:scale-105"
                        />
                        <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-[#111111] px-2.5 py-0.5 font-mono text-[10px] font-bold text-white">
                          <Award className="h-3 w-3 text-[#F5B900]" />
                          {activeBrand.name}
                        </span>
                      </div>

                      <div>
                        <h4 className="text-sm font-bold text-[#111111]">
                          {activeBrand.name} Instrumentation
                        </h4>
                        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#777777]">
                          {activeBrand.description}
                        </p>
                      </div>
                    </div>

                    <Link
                      href={`/brands/${activeBrand.slug}`}
                      className="mt-3 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-full bg-[#F5B900] px-4 text-xs font-bold text-[#111111] transition hover:bg-[#E0A800]"
                    >
                      <span>Explore {activeBrand.name}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div
            className="fixed inset-0 bg-[#111111]/40 backdrop-blur-[2px]"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 flex h-full w-full max-w-sm flex-col border-r border-[#EAEAEA] bg-white">
            <div className="flex items-center justify-between border-b border-[#EAEAEA] px-5 py-4">
              <Image
                src="/logo.png"
                alt="LOVOKIT"
                width={136}
                height={36}
                className="h-7 w-auto object-contain"
              />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#EAEAEA] text-[#111111]"
                aria-label="Close navigation menu"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-5 space-y-6">
              <div className="space-y-1">
                {[
                  { href: "/shop", label: "Shop All Products" },
                  { href: "/categories", label: "All Categories" },
                  { href: "/subcategories", label: "All Subcategories" },
                  { href: "/brands", label: "Our Brands" },
                  { href: "/solutions", label: "Industry Solutions" },
                  { href: "/about", label: "About Us" },
                  { href: "/contact", label: "Contact Us" },
                ].map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={cn(
                      "flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition",
                      pathname === link.href
                        ? "bg-[#F7F7F5] font-semibold text-[#111111]"
                        : "text-[#111111] hover:bg-[#F7F7F5]"
                    )}
                  >
                    <span>{link.label}</span>
                    <ChevronRight className="h-4 w-4 text-[#777777]" />
                  </Link>
                ))}
              </div>

              {categories.length > 0 && (
                <div>
                  <p className="mb-2 px-2 font-mono text-[11px] uppercase tracking-wider text-[#777777]">
                    Browse Categories ({categories.length})
                  </p>
                  <div className="space-y-1.5">
                    {categories.map((cat) => {
                      const hasSubs = (cat.subcategories?.length ?? 0) > 0;
                      const expanded = expandedMobileCat === cat.id;
                      return (
                        <div
                          key={cat.id}
                          className="overflow-hidden rounded-xl border border-[#EAEAEA] bg-white"
                        >
                          <div className="flex items-center justify-between px-3.5 py-2.5">
                            <Link
                              href={`/categories/${cat.slug}`}
                              className="flex items-center gap-2 text-sm font-medium text-[#111111]"
                            >
                              <span>{cat.name}</span>
                              <span className="font-mono text-[10px] text-[#777777]">
                                ({cat.productCount ?? 0})
                              </span>
                            </Link>
                            {hasSubs ? (
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedMobileCat(expanded ? null : cat.id)
                                }
                                className="p-1 text-[#777777]"
                                aria-label={`Toggle ${cat.name} subcategories`}
                              >
                                <ChevronDown
                                  className={cn(
                                    "h-4 w-4 transition-transform",
                                    expanded && "rotate-180"
                                  )}
                                />
                              </button>
                            ) : (
                              <Link
                                href={`/categories/${cat.slug}`}
                                className="p-1 text-[#777777]"
                                aria-label={`Explore ${cat.name}`}
                              >
                                <ChevronRight className="h-4 w-4" />
                              </Link>
                            )}
                          </div>
                          {hasSubs && expanded && (
                            <div className="space-y-1 border-t border-[#EAEAEA] bg-[#F7F7F5] px-3.5 py-2">
                              {cat.subcategories!.map((sub) => (
                                <Link
                                  key={sub.id}
                                  href={`/categories/${cat.slug}/${sub.slug}`}
                                  className="flex items-center justify-between py-1.5 text-xs text-[#777777] hover:text-[#111111]"
                                >
                                  <span>{sub.name}</span>
                                  <span className="font-mono text-[10px]">
                                    {sub.productCount ?? 0}
                                  </span>
                                </Link>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2.5 border-t border-[#EAEAEA] pt-2">
                <Link
                  href={customerUser ? "/account" : "/auth/signin"}
                  className="flex items-center justify-center gap-2 rounded-full border border-[#EAEAEA] py-2.5 text-xs font-semibold text-[#111111]"
                >
                  <User className="h-3.5 w-3.5" />
                  {customerUser ? "Account" : "Sign In"}
                </Link>
                <Link
                  href="/orders/track"
                  className="flex items-center justify-center gap-2 rounded-full bg-[#F5B900] py-2.5 text-xs font-semibold text-[#111111]"
                >
                  Track Order
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
