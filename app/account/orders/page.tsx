"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Package } from "lucide-react";
import { AccountShell } from "@/components/account/AccountShell";
import { formatINR } from "@/lib/utils";

interface StoredOrder {
  orderNumber: string;
  createdAt: string;
  status: string;
  paymentStatus: string;
  grandTotal: number;
  items: { name: string; quantity: number }[];
}

const SAMPLE_ORDERS: StoredOrder[] = [
  {
    orderNumber: "LVK-2026-8412",
    createdAt: "2026-12-03T10:15:00Z",
    status: "In Transit",
    paymentStatus: "Paid (Razorpay)",
    grandTotal: 55342,
    items: [
      {
        name: "OWON XDS3104AE 100MHz 4-Channel 14-Bit Digital Storage Oscilloscope",
        quantity: 1,
      },
    ],
  },
];

function readOrders(): StoredOrder[] {
  if (typeof window === "undefined") return SAMPLE_ORDERS;
  try {
    const raw = window.localStorage.getItem("lovokit_orders_v1");
    if (!raw) return SAMPLE_ORDERS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0
      ? [...parsed, ...SAMPLE_ORDERS]
      : SAMPLE_ORDERS;
  } catch {
    return SAMPLE_ORDERS;
  }
}

export default function AccountOrdersPage() {
  const [orders] = useState<StoredOrder[]>(readOrders);

  return (
    <AccountShell
      title="My Orders"
      subtitle="Review order statuses, GST invoices, and courier tracking links."
    >
      <div className="space-y-4">
        {orders.map((order) => (
          <div
            key={order.orderNumber}
            className="rounded-3xl border border-[#EAEAEA] bg-white p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EAEAEA] pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F7F7F5] border border-[#EAEAEA]">
                  <Package className="h-4 w-4 text-[#111111]" />
                </div>
                <div>
                  <p className="font-mono text-sm font-bold text-[#111111]">
                    {order.orderNumber}
                  </p>
                  <p className="text-xs text-[#777777]">
                    {new Date(order.createdAt).toLocaleDateString("en-IN", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}{" "}
                    · {order.paymentStatus}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="rounded-full bg-[#F5B900] px-3 py-1 font-mono text-xs font-bold text-[#111111]">
                  {order.status}
                </span>
                <span className="font-mono text-base font-bold text-[#111111]">
                  {formatINR(order.grandTotal)}
                </span>
              </div>
            </div>

            <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <ul className="space-y-1 text-xs text-[#777777]">
                {order.items.map((item, idx) => (
                  <li key={idx} className="text-[#111111] font-medium">
                    {item.quantity} × {item.name}
                  </li>
                ))}
              </ul>

              <div className="flex items-center gap-2.5 shrink-0">
                <Link
                  href={`/orders/track?order=${encodeURIComponent(order.orderNumber)}`}
                  className="inline-flex items-center gap-1 rounded-full bg-[#111111] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#262626]"
                >
                  Track
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href={`/orders/${encodeURIComponent(order.orderNumber)}`}
                  className="rounded-full border border-[#EAEAEA] px-4 py-2 text-xs font-semibold text-[#111111] hover:border-[#111111]"
                >
                  Details
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </AccountShell>
  );
}
