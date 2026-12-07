"use client";

import Image from "next/image";
import Link from "next/link";
import { Check, Eye, Heart, ShoppingBag } from "lucide-react";
import { useState } from "react";
import type { CatalogProduct } from "@/lib/types/catalog";
import { calculateDiscountPercent, cn, formatINR } from "@/lib/utils";
import { useCart } from "@/components/cart/CartProvider";
import { useWishlist } from "@/components/wishlist/WishlistProvider";
import { QuickViewModal } from "./QuickViewModal";

interface ProductCardProps {
  product: CatalogProduct;
  variant?: "default" | "horizontal" | "minimal";
  className?: string;
}

export function ProductCard({
  product,
  variant = "default",
  className,
}: ProductCardProps) {
  const { addItem } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const [justAdded, setJustAdded] = useState(false);
  const [quickViewOpen, setQuickViewOpen] = useState(false);

  const wishlisted = isWishlisted(product.id);
  const discount = calculateDiscountPercent(product.price, product.compareAtPrice);
  const primaryImage = product.images[0] ?? null;

  const badgeLabel =
    discount
      ? `-${discount}%`
      : product.badge ||
        (product.isBestSeller ? "Best Seller" : product.isNewArrival ? "New" : null);

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!product.price || !product.inStock) return;
    addItem(
      {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        modelNumber: product.modelNumber,
        brandName: product.brand?.name,
        imageUrl: primaryImage,
        price: product.price,
        gstRate: product.gstRate,
        inStock: product.inStock,
      },
      1
    );
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  };

  if (variant === "horizontal") {
    return (
      <>
        <article
          className={cn(
            "group grid grid-cols-12 items-center gap-4 rounded-2xl border border-[#EAEAEA] bg-white p-4 transition-all duration-200 hover:border-[#111111]/50 hover:shadow-[0_12px_30px_rgba(17,17,17,0.05)]",
            className
          )}
        >
          <div className="relative col-span-5 aspect-square overflow-hidden rounded-xl bg-[#F7F7F5]">
            <Link href={`/products/${product.slug}`} className="block h-full w-full">
              {primaryImage && (
                <Image
                  src={primaryImage}
                  alt={product.name}
                  fill
                  sizes="220px"
                  className="object-contain p-3 transition-transform duration-300 group-hover:scale-105"
                />
              )}
            </Link>
            {badgeLabel && (
              <span
                className={cn(
                  "pointer-events-none absolute left-2 top-2 rounded-full px-2 py-0.5 font-mono text-[10px] font-bold uppercase",
                  discount ? "bg-[#F5B900] text-[#111111]" : "bg-[#111111] text-white"
                )}
              >
                {badgeLabel}
              </span>
            )}
          </div>

          <div className="col-span-7 flex flex-col justify-between space-y-2">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#777777]">
                  {product.brand?.name} · {product.modelNumber}
                </span>
                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  className="text-[#777777] transition hover:text-[#111111]"
                  aria-label="Toggle wishlist"
                >
                  <Heart
                    className={cn("h-4 w-4", wishlisted && "fill-[#F5B900] text-[#111111]")}
                  />
                </button>
              </div>
              <Link href={`/products/${product.slug}`}>
                <h3 className="mt-1 line-clamp-2 text-sm font-semibold leading-snug text-[#111111] group-hover:underline">
                  {product.name}
                </h3>
              </Link>
              {product.shortDescription && (
                <p className="mt-1 line-clamp-2 text-xs text-[#777777]">
                  {product.shortDescription}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#EAEAEA]">
              <div>
                <div className="flex items-baseline gap-1.5">
                  <span className="font-mono text-base font-bold tabular-nums text-[#111111]">
                    {formatINR(product.price)}
                  </span>
                  {product.compareAtPrice &&
                    product.price &&
                    product.compareAtPrice > product.price && (
                      <span className="font-mono text-xs tabular-nums text-[#777777] line-through">
                        {formatINR(product.compareAtPrice)}
                      </span>
                    )}
                </div>
                <p className="text-[10px] font-medium text-emerald-700">
                  {product.inStock ? "In Stock" : "On Order"}
                </p>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setQuickViewOpen(true)}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-[#EAEAEA] text-[#111111] transition hover:border-[#111111] hover:bg-[#F7F7F5]"
                  aria-label={`Quick view ${product.name}`}
                  title="Quick View"
                >
                  <Eye className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleQuickAdd}
                  className={cn(
                    "inline-flex h-8 items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold transition",
                    justAdded
                      ? "bg-[#F5B900] text-[#111111]"
                      : "bg-[#111111] text-white hover:bg-[#F5B900] hover:text-[#111111]"
                  )}
                >
                  {justAdded ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      Added
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="h-3.5 w-3.5" />
                      Add
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </article>
        {quickViewOpen && (
          <QuickViewModal product={product} onClose={() => setQuickViewOpen(false)} />
        )}
      </>
    );
  }

  return (
    <>
      <article
        className={cn(
          "group flex flex-col rounded-2xl border border-[#EAEAEA] bg-white p-3.5 transition-all duration-200 hover:border-[#111111]/45 hover:shadow-[0_14px_34px_rgba(17,17,17,0.06)]",
          className
        )}
      >
        {/* Image Well */}
        <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-[#F7F7F5]">
          <Link
            href={`/products/${product.slug}`}
            className="block h-full w-full"
            aria-label={product.name}
          >
            {primaryImage ? (
              <Image
                src={primaryImage}
                alt={product.name}
                fill
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                className="object-contain p-5 transition-transform duration-300 group-hover:scale-[1.04]"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center font-mono text-xs uppercase tracking-widest text-[#777777]">
                {product.modelNumber || "LOVOKIT"}
              </div>
            )}
          </Link>

          {badgeLabel && (
            <span
              className={cn(
                "pointer-events-none absolute left-2.5 top-2.5 rounded-full px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wide",
                discount ? "bg-[#F5B900] text-[#111111]" : "bg-[#111111] text-white"
              )}
            >
              {badgeLabel}
            </span>
          )}

          <div className="absolute right-2.5 top-2.5 flex flex-col gap-1.5">
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                toggleWishlist(product.id);
              }}
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-full border bg-white/95 transition",
                wishlisted
                  ? "border-[#111111] text-[#111111]"
                  : "border-[#EAEAEA] text-[#777777] hover:border-[#111111] hover:text-[#111111]"
              )}
              aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
              title="Wishlist"
            >
              <Heart className={cn("h-4 w-4", wishlisted && "fill-[#F5B900] text-[#111111]")} />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setQuickViewOpen(true);
              }}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#EAEAEA] bg-white/95 text-[#777777] opacity-90 transition hover:border-[#111111] hover:text-[#111111] lg:opacity-0 lg:group-hover:opacity-100"
              aria-label={`Quick view ${product.name}`}
              title="Quick View"
            >
              <Eye className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Info */}
        <div className="mt-3.5 flex flex-1 flex-col justify-between px-0.5">
          <div>
            <div className="flex items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-wider text-[#777777]">
              <span className="truncate font-semibold text-[#111111]/80">
                {product.brand?.name || product.category?.name || "Industrial"}
              </span>
              {product.modelNumber && (
                <span className="shrink-0 text-[#777777]">{product.modelNumber}</span>
              )}
            </div>

            <Link href={`/products/${product.slug}`} className="mt-1.5 block">
              <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-[#111111] transition-colors group-hover:text-[#777777]">
                {product.name}
              </h3>
            </Link>

            {variant !== "minimal" && product.shortDescription && (
              <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#777777]">
                {product.shortDescription}
              </p>
            )}
          </div>

          <div className="mt-4 flex items-end justify-between gap-2 border-t border-[#EAEAEA]/80 pt-3">
            <div>
              <div className="flex items-baseline gap-2">
                <span className="font-mono text-base font-bold tabular-nums text-[#111111]">
                  {formatINR(product.price)}
                </span>
                {product.compareAtPrice &&
                  product.price &&
                  product.compareAtPrice > product.price && (
                    <span className="font-mono text-xs tabular-nums text-[#777777] line-through">
                      {formatINR(product.compareAtPrice)}
                    </span>
                  )}
              </div>
              <p className="mt-0.5 flex items-center gap-1.5 text-[11px]">
                <span
                  className={cn(
                    "h-1.5 w-1.5 rounded-full",
                    product.inStock ? "bg-emerald-600" : "bg-amber-500"
                  )}
                />
                <span className={product.inStock ? "text-[#777777]" : "text-amber-700"}>
                  {product.inStock ? "In Stock · GST" : "On Order"}
                </span>
              </p>
            </div>

            {product.inStock && product.price ? (
              <button
                type="button"
                onClick={handleQuickAdd}
                className={cn(
                  "inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-full px-3.5 text-xs font-semibold transition",
                  justAdded
                    ? "bg-[#F5B900] text-[#111111]"
                    : "bg-[#111111] text-white hover:bg-[#F5B900] hover:text-[#111111]"
                )}
                aria-label={`Add ${product.name} to cart`}
              >
                {justAdded ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    <span>Added</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="h-3.5 w-3.5" />
                    <span>Add</span>
                  </>
                )}
              </button>
            ) : (
              <Link
                href={`/products/${product.slug}`}
                className="rounded-full border border-[#EAEAEA] bg-[#F7F7F5] px-3 py-1.5 text-[11px] font-semibold text-[#111111] transition hover:border-[#111111]"
              >
                Enquire
              </Link>
            )}
          </div>
        </div>
      </article>

      {quickViewOpen && (
        <QuickViewModal product={product} onClose={() => setQuickViewOpen(false)} />
      )}
    </>
  );
}
