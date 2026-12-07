"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, CheckCircle2, CreditCard, FileText, MapPin, PackageCheck, Truck } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { DEMO_PRODUCTS } from "@/lib/data/demo-catalog";
import { formatINR } from "@/lib/utils";

interface DetailedOrder {
  orderNumber: string;
  createdAt: string;
  status: string;
  paymentStatus: string;
  paymentMethod: string;
  shippingAddress: string;
  billingAddress: string;
  gstin?: string;
  items: {
    productId: string;
    slug: string;
    name: string;
    modelNumber?: string | null;
    brandName?: string | null;
    imageUrl?: string | null;
    price: number;
    quantity: number;
  }[];
  subtotal: number;
  gstAmount: number;
  grandTotal: number;
}

function loadOrder(orderId: string): DetailedOrder {
  const fallbackProd = DEMO_PRODUCTS[0];
  const sub = fallbackProd.price ?? 46900;
  const gst = Math.round(sub * 0.18);
  const fallback: DetailedOrder = {
    orderNumber: orderId,
    createdAt: "2026-12-03T10:15:00Z",
    status: "In Transit",
    paymentStatus: "Paid (Razorpay)",
    paymentMethod: "Razorpay Corporate UPI / Card",
    shippingAddress: "Plot 42, Electronics Estate, MIDC Bhosari, Pune, Maharashtra - 411026",
    billingAddress: "Apex Power & R&D Labs Pvt. Ltd., Baner Road, Pune - 411045",
    gstin: "27AABCU9603R1ZM",
    items: [
      {
        productId: fallbackProd.id,
        slug: fallbackProd.slug,
        name: fallbackProd.name,
        modelNumber: fallbackProd.modelNumber,
        brandName: fallbackProd.brand?.name,
        imageUrl: fallbackProd.images[0],
        price: sub,
        quantity: 1,
      },
    ],
    subtotal: sub,
    gstAmount: gst,
    grandTotal: sub + gst,
  };

  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem("lovokit_orders_v1");
    if (!raw) return fallback;
    const list = JSON.parse(raw);
    if (!Array.isArray(list)) return fallback;
    const found = list.find((o) => o.orderNumber === orderId);
    if (!found) return fallback;
    return {
      orderNumber: found.orderNumber,
      createdAt: found.createdAt,
      status: found.status || "Confirmed",
      paymentStatus: found.paymentStatus || "Paid",
      paymentMethod: found.paymentMethod || "Razorpay",
      shippingAddress: found.shippingAddress
        ? `${found.shippingAddress.address}, ${found.shippingAddress.city}, ${found.shippingAddress.state} - ${found.shippingAddress.pinCode}`
        : fallback.shippingAddress,
      billingAddress: found.billing?.address || fallback.billingAddress,
      gstin: found.billing?.gstin || undefined,
      items: found.items || fallback.items,
      subtotal: found.subtotal ?? sub,
      gstAmount: found.gstAmount ?? gst,
      grandTotal: found.grandTotal ?? sub + gst,
    };
  } catch {
    return fallback;
  }
}

export default function OrderDetailPage() {
  const params = useParams<{ id: string }>();
  const orderId = decodeURIComponent(params.id || "LVK-2026-8412");
  const [order] = useState(() => loadOrder(orderId));

  return (
    <div className="bg-white">
      <section className="border-b border-[#EAEAEA] bg-[#F7F7F5] py-10 lg:py-14">
        <div className="container-shell">
          <Breadcrumbs
            items={[
              { label: "Account", href: "/account" },
              { label: "My Orders", href: "/account/orders" },
              { label: order.orderNumber },
            ]}
          />
          <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="font-mono text-2xl font-bold text-[#111111] sm:text-3xl">
                  Order {order.orderNumber}
                </h1>
                <span className="rounded-full bg-[#F5B900] px-3 py-1 font-mono text-xs font-bold text-[#111111]">
                  {order.status}
                </span>
              </div>
              <p className="mt-1 text-sm text-[#777777]">
                Placed{" "}
                {new Date(order.createdAt).toLocaleDateString("en-IN", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })}{" "}
                · {order.paymentStatus}
              </p>
            </div>
            <div className="flex items-center gap-2.5">
              <Link
                href={`/orders/track?order=${encodeURIComponent(order.orderNumber)}`}
                className="rounded-full bg-[#F5B900] px-5 py-2.5 text-xs font-semibold text-[#111111]"
              >
                Track Shipment
              </Link>
              <Link
                href="/account/orders"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#EAEAEA] bg-white px-4 py-2.5 text-xs font-semibold text-[#111111]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Orders
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="py-10 lg:py-14">
        <div className="container-shell grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8 space-y-6">
            {/* Items */}
            <div className="rounded-3xl border border-[#EAEAEA] bg-white p-6 sm:p-8">
              <h2 className="text-base font-bold text-[#111111]">Ordered Instruments</h2>
              <div className="mt-4 divide-y divide-[#EAEAEA]">
                {order.items.map((item) => (
                  <div
                    key={item.productId}
                    className="flex flex-col gap-4 py-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-center gap-4">
                      <div className="relative h-16 w-16 shrink-0 rounded-xl border border-[#EAEAEA] bg-[#F7F7F5]">
                        {item.imageUrl && (
                          <Image
                            src={item.imageUrl}
                            alt={item.name}
                            fill
                            sizes="64px"
                            className="object-contain p-1.5"
                          />
                        )}
                      </div>
                      <div>
                        <p className="font-mono text-[11px] text-[#777777]">
                          {[item.brandName, item.modelNumber].filter(Boolean).join(" · ")}
                        </p>
                        <Link
                          href={`/products/${item.slug}`}
                          className="text-sm font-semibold text-[#111111] hover:underline"
                        >
                          {item.name}
                        </Link>
                        <p className="mt-0.5 text-xs text-[#777777]">
                          Qty: {item.quantity} × {formatINR(item.price)}
                        </p>
                      </div>
                    </div>
                    <p className="font-mono text-sm font-bold text-[#111111]">
                      {formatINR(item.price * item.quantity)}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Shipping, Billing & Timeline */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="rounded-3xl border border-[#EAEAEA] bg-[#F7F7F5] p-6">
                <h3 className="flex items-center gap-2 text-sm font-bold text-[#111111]">
                  <MapPin className="h-4 w-4" />
                  Shipping Address
                </h3>
                <p className="mt-3 text-xs leading-relaxed text-[#777777]">
                  {order.shippingAddress}
                </p>
              </div>
              <div className="rounded-3xl border border-[#EAEAEA] bg-[#F7F7F5] p-6">
                <h3 className="flex items-center gap-2 text-sm font-bold text-[#111111]">
                  <FileText className="h-4 w-4" />
                  Billing &amp; GST Details
                </h3>
                <p className="mt-3 text-xs leading-relaxed text-[#777777]">
                  {order.billingAddress}
                </p>
                {order.gstin && (
                  <p className="mt-2 font-mono text-xs font-semibold text-[#111111]">
                    GSTIN: {order.gstin}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Payment & Summary Sidebar */}
          <div className="lg:col-span-4 space-y-5">
            <div className="rounded-3xl border border-[#EAEAEA] bg-[#F7F7F5] p-6 sm:p-7">
              <h2 className="text-base font-bold text-[#111111]">Payment &amp; GST Summary</h2>
              <dl className="mt-4 space-y-2.5 text-sm">
                <div className="flex justify-between text-[#777777]">
                  <dt>Taxable Value</dt>
                  <dd className="font-mono font-semibold text-[#111111]">
                    {formatINR(order.subtotal)}
                  </dd>
                </div>
                <div className="flex justify-between text-[#777777]">
                  <dt>GST (18%)</dt>
                  <dd className="font-mono font-semibold text-[#111111]">
                    {formatINR(order.gstAmount)}
                  </dd>
                </div>
                <div className="flex justify-between border-t border-[#EAEAEA] pt-3 font-bold text-[#111111]">
                  <dt>Total Paid</dt>
                  <dd className="font-mono text-lg">{formatINR(order.grandTotal)}</dd>
                </div>
              </dl>

              <div className="mt-5 space-y-2.5 border-t border-[#EAEAEA] pt-4 text-xs">
                <p className="flex items-center gap-2 text-[#111111]">
                  <CreditCard className="h-4 w-4" /> {order.paymentMethod}
                </p>
                <p className="flex items-center gap-2 text-[#111111]">
                  <PackageCheck className="h-4 w-4" /> Serial QC Passed
                </p>
                <p className="flex items-center gap-2 text-[#111111]">
                  <Truck className="h-4 w-4" /> Insured Courier Express
                </p>
                <p className="flex items-center gap-2 text-[#111111]">
                  <CheckCircle2 className="h-4 w-4 text-[#F5B900]" /> GST Tax Invoice Ready
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
