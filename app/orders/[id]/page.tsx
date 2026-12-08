"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  FileText,
  Lock,
  MapPin,
  PackageCheck,
  Truck,
} from "lucide-react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { formatINR } from "@/lib/utils";

interface LookupOrderResponse {
  found: boolean;
  authorized?: boolean;
  order?: {
    order_number: string;
    created_at: string;
    status: string;
    payment_status: string;
    payment_method: string;
    subtotal_amount?: number;
    tax_amount?: number;
    total_amount: number;
    gst_number?: string | null;
    company_name?: string | null;
    shipping_address?: Record<string, unknown>;
    destination?: string;
    items?: {
      productId?: string;
      product_id?: string;
      slug?: string;
      name?: string;
      price?: number;
      quantity?: number;
      image?: string;
    }[];
  } | null;
}

export default function OrderDetailPage() {
  const params = useParams<{ id: string }>();
  const orderId = decodeURIComponent(params.id || "");
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<LookupOrderResponse | null>(null);

  useEffect(() => {
    if (!orderId) return;
    let active = true;
    fetch(`/api/orders/lookup?order=${encodeURIComponent(orderId)}`, {
      cache: "no-store",
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((res: LookupOrderResponse | null) => {
        if (active) setData(res);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [orderId]);

  const order = data?.order ?? null;
  const addrObj = (order?.shipping_address || {}) as Record<string, unknown>;
  const shippingStr =
    [
      addrObj.fullName,
      addrObj.addressLine1,
      addrObj.addressLine2,
      addrObj.city,
      addrObj.state,
      addrObj.pincode,
    ]
      .filter(Boolean)
      .join(", ") ||
    order?.destination ||
    "On file";

  const items = Array.isArray(order?.items) ? order.items : [];
  const total = Number(order?.total_amount || 0);
  const gst = Number(order?.tax_amount || Math.round(total - total / 1.18));
  const sub = Number(order?.subtotal_amount || total - gst);

  return (
    <div className="bg-white">
      <section className="border-b border-[#EAEAEA] bg-[#F7F7F5] py-10 lg:py-14">
        <div className="container-shell">
          <Breadcrumbs
            items={[
              { label: "Account", href: "/account" },
              { label: "My Orders", href: "/account/orders" },
              { label: order?.order_number || orderId },
            ]}
          />
          <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="font-mono text-2xl font-bold text-[#111111] sm:text-3xl">
                  Order {order?.order_number || orderId}
                </h1>
                {order && (
                  <span className="rounded-full bg-[#F5B900] px-3 py-1 font-mono text-xs font-bold uppercase text-[#111111]">
                    {order.status}
                  </span>
                )}
              </div>
              {order && (
                <p className="mt-1 text-sm text-[#777777]">
                  Placed{" "}
                  {new Date(order.created_at).toLocaleDateString("en-IN", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })}{" "}
                  · Payment: {order.payment_status}
                </p>
              )}
            </div>
            <div className="flex items-center gap-2.5">
              <Link
                href={`/orders/track?order=${encodeURIComponent(order?.order_number || orderId)}`}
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
        <div className="container-shell">
          {loading ? (
            <div className="rounded-3xl border border-[#EAEAEA] bg-[#F7F7F5] p-12 text-center text-sm text-[#777777]">
              Loading live order record from Supabase...
            </div>
          ) : !data?.found || !order ? (
            <div className="mx-auto max-w-lg rounded-3xl border border-[#EAEAEA] bg-[#F7F7F5] p-10 text-center space-y-3">
              <h2 className="text-lg font-bold text-[#111111]">
                Order Not Found
              </h2>
              <p className="text-xs text-[#777777]">
                No Supabase order matched reference{" "}
                <span className="font-mono font-semibold text-[#111111]">
                  {orderId}
                </span>
                .
              </p>
              <Link
                href="/account/orders"
                className="inline-flex rounded-full bg-[#F5B900] px-5 py-2.5 text-xs font-bold text-[#111111]"
              >
                View My Orders
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              <div className="lg:col-span-8 space-y-6">
                {!data.authorized && (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-[#EAEAEA] bg-[#F7F7F5] p-5 text-xs">
                    <span className="flex items-center gap-2 font-medium text-[#111111]">
                      <Lock className="h-4 w-4" />
                      Sign in with Google as the ordering customer to view full line
                      items and GST billing details.
                    </span>
                    <Link
                      href={`/auth/signin?next=${encodeURIComponent(`/orders/${orderId}`)}`}
                      className="rounded-full bg-[#F5B900] px-4 py-2 font-bold text-[#111111]"
                    >
                      Sign In
                    </Link>
                  </div>
                )}

                {items.length > 0 && (
                  <div className="rounded-3xl border border-[#EAEAEA] bg-white p-6 sm:p-8">
                    <h2 className="text-base font-bold text-[#111111]">
                      Ordered Instruments
                    </h2>
                    <div className="mt-4 divide-y divide-[#EAEAEA]">
                      {items.map((item, idx) => (
                        <div
                          key={`${item.productId || item.product_id || idx}`}
                          className="flex flex-col gap-4 py-4 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div className="flex items-center gap-4">
                            <div className="relative h-16 w-16 shrink-0 rounded-xl border border-[#EAEAEA] bg-[#F7F7F5]">
                              {item.image && (
                                <Image
                                  src={item.image}
                                  alt={item.name || "Product"}
                                  fill
                                  sizes="64px"
                                  className="object-contain p-1.5"
                                />
                              )}
                            </div>
                            <div>
                              <Link
                                href={
                                  item.slug ? `/products/${item.slug}` : "/shop"
                                }
                                className="text-sm font-semibold text-[#111111] hover:underline"
                              >
                                {item.name || "Instrument"}
                              </Link>
                              <p className="mt-0.5 text-xs text-[#777777]">
                                Qty: {item.quantity || 1} ×{" "}
                                {formatINR(Number(item.price || 0))}
                              </p>
                            </div>
                          </div>
                          <p className="font-mono text-sm font-bold text-[#111111]">
                            {formatINR(
                              Number(item.price || 0) * Number(item.quantity || 1)
                            )}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div className="rounded-3xl border border-[#EAEAEA] bg-[#F7F7F5] p-6">
                    <h3 className="flex items-center gap-2 text-sm font-bold text-[#111111]">
                      <MapPin className="h-4 w-4" />
                      Shipping Destination
                    </h3>
                    <p className="mt-3 text-xs leading-relaxed text-[#777777]">
                      {shippingStr}
                    </p>
                  </div>
                  <div className="rounded-3xl border border-[#EAEAEA] bg-[#F7F7F5] p-6">
                    <h3 className="flex items-center gap-2 text-sm font-bold text-[#111111]">
                      <FileText className="h-4 w-4" />
                      Billing &amp; GST Details
                    </h3>
                    <p className="mt-3 text-xs leading-relaxed text-[#777777]">
                      {order.company_name || "Standard Customer Invoice"}
                    </p>
                    {order.gst_number && (
                      <p className="mt-2 font-mono text-xs font-semibold text-[#111111]">
                        GSTIN: {order.gst_number}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-4 space-y-5">
                <div className="rounded-3xl border border-[#EAEAEA] bg-[#F7F7F5] p-6 sm:p-7">
                  <h2 className="text-base font-bold text-[#111111]">
                    Payment &amp; GST Summary
                  </h2>
                  <dl className="mt-4 space-y-2.5 text-sm">
                    <div className="flex justify-between text-[#777777]">
                      <dt>Taxable Value</dt>
                      <dd className="font-mono font-semibold text-[#111111]">
                        {formatINR(sub)}
                      </dd>
                    </div>
                    <div className="flex justify-between text-[#777777]">
                      <dt>GST (18%)</dt>
                      <dd className="font-mono font-semibold text-[#111111]">
                        {formatINR(gst)}
                      </dd>
                    </div>
                    <div className="flex justify-between border-t border-[#EAEAEA] pt-3 font-bold text-[#111111]">
                      <dt>Order Total</dt>
                      <dd className="font-mono text-lg">{formatINR(total)}</dd>
                    </div>
                  </dl>

                  <div className="mt-5 space-y-2.5 border-t border-[#EAEAEA] pt-4 text-xs">
                    <p className="flex items-center gap-2 text-[#111111]">
                      <CreditCard className="h-4 w-4" />{" "}
                      {String(order.payment_method || "Razorpay").toUpperCase()}
                    </p>
                    <p className="flex items-center gap-2 text-[#111111]">
                      <PackageCheck className="h-4 w-4" /> Serial QC Verification
                    </p>
                    <p className="flex items-center gap-2 text-[#111111]">
                      <Truck className="h-4 w-4" /> Insured Courier Dispatch
                    </p>
                    <p className="flex items-center gap-2 text-[#111111]">
                      <CheckCircle2 className="h-4 w-4 text-[#F5B900]" /> GST
                      Invoicing Enabled
                    </p>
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
