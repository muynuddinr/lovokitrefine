"use client";

import Image from "next/image";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  Award,
  Clock,
  FolderTree,
  IndianRupee,
  Layers,
  Package,
  ShoppingCart,
  TrendingUp,
  UploadCloud,
  Users,
} from "lucide-react";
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

export default function AdminDashboardPage() {
  const {
    orders,
    products,
    customers,
    categories,
    subcategories,
    brands,
    enquiries,
  } = useAdminStore();

  const paidOrders = orders.filter((o) => o.paymentStatus === "Paid");
  const paidRevenue = paidOrders.reduce((acc, o) => acc + o.totalAmount, 0);

  const pendingOrders = orders.filter(
    (o) => o.orderStatus === "New" || o.orderStatus === "Processing"
  ).length;

  const lowStockProducts = products.filter(
    (p) => (p.stockQuantity ?? 0) <= p.lowStockThreshold
  );

  const monthlySeries = computeMonthlyRevenueSeries(orders);
  const productOrderVol = computeProductOrderVolumes(orders, products);

  const primaryKpis = [
    {
      label: "Paid Revenue",
      value: formatINR(paidRevenue),
      delta: `${paidOrders.length} paid · ${orders.length - paidOrders.length} pending`,
      icon: IndianRupee,
      href: "/admin/analytics",
      accent: true,
    },
    {
      label: "Total Orders",
      value: String(orders.length),
      delta: `${orders.filter((o) => o.orderStatus === "Delivered").length} delivered`,
      icon: ShoppingCart,
      href: "/admin/orders",
    },
    {
      label: "Total Products",
      value: String(products.length),
      delta: `${products.filter((p) => p.status === "Active").length} active · ${products.filter((p) => p.status !== "Active").length} inactive`,
      icon: Package,
      href: "/admin/products",
    },
    {
      label: "Total Brands",
      value: String(brands.length),
      delta: `${brands.filter((b) => b.featured).length} featured`,
      icon: Award,
      href: "/admin/brands",
    },
    {
      label: "Total Categories",
      value: String(categories.length),
      delta: "Brand-scoped hierarchy",
      icon: FolderTree,
      href: "/admin/categories",
    },
    {
      label: "Total Subcategories",
      value: String(subcategories.length),
      delta: "Supabase taxonomy",
      icon: Layers,
      href: "/admin/subcategories",
    },
    {
      label: "Total Customers",
      value: String(customers.length),
      delta: `${customers.filter((c) => c.status === "VIP B2B").length} VIP B2B`,
      icon: Users,
      href: "/admin/customers",
    },
    {
      label: "Pending Orders",
      value: String(pendingOrders),
      delta: `${enquiries.filter((e) => e.status === "New").length} open quotes`,
      icon: Clock,
      href: "/admin/orders",
    },
    {
      label: "Low Stock Products",
      value: String(lowStockProducts.length),
      delta: `${products.filter((p) => (p.stockQuantity ?? 0) === 0).length} out of stock`,
      icon: AlertTriangle,
      href: "/admin/inventory",
    },
  ];

  // Aggregate SKU distribution cleanly across categories
  const categorySkuBuckets = new Map<string, { name: string; count: number }>();
  for (const cat of categories) {
    const key = cat.name.trim().toLowerCase();
    const count = products.filter((p) => p.category?.id === cat.id).length;
    const prev = categorySkuBuckets.get(key) || { name: cat.name, count: 0 };
    categorySkuBuckets.set(key, { name: prev.name, count: prev.count + count });
  }
  const categoryShares = Array.from(categorySkuBuckets.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, 8)
    .map((b) => ({
      label: b.name,
      value: b.count,
      formatted: `${b.count} SKUs`,
    }));

  const topOrderedProducts = [...products]
    .sort((a, b) => {
      const aUnits = productOrderVol.get(a.id)?.units ?? 0;
      const bUnits = productOrderVol.get(b.id)?.units ?? 0;
      if (bUnits !== aUnits) return bUnits - aUnits;
      return (b.price ?? 0) - (a.price ?? 0);
    })
    .slice(0, 5);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#111111]">
            Operations Overview
          </h1>
          <p className="mt-1 text-xs text-[#777777] sm:text-sm">
            Live LOVOKIT telemetry from Supabase — Brand → Category → Subcategory →
            Product hierarchy, orders, and customers.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/admin/import/products"
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#111111] bg-white px-4 text-xs font-semibold text-[#111111] transition hover:bg-[#111111] hover:text-white"
          >
            <UploadCloud className="h-3.5 w-3.5" />
            Product Importer
          </Link>
          <Link
            href="/admin/import/prices"
            className="inline-flex h-9 items-center rounded-full border border-[#EAEAEA] bg-white px-4 text-xs font-semibold text-[#111111] transition hover:border-[#111111]"
          >
            Price Excel Importer
          </Link>
          <Link
            href="/admin/products/new"
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#F5B900] px-4 text-xs font-semibold text-[#111111] transition hover:bg-[#E0A800]"
          >
            Add Instrument
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* 9 Live KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {primaryKpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Link
              key={kpi.label}
              href={kpi.href}
              className={`group rounded-2xl border p-5 transition ${
                kpi.accent
                  ? "border-[#111111] bg-[#111111] text-white"
                  : "border-[#EAEAEA] bg-white hover:border-[#111111]"
              }`}
            >
              <div className="flex items-center justify-between">
                <span
                  className={`text-xs font-medium ${
                    kpi.accent ? "text-white/75" : "text-[#777777]"
                  }`}
                >
                  {kpi.label}
                </span>
                <Icon
                  className={`h-4 w-4 ${
                    kpi.accent ? "text-[#F5B900]" : "text-[#111111]"
                  }`}
                />
              </div>
              <div className="mt-2.5 flex items-baseline justify-between gap-2">
                <p className="font-mono text-2xl font-bold tracking-tight">
                  {kpi.value}
                </p>
                <p
                  className={`text-[11px] ${
                    kpi.accent ? "text-[#F5B900]" : "text-[#777777]"
                  }`}
                >
                  {kpi.delta}
                </p>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Order Value Timeline & Category Catalog Distribution */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-3xl border border-[#EAEAEA] bg-white p-6 lg:col-span-7">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-bold text-[#111111]">
              <TrendingUp className="h-4 w-4 text-[#F5B900]" />
              Order Volume by Month
            </h2>
            <Link
              href="/admin/analytics"
              className="text-xs font-semibold text-[#111111] hover:underline"
            >
              Full Analytics →
            </Link>
          </div>
          <RevenueBarChart data={monthlySeries} />
        </div>

        <div className="rounded-3xl border border-[#EAEAEA] bg-white p-6 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-[#111111]">
              Catalogue Distribution by Category
            </h2>
            <span className="rounded-full border border-[#EAEAEA] bg-[#F7F7F5] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#111111]">
              {categories.length} DB Categories
            </span>
          </div>
          <HorizontalShareBars
            items={categoryShares}
            emptyMessage="No categories found in Supabase."
          />
        </div>
      </div>

      {/* Recent Orders, Top Instruments & Recent Customers */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="rounded-3xl border border-[#EAEAEA] bg-white p-6 xl:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-[#111111]">Recent Orders</h2>
            <Link
              href="/admin/orders"
              className="text-xs font-semibold text-[#111111] hover:underline"
            >
              All Orders →
            </Link>
          </div>
          {orders.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#EAEAEA] bg-[#F7F7F5] p-8 text-center text-xs text-[#777777]">
              No customer orders recorded in Supabase yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#EAEAEA] font-mono text-[10px] uppercase text-[#777777]">
                  <tr>
                    <th className="py-2.5 pr-4">Order</th>
                    <th className="py-2.5 pr-4">Customer</th>
                    <th className="py-2.5 pr-4">Payment</th>
                    <th className="py-2.5 pr-4">Status</th>
                    <th className="py-2.5 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAEAEA]">
                  {orders.slice(0, 5).map((ord) => (
                    <tr key={ord.id} className="hover:bg-[#F7F7F5]/60">
                      <td className="py-3 pr-4 font-mono font-bold text-[#111111]">
                        <Link
                          href={`/admin/orders/${ord.id}`}
                          className="hover:underline"
                        >
                          {ord.orderNumber}
                        </Link>
                      </td>
                      <td className="py-3 pr-4">
                        <p className="font-semibold text-[#111111]">
                          {ord.customerName}
                        </p>
                        <p className="text-[11px] text-[#777777]">
                          {ord.organization || ord.customerEmail || "Buyer"}
                        </p>
                      </td>
                      <td className="py-3 pr-4">
                        <span
                          className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold ${
                            ord.paymentStatus === "Paid"
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-[#F7F7F5] text-[#777777]"
                          }`}
                        >
                          {ord.paymentStatus}
                        </span>
                      </td>
                      <td className="py-3 pr-4">
                        <span className="rounded-full bg-[#F5B900]/25 px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#111111]">
                          {ord.orderStatus}
                        </span>
                      </td>
                      <td className="py-3 text-right font-mono font-bold text-[#111111]">
                        {formatINR(ord.totalAmount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="space-y-6 xl:col-span-5">
          <div className="rounded-3xl border border-[#EAEAEA] bg-white p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-bold text-[#111111]">
                Ordered &amp; Top Catalogue Products
              </h2>
              <Link
                href="/admin/products"
                className="text-xs font-semibold text-[#111111] hover:underline"
              >
                All Products →
              </Link>
            </div>
            {topOrderedProducts.length === 0 ? (
              <p className="text-xs text-[#777777]">No products in catalogue.</p>
            ) : (
              <div className="space-y-2.5">
                {topOrderedProducts.map((prod) => {
                  const orderedUnits = productOrderVol.get(prod.id)?.units ?? 0;
                  return (
                    <Link
                      key={prod.id}
                      href={`/admin/products/${prod.id}`}
                      className="flex items-center gap-3 rounded-2xl border border-[#EAEAEA] bg-[#F7F7F5] p-2.5 transition hover:border-[#111111] hover:bg-white"
                    >
                      <div className="relative h-11 w-11 shrink-0 rounded-xl border border-[#EAEAEA] bg-white">
                        {prod.images[0] && (
                          <Image
                            src={prod.images[0]}
                            alt={prod.name}
                            fill
                            sizes="44px"
                            className="object-contain p-1"
                          />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-[#111111]">
                          {prod.name}
                        </p>
                        <p className="font-mono text-[10px] text-[#777777]">
                          {prod.brand?.name} · Stock: {prod.stockQuantity ?? 0}
                          {orderedUnits > 0 ? ` · ${orderedUnits} sold` : ""}
                        </p>
                      </div>
                      <span className="font-mono text-xs font-bold text-[#111111]">
                        {formatINR(prod.price)}
                      </span>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          <div className="rounded-3xl border border-[#EAEAEA] bg-white p-6">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-bold text-[#111111]">
                Latest Customer Registrations
              </h2>
              <Link
                href="/admin/customers"
                className="text-xs font-semibold text-[#111111] hover:underline"
              >
                View All →
              </Link>
            </div>
            {customers.length === 0 ? (
              <p className="text-xs text-[#777777]">
                No customer accounts registered yet.
              </p>
            ) : (
              <ul className="divide-y divide-[#EAEAEA]">
                {customers.slice(0, 4).map((cust) => (
                  <li
                    key={cust.id}
                    className="flex items-center justify-between py-2.5 text-xs"
                  >
                    <div className="min-w-0 pr-3">
                      <Link
                        href={`/admin/customers/${cust.id}`}
                        className="block truncate font-semibold text-[#111111] hover:underline"
                      >
                        {cust.name}
                      </Link>
                      <p className="truncate text-[11px] text-[#777777]">
                        {cust.email} · {cust.organization}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full border border-[#EAEAEA] bg-[#F7F7F5] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#111111]">
                      {cust.status}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
