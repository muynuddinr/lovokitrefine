"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Heart } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ProductCard } from "@/components/ui/ProductCard";
import { useWishlist } from "@/components/wishlist/WishlistProvider";
import type { CatalogProduct } from "@/lib/types/catalog";

export default function WishlistPage() {
  const { ids } = useWishlist();
  const [catalogProducts, setCatalogProducts] = useState<CatalogProduct[]>([]);

  useEffect(() => {
    let active = true;
    fetch("/api/catalogue", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { products?: CatalogProduct[] } | null) => {
        if (active && d?.products) setCatalogProducts(d.products);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const savedProducts = catalogProducts.filter((p) => ids.includes(p.id));

  return (
    <div className="bg-white">
      <section className="border-b border-[#EAEAEA] bg-[#F7F7F5] py-10 lg:py-14">
        <div className="container-shell">
          <Breadcrumbs items={[{ label: "Wishlist" }]} />
          <div className="mt-4 flex items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-[#111111] sm:text-4xl">
                Saved Equipment Wishlist
              </h1>
              <p className="mt-1.5 text-sm text-[#777777]">
                Compare shortlisted instruments or move them directly to your cart.
              </p>
            </div>
            <span className="rounded-full border border-[#EAEAEA] bg-white px-4 py-2 font-mono text-xs font-semibold text-[#111111]">
              {savedProducts.length} Saved
            </span>
          </div>
        </div>
      </section>

      <section className="py-12 lg:py-16">
        <div className="container-shell">
          {savedProducts.length === 0 ? (
            <div className="mx-auto max-w-md rounded-3xl border border-[#EAEAEA] bg-[#F7F7F5] p-10 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[#EAEAEA] bg-white">
                <Heart className="h-6 w-6 text-[#777777]" />
              </div>
              <h2 className="mt-4 text-lg font-bold text-[#111111]">
                No instruments saved yet
              </h2>
              <p className="mt-2 text-sm text-[#777777]">
                Tap the heart icon on any oscilloscope, power supply, or tester to build
                your lab procurement shortlist.
              </p>
              <Link
                href="/shop"
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#F5B900] px-6 py-3 text-sm font-semibold text-[#111111] transition hover:bg-[#E0A800]"
              >
                Explore Catalogue
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {savedProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
