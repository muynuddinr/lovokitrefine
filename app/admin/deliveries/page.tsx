"use client";

import { useState } from "react";
import { CheckCircle2, Search, Truck } from "lucide-react";
import { AdminPagination } from "@/components/admin/AdminPagination";
import { useAdminStore } from "@/components/admin/AdminStoreProvider";
import type { AdminDeliveryRecord } from "@/lib/types/admin";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 15;

const SHIPPING_STATUSES: AdminDeliveryRecord["shippingStatus"][] = [
  "Packed",
  "Picked Up",
  "In Transit",
  "Out for Delivery",
  "Delivered",
];

export default function AdminDeliveriesPage() {
  const { deliveries, updateDeliveryStatus } = useAdminStore();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [page, setPage] = useState(1);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftCarrier, setDraftCarrier] = useState("");
  const [draftTracking, setDraftTracking] = useState("");
  const [draftStatus, setDraftStatus] =
    useState<AdminDeliveryRecord["shippingStatus"]>("In Transit");

  const startEdit = (d: AdminDeliveryRecord) => {
    setEditingId(d.id);
    setDraftCarrier(d.carrier);
    setDraftTracking(d.trackingNumber);
    setDraftStatus(d.shippingStatus);
  };

  const handleSave = (id: string) => {
    updateDeliveryStatus(id, draftStatus, draftTracking, draftCarrier);
    setEditingId(null);
  };

  const filtered = deliveries.filter((d) => {
    const matchesStatus =
      statusFilter === "ALL" || d.shippingStatus === statusFilter;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      d.orderNumber.toLowerCase().includes(q) ||
      d.customerName.toLowerCase().includes(q) ||
      d.trackingNumber.toLowerCase().includes(q) ||
      d.carrier.toLowerCase().includes(q) ||
      d.destination.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#111111]">
          Delivery &amp; Logistics Management
        </h1>
        <p className="text-sm text-[#777777]">
          Assign couriers, update live tracking AWB numbers, and track dispatch milestones across
          India.
        </p>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {SHIPPING_STATUSES.slice(0, 4).map((st) => (
          <div
            key={st}
            className="rounded-3xl border border-[#EAEAEA] bg-white p-5"
          >
            <p className="text-xs font-medium text-[#777777]">{st}</p>
            <p className="mt-2 font-mono text-2xl font-bold text-[#111111]">
              {deliveries.filter((d) => d.shippingStatus === st).length}
            </p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-[#EAEAEA] bg-white p-4">
        <div className="relative min-w-[240px] flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777777]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search order #, AWB tracking number, courier, or city..."
            className="h-10 w-full rounded-full border border-[#EAEAEA] bg-[#F7F7F5] pl-10 pr-4 text-xs focus:border-[#111111] focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {["ALL", ...SHIPPING_STATUSES].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors",
                statusFilter === st
                  ? "bg-[#111111] text-white"
                  : "border border-[#EAEAEA] bg-[#F7F7F5] text-[#777777] hover:text-[#111111]"
              )}
            >
              {st === "ALL" ? "All Shipments" : st}
            </button>
          ))}
        </div>
      </div>

      {/* Shipments Table */}
      <div className="rounded-3xl border border-[#EAEAEA] bg-white p-6">
        {filtered.length === 0 ? (
          <div className="py-12 text-center text-sm text-[#777777]">
            <Truck className="mx-auto mb-2 h-8 w-8 text-[#777777]" />
            No shipments match your criteria.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#EAEAEA] text-[11px] font-semibold uppercase tracking-wider text-[#777777]">
                  <th className="py-3 pr-3">Order #</th>
                  <th className="py-3 pr-3">Recipient &amp; Destination</th>
                  <th className="py-3 pr-3">Courier Partner</th>
                  <th className="py-3 pr-3">Tracking AWB</th>
                  <th className="py-3 pr-3">ETA</th>
                  <th className="py-3 pr-3">Shipping Status</th>
                  <th className="py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAEAEA]">
                {paginated.map((del) => {
                  const isEditing = editingId === del.id;
                  return (
                    <tr key={del.id}>
                      <td className="py-3 pr-3 font-mono font-bold text-[#111111]">
                        {del.orderNumber}
                      </td>
                      <td className="py-3 pr-3">
                        <p className="font-semibold text-[#111111]">
                          {del.customerName}
                        </p>
                        <p className="text-[11px] text-[#777777]">
                          {del.destination}
                        </p>
                      </td>
                      <td className="py-3 pr-3">
                        {isEditing ? (
                          <input
                            type="text"
                            value={draftCarrier}
                            onChange={(e) => setDraftCarrier(e.target.value)}
                            className="h-8 w-36 rounded-lg border border-[#EAEAEA] bg-[#F7F7F5] px-2 text-xs"
                          />
                        ) : (
                          <span className="font-medium text-[#111111]">
                            {del.carrier}
                          </span>
                        )}
                      </td>
                      <td className="py-3 pr-3">
                        {isEditing ? (
                          <input
                            type="text"
                            value={draftTracking}
                            onChange={(e) => setDraftTracking(e.target.value)}
                            className="h-8 w-40 rounded-lg border border-[#EAEAEA] bg-[#F7F7F5] px-2 font-mono text-xs"
                          />
                        ) : (
                          <span className="font-mono text-[#111111]">
                            {del.trackingNumber}
                          </span>
                        )}
                      </td>
                      <td className="py-3 pr-3 font-mono text-[#777777]">
                        {del.estimatedDelivery}
                      </td>
                      <td className="py-3 pr-3">
                        {isEditing ? (
                          <select
                            value={draftStatus}
                            onChange={(e) =>
                              setDraftStatus(
                                e.target.value as AdminDeliveryRecord["shippingStatus"]
                              )
                            }
                            className="h-8 rounded-lg border border-[#EAEAEA] bg-[#F7F7F5] px-2 text-xs font-semibold"
                          >
                            {SHIPPING_STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span
                            className={cn(
                              "rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase",
                              del.shippingStatus === "Delivered"
                                ? "bg-emerald-50 text-emerald-700"
                                : del.shippingStatus === "In Transit" ||
                                    del.shippingStatus === "Out for Delivery"
                                  ? "bg-[#F5B900]/20 text-[#111111]"
                                  : "bg-[#F7F7F5] text-[#777777]"
                            )}
                          >
                            {del.shippingStatus}
                          </span>
                        )}
                      </td>
                      <td className="py-3 text-right">
                        {isEditing ? (
                          <button
                            type="button"
                            onClick={() => handleSave(del.id)}
                            className="inline-flex h-8 items-center gap-1 rounded-full bg-[#F5B900] px-3 text-[11px] font-bold text-[#111111]"
                          >
                            <CheckCircle2 className="h-3 w-3" />
                            Save
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => startEdit(del)}
                            className="inline-flex h-8 items-center rounded-full border border-[#EAEAEA] bg-white px-3 text-[11px] font-semibold text-[#111111] hover:border-[#111111]"
                          >
                            Update
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        <AdminPagination
          page={safePage}
          totalPages={totalPages}
          totalItems={filtered.length}
          itemLabel="shipments"
          onPageChange={setPage}
        />
      </div>
    </div>
  );
}
