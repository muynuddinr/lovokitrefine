"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Minus, Plus, ShieldCheck, ShoppingBag, Trash2 } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { useCart } from "@/components/cart/CartProvider";
import { formatINR } from "@/lib/utils";

export default function CartPage() {
  const { items, subtotal, totalItems, updateQuantity, removeItem, clearCart } = useCart();

  const gstAmount = Math.round(subtotal * 0.18);
  const totalWithGst = subtotal + gstAmount;

  return (
    <div className="bg-white">
      <section className="border-b border-[#EAEAEA] bg-[#F7F7F5] py-10 lg:py-14">
        <div className="container-shell">
          <Breadcrumbs items={[{ label: "Shopping Cart" }]} />
          <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-[#111111] sm:text-4xl">
                Shopping Cart
              </h1>
              <p className="mt-1 text-sm text-[#777777]">
                Review instrument quantities, GST breakdown, and proceed to secure checkout.
              </p>
            </div>
            {items.length > 0 && (
              <button
                type="button"
                onClick={clearCart}
                className="text-xs font-semibold text-[#777777] underline hover:text-[#111111]"
              >
                Clear Cart
              </button>
            )}
          </div>
        </div>
      </section>

      <section className="py-10 lg:py-16">
        <div className="container-shell">
          {items.length === 0 ? (
            <div className="mx-auto max-w-md rounded-3xl border border-[#EAEAEA] bg-[#F7F7F5] p-10 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[#EAEAEA] bg-white">
                <ShoppingBag className="h-6 w-6 text-[#777777]" />
              </div>
              <h2 className="mt-4 text-lg font-bold text-[#111111]">
                Your cart is currently empty
              </h2>
              <p className="mt-2 text-sm text-[#777777]">
                Add oscilloscopes, DC power supplies, multimeters, or trainer kits to begin
                checkout.
              </p>
              <Link
                href="/shop"
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#F5B900] px-6 py-3 text-sm font-semibold text-[#111111] transition hover:bg-[#E0A800]"
              >
                Browse Catalogue
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              {/* Line Items */}
              <div className="lg:col-span-8">
                <div className="divide-y divide-[#EAEAEA] rounded-3xl border border-[#EAEAEA] bg-white px-5 sm:px-7">
                  {items.map((item) => (
                    <div
                      key={item.productId}
                      className="flex flex-col gap-4 py-6 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex items-center gap-4">
                        <Link
                          href={`/products/${item.slug}`}
                          className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl border border-[#EAEAEA] bg-[#F7F7F5]"
                        >
                          {item.imageUrl ? (
                            <Image
                              src={item.imageUrl}
                              alt={item.name}
                              fill
                              sizes="96px"
                              className="object-contain p-2.5"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center font-mono text-xs text-[#777777]">
                              LOVOKIT
                            </div>
                          )}
                        </Link>

                        <div className="min-w-0">
                          {(item.brandName || item.modelNumber) && (
                            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#777777]">
                              {[item.brandName, item.modelNumber].filter(Boolean).join(" · ")}
                            </p>
                          )}
                          <Link
                            href={`/products/${item.slug}`}
                            className="mt-1 block text-sm font-semibold text-[#111111] hover:underline sm:text-base"
                          >
                            {item.name}
                          </Link>
                          <p className="mt-1 font-mono text-xs text-[#777777]">
                            Unit: {formatINR(item.price)} + {item.gstRate ?? 18}% GST
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-5 sm:justify-end">
                        <div className="inline-flex h-10 items-center rounded-full border border-[#EAEAEA] bg-[#F7F7F5] px-1">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.productId, item.quantity - 1)
                            }
                            className="flex h-8 w-8 items-center justify-center rounded-full text-[#111111] hover:bg-white"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-8 text-center font-mono text-xs font-bold text-[#111111]">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.productId, item.quantity + 1)
                            }
                            className="flex h-8 w-8 items-center justify-center rounded-full text-[#111111] hover:bg-white"
                            aria-label="Increase quantity"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <p className="w-24 text-right font-mono text-base font-bold tabular-nums text-[#111111]">
                          {formatINR(item.price * item.quantity)}
                        </p>

                        <button
                          type="button"
                          onClick={() => removeItem(item.productId)}
                          className="text-[#777777] transition hover:text-[#111111]"
                          aria-label={`Remove ${item.name}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Order Summary */}
              <div className="lg:col-span-4">
                <div className="sticky top-28 rounded-3xl border border-[#EAEAEA] bg-[#F7F7F5] p-6 sm:p-7">
                  <h2 className="text-lg font-bold text-[#111111]">Order Summary</h2>
                  <p className="mt-1 text-xs text-[#777777]">
                    {totalItems} {totalItems === 1 ? "unit" : "units"} selected
                  </p>

                  <dl className="mt-6 space-y-3 border-t border-[#EAEAEA] pt-5 text-sm">
                    <div className="flex items-center justify-between text-[#777777]">
                      <dt>Taxable Subtotal</dt>
                      <dd className="font-mono font-semibold tabular-nums text-[#111111]">
                        {formatINR(subtotal)}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between text-[#777777]">
                      <dt>Estimated GST (18%)</dt>
                      <dd className="font-mono font-semibold tabular-nums text-[#111111]">
                        {formatINR(gstAmount)}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between text-[#777777]">
                      <dt>Insured Freight</dt>
                      <dd className="font-mono text-xs font-semibold text-emerald-700">
                        FREE
                      </dd>
                    </div>
                    <div className="flex items-center justify-between border-t border-[#EAEAEA] pt-4 text-base font-bold text-[#111111]">
                      <dt>Total Payable</dt>
                      <dd className="font-mono text-xl tabular-nums">
                        {formatINR(totalWithGst)}
                      </dd>
                    </div>
                  </dl>

                  <Link
                    href="/checkout"
                    className="mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#F5B900] px-6 text-sm font-semibold text-[#111111] transition hover:bg-[#E0A800]"
                  >
                    Proceed to Checkout
                    <ArrowRight className="h-4 w-4" />
                  </Link>

                  <Link
                    href="/shop"
                    className="mt-3 inline-flex h-11 w-full items-center justify-center rounded-full border border-[#EAEAEA] bg-white px-6 text-xs font-semibold text-[#111111] transition hover:border-[#111111]"
                  >
                    Continue Shopping
                  </Link>

                  <div className="mt-5 flex items-center gap-2 text-xs text-[#777777]">
                    <ShieldCheck className="h-4 w-4 shrink-0 text-[#111111]" />
                    <span>Enter GSTIN at checkout for B2B tax credit</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
