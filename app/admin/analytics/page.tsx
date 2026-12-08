"use client";

import { useMemo, useState } from "react";
import { Download } from "lucide-react";
import { useAdminStore } from "@/components/admin/AdminStoreProvider";
import {
  HorizontalShareBars,
  RevenueBarChart,
} from "@/components/admin/AdminCharts";
import {
  computeMonthlyRevenueSeries,
  computeProductOrderVolumes,
} from "@/lib/admin/analytics";
import { formatINR } from "@/lib/utils";

type RangeKey = "7D" | "30D" | "90D" | "ALL";

export default function AdminAnalyticsPage() {
  const { orders, products, categories, brands, customers } = useAdminStore();
  const [range, setRange] = useState<RangeKey>("ALL");
  const [anchorMs] = useState(() => Date.now());

  const scopedOrders = useMemo(() => {
    if (range === "ALL") return orders;
    const days = range === "7D" ? 7 : range === "30D" ? 30 : 90;
    const cutoff = anchorMs - days * 24 * 60 * 60 * 1000;
    return orders.filter((o) => {
      const ts = new Date(o.createdAt).getTime();
      return Number.isFinite(ts) && ts >= cutoff;
    });
  }, [orders, range, anchorMs]);

  const paidOrders = scopedOrders.filter((o) => o.paymentStatus === "Paid");
  const totalRevenue = paidOrders.reduce((acc, o) => acc + o.totalAmount, 0);
  const avgOrderValue =
    paidOrders.length > 0
      ? Math.round(totalRevenue / paidOrders.length)
      : scopedOrders.length > 0
        ? Math.round(
            scopedOrders.reduce((acc, o) => acc + o.totalAmount, 0) /
              scopedOrders.length
          )
        : 0;

  const deliveredCount = scopedOrders.filter(
    (o) => o.orderStatus === "Delivered"
  ).length;
  const fulfillmentRate =
    scopedOrders.length > 0
      ? ((deliveredCount / scopedOrders.length) * 100).toFixed(1)
      : "0.0";

  const monthlySeries = useMemo(
    () => computeMonthlyRevenueSeries(scopedOrders),
    [scopedOrders]
  );

  const orderVolumes = useMemo(
    () => computeProductOrderVolumes(scopedOrders, products),
    [scopedOrders, products]
  );

  const categoryPerf = useMemo(() => {
    const byName = new Map<string, { name: string; revenue: number; skus: number }>();
    for (const cat of categories) {
      const catProds = products.filter((p) => p.category?.id === cat.id);
      const rev = catProds.reduce(
        (sum, p) => sum + (orderVolumes.get(p.id)?.revenue ?? 0),
        0
      );
      const key = cat.name.trim().toLowerCase();
      const prev = byName.get(key) || { name: cat.name, revenue: 0, skus: 0 };
      byName.set(key, {
        name: prev.name,
        revenue: prev.revenue + rev,
        skus: prev.skus + catProds.length,
      });
    }
    return Array.from(byName.values())
      .sort((a, b) => b.revenue - a.revenue || b.skus - a.skus)
      .slice(0, 8)
      .map((item) => ({
        label: `${item.name} (${item.skus} SKUs)`,
        value: item.revenue > 0 ? item.revenue : item.skus,
        formatted: item.revenue > 0 ? formatINR(item.revenue) : "₹0 sales",
      }));
  }, [categories, products, orderVolumes]);

  const brandPerf = useMemo(() => {
    return brands
      .map((b) => {
        const brandProds = products.filter((p) => p.brand?.id === b.id);
        const rev = brandProds.reduce(
          (sum, p) => sum + (orderVolumes.get(p.id)?.revenue ?? 0),
          0
        );
        return {
          label: `${b.name} (${brandProds.length} SKUs)`,
          value: rev > 0 ? rev : brandProds.length,
          formatted: rev > 0 ? formatINR(rev) : `${brandProds.length} SKUs · ₹0`,
        };
      })
      .sort((a, b) => b.value - a.value);
  }, [brands, products, orderVolumes]);

  const exportCsv = () => {
    const rows = [
      ["Month", "OrderValue_INR", "Orders"],
      ...monthlySeries.map((r) => [
        r.month,
        String(r.revenue),
        String(r.orders),
      ]),
    ];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `lovokit-analytics-${range.toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111111]">
            Analytics &amp; Performance
          </h1>
          <p className="mt-1 text-xs text-[#777777] sm:text-sm">
            Real Supabase revenue breakdown, category &amp; OEM brand order metrics.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-full border border-[#EAEAEA] bg-white p-1">
            {(["7D", "30D", "90D", "ALL"] as RangeKey[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setRange(key)}
                className={`rounded-full px-3 py-1 font-mono text-xs font-semibold transition ${
                  range === key
                    ? "bg-[#111111] text-white"
                    : "text-[#777777] hover:text-[#111111]"
                }`}
              >
                {key}
              </button>
            ))}
          </div>

          <button
            type="button"
            disabled={monthlySeries.length === 0}
            onClick={exportCsv}
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#F5B900] px-4 text-xs font-semibold text-[#111111] transition hover:bg-[#E0A800] disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Live Summary Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-[#EAEAEA] bg-white p-5">
          <p className="text-xs text-[#777777]">Captured Paid Revenue ({range})</p>
          <p className="mt-2 font-mono text-2xl font-bold text-[#111111]">
            {formatINR(totalRevenue)}
          </p>
        </div>
        <div className="rounded-2xl border border-[#EAEAEA] bg-white p-5">
          <p className="text-xs text-[#777777]">Average Order Value</p>
          <p className="mt-2 font-mono text-2xl font-bold text-[#111111]">
            {formatINR(avgOrderValue)}
          </p>
        </div>
        <div className="rounded-2xl border border-[#EAEAEA] bg-white p-5">
          <p className="text-xs text-[#777777]">Repeat Customers</p>
          <p className="mt-2 font-mono text-2xl font-bold text-[#111111]">
            {customers.filter((c) => c.totalOrders > 1).length} / {customers.length}
          </p>
        </div>
        <div className="rounded-2xl border border-[#EAEAEA] bg-white p-5">
          <p className="text-xs text-[#777777]">Order Delivery Rate</p>
          <p className="mt-2 font-mono text-2xl font-bold text-[#111111]">
            {fulfillmentRate}%
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-3xl border border-[#EAEAEA] bg-white p-6 lg:col-span-12">
          <h2 className="mb-2 text-base font-bold text-[#111111]">
            Monthly Order Value Trajectory ({scopedOrders.length} orders)
          </h2>
          <RevenueBarChart data={monthlySeries} />
        </div>

        <div className="rounded-3xl border border-[#EAEAEA] bg-white p-6 lg:col-span-6">
          <h2 className="mb-4 text-base font-bold text-[#111111]">
            Category Sales &amp; SKU Footprint
          </h2>
          <HorizontalShareBars
            items={categoryPerf}
            emptyMessage="No categories available."
          />
        </div>

        <div className="rounded-3xl border border-[#EAEAEA] bg-white p-6 lg:col-span-6">
          <h2 className="mb-4 text-base font-bold text-[#111111]">
            OEM Brand Order Value &amp; Catalogue
          </h2>
          <HorizontalShareBars
            items={brandPerf}
            emptyMessage="No brands available."
          />
        </div>
      </div>
    </div>
  );
}
