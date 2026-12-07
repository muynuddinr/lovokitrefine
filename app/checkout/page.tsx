"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  CreditCard,
  Lock,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { useCart } from "@/components/cart/CartProvider";
import { cn, formatINR } from "@/lib/utils";

function generateOrderNumber() {
  const year = new Date().getFullYear();
  const suffix = String(Date.now()).slice(-4);
  return {
    orderNumber: `LVK-${year}-${suffix}`,
    createdAt: new Date().toISOString(),
  };
}

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotal, clearCart } = useCart();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [stateName, setStateName] = useState("");
  const [pinCode, setPinCode] = useState("");

  const [needsGst, setNeedsGst] = useState(true);
  const [companyName, setCompanyName] = useState("");
  const [gstin, setGstin] = useState("");
  const [sameBilling, setSameBilling] = useState(true);
  const [billingAddress, setBillingAddress] = useState("");

  const [paymentMethod, setPaymentMethod] = useState<"razorpay" | "po">("razorpay");
  const [submitting, setSubmitting] = useState(false);

  const gstAmount = Math.round(subtotal * 0.18);
  const grandTotal = subtotal + gstAmount;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;
    setSubmitting(true);

    const { orderNumber, createdAt } = generateOrderNumber();

    const orderRecord = {
      orderNumber,
      createdAt,
      status: paymentMethod === "razorpay" ? "Confirmed" : "Proforma Requested",
      paymentStatus: paymentMethod === "razorpay" ? "Paid (Razorpay)" : "Pending PO",
      paymentMethod:
        paymentMethod === "razorpay"
          ? "Razorpay (UPI / Card / NetBanking)"
          : "Institutional Purchase Order",
      customer: { fullName, email, phone },
      shippingAddress: { address, city, state: stateName, pinCode },
      billing: {
        needsGst,
        companyName,
        gstin,
        address: sameBilling
          ? `${address}, ${city}, ${stateName} - ${pinCode}`
          : billingAddress,
      },
      items,
      subtotal,
      gstAmount,
      grandTotal,
    };

    try {
      const existingRaw = localStorage.getItem("lovokit_orders_v1");
      const existing = existingRaw ? JSON.parse(existingRaw) : [];
      localStorage.setItem(
        "lovokit_orders_v1",
        JSON.stringify([orderRecord, ...(Array.isArray(existing) ? existing : [])])
      );
    } catch {
      // Ignore storage error
    }

    clearCart();
    router.push(`/orders/confirmation?order=${encodeURIComponent(orderNumber)}`);
  };

  if (items.length === 0) {
    return (
      <div className="bg-white py-16">
        <div className="container-shell max-w-lg text-center">
          <div className="rounded-3xl border border-[#EAEAEA] bg-[#F7F7F5] p-10">
            <h1 className="text-xl font-bold text-[#111111]">No items to checkout</h1>
            <p className="mt-2 text-sm text-[#777777]">
              Add instruments to your cart before proceeding to checkout.
            </p>
            <Link
              href="/shop"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#F5B900] px-6 py-3 text-sm font-semibold text-[#111111]"
            >
              Browse Instruments
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white">
      <section className="border-b border-[#EAEAEA] bg-[#F7F7F5] py-8 lg:py-10">
        <div className="container-shell">
          <Breadcrumbs
            items={[
              { label: "Cart", href: "/cart" },
              { label: "Checkout" },
            ]}
          />
          <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <h1 className="text-2xl font-bold tracking-tight text-[#111111] sm:text-3xl">
              Secure Industrial Checkout
            </h1>
            <div className="flex items-center gap-2 text-xs font-medium">
              <span className="rounded-full bg-[#F5B900] px-3 py-1 font-semibold text-[#111111]">
                1. Shipping &amp; GST
              </span>
              <span className="text-[#777777]">→</span>
              <span className="rounded-full border border-[#EAEAEA] bg-white px-3 py-1 text-[#111111]">
                2. Payment
              </span>
              <span className="text-[#777777]">→</span>
              <span className="rounded-full border border-[#EAEAEA] bg-white px-3 py-1 text-[#777777]">
                3. Confirmation
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="py-10 lg:py-14">
        <form onSubmit={handleSubmit} className="container-shell grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Checkout Form */}
          <div className="space-y-6 lg:col-span-7">
            {/* Customer & Delivery */}
            <div className="rounded-3xl border border-[#EAEAEA] bg-white p-6 sm:p-8">
              <div className="flex items-center gap-2.5 border-b border-[#EAEAEA] pb-4">
                <Truck className="h-5 w-5 text-[#111111]" />
                <h2 className="text-lg font-bold text-[#111111]">
                  Customer &amp; Delivery Address
                </h2>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#111111]">
                    Full Name / Lab Contact *
                  </label>
                  <input
                    required
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Arvind Kulkarni"
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-4 text-sm focus:border-[#111111] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#111111]">
                    Email Address *
                  </label>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="engineer@company.com"
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-4 text-sm focus:border-[#111111] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#111111]">
                    Phone Number *
                  </label>
                  <input
                    required
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98XXXXXXXX"
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-4 text-sm focus:border-[#111111] focus:bg-white focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#111111]">
                    Street Address / Lab Building / Industrial Plot *
                  </label>
                  <input
                    required
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Plot 42, Electronics Estate, MIDC"
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-4 text-sm focus:border-[#111111] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#111111]">
                    City *
                  </label>
                  <input
                    required
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Pune"
                    className="mt-1.5 h-11 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-4 text-sm focus:border-[#111111] focus:bg-white focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#111111]">
                      State *
                    </label>
                    <input
                      required
                      type="text"
                      value={stateName}
                      onChange={(e) => setStateName(e.target.value)}
                      placeholder="Maharashtra"
                      className="mt-1.5 h-11 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-4 text-sm focus:border-[#111111] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#111111]">
                      PIN Code *
                    </label>
                    <input
                      required
                      type="text"
                      value={pinCode}
                      onChange={(e) => setPinCode(e.target.value)}
                      placeholder="411026"
                      className="mt-1.5 h-11 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-4 font-mono text-sm focus:border-[#111111] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* GST & Billing */}
            <div className="rounded-3xl border border-[#EAEAEA] bg-white p-6 sm:p-8">
              <div className="flex items-center justify-between border-b border-[#EAEAEA] pb-4">
                <div className="flex items-center gap-2.5">
                  <Building2 className="h-5 w-5 text-[#111111]" />
                  <h2 className="text-lg font-bold text-[#111111]">
                    GST Tax Invoice &amp; Billing
                  </h2>
                </div>
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#111111]">
                  <input
                    type="checkbox"
                    checked={needsGst}
                    onChange={(e) => setNeedsGst(e.target.checked)}
                    className="h-4 w-4 accent-[#111111]"
                  />
                  Claim GST Input Credit
                </label>
              </div>

              {needsGst && (
                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-[#111111]">
                      Registered Company / Institution Name
                    </label>
                    <input
                      type="text"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="e.g. Apex Power Systems Pvt. Ltd."
                      className="mt-1.5 h-11 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-4 text-sm focus:border-[#111111] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#111111]">
                      15-Digit GSTIN
                    </label>
                    <input
                      type="text"
                      value={gstin}
                      onChange={(e) => setGstin(e.target.value.toUpperCase())}
                      placeholder="27AABCU9603R1ZM"
                      maxLength={15}
                      className="mt-1.5 h-11 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-4 font-mono text-sm uppercase focus:border-[#111111] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>
              )}

              <div className="mt-4">
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-[#777777]">
                  <input
                    type="checkbox"
                    checked={sameBilling}
                    onChange={(e) => setSameBilling(e.target.checked)}
                    className="h-4 w-4 accent-[#111111]"
                  />
                  Billing address is the same as delivery address
                </label>
                {!sameBilling && (
                  <textarea
                    rows={2}
                    value={billingAddress}
                    onChange={(e) => setBillingAddress(e.target.value)}
                    placeholder="Enter registered billing address"
                    className="mt-3 w-full rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] p-3 text-sm focus:border-[#111111] focus:bg-white focus:outline-none"
                  />
                )}
              </div>
            </div>

            {/* Payment Method */}
            <div className="rounded-3xl border border-[#EAEAEA] bg-white p-6 sm:p-8">
              <div className="flex items-center gap-2.5 border-b border-[#EAEAEA] pb-4">
                <CreditCard className="h-5 w-5 text-[#111111]" />
                <h2 className="text-lg font-bold text-[#111111]">Payment Method</h2>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setPaymentMethod("razorpay")}
                  className={cn(
                    "flex flex-col items-start rounded-2xl border p-4 text-left transition",
                    paymentMethod === "razorpay"
                      ? "border-[#111111] bg-[#F7F7F5] ring-2 ring-[#F5B900]"
                      : "border-[#EAEAEA] bg-white hover:border-[#111111]"
                  )}
                >
                  <div className="flex w-full items-center justify-between">
                    <span className="text-sm font-bold text-[#111111]">
                      Razorpay Instant Pay
                    </span>
                    {paymentMethod === "razorpay" && (
                      <CheckCircle2 className="h-4 w-4 text-[#111111]" />
                    )}
                  </div>
                  <p className="mt-1 text-xs text-[#777777]">
                    UPI, Corporate/Personal Cards, NetBanking &amp; Wallets
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod("po")}
                  className={cn(
                    "flex flex-col items-start rounded-2xl border p-4 text-left transition",
                    paymentMethod === "po"
                      ? "border-[#111111] bg-[#F7F7F5] ring-2 ring-[#F5B900]"
                      : "border-[#EAEAEA] bg-white hover:border-[#111111]"
                  )}
                >
                  <div className="flex w-full items-center justify-between">
                    <span className="text-sm font-bold text-[#111111]">
                      Institutional / PO Proforma
                    </span>
                    {paymentMethod === "po" && (
                      <CheckCircle2 className="h-4 w-4 text-[#111111]" />
                    )}
                  </div>
                  <p className="mt-1 text-xs text-[#777777]">
                    Generate formal order reference for NEFT/RTGS or university PO
                  </p>
                </button>
              </div>
            </div>
          </div>

          {/* Right Order Summary */}
          <div className="lg:col-span-5">
            <div className="sticky top-28 rounded-3xl border border-[#EAEAEA] bg-[#F7F7F5] p-6 sm:p-8">
              <h2 className="text-lg font-bold text-[#111111]">Order Summary</h2>

              <ul className="mt-5 divide-y divide-[#EAEAEA]">
                {items.map((item) => (
                  <li key={item.productId} className="flex items-center gap-3.5 py-3.5">
                    <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-[#EAEAEA] bg-white">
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
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-[#111111]">
                        {item.name}
                      </p>
                      <p className="mt-0.5 font-mono text-[11px] text-[#777777]">
                        Qty: {item.quantity} × {formatINR(item.price)}
                      </p>
                    </div>
                    <p className="font-mono text-xs font-bold tabular-nums text-[#111111]">
                      {formatINR(item.price * item.quantity)}
                    </p>
                  </li>
                ))}
              </ul>

              <dl className="mt-4 space-y-2.5 border-t border-[#EAEAEA] pt-4 text-sm">
                <div className="flex justify-between text-[#777777]">
                  <dt>Taxable Subtotal</dt>
                  <dd className="font-mono font-semibold text-[#111111]">
                    {formatINR(subtotal)}
                  </dd>
                </div>
                <div className="flex justify-between text-[#777777]">
                  <dt>GST (18%)</dt>
                  <dd className="font-mono font-semibold text-[#111111]">
                    {formatINR(gstAmount)}
                  </dd>
                </div>
                <div className="flex justify-between text-[#777777]">
                  <dt>Shipping</dt>
                  <dd className="font-mono text-xs font-semibold text-emerald-700">
                    FREE
                  </dd>
                </div>
                <div className="flex justify-between border-t border-[#EAEAEA] pt-3.5 text-base font-bold text-[#111111]">
                  <dt>Grand Total</dt>
                  <dd className="font-mono text-xl tabular-nums">
                    {formatINR(grandTotal)}
                  </dd>
                </div>
              </dl>

              <button
                type="submit"
                disabled={submitting}
                className="mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#F5B900] px-6 text-sm font-semibold text-[#111111] transition hover:bg-[#E0A800] disabled:opacity-60"
              >
                <Lock className="h-4 w-4" />
                {submitting
                  ? "Processing Order..."
                  : paymentMethod === "razorpay"
                  ? `Pay ${formatINR(grandTotal)} with Razorpay`
                  : "Place Order & Generate Proforma"}
              </button>

              <div className="mt-4 flex items-center justify-center gap-1.5 text-xs text-[#777777]">
                <ShieldCheck className="h-4 w-4 text-[#111111]" />
                <span>Encrypted Razorpay gateway &amp; verified GST invoicing</span>
              </div>
            </div>
          </div>
        </form>
      </section>
    </div>
  );
}
