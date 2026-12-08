"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Package } from "lucide-react";
import { AccountShell } from "@/components/account/AccountShell";
import { useCustomerAuth } from "@/components/auth/CustomerAuthProvider";
import { formatINR } from "@/lib/utils";

interface LiveOrder {
  id: string;
  order_number: string;
  created_at: string;
  status: string;
  payment_status: string;
  total_amount: number;
  items?: { name?: string; quantity?: number }[];
}

export default function AccountOrdersPage() {
  const { user } = useCustomerAuth();
  const [orders, setOrders] = useState<LiveOrder[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/account/orders", { cache: "no-store" });
        if (res.ok && active) {
          const d = (await res.json()) as { orders?: LiveOrder[] };
          setOrders(d.orders || []);
        }
      } catch {
        // Fallback
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [user?.id]);

  return (
    <AccountShell
      title="My Orders"
      subtitle="Review order statuses, GST invoices, and courier tracking links."
    >
      <div className="space-y-4">
        {loading ? (
          <div className="rounded-3xl border border-[#EAEAEA] bg-white p-8 text-center text-sm text-[#777777]">
            Loading your order history...
          </div>
        ) : orders.length === 0 ? (
          <div className="rounded-3xl border border-[#EAEAEA] bg-[#F7F7F5] p-10 text-center">
            <Package className="mx-auto h-8 w-8 text-[#777777]" />
            <h2 className="mt-3 text-base font-bold text-[#111111]">
              No orders placed yet
            </h2>
            <p className="mt-1 text-xs text-[#777777]">
              Explore industrial instruments and place your first order.
            </p>
            <Link
              href="/shop"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#F5B900] px-5 py-2.5 text-xs font-bold text-[#111111]"
            >
              Browse Instruments
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        ) : (
          orders.map((order) => (
            <div
              key={order.id}
              className="rounded-3xl border border-[#EAEAEA] bg-white p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EAEAEA] pb-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#EAEAEA] bg-[#F7F7F5]">
                    <Package className="h-4 w-4 text-[#111111]" />
                  </div>
                  <div>
                    <p className="font-mono text-sm font-bold text-[#111111]">
                      {order.order_number}
                    </p>
                    <p className="text-xs text-[#777777]">
                      {new Date(order.created_at).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}{" "}
                      · Payment: {order.payment_status}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="rounded-full bg-[#F5B900] px-3 py-1 font-mono text-xs font-bold uppercase text-[#111111]">
                    {order.status}
                  </span>
                  <span className="font-mono text-base font-bold text-[#111111]">
                    {formatINR(Number(order.total_amount || 0))}
                  </span>
                </div>
              </div>

              <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <ul className="space-y-1 text-xs text-[#777777]">
                  {(order.items || []).map((item, idx) => (
                    <li key={idx} className="font-medium text-[#111111]">
                      {item.quantity || 1} × {item.name || "Instrument"}
                    </li>
                  ))}
                </ul>

                <Link
                  href={`/orders/${encodeURIComponent(order.order_number)}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#111111] px-4 py-2 text-xs font-semibold text-[#111111] hover:bg-[#111111] hover:text-white"
                >
                  Order Details
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ))
        )}
      </div>
    </AccountShell>
  );
}
