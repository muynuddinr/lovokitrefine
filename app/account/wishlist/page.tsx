"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Heart } from "lucide-react";
import { AccountShell } from "@/components/account/AccountShell";
import { ProductCard } from "@/components/ui/ProductCard";
import { useWishlist } from "@/components/wishlist/WishlistProvider";
import type { CatalogProduct } from "@/lib/types/catalog";

export default function AccountWishlistPage() {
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

  const saved = catalogProducts.filter((p) => ids.includes(p.id));

  return (
    <AccountShell
      title="Saved Wishlist"
      subtitle="Shortlisted test and laboratory instruments ready for procurement."
    >
      {saved.length === 0 ? (
        <div className="rounded-3xl border border-[#EAEAEA] bg-[#F7F7F5] p-10 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#EAEAEA] bg-white">
            <Heart className="h-5 w-5 text-[#777777]" />
          </div>
          <h2 className="mt-4 text-base font-bold text-[#111111]">
            Your wishlist is empty
          </h2>
          <p className="mt-1 text-xs text-[#777777]">
            Save instruments while browsing to compare models and specs later.
          </p>
          <Link
            href="/shop"
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#F5B900] px-5 py-2.5 text-xs font-semibold text-[#111111]"
          >
            Browse Catalogue
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {saved.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </AccountShell>
  );
}
