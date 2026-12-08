"use client";

import { useState } from "react";
import { formatINR } from "@/lib/utils";

interface RevenuePoint {
  month: string;
  revenue: number;
  orders: number;
}

export function RevenueBarChart({ data }: { data: RevenuePoint[] }) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(
    data.length > 0 ? data.length - 1 : null
  );

  if (data.length === 0) {
    return (
      <div className="flex h-52 items-center justify-center rounded-2xl border border-dashed border-[#EAEAEA] bg-[#F7F7F5] text-xs text-[#777777]">
        No order transactions recorded yet to plot monthly revenue.
      </div>
    );
  }

  const maxRevenue = Math.max(...data.map((d) => d.revenue), 1);
  const safeHovered =
    hoveredIdx !== null && hoveredIdx < data.length ? hoveredIdx : data.length - 1;
  const activePoint = data[safeHovered] ?? null;

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs text-[#777777]">Selected Period Order Value</p>
          <p className="font-mono text-lg font-bold text-[#111111]">
            {activePoint
              ? `${activePoint.month}: ${formatINR(activePoint.revenue)} (${activePoint.orders} order${activePoint.orders === 1 ? "" : "s"})`
              : "Hover bars to inspect"}
          </p>
        </div>
        <div className="flex items-center gap-3 text-[11px] text-[#777777]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#111111]" />
            Monthly Value
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-[#F5B900]" />
            Selected Month
          </span>
        </div>
      </div>

      <div
        className="grid gap-3 items-end h-52 pt-4 border-b border-[#EAEAEA] pb-2"
        style={{
          gridTemplateColumns: `repeat(${Math.max(data.length, 1)}, minmax(0, 1fr))`,
        }}
      >
        {data.map((point, idx) => {
          const pct =
            point.revenue > 0
              ? Math.max(12, Math.round((point.revenue / maxRevenue) * 100))
              : 6;
          const isActive = safeHovered === idx;
          return (
            <button
              key={point.month}
              type="button"
              onMouseEnter={() => setHoveredIdx(idx)}
              onFocus={() => setHoveredIdx(idx)}
              className="group flex h-full flex-col items-center justify-end gap-2 focus:outline-none"
            >
              <span className="font-mono text-[10px] font-semibold text-[#777777] opacity-0 transition group-hover:opacity-100">
                {formatINR(point.revenue)}
              </span>
              <div className="relative flex w-full max-w-[52px] flex-1 items-end">
                <div
                  style={{ height: `${pct}%` }}
                  className={`w-full rounded-t-xl transition-all duration-300 ${
                    isActive
                      ? "bg-[#F5B900]"
                      : "bg-[#111111] group-hover:bg-[#F5B900]"
                  }`}
                />
              </div>
              <span
                className={`font-mono text-xs ${
                  isActive ? "font-bold text-[#111111]" : "text-[#777777]"
                }`}
              >
                {point.month}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function HorizontalShareBars({
  items,
  emptyMessage = "No records available.",
}: {
  items: { label: string; value: number; formatted: string }[];
  emptyMessage?: string;
}) {
  if (items.length === 0) {
    return (
      <div className="flex h-40 items-center justify-center rounded-2xl border border-dashed border-[#EAEAEA] bg-[#F7F7F5] text-xs text-[#777777]">
        {emptyMessage}
      </div>
    );
  }

  const max = Math.max(...items.map((i) => i.value), 1);

  return (
    <div className="space-y-3.5">
      {items.map((item, idx) => {
        const width =
          item.value > 0 ? Math.max(6, Math.round((item.value / max) * 100)) : 2;
        return (
          <div key={item.label}>
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[#111111] truncate pr-3">
                {item.label}
              </span>
              <span className="font-mono font-semibold text-[#111111] shrink-0">
                {item.formatted}
              </span>
            </div>
            <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-[#F7F7F5] border border-[#EAEAEA]">
              <div
                style={{ width: `${width}%` }}
                className={`h-full rounded-full transition-all duration-500 ${
                  idx === 0 && item.value > 0 ? "bg-[#F5B900]" : "bg-[#111111]"
                }`}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
