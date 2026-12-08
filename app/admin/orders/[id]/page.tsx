"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  FileText,
  MapPin,
  Truck,
  User,
} from "lucide-react";
import { useAdminStore } from "@/components/admin/AdminStoreProvider";
import type { OrderStatus } from "@/lib/types/admin";
import { formatINR } from "@/lib/utils";

const ALL_STATUSES: OrderStatus[] = [
  "New",
  "Processing",
  "Confirmed",
  "Shipped",
  "Delivered",
  "Cancelled",
  "Refunded",
];

export default function AdminOrderDetailPage() {
  const params = useParams<{ id: string }>();
  const { orders, updateOrderStatus } = useAdminStore();
  const order = orders.find((o) => o.id === params.id || o.orderNumber === params.id);

  const [nextStatus, setNextStatus] = useState<OrderStatus | null>(null);
  const [statusNote, setStatusNote] = useState("");
  const [updatedBanner, setUpdatedBanner] = useState(false);

  const effectiveNextStatus = nextStatus ?? order?.orderStatus ?? "Processing";

  if (!order) {
    return (
      <div className="rounded-3xl border border-[#EAEAEA] bg-white p-10 text-center">
        <h1 className="text-lg font-bold text-[#111111]">Order Not Found</h1>
        <Link
          href="/admin/orders"
          className="mt-4 inline-block rounded-full bg-[#F5B900] px-5 py-2 text-xs font-semibold text-[#111111]"
        >
          Back to Orders
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/orders"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#EAEAEA] bg-white hover:border-[#111111]"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="font-mono text-2xl font-bold text-[#111111]">
                {order.orderNumber}
              </h1>
              <span className="rounded-full bg-[#F5B900] px-3 py-1 font-mono text-xs font-bold text-[#111111]">
                {order.orderStatus}
              </span>
            </div>
            <p className="text-xs text-[#777777]">
              Placed {new Date(order.createdAt).toLocaleString("en-IN")} · Payment:{" "}
              {order.paymentStatus}
            </p>
          </div>
        </div>

        {updatedBanner && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3.5 py-1.5 text-xs font-semibold text-emerald-700">
            <CheckCircle2 className="h-4 w-4" />
            Order status updated &amp; timeline logged
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left 8 Columns */}
        <div className="space-y-6 lg:col-span-8">
          {/* Line Items */}
          <div className="rounded-3xl border border-[#EAEAEA] bg-white p-6">
            <h2 className="mb-4 text-base font-bold text-[#111111]">
              Ordered Instruments
            </h2>
            <div className="divide-y divide-[#EAEAEA]">
              {order.items.map((item) => (
                <div
                  key={item.productId}
                  className="flex flex-col gap-4 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-4">
                    <div className="relative h-14 w-14 shrink-0 rounded-xl border border-[#EAEAEA] bg-[#F7F7F5]">
                      {item.imageUrl && (
                        <Image
                          src={item.imageUrl}
                          alt={item.name}
                          fill
                          sizes="56px"
                          className="object-contain p-1.5"
                        />
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[#111111]">
                        {item.name}
                      </p>
                      <p className="font-mono text-[11px] text-[#777777]">
                        Model: {item.modelNumber} · SKU: {item.sku}
                      </p>
                    </div>
                  </div>
                  <div className="text-right font-mono text-xs">
                    <p className="text-[#777777]">
                      {item.quantity} × {formatINR(item.unitPrice)}
                    </p>
                    <p className="text-sm font-bold text-[#111111]">
                      {formatINR(item.quantity * item.unitPrice)}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <dl className="mt-4 space-y-2 border-t border-[#EAEAEA] pt-4 text-xs">
              <div className="flex justify-between text-[#777777]">
                <dt>Taxable Subtotal</dt>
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
              <div className="flex justify-between text-[#777777]">
                <dt>Shipping</dt>
                <dd className="font-mono font-semibold text-emerald-700">
                  {order.shippingFee === 0 ? "FREE" : formatINR(order.shippingFee)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-[#EAEAEA] pt-3 text-base font-bold text-[#111111]">
                <dt>Grand Total</dt>
                <dd className="font-mono">{formatINR(order.totalAmount)}</dd>
              </div>
            </dl>
          </div>

          {/* Addresses */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="rounded-3xl border border-[#EAEAEA] bg-white p-6">
              <h3 className="flex items-center gap-2 text-sm font-bold text-[#111111]">
                <MapPin className="h-4 w-4 text-[#F5B900]" />
                Shipping Address
              </h3>
              <p className="mt-3 text-xs leading-relaxed text-[#777777]">
                {order.shippingAddress}
              </p>
              {order.carrier && (
                <p className="mt-3 flex items-center gap-1.5 font-mono text-[11px] font-semibold text-[#111111]">
                  <Truck className="h-3.5 w-3.5" />
                  {order.carrier} · AWB: {order.trackingNumber}
                </p>
              )}
            </div>
            <div className="rounded-3xl border border-[#EAEAEA] bg-white p-6">
              <h3 className="flex items-center gap-2 text-sm font-bold text-[#111111]">
                <FileText className="h-4 w-4 text-[#F5B900]" />
                Billing &amp; GST Info
              </h3>
              <p className="mt-3 text-xs leading-relaxed text-[#777777]">
                {order.billingAddress}
              </p>
              {order.gstin && (
                <p className="mt-3 font-mono text-xs font-bold text-[#111111]">
                  GSTIN: {order.gstin}
                </p>
              )}
            </div>
          </div>

          {/* Order Timeline */}
          <div className="rounded-3xl border border-[#EAEAEA] bg-white p-6">
            <h2 className="mb-4 text-base font-bold text-[#111111]">Order Timeline</h2>
            <ol className="space-y-4">
              {order.timeline.map((event, idx) => (
                <li key={idx} className="flex items-start gap-3">
                  <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-[#F5B900]" />
                  <div>
                    <p className="text-xs font-bold text-[#111111]">{event.title}</p>
                    <p className="font-mono text-[10px] text-[#777777]">
                      {event.timestamp}
                    </p>
                    {event.note && (
                      <p className="mt-0.5 text-xs text-[#777777]">{event.note}</p>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* Right 4 Columns: Status Control & Customer */}
        <div className="space-y-6 lg:col-span-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateOrderStatus(order.id, effectiveNextStatus, statusNote.trim() || undefined);
              setStatusNote("");
              setUpdatedBanner(true);
              setTimeout(() => setUpdatedBanner(false), 2500);
            }}
            className="rounded-3xl border border-[#EAEAEA] bg-white p-6 space-y-4"
          >
            <h2 className="text-base font-bold text-[#111111]">
              Update Order Status
            </h2>
            <div>
              <label className="block text-xs font-semibold">Fulfillment Status</label>
              <select
                value={effectiveNextStatus}
                onChange={(e) => setNextStatus(e.target.value as OrderStatus)}
                className="mt-1.5 h-11 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-3.5 text-sm font-semibold"
              >
                {ALL_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold">
                Dispatch / Internal Note
              </label>
              <textarea
                rows={3}
                value={statusNote}
                onChange={(e) => setStatusNote(e.target.value)}
                placeholder="e.g. AWB assigned, QC passed..."
                className="mt-1.5 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] p-3 text-xs"
              />
            </div>
            <button
              type="submit"
              className="h-10 w-full rounded-full bg-[#F5B900] text-xs font-semibold text-[#111111] transition hover:bg-[#E0A800]"
            >
              Apply Status Update
            </button>
          </form>

          <div className="rounded-3xl border border-[#EAEAEA] bg-white p-6 space-y-3">
            <h3 className="flex items-center gap-2 text-sm font-bold text-[#111111]">
              <User className="h-4 w-4" />
              Customer Info
            </h3>
            <p className="text-sm font-semibold text-[#111111]">{order.customerName}</p>
            <p className="text-xs text-[#777777]">{order.organization}</p>
            <p className="text-xs text-[#777777]">{order.customerEmail}</p>
            <p className="font-mono text-xs text-[#111111]">{order.customerPhone}</p>
            <Link
              href={`/admin/customers/${order.customerId}`}
              className="mt-2 inline-block text-xs font-semibold text-[#111111] underline"
            >
              Open Customer Profile →
            </Link>
          </div>

          <div className="rounded-3xl border border-[#EAEAEA] bg-white p-6 space-y-2">
            <h3 className="flex items-center gap-2 text-sm font-bold text-[#111111]">
              <CreditCard className="h-4 w-4" />
              Payment Details
            </h3>
            <p className="text-xs text-[#777777]">Method: {order.paymentMethod}</p>
            <p className="text-xs font-semibold text-[#111111]">
              Status: {order.paymentStatus}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
