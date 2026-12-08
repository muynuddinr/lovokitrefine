"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  Building2,
  Heart,
  MapPin,
  Package,
  ShoppingBag,
  Truck,
  User,
} from "lucide-react";
import { AccountShell } from "@/components/account/AccountShell";
import { useCustomerAuth } from "@/components/auth/CustomerAuthProvider";
import { useCart } from "@/components/cart/CartProvider";
import { useWishlist } from "@/components/wishlist/WishlistProvider";
import type { CatalogProduct } from "@/lib/types/catalog";
import { formatINR } from "@/lib/utils";

interface LiveOrderRow {
  id: string;
  order_number: string;
  created_at: string;
  status: string;
  payment_status: string;
  total_amount: number;
  items?: { name?: string; quantity?: number }[];
}

export default function AccountDashboardPage() {
  const { user, loading: authLoading } = useCustomerAuth();
  const { totalItems: cartCount, subtotal: cartSubtotal } = useCart();
  const { ids: wishlistIds } = useWishlist();

  const [orders, setOrders] = useState<LiveOrderRow[]>([]);
  const [catalogProducts, setCatalogProducts] = useState<CatalogProduct[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [ordersRes, catRes] = await Promise.all([
          fetch("/api/account/orders", { cache: "no-store" }),
          fetch("/api/catalogue", { cache: "no-store" }),
        ]);
        if (ordersRes.ok && active) {
          const d = (await ordersRes.json()) as { orders?: LiveOrderRow[] };
          setOrders(d.orders || []);
        }
        if (catRes.ok && active) {
          const c = (await catRes.json()) as { products?: CatalogProduct[] };
          setCatalogProducts(c.products || []);
        }
      } catch {
        // Offline / unauthenticated fallback
      } finally {
        if (active) setLoadingOrders(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [user?.id]);

  const savedProducts = catalogProducts
    .filter((p) => wishlistIds.includes(p.id))
    .slice(0, 3);
  const activeShipments = orders.filter(
    (o) => String(o.status).toLowerCase() !== "delivered"
  ).length;
  const fullName = user?.full_name || "Customer";
  const primaryAddress = [
    user?.address_line_1,
    user?.address_line_2,
    user?.city,
    user?.state,
    user?.pincode,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <AccountShell
      title="Account Dashboard"
      subtitle={`Welcome back, ${fullName}. Track shipments, GST invoices, and saved equipment.`}
    >
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-4 rounded-3xl bg-[#111111] p-6 text-white sm:flex-row sm:items-center sm:p-8">
          <div>
            <span className="inline-block rounded-full bg-[#F5B900] px-3 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#111111]">
              {user?.customer_number || "CUSTOMER PORTAL"}
            </span>
            <h2 className="mt-3 text-xl font-bold sm:text-2xl">
              {authLoading ? "Loading account..." : `Welcome back, ${fullName}`}
            </h2>
            <p className="mt-1 text-xs text-white/75 sm:text-sm">
              {user?.company_name || "Individual Buyer"} · GSTIN:{" "}
              {user?.gst_number || "Not Set"}
            </p>
          </div>
          <Link
            href="/account/profile"
            className="inline-flex h-10 shrink-0 items-center gap-2 rounded-full bg-white px-5 text-xs font-semibold text-[#111111] transition hover:bg-[#F5B900]"
          >
            Edit Profile
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-2xl border border-[#EAEAEA] bg-[#F7F7F5] p-5">
            <Package className="h-4 w-4 text-[#111111]" />
            <p className="mt-3 font-mono text-2xl font-bold text-[#111111]">
              {orders.length}
            </p>
            <p className="text-xs text-[#777777]">Total Orders</p>
          </div>
          <div className="rounded-2xl border border-[#EAEAEA] bg-[#F7F7F5] p-5">
            <Truck className="h-4 w-4 text-[#111111]" />
            <p className="mt-3 font-mono text-2xl font-bold text-[#111111]">
              {activeShipments}
            </p>
            <p className="text-xs text-[#777777]">Active Shipments</p>
          </div>
          <div className="rounded-2xl border border-[#EAEAEA] bg-[#F7F7F5] p-5">
            <Heart className="h-4 w-4 text-[#111111]" />
            <p className="mt-3 font-mono text-2xl font-bold text-[#111111]">
              {wishlistIds.length}
            </p>
            <p className="text-xs text-[#777777]">Wishlist Items</p>
          </div>
          <div className="rounded-2xl border border-[#EAEAEA] bg-[#F7F7F5] p-5">
            <MapPin className="h-4 w-4 text-[#111111]" />
            <p className="mt-3 font-mono text-2xl font-bold text-[#111111]">
              {primaryAddress ? 1 : 0}
            </p>
            <p className="text-xs text-[#777777]">Saved Address</p>
          </div>
        </div>

        <div className="rounded-3xl border border-[#EAEAEA] bg-white p-6">
          <div className="flex items-center justify-between border-b border-[#EAEAEA] pb-4">
            <h3 className="text-base font-bold text-[#111111]">Recent Orders</h3>
            <Link
              href="/account/orders"
              className="text-xs font-semibold text-[#111111] hover:underline"
            >
              View All Orders →
            </Link>
          </div>

          {loadingOrders ? (
            <p className="py-6 text-xs text-[#777777]">Loading orders...</p>
          ) : orders.length === 0 ? (
            <div className="py-6 text-xs text-[#777777]">
              You have not placed any orders yet.{" "}
              <Link href="/shop" className="font-semibold text-[#111111] underline">
                Browse instruments
              </Link>
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              {orders.slice(0, 3).map((order) => (
                <div
                  key={order.id}
                  className="flex flex-col justify-between gap-3 rounded-2xl border border-[#EAEAEA] bg-[#F7F7F5] p-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#111111]">
                        {order.order_number}
                      </span>
                      <span className="rounded-full bg-[#F5B900] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[#111111]">
                        {order.status}
                      </span>
                    </div>
                    <p className="mt-1 line-clamp-1 text-xs text-[#777777]">
                      {order.items?.[0]?.name || "LOVOKIT Order"}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="font-mono text-sm font-bold text-[#111111]">
                      {formatINR(Number(order.total_amount || 0))}
                    </span>
                    <Link
                      href={`/orders/${encodeURIComponent(order.order_number)}`}
                      className="rounded-full border border-[#111111] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#111111] transition hover:bg-[#111111] hover:text-white"
                    >
                      Details
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-3xl border border-[#EAEAEA] bg-white p-6">
            <div className="flex items-center justify-between border-b border-[#EAEAEA] pb-3">
              <h3 className="flex items-center gap-2 text-base font-bold text-[#111111]">
                <User className="h-4 w-4" />
                Profile Overview
              </h3>
              <Link
                href="/account/profile"
                className="text-xs font-semibold text-[#111111] hover:underline"
              >
                Edit
              </Link>
            </div>
            <dl className="mt-4 space-y-2.5 text-xs">
              <div className="flex justify-between">
                <dt className="text-[#777777]">Full Name</dt>
                <dd className="font-semibold text-[#111111]">{fullName}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#777777]">Email</dt>
                <dd className="font-semibold text-[#111111]">
                  {user?.email || "-"}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#777777]">Phone</dt>
                <dd className="font-mono font-semibold text-[#111111]">
                  {user?.phone_number || "Not set"}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#777777]">Organization</dt>
                <dd className="font-semibold text-[#111111]">
                  {user?.company_name || "Not set"}
                </dd>
              </div>
            </dl>
          </div>

          <div className="rounded-3xl border border-[#EAEAEA] bg-white p-6">
            <div className="flex items-center justify-between border-b border-[#EAEAEA] pb-3">
              <h3 className="flex items-center gap-2 text-base font-bold text-[#111111]">
                <Heart className="h-4 w-4" />
                Wishlist Summary
              </h3>
              <Link
                href="/account/wishlist"
                className="text-xs font-semibold text-[#111111] hover:underline"
              >
                View All
              </Link>
            </div>

            {savedProducts.length === 0 ? (
              <div className="mt-4 rounded-2xl bg-[#F7F7F5] p-4 text-xs text-[#777777]">
                No instruments saved yet.{" "}
                <Link href="/shop" className="font-semibold text-[#111111] underline">
                  Browse catalogue
                </Link>
              </div>
            ) : (
              <div className="mt-4 space-y-2.5">
                {savedProducts.map((item) => (
                  <Link
                    key={item.id}
                    href={`/products/${item.slug}`}
                    className="flex items-center gap-3 rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] p-2.5 hover:border-[#111111]"
                  >
                    <div className="relative h-10 w-10 shrink-0 rounded-lg border border-[#EAEAEA] bg-white">
                      <Image
                        src={item.images[0] || "/images/prod-oscilloscope-owon.jpg"}
                        alt={item.name}
                        fill
                        sizes="40px"
                        className="object-contain p-1"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-[#111111]">
                        {item.name}
                      </p>
                      <p className="font-mono text-[11px] text-[#777777]">
                        {formatINR(item.price)}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col justify-between gap-4 rounded-3xl border border-[#EAEAEA] bg-[#F7F7F5] p-6 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#EAEAEA] bg-white">
                <ShoppingBag className="h-4 w-4 text-[#111111]" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#777777]">
                  Active Shopping Cart
                </p>
                <p className="mt-0.5 text-sm font-semibold text-[#111111]">
                  {cartCount} item{cartCount !== 1 ? "s" : ""} ·{" "}
                  <span className="font-mono">{formatINR(cartSubtotal)}</span>
                </p>
              </div>
            </div>
            <Link
              href={cartCount > 0 ? "/checkout" : "/cart"}
              className="shrink-0 rounded-full bg-[#F5B900] px-4 py-2 text-xs font-bold text-[#111111] hover:bg-[#e3ab00]"
            >
              {cartCount > 0 ? "Proceed to Checkout" : "View Cart"}
            </Link>
          </div>

          <div className="flex flex-col justify-between gap-4 rounded-3xl border border-[#EAEAEA] bg-[#F7F7F5] p-6 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#EAEAEA] bg-white">
                <Building2 className="h-4 w-4 text-[#111111]" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#777777]">
                  Saved Delivery Address
                </p>
                <p className="mt-0.5 text-sm font-semibold text-[#111111]">
                  {primaryAddress || "No saved delivery address yet."}
                </p>
              </div>
            </div>
            <Link
              href="/account/addresses"
              className="shrink-0 rounded-full border border-[#111111] bg-white px-4 py-2 text-xs font-semibold text-[#111111] hover:bg-[#111111] hover:text-white"
            >
              Manage Addresses
            </Link>
          </div>
        </div>
      </div>
    </AccountShell>
  );
}
