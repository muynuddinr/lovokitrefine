"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  CheckCircle2,
  Circle,
  MapPin,
  Package,
  Search,
  Truck,
} from "lucide-react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { cn } from "@/lib/utils";

interface TrackOrderData {
  found: boolean;
  order?: {
    order_number?: string;
    status?: string;
    payment_status?: string;
    created_at?: string;
    tracking_number?: string | null;
    partner?: string | null;
    destination?: string;
  } | null;
  delivery?: {
    delivery_number?: string;
    status?: string;
    partner?: string | null;
    awb?: string | null;
    updated_at?: string;
  } | null;
}

function getStagesForStatus(orderStatus?: string, deliveryStatus?: string) {
  const s = (deliveryStatus || orderStatus || "pending").toLowerCase();
  const isDelivered = s.includes("deliver");
  const isInTransit =
    isDelivered || s.includes("dispatch") || s.includes("transit") || s.includes("ship");
  const isPacked =
    isInTransit || s.includes("pack") || s.includes("prepar") || s.includes("process");

  return [
    {
      title: "Order Recorded",
      detail: "Order logged in LOVOKIT procurement queue.",
      done: true,
    },
    {
      title: "Verification & Packing",
      detail: "QC check and shock-safe instrument packaging.",
      done: isPacked,
    },
    {
      title: "Courier Dispatched / In Transit",
      detail: "Handed over to insured industrial carrier.",
      done: isInTransit,
    },
    {
      title: "Delivered",
      detail: "Signed lab / receiving dock confirmation.",
      done: isDelivered,
    },
  ];
}

function TrackOrderInner() {
  const params = useSearchParams();
  const initialOrder = params.get("order") || "";
  const [orderInput, setOrderInput] = useState(initialOrder);
  const [activeOrder, setActiveOrder] = useState(initialOrder);
  const [loading, setLoading] = useState(Boolean(initialOrder));
  const [result, setResult] = useState<TrackOrderData | null>(null);

  useEffect(() => {
    if (!activeOrder) return;
    let active = true;
    fetch(`/api/orders/lookup?order=${encodeURIComponent(activeOrder)}`, {
      cache: "no-store",
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: TrackOrderData | null) => {
        if (active) setResult(d);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [activeOrder]);

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    if (orderInput.trim()) {
      setLoading(true);
      setActiveOrder(orderInput.trim().toUpperCase());
    }
  };

  const stages = getStagesForStatus(
    result?.order?.status,
    result?.delivery?.status
  );

  return (
    <div className="container-shell">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-3xl border border-[#EAEAEA] bg-white p-6 sm:p-8">
            <h2 className="text-lg font-bold text-[#111111]">
              Enter Order Reference
            </h2>
            <p className="mt-1 text-xs text-[#777777]">
              Track live dispatch status from Supabase using your LOVOKIT order
              number (e.g. LKO0001).
            </p>
            <form onSubmit={handleTrack} className="mt-4 flex gap-2">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777777]" />
                <input
                  type="text"
                  value={orderInput}
                  onChange={(e) => setOrderInput(e.target.value)}
                  placeholder="LKO0001"
                  className="h-11 w-full rounded-full border border-[#EAEAEA] bg-[#F7F7F5] pl-10 pr-4 font-mono text-xs font-semibold text-[#111111] focus:border-[#111111] focus:bg-white focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="h-11 rounded-full bg-[#F5B900] px-5 text-xs font-semibold text-[#111111] transition hover:bg-[#E0A800]"
              >
                Track
              </button>
            </form>
          </div>

          {activeOrder && !loading && (
            <div className="rounded-3xl border border-[#EAEAEA] bg-[#F7F7F5] p-6 sm:p-8 space-y-4">
              {!result?.found || !result.order ? (
                <p className="text-xs text-[#777777]">
                  No Supabase order matched{" "}
                  <span className="font-mono font-bold text-[#111111]">
                    {activeOrder}
                  </span>
                  . Verify your order number in My Orders.
                </p>
              ) : (
                <>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-[#111111]">
                      {result.order.order_number || activeOrder}
                    </span>
                    <span className="rounded-full bg-[#F5B900] px-3 py-1 font-mono text-[11px] font-bold uppercase text-[#111111]">
                      {result.delivery?.status || result.order.status}
                    </span>
                  </div>
                  <div className="space-y-3 border-t border-[#EAEAEA] pt-4 text-xs">
                    <div className="flex items-start gap-2.5">
                      <Truck className="mt-0.5 h-4 w-4 text-[#111111]" />
                      <div>
                        <p className="font-semibold text-[#111111]">
                          Carrier &amp; AWB
                        </p>
                        <p className="text-[#777777]">
                          {result.delivery?.partner ||
                            result.order.partner ||
                            "Assigned on dispatch"}{" "}
                          {result.delivery?.awb || result.order.tracking_number
                            ? `· AWB ${result.delivery?.awb || result.order.tracking_number}`
                            : ""}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <MapPin className="mt-0.5 h-4 w-4 text-[#111111]" />
                      <div>
                        <p className="font-semibold text-[#111111]">Destination</p>
                        <p className="text-[#777777]">
                          {result.order.destination || "India"}
                        </p>
                      </div>
                    </div>
                  </div>
                  <Link
                    href={`/orders/${encodeURIComponent(result.order.order_number || activeOrder)}`}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#111111] hover:underline"
                  >
                    View Order Summary &amp; Invoice →
                  </Link>
                </>
              )}
            </div>
          )}
        </div>

        <div className="lg:col-span-7">
          <div className="rounded-3xl border border-[#EAEAEA] bg-white p-6 sm:p-8">
            <div className="flex items-center gap-2.5 border-b border-[#EAEAEA] pb-4">
              <Package className="h-5 w-5 text-[#111111]" />
              <h2 className="text-lg font-bold text-[#111111]">
                Shipment Progress Timeline
              </h2>
            </div>

            {!activeOrder ? (
              <p className="mt-6 text-xs text-[#777777]">
                Enter an order number on the left or open Tracking from{" "}
                <Link href="/account/orders" className="underline text-[#111111]">
                  My Orders
                </Link>
                .
              </p>
            ) : (
              <ol className="mt-6 space-y-6">
                {stages.map((stage, idx) => (
                  <li key={stage.title} className="relative flex gap-4">
                    {idx < stages.length - 1 && (
                      <span
                        className={cn(
                          "absolute left-[11px] top-7 h-full w-[2px]",
                          stage.done ? "bg-[#F5B900]" : "bg-[#EAEAEA]"
                        )}
                      />
                    )}
                    <div className="relative z-10 mt-0.5 shrink-0">
                      {stage.done ? (
                        <CheckCircle2 className="h-6 w-6 fill-[#F5B900] text-[#111111]" />
                      ) : (
                        <Circle className="h-6 w-6 text-[#EAEAEA]" />
                      )}
                    </div>
                    <div className="flex-1 pb-2">
                      <h3
                        className={cn(
                          "text-sm font-bold",
                          stage.done ? "text-[#111111]" : "text-[#777777]"
                        )}
                      >
                        {stage.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[#777777]">
                        {stage.detail}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <div className="bg-white">
      <section className="border-b border-[#EAEAEA] bg-[#F7F7F5] py-10 lg:py-14">
        <div className="container-shell">
          <Breadcrumbs items={[{ label: "Track Order" }]} />
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-[#111111] sm:text-4xl">
            Track Your Order
          </h1>
          <p className="mt-2 text-sm text-[#777777]">
            Real-time verification and courier shipment status for LOVOKIT orders.
          </p>
        </div>
      </section>

      <section className="py-10 lg:py-16">
        <Suspense
          fallback={
            <div className="container-shell text-sm text-[#777777]">
              Loading tracking details...
            </div>
          }
        >
          <TrackOrderInner />
        </Suspense>
      </section>
    </div>
  );
}
