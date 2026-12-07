"use client";

import React, { useEffect, useRef, useState } from "react";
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
import { useCart } from "@/components/cart/CartProvider";
import { useWishlist } from "@/components/wishlist/WishlistProvider";
import { cn, formatINR } from "@/lib/utils";

interface SiteHeaderProps {
  categories: CatalogCategory[];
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
  brands,
  products = [],
}: SiteHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { totalItems, openCart } = useCart();
  const { count: wishlistCount } = useWishlist();

  const [activeMenu, setActiveMenu] = useState<ActiveMenu>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeCategoryId, setActiveCategoryId] = useState<string | null>(
    categories[0]?.id ?? null
  );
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
  const activeBrand =
    brands.find((b) => b.id === activeBrandId) ?? brands[0] ?? null;

  const activeBrandProducts = activeBrand
    ? products.filter((p) => p.brand?.id === activeBrand.id).slice(0, 3)
    : [];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      router.push("/shop");
      return;
    }
    router.push(`/search?q=${encodeURIComponent(trimmed)}`);
  };

  return (
    <header
      ref={headerRef}
      onMouseLeave={() => setActiveMenu(null)}
      className="sticky top-0 z-40 border-b border-[#EAEAEA] bg-white/95 backdrop-blur-md"
    >
      {/* Top Main Bar */}
      <div className="container-shell flex h-16 lg:h-[72px] items-center justify-between gap-4">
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
              className="h-11 w-full rounded-full border border-[#EAEAEA] bg-[#F7F7F5] pl-11 pr-24 text-sm text-[#111111] placeholder:text-[#777777] transition focus:border-[#111111] focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              className="absolute right-1.5 h-8 rounded-full bg-[#111111] px-4 text-xs font-semibold text-white transition hover:bg-[#F5B900] hover:text-[#111111]"
            >
              Search
            </button>
          </div>
        </form>

        {/* Utility Icons */}
        <div className="flex items-center gap-1.5 sm:gap-2.5">
          <Link
            href="/account"
            className="inline-flex h-10 items-center gap-2 rounded-full border border-[#EAEAEA] px-3 sm:px-3.5 text-xs font-medium text-[#111111] transition hover:border-[#111111] hover:bg-[#F7F7F5]"
            aria-label="Customer Account"
          >
            <User className="h-4 w-4" />
            <span className="hidden xl:inline">Account</span>
          </Link>

          <Link
            href="/wishlist"
            className="relative inline-flex h-10 w-10 sm:w-auto items-center justify-center gap-2 rounded-full border border-[#EAEAEA] sm:px-3.5 text-xs font-medium text-[#111111] transition hover:border-[#111111] hover:bg-[#F7F7F5]"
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
            className="relative inline-flex h-10 items-center gap-2 rounded-full bg-[#111111] px-3.5 sm:px-4 text-xs font-semibold text-white transition hover:bg-[#262626]"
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
        <div className="container-shell flex h-12 items-center justify-between">
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() =>
                setActiveMenu((prev) => (prev === "categories" ? null : "categories"))
              }
              onMouseEnter={() => setActiveMenu("categories")}
              className={cn(
                "inline-flex h-8 items-center gap-2 rounded-full px-3.5 text-xs font-semibold transition",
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
                  "relative py-3 text-sm font-medium transition-colors",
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
                  "relative inline-flex items-center gap-1 py-3 text-sm font-medium transition-colors",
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
                  "relative inline-flex items-center gap-1 py-3 text-sm font-medium transition-colors",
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
                      "relative py-3 text-sm font-medium transition-colors",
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

      {/* DYNAMIC 3-SECTION CATEGORIES MEGA MENU */}
      {activeMenu === "categories" && categories.length > 0 && (
        <div className="hidden lg:block absolute inset-x-0 top-full border-b border-[#EAEAEA] bg-white shadow-[0_24px_60px_rgba(17,17,17,0.10)]">
          <div className="container-shell py-7">
            <div className="grid grid-cols-12 gap-7">
              {/* LEFT: Main Categories with Thumbnails */}
              <div className="col-span-4 border-r border-[#EAEAEA] pr-5">
                <div className="mb-3 flex items-center justify-between px-2">
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#777777]">
                    Equipment Categories
                  </p>
                  <Link
                    href="/categories"
                    className="text-xs font-semibold text-[#111111] hover:underline"
                  >
                    View All →
                  </Link>
                </div>

                <ul className="space-y-1.5">
                  {categories.map((category) => {
                    const isSelected = activeCategory?.id === category.id;
                    return (
                      <li key={category.id}>
                        <Link
                          href={`/categories/${category.slug}`}
                          onMouseEnter={() => setActiveCategoryId(category.id)}
                          className={cn(
                            "flex items-center justify-between rounded-2xl border px-3 py-2.5 transition-all",
                            isSelected
                              ? "border-[#111111] bg-[#F7F7F5] shadow-xs"
                              : "border-transparent hover:bg-[#F7F7F5]"
                          )}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-xl border border-[#EAEAEA] bg-white">
                              {category.imageUrl && (
                                <Image
                                  src={category.imageUrl}
                                  alt={category.name}
                                  fill
                                  sizes="40px"
                                  className="object-contain p-1"
                                />
                              )}
                            </div>
                            <div className="min-w-0">
                              <p
                                className={cn(
                                  "truncate text-sm",
                                  isSelected
                                    ? "font-bold text-[#111111]"
                                    : "font-medium text-[#111111]"
                                )}
                              >
                                {category.name}
                              </p>
                              <p className="font-mono text-[10px] text-[#777777]">
                                {category.productCount ?? 0} instruments
                              </p>
                            </div>
                          </div>
                          <ChevronRight
                            className={cn(
                              "h-4 w-4 shrink-0 transition-transform",
                              isSelected
                                ? "translate-x-0.5 text-[#111111]"
                                : "text-[#777777]"
                            )}
                          />
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* MIDDLE: Subcategories of Hovered Category */}
              <div className="col-span-4 border-r border-[#EAEAEA] pr-5">
                {activeCategory && (
                  <div>
                    <div className="mb-3 flex items-center justify-between">
                      <div>
                        <p className="font-mono text-[11px] uppercase tracking-wider text-[#777777]">
                          Subcategories in
                        </p>
                        <h3 className="text-base font-bold text-[#111111]">
                          {activeCategory.name}
                        </h3>
                      </div>
                      <Link
                        href="/subcategories"
                        className="text-xs font-semibold text-[#777777] hover:text-[#111111]"
                      >
                        All Subcategories
                      </Link>
                    </div>

                    <div className="space-y-2">
                      {(activeCategory.subcategories ?? []).map((sub) => (
                        <Link
                          key={sub.id}
                          href={`/categories/${activeCategory.slug}/${sub.slug}`}
                          className="group flex items-start gap-3 rounded-2xl border border-[#EAEAEA] bg-white p-3 transition hover:border-[#111111] hover:bg-[#F7F7F5]"
                        >
                          <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-[#EAEAEA] bg-[#F7F7F5]">
                            {sub.imageUrl && (
                              <Image
                                src={sub.imageUrl}
                                alt={sub.name}
                                fill
                                sizes="48px"
                                className="object-contain p-1"
                              />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <p className="truncate text-sm font-semibold text-[#111111] group-hover:underline">
                                {sub.name}
                              </p>
                              <span className="rounded-full bg-[#F7F7F5] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#111111]">
                                {sub.productCount ?? 0}
                              </span>
                            </div>
                            {sub.description && (
                              <p className="mt-0.5 line-clamp-1 text-xs text-[#777777]">
                                {sub.description}
                              </p>
                            )}
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* RIGHT: Dynamic Category Promotional Card (Image changes smoothly on hover!) */}
              <div className="col-span-4">
                {activeCategory && (
                  <div
                    key={activeCategory.id}
                    className="flex h-full flex-col justify-between rounded-3xl border border-[#EAEAEA] bg-[#F7F7F5] p-5 transition-all duration-300"
                  >
                    <div>
                      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-[#EAEAEA] bg-white">
                        {activeCategory.imageUrl && (
                          <Image
                            src={activeCategory.imageUrl}
                            alt={activeCategory.name}
                            fill
                            sizes="360px"
                            className="object-contain p-4 transition-transform duration-500 hover:scale-105"
                          />
                        )}
                        <span className="absolute left-3 top-3 rounded-full bg-[#F5B900] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#111111]">
                          {activeCategory.productCount ?? 0} Models
                        </span>
                      </div>

                      <h4 className="mt-4 text-lg font-bold text-[#111111]">
                        {activeCategory.name}
                      </h4>
                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#777777]">
                        {activeCategory.description}
                      </p>
                    </div>

                    <Link
                      href={`/categories/${activeCategory.slug}`}
                      className="mt-4 inline-flex h-10 w-full items-center justify-center gap-2 rounded-full bg-[#F5B900] px-5 text-xs font-semibold text-[#111111] transition hover:bg-[#E0A800]"
                    >
                      Explore {activeCategory.name}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* DYNAMIC 3-SECTION BRANDS MEGA MENU */}
      {activeMenu === "brands" && brands.length > 0 && (
        <div className="hidden lg:block absolute inset-x-0 top-full border-b border-[#EAEAEA] bg-white shadow-[0_24px_60px_rgba(17,17,17,0.10)]">
          <div className="container-shell py-7">
            <div className="grid grid-cols-12 gap-7">
              {/* LEFT: Authorized Brands List */}
              <div className="col-span-4 border-r border-[#EAEAEA] pr-5">
                <div className="mb-3 flex items-center justify-between px-2">
                  <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#777777]">
                    Authorized OEM Partners
                  </p>
                  <Link
                    href="/brands"
                    className="text-xs font-semibold text-[#111111] hover:underline"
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
                            "flex items-center justify-between rounded-2xl border px-4 py-3 transition-all",
                            isSelected
                              ? "border-[#111111] bg-[#F7F7F5] shadow-xs"
                              : "border-transparent hover:bg-[#F7F7F5]"
                          )}
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-sm font-bold text-[#111111]">
                                {brand.name}
                              </span>
                              {isSelected && (
                                <span className="h-1.5 w-1.5 rounded-full bg-[#F5B900]" />
                              )}
                            </div>
                            <p className="mt-0.5 truncate text-[11px] text-[#777777]">
                              {brand.origin}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="rounded-full border border-[#EAEAEA] bg-white px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#111111]">
                              {brand.productCount ?? 0}
                            </span>
                            <ChevronRight className="h-4 w-4 text-[#777777]" />
                          </div>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* MIDDLE: Brand Overview + Featured Instruments for Hovered Brand */}
              <div className="col-span-4 border-r border-[#EAEAEA] pr-5">
                {activeBrand && (
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-wider text-[#777777]">
                      Featured from {activeBrand.name}
                    </p>
                    <h3 className="mt-1 text-sm font-semibold text-[#111111]">
                      {activeBrand.tagline}
                    </h3>

                    <div className="mt-4 space-y-2.5">
                      {activeBrandProducts.map((prod) => (
                        <Link
                          key={prod.id}
                          href={`/products/${prod.slug}`}
                          className="group flex items-center gap-3 rounded-2xl border border-[#EAEAEA] bg-white p-2.5 transition hover:border-[#111111] hover:bg-[#F7F7F5]"
                        >
                          <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-[#EAEAEA] bg-[#F7F7F5]">
                            {prod.images[0] && (
                              <Image
                                src={prod.images[0]}
                                alt={prod.name}
                                fill
                                sizes="56px"
                                className="object-contain p-1.5"
                              />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="font-mono text-[10px] font-semibold text-[#777777]">
                              {prod.modelNumber}
                            </p>
                            <p className="truncate text-xs font-semibold text-[#111111] group-hover:underline">
                              {prod.name}
                            </p>
                            <p className="mt-0.5 font-mono text-xs font-bold text-[#111111]">
                              {formatINR(prod.price)}
                            </p>
                          </div>
                          <ArrowUpRight className="h-4 w-4 shrink-0 text-[#777777] group-hover:text-[#111111]" />
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* RIGHT: Dynamic Brand Promotional Showcase */}
              <div className="col-span-4">
                {activeBrand && (
                  <div
                    key={activeBrand.id}
                    className="flex h-full flex-col justify-between rounded-3xl border border-[#EAEAEA] bg-[#F7F7F5] p-5 transition-all duration-300"
                  >
                    <div>
                      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-[#EAEAEA] bg-white">
                        {(activeBrand.bannerUrl || activeBrandProducts[0]?.images[0]) && (
                          <Image
                            src={
                              activeBrand.bannerUrl ||
                              activeBrandProducts[0]?.images[0] ||
                              "/images/hero-bench.jpg"
                            }
                            alt={activeBrand.name}
                            fill
                            sizes="360px"
                            className="object-contain p-4 transition-transform duration-500 hover:scale-105"
                          />
                        )}
                        <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-[#111111] px-2.5 py-0.5 font-mono text-[10px] font-bold text-white">
                          <Award className="h-3 w-3 text-[#F5B900]" />
                          {activeBrand.name}
                        </span>
                      </div>

                      <h4 className="mt-4 text-lg font-bold text-[#111111]">
                        {activeBrand.name} Instrumentation
                      </h4>
                      <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-[#777777]">
                        {activeBrand.description}
                      </p>
                    </div>

                    <Link
                      href={`/brands/${activeBrand.slug}`}
                      className="mt-4 inline-flex h-10 w-full items-center justify-center gap-2 rounded-full bg-[#F5B900] px-5 text-xs font-semibold text-[#111111] transition hover:bg-[#E0A800]"
                    >
                      Explore {activeBrand.name}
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
          <div className="relative z-10 flex h-full w-full max-w-sm flex-col bg-white border-r border-[#EAEAEA]">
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
                        ? "bg-[#F7F7F5] text-[#111111] font-semibold"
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
                    Browse Categories
                  </p>
                  <div className="space-y-1.5">
                    {categories.map((cat) => {
                      const hasSubs = (cat.subcategories?.length ?? 0) > 0;
                      const expanded = expandedMobileCat === cat.id;
                      return (
                        <div
                          key={cat.id}
                          className="rounded-xl border border-[#EAEAEA] bg-white overflow-hidden"
                        >
                          <div className="flex items-center justify-between px-3.5 py-2.5">
                            <Link
                              href={`/categories/${cat.slug}`}
                              className="text-sm font-medium text-[#111111]"
                            >
                              {cat.name}
                            </Link>
                            {hasSubs && (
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
                            )}
                          </div>
                          {hasSubs && expanded && (
                            <div className="border-t border-[#EAEAEA] bg-[#F7F7F5] px-3.5 py-2 space-y-1">
                              {cat.subcategories!.map((sub) => (
                                <Link
                                  key={sub.id}
                                  href={`/categories/${cat.slug}/${sub.slug}`}
                                  className="block py-1.5 text-xs text-[#777777] hover:text-[#111111]"
                                >
                                  {sub.name}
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

              <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-[#EAEAEA]">
                <Link
                  href="/account"
                  className="flex items-center justify-center gap-2 rounded-full border border-[#EAEAEA] py-2.5 text-xs font-semibold text-[#111111]"
                >
                  <User className="h-3.5 w-3.5" />
                  Account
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
