"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Heart, Minus, Plus, ShieldCheck, ShoppingBag, X } from "lucide-react";
import type { CatalogProduct } from "@/lib/types/catalog";
import { calculateDiscountPercent, cn, formatINR } from "@/lib/utils";
import { useCart } from "@/components/cart/CartProvider";
import { useWishlist } from "@/components/wishlist/WishlistProvider";

interface QuickViewModalProps {
  product: CatalogProduct | null;
  onClose: () => void;
}

export function QuickViewModal({ product, onClose }: QuickViewModalProps) {
  const { addItem } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const [qty, setQty] = useState(1);
  const [activeImage, setActiveImage] = useState(0);

  if (!product) return null;

  const discount = calculateDiscountPercent(product.price, product.compareAtPrice);
  const wishlisted = isWishlisted(product.id);
  const imgSrc = product.images[activeImage] ?? product.images[0] ?? null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Quick view ${product.name}`}
    >
      <div
        className="fixed inset-0 bg-[#111111]/45 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <div className="relative z-10 grid w-full max-w-4xl grid-cols-1 overflow-hidden rounded-3xl border border-[#EAEAEA] bg-white shadow-2xl md:grid-cols-12">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-[#EAEAEA] bg-white text-[#111111] transition hover:bg-[#F7F7F5]"
          aria-label="Close quick view"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Left Image Gallery */}
        <div className="flex flex-col justify-between bg-[#F7F7F5] p-6 md:col-span-6">
          <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-white border border-[#EAEAEA]">
            {imgSrc ? (
              <Image
                src={imgSrc}
                alt={product.name}
                fill
                sizes="(max-width: 768px) 90vw, 420px"
                className="object-contain p-6"
              />
            ) : (
              <div className="flex h-full items-center justify-center font-mono text-xs text-[#777777]">
                {product.modelNumber || "LOVOKIT"}
              </div>
            )}
          </div>

          {product.images.length > 1 && (
            <div className="mt-3 flex items-center gap-2 overflow-x-auto">
              {product.images.map((img, i) => (
                <button
                  key={`${img}-${i}`}
                  type="button"
                  onClick={() => setActiveImage(i)}
                  className={cn(
                    "relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border bg-white p-1 transition",
                    activeImage === i
                      ? "border-[#111111] ring-2 ring-[#F5B900]"
                      : "border-[#EAEAEA] opacity-75 hover:opacity-100"
                  )}
                >
                  <Image src={img} alt="" fill sizes="56px" className="object-contain p-1" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Details */}
        <div className="flex flex-col justify-between p-6 sm:p-8 md:col-span-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 pr-8">
              {product.brand?.name && (
                <span className="rounded-full bg-[#111111] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-white">
                  {product.brand.name}
                </span>
              )}
              {product.modelNumber && (
                <span className="rounded-full border border-[#EAEAEA] bg-[#F7F7F5] px-2.5 py-0.5 font-mono text-[10px] font-medium text-[#111111]">
                  Model: {product.modelNumber}
                </span>
              )}
            </div>

            <h3 className="mt-3 text-xl font-bold leading-snug text-[#111111]">
              {product.name}
            </h3>

            <div className="mt-3 flex flex-wrap items-baseline gap-2.5">
              <span className="font-mono text-2xl font-bold tabular-nums text-[#111111]">
                {formatINR(product.price)}
              </span>
              {product.compareAtPrice &&
                product.price &&
                product.compareAtPrice > product.price && (
                  <span className="font-mono text-sm tabular-nums text-[#777777] line-through">
                    {formatINR(product.compareAtPrice)}
                  </span>
                )}
              {discount && (
                <span className="rounded-full bg-[#F5B900] px-2.5 py-0.5 font-mono text-xs font-bold text-[#111111]">
                  Save {discount}%
                </span>
              )}
            </div>
            <p className="mt-1 text-xs text-[#777777]">
              + {product.gstRate ?? 18}% GST invoice ·{" "}
              <span className={product.inStock ? "font-medium text-emerald-700" : "text-amber-700"}>
                {product.inStock ? "In Stock & Ready to Dispatch" : "Available on Order"}
              </span>
            </p>

            {product.shortDescription && (
              <p className="mt-4 text-sm leading-relaxed text-[#777777]">
                {product.shortDescription}
              </p>
            )}

            {product.specifications && product.specifications.length > 0 && (
              <div className="mt-4 grid grid-cols-2 gap-2">
                {product.specifications.slice(0, 4).map((spec) => (
                  <div
                    key={spec.label}
                    className="rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-3 py-2"
                  >
                    <p className="text-[10px] font-medium uppercase tracking-wide text-[#777777]">
                      {spec.label}
                    </p>
                    <p className="mt-0.5 truncate font-mono text-xs font-semibold text-[#111111]">
                      {spec.value}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mt-6 space-y-3 border-t border-[#EAEAEA] pt-5">
            <div className="flex items-center gap-2.5">
              <div className="inline-flex h-11 items-center rounded-full border border-[#EAEAEA] bg-[#F7F7F5] px-1">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="flex h-9 w-9 items-center justify-center rounded-full text-[#111111] hover:bg-white"
                  aria-label="Decrease quantity"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-8 text-center font-mono text-sm font-semibold text-[#111111]">
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() => setQty((q) => q + 1)}
                  className="flex h-9 w-9 items-center justify-center rounded-full text-[#111111] hover:bg-white"
                  aria-label="Increase quantity"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              <button
                type="button"
                disabled={!product.price || !product.inStock}
                onClick={() => {
                  if (!product.price) return;
                  addItem(
                    {
                      productId: product.id,
                      slug: product.slug,
                      name: product.name,
                      modelNumber: product.modelNumber,
                      brandName: product.brand?.name,
                      imageUrl: product.images[0] ?? null,
                      price: product.price,
                      gstRate: product.gstRate,
                      inStock: product.inStock,
                    },
                    qty
                  );
                  onClose();
                }}
                className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-[#F5B900] px-5 text-sm font-semibold text-[#111111] transition hover:bg-[#E0A800] disabled:opacity-50"
              >
                <ShoppingBag className="h-4 w-4" />
                Add to Cart
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#EAEAEA] bg-white text-[#111111] transition hover:border-[#111111]"
                aria-label="Toggle wishlist"
              >
                <Heart
                  className={cn(
                    "h-4 w-4",
                    wishlisted && "fill-[#F5B900] text-[#111111]"
                  )}
                />
              </button>
            </div>

            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 text-[#777777]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#111111]" />
                {product.warranty || "OEM Warranty Included"}
              </span>
              <Link
                href={`/products/${product.slug}`}
                onClick={onClose}
                className="inline-flex items-center gap-1 font-semibold text-[#111111] hover:underline"
              >
                Full Specifications
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
