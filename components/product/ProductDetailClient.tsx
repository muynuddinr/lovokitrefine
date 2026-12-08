"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  Download,
  FileText,
  Heart,
  MessageSquare,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  X,
  ZoomIn,
  Zap,
} from "lucide-react";
import type { CatalogProduct } from "@/lib/types/catalog";
import { calculateDiscountPercent, cn, formatINR } from "@/lib/utils";
import { useCustomerAuth } from "@/components/auth/CustomerAuthProvider";
import { useCart } from "@/components/cart/CartProvider";
import { useWishlist } from "@/components/wishlist/WishlistProvider";

interface ProductDetailClientProps {
  product: CatalogProduct;
}

type TabKey =
  | "overview"
  | "specifications"
  | "applications"
  | "downloads"
  | "reviews";

interface LiveProductReview {
  id: string;
  full_name: string;
  rating: number;
  message: string;
  created_at: string;
  replies?: { id: string; reply: string; created_at: string }[];
}

export function ProductDetailClient({ product }: ProductDetailClientProps) {
  const router = useRouter();
  const { user } = useCustomerAuth();
  const { addItem } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();

  const [activeImage, setActiveImage] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<TabKey>("specifications");

  const [reviews, setReviews] = useState<LiveProductReview[]>([]);
  const [revNameDraft, setRevNameDraft] = useState<string | null>(null);
  const [revEmailDraft, setRevEmailDraft] = useState<string | null>(null);
  const [revRating, setRevRating] = useState(5);
  const [revMessage, setRevMessage] = useState("");
  const [revBusy, setRevBusy] = useState(false);
  const [revNotice, setRevNotice] = useState("");
  const [revError, setRevError] = useState("");

  useEffect(() => {
    let active = true;
    fetch(`/api/reviews?productId=${encodeURIComponent(product.id)}`, {
      cache: "no-store",
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { reviews?: LiveProductReview[] } | null) => {
        if (active && Array.isArray(d?.reviews)) setReviews(d.reviews);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [product.id]);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (revBusy) return;
    setRevBusy(true);
    setRevError("");
    setRevNotice("");
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product.id,
          name: (revNameDraft ?? user?.full_name ?? "").trim(),
          email: (revEmailDraft ?? user?.email ?? "").trim(),
          rating: revRating,
          message: revMessage.trim(),
        }),
      });
      const data = (await res.json()) as { error?: string; message?: string };
      if (!res.ok) {
        setRevError(data.error || "Could not submit review.");
      } else {
        setRevMessage("");
        setRevNotice(
          data.message || "Review submitted and queued for moderation."
        );
      }
    } catch {
      setRevError("Network error submitting review.");
    } finally {
      setRevBusy(false);
    }
  };

  const wishlisted = isWishlisted(product.id);
  const discount = calculateDiscountPercent(product.price, product.compareAtPrice);
  const currentImg = product.images[activeImage] ?? product.images[0] ?? null;

  const groupedSpecs = useMemo(() => {
    const map = new Map<string, { label: string; value: string }[]>();
    (product.specifications ?? []).forEach((spec) => {
      const groupName = spec.group || "Technical Parameters";
      const list = map.get(groupName) ?? [];
      list.push({ label: spec.label, value: spec.value });
      map.set(groupName, list);
    });
    return Array.from(map.entries());
  }, [product.specifications]);

  const handleAddToCart = () => {
    if (!product.price || !product.inStock) return;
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
      quantity
    );
  };

  const handleBuyNow = () => {
    if (!product.price || !product.inStock) return;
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
      quantity
    );
    router.push("/checkout");
  };

  return (
    <div>
      {/* Velora-inspired 2-Column Hero Detail Section */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Left: Thumbnail Rail + Large Gallery */}
        <div className="lg:col-span-6">
          <div className="flex flex-col-reverse gap-3 sm:flex-row">
            {product.images.length > 1 && (
              <div className="flex gap-2.5 overflow-x-auto sm:flex-col sm:w-20 shrink-0">
                {product.images.map((img, i) => (
                  <button
                    key={`${img}-${i}`}
                    type="button"
                    onClick={() => setActiveImage(i)}
                    className={cn(
                      "relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border bg-[#F7F7F5] transition",
                      activeImage === i
                        ? "border-[#111111] ring-2 ring-[#F5B900]"
                        : "border-[#EAEAEA] opacity-75 hover:opacity-100"
                    )}
                    aria-label={`View image ${i + 1}`}
                  >
                    <Image
                      src={img}
                      alt={`${product.name} thumbnail ${i + 1}`}
                      fill
                      sizes="80px"
                      className="object-contain p-2"
                    />
                  </button>
                ))}
              </div>
            )}

            <div className="relative aspect-square flex-1 overflow-hidden rounded-3xl border border-[#EAEAEA] bg-[#F7F7F5]">
              {currentImg && (
                <Image
                  src={currentImg}
                  alt={product.name}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 560px"
                  className="object-contain p-8 transition-transform duration-300 hover:scale-[1.03]"
                />
              )}
              {discount && (
                <span className="absolute left-4 top-4 rounded-full bg-[#F5B900] px-3 py-1 font-mono text-xs font-bold text-[#111111]">
                  Save {discount}%
                </span>
              )}
              <button
                type="button"
                onClick={() => setZoomOpen(true)}
                className="absolute bottom-4 right-4 flex h-10 w-10 items-center justify-center rounded-full border border-[#EAEAEA] bg-white text-[#111111] shadow-sm transition hover:border-[#111111]"
                aria-label="Zoom product image"
              >
                <ZoomIn className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Right: Structured Product Info & Purchase Actions */}
        <div className="lg:col-span-6 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              {product.brand && (
                <Link
                  href={`/brands/${product.brand.slug}`}
                  className="rounded-full bg-[#111111] px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-white transition hover:bg-[#F5B900] hover:text-[#111111]"
                >
                  {product.brand.name}
                </Link>
              )}
              {product.modelNumber && (
                <span className="rounded-full border border-[#EAEAEA] bg-[#F7F7F5] px-3 py-1 font-mono text-[11px] font-semibold text-[#111111]">
                  Model: {product.modelNumber}
                </span>
              )}
              {product.sku && (
                <span className="font-mono text-[11px] text-[#777777]">
                  SKU: {product.sku}
                </span>
              )}
            </div>

            <h1 className="mt-4 text-2xl font-bold tracking-tight text-[#111111] sm:text-3xl lg:text-[34px] lg:leading-[1.15]">
              {product.name}
            </h1>

            {product.shortDescription && (
              <p className="mt-3 text-sm leading-relaxed text-[#777777] sm:text-base">
                {product.shortDescription}
              </p>
            )}

            {/* Price & GST Block */}
            <div className="mt-6 rounded-2xl border border-[#EAEAEA] bg-[#F7F7F5] p-5">
              <div className="flex flex-wrap items-baseline gap-3">
                <span className="font-mono text-3xl font-bold tabular-nums text-[#111111]">
                  {formatINR(product.price)}
                </span>
                {product.compareAtPrice &&
                  product.price &&
                  product.compareAtPrice > product.price && (
                    <span className="font-mono text-base tabular-nums text-[#777777] line-through">
                      {formatINR(product.compareAtPrice)}
                    </span>
                  )}
                <span className="font-mono text-xs text-[#777777]">
                  + {product.gstRate ?? 18}% GST (Tax Invoice Provided)
                </span>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-4 text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#111111]">
                  <span
                    className={cn(
                      "h-2 w-2 rounded-full",
                      product.inStock ? "bg-emerald-600" : "bg-amber-500"
                    )}
                  />
                  {product.inStock
                    ? `In Stock (${product.stockQuantity ?? "Available"} units)`
                    : "Available on Order"}
                </span>
                <span className="text-[#777777]">
                  {product.leadTime || "Dispatches in 24–48 hrs"}
                </span>
              </div>
            </div>

            {/* Quick Spec Highlights */}
            {product.specifications && product.specifications.length > 0 && (
              <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {product.specifications.slice(0, 3).map((spec) => (
                  <div
                    key={spec.label}
                    className="rounded-xl border border-[#EAEAEA] bg-white px-3.5 py-2.5"
                  >
                    <p className="text-[10px] font-medium uppercase tracking-wider text-[#777777]">
                      {spec.label}
                    </p>
                    <p className="mt-0.5 truncate font-mono text-xs font-semibold text-[#111111]">
                      {spec.value}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {/* Quantity & CTA Buttons */}
            <div className="mt-6 space-y-3">
              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex h-12 items-center rounded-full border border-[#EAEAEA] bg-[#F7F7F5] px-1.5">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="flex h-9 w-9 items-center justify-center rounded-full text-[#111111] transition hover:bg-white"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-10 text-center font-mono text-sm font-bold text-[#111111]">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    className="flex h-9 w-9 items-center justify-center rounded-full text-[#111111] transition hover:bg-white"
                    aria-label="Increase quantity"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={!product.price || !product.inStock}
                  onClick={handleAddToCart}
                  className="inline-flex h-12 flex-1 min-w-[160px] items-center justify-center gap-2 rounded-full bg-[#F5B900] px-6 text-sm font-semibold text-[#111111] transition hover:bg-[#E0A800] disabled:opacity-50"
                >
                  <ShoppingBag className="h-4 w-4" />
                  Add to Cart
                </button>

                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  className={cn(
                    "flex h-12 w-12 shrink-0 items-center justify-center rounded-full border transition",
                    wishlisted
                      ? "border-[#111111] bg-[#F7F7F5] text-[#111111]"
                      : "border-[#EAEAEA] bg-white text-[#111111] hover:border-[#111111]"
                  )}
                  aria-label="Toggle wishlist"
                >
                  <Heart
                    className={cn(
                      "h-5 w-5",
                      wishlisted && "fill-[#F5B900] text-[#111111]"
                    )}
                  />
                </button>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <button
                  type="button"
                  disabled={!product.price || !product.inStock}
                  onClick={handleBuyNow}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#111111] px-6 text-sm font-semibold text-white transition hover:bg-[#262626] disabled:opacity-50"
                >
                  <Zap className="h-4 w-4 text-[#F5B900]" />
                  Buy Now
                </button>
                <Link
                  href={`/contact?enquiry=bulk-quote&model=${encodeURIComponent(product.modelNumber || product.name)}`}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-[#EAEAEA] bg-white px-6 text-sm font-semibold text-[#111111] transition hover:border-[#111111] hover:bg-[#F7F7F5]"
                >
                  <MessageSquare className="h-4 w-4" />
                  Request Bulk / Lab Quote
                </Link>
              </div>
            </div>
          </div>

          {/* 3-Item Industrial Assurance Strip */}
          <div className="mt-7 grid grid-cols-3 gap-3 border-t border-[#EAEAEA] pt-5 text-xs">
            <div className="flex items-start gap-2">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#111111]" />
              <div>
                <p className="font-semibold text-[#111111]">OEM Warranty</p>
                <p className="text-[11px] text-[#777777]">
                  {product.warranty || "Authorized coverage"}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <Truck className="mt-0.5 h-4 w-4 shrink-0 text-[#111111]" />
              <div>
                <p className="font-semibold text-[#111111]">Insured Shipping</p>
                <p className="text-[11px] text-[#777777]">Shock-safe packaging</p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <FileText className="mt-0.5 h-4 w-4 shrink-0 text-[#111111]" />
              <div>
                <p className="font-semibold text-[#111111]">GST Invoice</p>
                <p className="text-[11px] text-[#777777]">B2B input credit</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Velora-style Structured Information Tabs */}
      <div className="mt-16 border-t border-[#EAEAEA] pt-10">
        <div className="flex gap-6 overflow-x-auto border-b border-[#EAEAEA] no-scrollbar">
          {(
            [
              { key: "specifications", label: "Technical Specifications" },
              { key: "overview", label: "Overview & Key Features" },
              { key: "applications", label: "Applications & Description" },
              { key: "downloads", label: "Datasheets & Downloads" },
              { key: "reviews", label: `Customer Reviews (${reviews.length})` },
            ] as { key: TabKey; label: string }[]
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={cn(
                "relative shrink-0 pb-3.5 text-sm font-semibold transition",
                activeTab === tab.key
                  ? "text-[#111111]"
                  : "text-[#777777] hover:text-[#111111]"
              )}
            >
              {tab.label}
              {activeTab === tab.key && (
                <span className="absolute inset-x-0 bottom-0 h-[2px] bg-[#F5B900]" />
              )}
            </button>
          ))}
        </div>

        <div className="mt-8">
          {activeTab === "specifications" && (
            <div className="space-y-6">
              {groupedSpecs.length > 0 ? (
                groupedSpecs.map(([groupName, rows]) => (
                  <div
                    key={groupName}
                    className="overflow-hidden rounded-2xl border border-[#EAEAEA] bg-white"
                  >
                    <div className="border-b border-[#EAEAEA] bg-[#F7F7F5] px-5 py-3">
                      <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-[#111111]">
                        {groupName}
                      </h3>
                    </div>
                    <table className="w-full text-left text-sm">
                      <tbody className="divide-y divide-[#EAEAEA]">
                        {rows.map((row) => (
                          <tr key={row.label} className="hover:bg-[#F7F7F5]/60">
                            <th className="w-2/5 px-5 py-3.5 font-medium text-[#777777]">
                              {row.label}
                            </th>
                            <td className="px-5 py-3.5 font-mono text-xs sm:text-sm font-semibold text-[#111111]">
                              {row.value}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ))
              ) : (
                <p className="text-sm text-[#777777]">
                  Contact LOVOKIT engineering support for full model datasheet tables.
                </p>
              )}
            </div>
          )}

          {activeTab === "overview" && (
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              <div className="lg:col-span-7 space-y-4">
                <h3 className="text-lg font-bold text-[#111111]">
                  Instrument Architecture &amp; Capabilities
                </h3>
                <p className="text-sm leading-relaxed text-[#777777] sm:text-base">
                  {product.description || product.shortDescription}
                </p>
              </div>
              <div className="lg:col-span-5 rounded-2xl border border-[#EAEAEA] bg-[#F7F7F5] p-6">
                <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-[#111111]">
                  Key Engineering Features
                </h3>
                <ul className="mt-4 space-y-3">
                  {(product.keyFeatures ?? []).map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5 text-sm text-[#111111]">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#F5B900]" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {activeTab === "applications" && (
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              <div className="lg:col-span-6 space-y-3">
                <h3 className="text-lg font-bold text-[#111111]">
                  Product Description
                </h3>
                <p className="text-sm leading-relaxed text-[#777777] sm:text-base">
                  {product.description}
                </p>
              </div>
              <div className="lg:col-span-6 rounded-2xl border border-[#EAEAEA] bg-white p-6">
                <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-[#111111]">
                  Target Industrial Applications
                </h3>
                <ul className="mt-4 divide-y divide-[#EAEAEA]">
                  {(product.applications ?? []).map((app) => (
                    <li key={app} className="py-3 text-sm font-medium text-[#111111]">
                      {app}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {activeTab === "downloads" && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {(product.documents ?? []).map((doc) => (
                <div
                  key={doc.title}
                  className="flex items-center justify-between rounded-2xl border border-[#EAEAEA] bg-[#F7F7F5] p-5"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#EAEAEA] bg-white text-[#111111]">
                      <FileText className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[#111111]">{doc.title}</p>
                      <p className="mt-0.5 font-mono text-xs text-[#777777]">
                        {[doc.type || "PDF", doc.size].filter(Boolean).join(" · ")}
                      </p>
                    </div>
                  </div>
                  {doc.url && doc.url.startsWith("http") ? (
                    <a
                      href={doc.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#111111] bg-white px-4 py-2 text-xs font-semibold text-[#111111] transition hover:bg-[#111111] hover:text-white"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Download PDF
                    </a>
                  ) : (
                    <Link
                      href={`/contact?enquiry=datasheet&model=${encodeURIComponent(product.modelNumber || product.name)}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#111111] bg-white px-4 py-2 text-xs font-semibold text-[#111111] transition hover:bg-[#111111] hover:text-white"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Request PDF
                    </Link>
                  )}
                </div>
              ))}
            </div>
          )}

          {activeTab === "reviews" && (
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-7">
                {reviews.length === 0 ? (
                  <div className="rounded-2xl border border-[#EAEAEA] bg-[#F7F7F5] p-6 text-sm text-[#777777]">
                    No verified reviews published for this instrument yet.
                  </div>
                ) : (
                  reviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="rounded-2xl border border-[#EAEAEA] bg-white p-5 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-bold text-[#111111]">
                          {rev.full_name}
                        </p>
                        <div className="flex items-center gap-0.5">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className={cn(
                                "h-3.5 w-3.5",
                                i < rev.rating
                                  ? "fill-[#F5B900] text-[#F5B900]"
                                  : "text-[#EAEAEA]"
                              )}
                            />
                          ))}
                        </div>
                      </div>
                      <p className="text-xs leading-relaxed text-[#444444]">
                        {rev.message}
                      </p>
                      <p className="font-mono text-[10px] text-[#777777]">
                        {new Date(rev.created_at).toLocaleDateString("en-IN")}
                      </p>
                      {(rev.replies ?? []).map((rep) => (
                        <div
                          key={rep.id}
                          className="mt-2 rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] p-3 text-xs text-[#111111]"
                        >
                          <span className="font-bold">LOVOKIT Reply: </span>
                          {rep.reply}
                        </div>
                      ))}
                    </div>
                  ))
                )}
              </div>

              <form
                onSubmit={handleSubmitReview}
                className="rounded-2xl border border-[#EAEAEA] bg-[#F7F7F5] p-6 space-y-4 lg:col-span-5"
              >
                <h3 className="text-sm font-bold text-[#111111]">
                  Write an Engineering Review
                </h3>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input
                    required
                    type="text"
                    value={revNameDraft ?? user?.full_name ?? ""}
                    onChange={(e) => setRevNameDraft(e.target.value)}
                    placeholder="Your Name *"
                    className="h-10 rounded-xl border border-[#EAEAEA] bg-white px-3 text-xs"
                  />
                  <input
                    required
                    type="email"
                    value={revEmailDraft ?? user?.email ?? ""}
                    onChange={(e) => setRevEmailDraft(e.target.value)}
                    placeholder="Email *"
                    className="h-10 rounded-xl border border-[#EAEAEA] bg-white px-3 text-xs"
                  />
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-semibold text-[#111111]">Rating:</span>
                  {[1, 2, 3, 4, 5].map((starVal) => (
                    <button
                      key={starVal}
                      type="button"
                      onClick={() => setRevRating(starVal)}
                      aria-label={`Rate ${starVal} stars`}
                    >
                      <Star
                        className={cn(
                          "h-4 w-4",
                          starVal <= revRating
                            ? "fill-[#F5B900] text-[#F5B900]"
                            : "text-[#CCCCCC]"
                        )}
                      />
                    </button>
                  ))}
                </div>
                <textarea
                  required
                  rows={3}
                  value={revMessage}
                  onChange={(e) => setRevMessage(e.target.value)}
                  placeholder="Share lab performance, build quality, or measurement notes..."
                  className="w-full rounded-xl border border-[#EAEAEA] bg-white p-3 text-xs"
                />
                {revError && <p className="text-xs text-red-700">{revError}</p>}
                {revNotice && (
                  <p className="text-xs font-semibold text-emerald-700">
                    {revNotice}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={revBusy}
                  className="h-10 w-full rounded-full bg-[#F5B900] text-xs font-bold text-[#111111] hover:bg-[#e3ab00] disabled:opacity-60"
                >
                  {revBusy ? "Submitting..." : "Submit Review"}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>

      {/* Image Zoom Lightbox */}
      {zoomOpen && currentImg && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#111111]/80 p-6 backdrop-blur-sm"
          onClick={() => setZoomOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <button
            type="button"
            onClick={() => setZoomOpen(false)}
            className="absolute right-6 top-6 flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#111111]"
            aria-label="Close zoom"
          >
            <X className="h-5 w-5" />
          </button>
          <div
            className="relative h-[80vh] w-full max-w-3xl overflow-hidden rounded-3xl bg-[#F7F7F5]"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={currentImg}
              alt={product.name}
              fill
              sizes="90vw"
              className="object-contain p-8"
            />
          </div>
        </div>
      )}
    </div>
  );
}
