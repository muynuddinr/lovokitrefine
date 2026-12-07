"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  Building2,
  Heart,
  MapPin,
  Package,
  Truck,
  User,
} from "lucide-react";
import { AccountShell } from "@/components/account/AccountShell";
import { useWishlist } from "@/components/wishlist/WishlistProvider";
import { DEMO_PRODUCTS } from "@/lib/data/demo-catalog";
import { formatINR } from "@/lib/utils";

interface DashboardOrder {
  orderNumber: string;
  createdAt: string;
  status: string;
  paymentStatus: string;
  grandTotal: number;
  items: { name: string; quantity: number }[];
}

const SAMPLE_ORDER: DashboardOrder = {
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
};

function readInitialDashboard() {
  const defaultProfile = {
    name: "Arvind Kulkarni",
    email: "arvind.kulkarni@apexpower.in",
    phone: "+91 98220 45190",
    organization: "Apex Power & R&D Labs Pvt. Ltd.",
    gstin: "27AABCU9603R1ZM",
  };
  if (typeof window === "undefined") {
    return { profile: defaultProfile, orders: [SAMPLE_ORDER], addressCount: 1 };
  }
  let profile = defaultProfile;
  let orders: DashboardOrder[] = [SAMPLE_ORDER];
  let addressCount = 1;
  try {
    const rawUser = window.localStorage.getItem("lovokit_user_v1");
    if (rawUser) profile = { ...defaultProfile, ...JSON.parse(rawUser) };
    const rawOrders = window.localStorage.getItem("lovokit_orders_v1");
    if (rawOrders) {
      const parsed = JSON.parse(rawOrders);
      if (Array.isArray(parsed) && parsed.length > 0) {
        orders = [...parsed, SAMPLE_ORDER];
      }
    }
    const rawAddr = window.localStorage.getItem("lovokit_addresses_v1");
    if (rawAddr) {
      const parsedAddr = JSON.parse(rawAddr);
      if (Array.isArray(parsedAddr)) addressCount = parsedAddr.length;
    }
  } catch {
    // Ignore storage error
  }
  return { profile, orders, addressCount };
}

export default function AccountDashboardPage() {
  const [data] = useState(readInitialDashboard);
  const { ids: wishlistIds } = useWishlist();

  const savedProducts = DEMO_PRODUCTS.filter((p) => wishlistIds.includes(p.id)).slice(0, 3);
  const activeShipments = data.orders.filter((o) => o.status !== "Delivered").length;

  return (
    <AccountShell
      title="Account Dashboard"
      subtitle={`Welcome back, ${data.profile.name}. Track shipments, GST invoices, and saved equipment.`}
    >
      <div className="space-y-6">
        {/* Welcome Banner */}
        <div className="flex flex-col justify-between gap-4 rounded-3xl bg-[#111111] p-6 text-white sm:flex-row sm:items-center sm:p-8">
          <div>
            <span className="inline-block rounded-full bg-[#F5B900] px-3 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#111111]">
              Customer Portal
            </span>
            <h2 className="mt-3 text-xl font-bold sm:text-2xl">
              Welcome back, {data.profile.name}
            </h2>
            <p className="mt-1 text-xs text-white/75 sm:text-sm">
              {data.profile.organization} · GSTIN: {data.profile.gstin || "Not Set"}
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

        {/* Account Statistics */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-2xl border border-[#EAEAEA] bg-[#F7F7F5] p-5">
            <Package className="h-4 w-4 text-[#111111]" />
            <p className="mt-3 font-mono text-2xl font-bold text-[#111111]">
              {data.orders.length}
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
              {data.addressCount}
            </p>
            <p className="text-xs text-[#777777]">Saved Addresses</p>
          </div>
        </div>

        {/* Recent Orders */}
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

          <div className="mt-4 space-y-3">
            {data.orders.slice(0, 3).map((order) => (
              <div
                key={order.orderNumber}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-[#EAEAEA] bg-[#F7F7F5] p-4 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#111111]">
                      {order.orderNumber}
                    </span>
                    <span className="rounded-full bg-[#F5B900] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#111111]">
                      {order.status}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-1 text-xs text-[#777777]">
                    {order.items[0]?.name}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <span className="font-mono text-sm font-bold text-[#111111]">
                    {formatINR(order.grandTotal)}
                  </span>
                  <Link
                    href={`/orders/${encodeURIComponent(order.orderNumber)}`}
                    className="rounded-full border border-[#111111] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#111111] transition hover:bg-[#111111] hover:text-white"
                  >
                    Details
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Profile Overview & Wishlist Summary */}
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
                <dd className="font-semibold text-[#111111]">{data.profile.name}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#777777]">Email</dt>
                <dd className="font-semibold text-[#111111]">{data.profile.email}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#777777]">Phone</dt>
                <dd className="font-mono font-semibold text-[#111111]">
                  {data.profile.phone}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#777777]">Organization</dt>
                <dd className="font-semibold text-[#111111]">
                  {data.profile.organization}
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
                    <div className="relative h-10 w-10 shrink-0 rounded-lg bg-white border border-[#EAEAEA]">
                      <Image
                        src={item.images[0]}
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

        {/* Default Address Summary */}
        <div className="flex flex-col justify-between gap-4 rounded-3xl border border-[#EAEAEA] bg-[#F7F7F5] p-6 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#EAEAEA] bg-white">
              <Building2 className="h-4 w-4 text-[#111111]" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#777777]">
                Primary Receiving Dock
              </p>
              <p className="mt-0.5 text-sm font-semibold text-[#111111]">
                Plot 42, Electronics Estate, MIDC Bhosari, Pune, Maharashtra - 411026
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
    </AccountShell>
  );
}
