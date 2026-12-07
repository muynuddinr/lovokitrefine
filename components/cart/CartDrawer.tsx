"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2, X, ArrowRight, ShieldCheck } from "lucide-react";
import { useCart } from "./CartProvider";
import { formatINR } from "@/lib/utils";

export function CartDrawer() {
  const { items, isOpen, closeCart, totalItems, subtotal, updateQuantity, removeItem } =
    useCart();

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping cart"
    >
      <div
        className="fixed inset-0 bg-[#111111]/35 backdrop-blur-[2px] transition-opacity"
        onClick={closeCart}
      />

      <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[#EAEAEA] bg-white">
        <div className="flex items-center justify-between border-b border-[#EAEAEA] px-6 py-5">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#111111]" />
            <h2 className="text-base font-semibold tracking-tight text-[#111111]">
              Your Cart
            </h2>
            <span className="rounded-full bg-[#F7F7F5] px-2.5 py-0.5 font-mono text-xs font-medium text-[#111111] border border-[#EAEAEA]">
              {totalItems}
            </span>
          </div>
          <button
            type="button"
            onClick={closeCart}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#EAEAEA] text-[#111111] transition hover:bg-[#F7F7F5]"
            aria-label="Close cart"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#F7F7F5] border border-[#EAEAEA]">
                <ShoppingBag className="h-7 w-7 text-[#777777]" />
              </div>
              <p className="text-base font-semibold text-[#111111]">
                Your equipment cart is empty
              </p>
              <p className="mt-1.5 max-w-xs text-sm text-[#777777]">
                Explore oscilloscopes, power supplies, multimeters, and lab instrumentation.
              </p>
              <Link
                href="/shop"
                onClick={closeCart}
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#F5B900] px-6 py-3 text-sm font-semibold text-[#111111] transition hover:bg-[#E0A800]"
              >
                Browse Catalogue
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-[#EAEAEA]">
              {items.map((item) => (
                <li key={item.productId} className="flex gap-4 py-4 first:pt-0">
                  <Link
                    href={`/products/${item.slug}`}
                    onClick={closeCart}
                    className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-[#EAEAEA] bg-[#F7F7F5]"
                  >
                    {item.imageUrl ? (
                      <Image
                        src={item.imageUrl}
                        alt={item.name}
                        fill
                        sizes="80px"
                        className="object-contain p-2"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-xs text-[#777777]">
                        LOVOKIT
                      </div>
                    )}
                  </Link>

                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/products/${item.slug}`}
                          onClick={closeCart}
                          className="line-clamp-2 text-sm font-medium text-[#111111] hover:underline"
                        >
                          {item.name}
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeItem(item.productId)}
                          className="shrink-0 text-[#777777] transition hover:text-[#111111]"
                          aria-label={`Remove ${item.name}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      {(item.brandName || item.modelNumber) && (
                        <p className="mt-0.5 font-mono text-xs text-[#777777]">
                          {[item.brandName, item.modelNumber].filter(Boolean).join(" · ")}
                        </p>
                      )}
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-full border border-[#EAEAEA] bg-[#F7F7F5]">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                          className="flex h-7 w-7 items-center justify-center text-[#111111] transition hover:bg-white rounded-l-full"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-7 text-center font-mono text-xs font-medium text-[#111111]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                          className="flex h-7 w-7 items-center justify-center text-[#111111] transition hover:bg-white rounded-r-full"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      <p className="font-mono text-sm font-semibold tabular-nums text-[#111111]">
                        {formatINR(item.price * item.quantity)}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-[#EAEAEA] bg-[#F7F7F5] px-6 py-5">
            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between text-[#777777]">
                <span>Subtotal</span>
                <span className="font-mono font-semibold tabular-nums text-[#111111]">
                  {formatINR(subtotal)}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs text-[#777777]">
                <span>GST & Shipping</span>
                <span>Calculated at checkout</span>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <Link
                href="/cart"
                onClick={closeCart}
                className="flex items-center justify-center rounded-full border border-[#111111] bg-white px-4 py-3 text-sm font-semibold text-[#111111] transition hover:bg-[#111111] hover:text-white"
              >
                View Cart
              </Link>
              <Link
                href="/checkout"
                onClick={closeCart}
                className="flex items-center justify-center gap-1.5 rounded-full bg-[#F5B900] px-4 py-3 text-sm font-semibold text-[#111111] transition hover:bg-[#E0A800]"
              >
                Checkout
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-3 flex items-center justify-center gap-1.5 text-xs text-[#777777]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#111111]" />
              <span>GST tax invoice included with every industrial order</span>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
