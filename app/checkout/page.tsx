"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  CheckCircle2,
  CreditCard,
  Lock,
  ShieldCheck,
  Truck,
} from "lucide-react";
import { useCustomerAuth } from "@/components/auth/CustomerAuthProvider";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { useCart } from "@/components/cart/CartProvider";
import { cn, formatINR } from "@/lib/utils";

interface RazorpayCheckoutInstance {
  open: () => void;
  on: (event: string, cb: (resp: Record<string, unknown>) => void) => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => RazorpayCheckoutInstance;
  }
}

function loadRazorpayScript(): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  if (window.Razorpay) return Promise.resolve(true);
  return new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function CheckoutPage() {
  const router = useRouter();
  const { user, loginWithGoogle } = useCustomerAuth();
  const { items, subtotal, clearCart } = useCart();

  const [fullNameDraft, setFullNameDraft] = useState<string | null>(null);
  const [emailDraft, setEmailDraft] = useState<string | null>(null);
  const [phoneDraft, setPhoneDraft] = useState<string | null>(null);
  const [addressDraft, setAddressDraft] = useState<string | null>(null);
  const [cityDraft, setCityDraft] = useState<string | null>(null);
  const [stateDraft, setStateDraft] = useState<string | null>(null);
  const [pinDraft, setPinDraft] = useState<string | null>(null);

  const [needsGst, setNeedsGst] = useState(true);
  const [companyDraft, setCompanyDraft] = useState<string | null>(null);
  const [gstDraft, setGstDraft] = useState<string | null>(null);
  const [sameBilling, setSameBilling] = useState(true);
  const [billingAddress, setBillingAddress] = useState("");

  const [paymentMethod, setPaymentMethod] = useState<"razorpay" | "po">("razorpay");
  const [submitting, setSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");

  const fullName = fullNameDraft ?? user?.full_name ?? "";
  const email = emailDraft ?? user?.email ?? "";
  const phone = phoneDraft ?? user?.phone_number ?? "";
  const address = addressDraft ?? user?.address_line_1 ?? "";
  const city = cityDraft ?? user?.city ?? "";
  const stateName = stateDraft ?? user?.state ?? "";
  const pinCode = pinDraft ?? user?.pincode ?? "";
  const companyName = companyDraft ?? user?.company_name ?? "";
  const gstin = gstDraft ?? user?.gst_number ?? "";

  const gstAmount = Math.round(subtotal * 0.18);
  const grandTotal = subtotal + gstAmount;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;
    setCheckoutError("");

    if (!user) {
      setCheckoutError("Please sign in with Google below before completing checkout.");
      return;
    }

    setSubmitting(true);
    const shippingPayload = {
      fullName,
      phone,
      companyName: needsGst ? companyName : "",
      gstNumber: needsGst ? gstin : "",
      addressLine1: address,
      addressLine2: sameBilling ? "" : billingAddress,
      city,
      state: stateName,
      pincode: pinCode,
    };

    try {
      if (paymentMethod === "po") {
        const res = await fetch("/api/account/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
            shippingAddress: shippingPayload,
            paymentMethod: "quotation",
            isBusinessPurchase: needsGst,
          }),
        });
        const data = (await res.json()) as {
          order?: { order_number?: string };
          error?: string;
        };
        if (!res.ok || !data.order?.order_number) {
          setCheckoutError(data.error || "Unable to submit purchase order.");
          setSubmitting(false);
          return;
        }
        clearCart();
        router.push(
          `/orders/confirmation?order=${encodeURIComponent(data.order.order_number)}`
        );
        return;
      }

      const scriptOk = await loadRazorpayScript();
      if (!scriptOk || !window.Razorpay) {
        setCheckoutError("Could not load Razorpay Checkout SDK. Check your connection.");
        setSubmitting(false);
        return;
      }

      const createRes = await fetch("/api/razorpay/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
          shippingAddress: shippingPayload,
          isBusinessPurchase: needsGst,
          idempotencyKey: `chk-${user.id}-${items.map((i) => `${i.productId}:${i.quantity}`).join(",")}`,
        }),
      });
      const createData = (await createRes.json()) as {
        keyId?: string;
        razorpayOrderId?: string;
        amountPaise?: number;
        currency?: string;
        customerPrefill?: { name?: string; email?: string; contact?: string };
        error?: string;
      };

      if (!createRes.ok || !createData.razorpayOrderId || !createData.keyId) {
        setCheckoutError(createData.error || "Unable to initiate Razorpay payment.");
        setSubmitting(false);
        return;
      }

      const rzp = new window.Razorpay({
        key: createData.keyId,
        amount: createData.amountPaise,
        currency: createData.currency || "INR",
        name: "LOVOKIT",
        description: "Industrial Instrumentation Order",
        order_id: createData.razorpayOrderId,
        prefill: createData.customerPrefill,
        theme: { color: "#111111" },
        handler: async (resp: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          const verifyRes = await fetch("/api/razorpay/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(resp),
          });
          const verifyData = (await verifyRes.json()) as {
            verified?: boolean;
            order?: { order_number?: string };
            error?: string;
          };
          if (!verifyRes.ok || !verifyData.verified) {
            setCheckoutError(verifyData.error || "Payment verification failed.");
            setSubmitting(false);
            return;
          }
          clearCart();
          router.push(
            `/orders/confirmation?order=${encodeURIComponent(verifyData.order?.order_number || createData.razorpayOrderId || "CONFIRMED")}`
          );
        },
        modal: {
          ondismiss: () => {
            void fetch("/api/razorpay/status", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                razorpayOrderId: createData.razorpayOrderId,
                status: "cancelled",
              }),
            }).catch(() => {});
            setSubmitting(false);
          },
        },
      });
      rzp.open();
    } catch {
      setCheckoutError("Network error completing checkout.");
      setSubmitting(false);
    }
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
                    onChange={(e) => setFullNameDraft(e.target.value)}
                    placeholder="Full Name / Lab Contact"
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
                    onChange={(e) => setEmailDraft(e.target.value)}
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
                    onChange={(e) => setPhoneDraft(e.target.value)}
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
                    onChange={(e) => setAddressDraft(e.target.value)}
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
                    onChange={(e) => setCityDraft(e.target.value)}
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
                      onChange={(e) => setStateDraft(e.target.value)}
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
                      onChange={(e) => setPinDraft(e.target.value)}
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
                      onChange={(e) => setCompanyDraft(e.target.value)}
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
                      onChange={(e) => setGstDraft(e.target.value.toUpperCase())}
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

              {checkoutError && (
                <div className="mt-4 flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  {checkoutError}
                </div>
              )}

              {!user && (
                <div className="mt-4 rounded-2xl border border-[#EAEAEA] bg-white p-4 space-y-2.5">
                  <p className="text-xs font-semibold text-[#111111]">
                    Sign in with Google to link this order to your LOVOKIT account
                  </p>
                  <button
                    type="button"
                    onClick={() => void loginWithGoogle(true)}
                    className="h-10 w-full rounded-full border border-[#111111] bg-white text-xs font-bold text-[#111111] hover:bg-[#111111] hover:text-white"
                  >
                    Continue with Google
                  </button>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting || !user}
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
