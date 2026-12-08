"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Building2, Mail, MapPin, Phone } from "lucide-react";
import { useAdminStore } from "@/components/admin/AdminStoreProvider";
import type { AdminCustomer } from "@/lib/types/admin";
import { formatINR } from "@/lib/utils";

export default function AdminCustomerDetailPage() {
  const params = useParams<{ id: string }>();
  const { customers, orders, updateCustomerStatus } = useAdminStore();
  const customer = customers.find((c) => c.id === params.id);

  if (!customer) {
    return (
      <div className="rounded-3xl border border-[#EAEAEA] bg-white p-10 text-center">
        <h1 className="text-lg font-bold text-[#111111]">Customer Not Found</h1>
        <Link
          href="/admin/customers"
          className="mt-4 inline-block rounded-full bg-[#F5B900] px-5 py-2 text-xs font-semibold text-[#111111]"
        >
          Back to Customers
        </Link>
      </div>
    );
  }

  const customerOrders = orders.filter((o) => o.customerId === customer.id);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/customers"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#EAEAEA] bg-white hover:border-[#111111]"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-[#111111]">{customer.name}</h1>
            <p className="text-xs text-[#777777]">
              {customer.organization} · Registered{" "}
              {new Date(customer.registeredAt).toLocaleDateString("en-IN")}
            </p>
          </div>
        </div>

        <select
          value={customer.status}
          onChange={(e) =>
            updateCustomerStatus(
              customer.id,
              e.target.value as AdminCustomer["status"]
            )
          }
          className="h-10 rounded-full border border-[#EAEAEA] bg-white px-4 text-xs font-semibold text-[#111111]"
        >
          <option value="VIP B2B">Status: VIP B2B</option>
          <option value="Active">Status: Active</option>
          <option value="Suspended">Status: Suspended</option>
        </select>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-4">
          <div className="rounded-3xl border border-[#EAEAEA] bg-white p-6 space-y-3">
            <h2 className="text-base font-bold text-[#111111]">Profile &amp; GSTIN</h2>
            <p className="flex items-center gap-2 text-xs text-[#111111]">
              <Mail className="h-4 w-4 text-[#777777]" /> {customer.email}
            </p>
            <p className="flex items-center gap-2 font-mono text-xs text-[#111111]">
              <Phone className="h-4 w-4 text-[#777777]" /> {customer.phone}
            </p>
            <p className="flex items-center gap-2 text-xs text-[#111111]">
              <Building2 className="h-4 w-4 text-[#777777]" /> {customer.organization}
            </p>
            {customer.gstin && (
              <div className="rounded-xl bg-[#F7F7F5] border border-[#EAEAEA] p-3 font-mono text-xs">
                <span className="text-[#777777]">GSTIN: </span>
                <span className="font-bold text-[#111111]">{customer.gstin}</span>
              </div>
            )}
          </div>

          <div className="rounded-3xl border border-[#EAEAEA] bg-white p-6 space-y-3">
            <h2 className="text-base font-bold text-[#111111]">Saved Addresses</h2>
            {customer.addresses.length === 0 ? (
              <p className="text-xs text-[#777777]">
                No saved shipping address on file.
              </p>
            ) : (
              customer.addresses.map((addr) => (
                <div
                  key={addr.id}
                  className="rounded-2xl border border-[#EAEAEA] bg-[#F7F7F5] p-4 text-xs"
                >
                  <p className="flex items-center gap-1.5 font-bold text-[#111111]">
                    <MapPin className="h-3.5 w-3.5 text-[#F5B900]" />
                    {addr.label}
                  </p>
                  <p className="mt-1 text-[#777777]">{addr.line}</p>
                  <p className="text-[#777777]">{addr.cityStatePin}</p>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="space-y-6 lg:col-span-8">
          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-2xl border border-[#EAEAEA] bg-white p-5">
              <p className="text-xs text-[#777777]">Lifetime Spending</p>
              <p className="mt-2 font-mono text-2xl font-bold text-[#111111]">
                {formatINR(customer.totalSpent)}
              </p>
            </div>
            <div className="rounded-2xl border border-[#EAEAEA] bg-white p-5">
              <p className="text-xs text-[#777777]">Total Orders</p>
              <p className="mt-2 font-mono text-2xl font-bold text-[#111111]">
                {customer.totalOrders}
              </p>
            </div>
          </div>

          <div className="rounded-3xl border border-[#EAEAEA] bg-white p-6">
            <h2 className="mb-4 text-base font-bold text-[#111111]">Order History</h2>
            {customerOrders.length === 0 ? (
              <p className="text-xs text-[#777777]">
                No orders placed by this customer yet.
              </p>
            ) : (
              <div className="space-y-3">
                {customerOrders.map((o) => (
                  <Link
                    key={o.id}
                    href={`/admin/orders/${o.id}`}
                    className="flex items-center justify-between rounded-2xl border border-[#EAEAEA] bg-[#F7F7F5] p-4 hover:border-[#111111]"
                  >
                    <div>
                      <p className="font-mono text-xs font-bold text-[#111111]">
                        {o.orderNumber}
                      </p>
                      <p className="text-[11px] text-[#777777]">
                        {new Date(o.createdAt).toLocaleDateString("en-IN")} ·{" "}
                        {o.paymentStatus}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="rounded-full bg-[#F5B900] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#111111]">
                        {o.orderStatus}
                      </span>
                      <span className="font-mono text-sm font-bold text-[#111111]">
                        {formatINR(o.totalAmount)}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
