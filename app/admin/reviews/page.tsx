"use client";

import { useState } from "react";
import { CheckCircle2, EyeOff, Search, Star } from "lucide-react";
import { useAdminStore } from "@/components/admin/AdminStoreProvider";
import type { AdminReviewRecord } from "@/lib/types/admin";
import { cn } from "@/lib/utils";

export default function AdminReviewsPage() {
  const { reviews, updateReviewStatus } = useAdminStore();
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [query, setQuery] = useState("");

  const filtered = reviews.filter((rev) => {
    const matchesStatus = statusFilter === "ALL" || rev.status === statusFilter;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      rev.productName.toLowerCase().includes(q) ||
      rev.customerName.toLowerCase().includes(q) ||
      rev.comment.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#111111]">
          Product Reviews &amp; Ratings
        </h1>
        <p className="text-sm text-[#777777]">
          Moderate customer reviews, inspect verified-purchase feedback, and approve storefront
          visibility.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-[#EAEAEA] bg-white p-4">
        <div className="relative min-w-[240px] flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777777]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by instrument, customer, or review text..."
            className="h-10 w-full rounded-full border border-[#EAEAEA] bg-[#F7F7F5] pl-10 pr-4 text-xs focus:border-[#111111] focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {["ALL", "Published", "Pending", "Hidden"].map((st) => (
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
              {st === "ALL" ? "All Reviews" : st}
            </button>
          ))}
        </div>
      </div>

      {/* Review Cards */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="rounded-3xl border border-[#EAEAEA] bg-white py-12 text-center text-sm text-[#777777]">
            <Star className="mx-auto mb-2 h-8 w-8 text-[#777777]" />
            No reviews found.
          </div>
        ) : (
          filtered.map((rev: AdminReviewRecord) => (
            <div
              key={rev.id}
              className="rounded-3xl border border-[#EAEAEA] bg-white p-5 flex flex-wrap items-start justify-between gap-4"
            >
              <div className="max-w-2xl space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-bold text-[#111111]">
                    {rev.productName}
                  </span>
                  {rev.verifiedPurchase && (
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
                      Verified Purchase
                    </span>
                  )}
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase",
                      rev.status === "Published"
                        ? "bg-[#111111] text-white"
                        : rev.status === "Pending"
                          ? "bg-[#F5B900]/25 text-[#111111]"
                          : "bg-[#F7F7F5] text-[#777777]"
                    )}
                  >
                    {rev.status}
                  </span>
                </div>

                <div className="flex items-center gap-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={cn(
                        "h-3.5 w-3.5",
                        i < rev.rating
                          ? "fill-[#F5B900] text-[#F5B900]"
                          : "text-[#EAEAEA]"
                      )}
                    />
                  ))}
                  <span className="ml-2 text-xs font-semibold text-[#111111]">
                    {rev.customerName}
                  </span>
                  <span className="text-xs text-[#777777]">
                    · {new Date(rev.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <p className="text-xs leading-relaxed text-[#444444]">
                  {rev.comment}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => updateReviewStatus(rev.id, "Published")}
                  className={cn(
                    "inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-xs font-bold",
                    rev.status === "Published"
                      ? "bg-[#F5B900] text-[#111111]"
                      : "border border-[#EAEAEA] bg-white text-[#111111] hover:border-[#111111]"
                  )}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Approve
                </button>
                <button
                  type="button"
                  onClick={() => updateReviewStatus(rev.id, "Hidden")}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#EAEAEA] bg-[#F7F7F5] px-4 text-xs font-semibold text-[#777777] hover:text-[#111111]"
                >
                  <EyeOff className="h-3.5 w-3.5" />
                  Hide
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
