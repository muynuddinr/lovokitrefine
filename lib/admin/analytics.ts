import type { AdminOrder, AdminProduct } from "@/lib/types/admin";

export interface MonthlyRevenuePoint {
  month: string;
  revenue: number;
  orders: number;
}

/**
 * Aggregates real orders into chronological monthly buckets.
 * Returns up to the 6 most recent active months (or empty array if no orders).
 */
export function computeMonthlyRevenueSeries(
  orders: AdminOrder[]
): MonthlyRevenuePoint[] {
  if (orders.length === 0) return [];

  const buckets = new Map<
    string,
    { sortKey: string; label: string; revenue: number; orders: number }
  >();

  for (const ord of orders) {
    const dt = new Date(ord.createdAt);
    if (Number.isNaN(dt.getTime())) continue;
    const year = dt.getUTCFullYear();
    const monthIdx = dt.getUTCMonth();
    const sortKey = `${year}-${String(monthIdx + 1).padStart(2, "0")}`;
    const label = dt.toLocaleDateString("en-IN", {
      month: "short",
      year: "2-digit",
      timeZone: "UTC",
    });

    const prev = buckets.get(sortKey) || {
      sortKey,
      label,
      revenue: 0,
      orders: 0,
    };
    const orderRevenue =
      ord.orderStatus !== "Cancelled" && ord.orderStatus !== "Refunded"
        ? ord.totalAmount
        : 0;

    buckets.set(sortKey, {
      sortKey,
      label,
      revenue: prev.revenue + orderRevenue,
      orders: prev.orders + 1,
    });
  }

  return Array.from(buckets.values())
    .sort((a, b) => a.sortKey.localeCompare(b.sortKey))
    .slice(-6)
    .map((b) => ({
      month: b.label,
      revenue: b.revenue,
      orders: b.orders,
    }));
}

/**
 * Computes real unit quantities ordered per product ID across non-cancelled orders.
 */
export function computeProductOrderVolumes(
  orders: AdminOrder[],
  products: AdminProduct[]
): Map<string, { revenue: number; units: number }> {
  const byId = new Map<string, { revenue: number; units: number }>();
  const productByModel = new Map<string, string>();
  for (const p of products) {
    if (p.modelNumber) productByModel.set(p.modelNumber.toLowerCase(), p.id);
    productByModel.set(p.name.toLowerCase(), p.id);
  }

  for (const ord of orders) {
    if (ord.orderStatus === "Cancelled" || ord.orderStatus === "Refunded") continue;
    for (const item of ord.items) {
      const pid =
        item.productId ||
        productByModel.get(item.modelNumber.toLowerCase()) ||
        productByModel.get(item.name.toLowerCase()) ||
        "";
      if (!pid) continue;
      const prev = byId.get(pid) || { revenue: 0, units: 0 };
      byId.set(pid, {
        revenue: prev.revenue + item.unitPrice * item.quantity,
        units: prev.units + item.quantity,
      });
    }
  }
  return byId;
}
