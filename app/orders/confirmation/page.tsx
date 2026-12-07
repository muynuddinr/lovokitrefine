import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, FileText, PackageCheck, Truck } from "lucide-react";

async function ConfirmationContent({
  searchParams,
}: {
  searchParams: Promise<{ order?: string }>;
}) {
  const { order = "LVK-2026-8412" } = await searchParams;

  return (
    <div className="mx-auto max-w-2xl rounded-3xl border border-[#EAEAEA] bg-[#F7F7F5] p-8 sm:p-12 text-center">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#F5B900] text-[#111111]">
        <CheckCircle2 className="h-8 w-8" />
      </div>

      <p className="mt-5 font-mono text-xs font-semibold uppercase tracking-widest text-[#777777]">
        Order Placed Successfully
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#111111]">
        Thank you for ordering with LOVOKIT
      </h1>
      <p className="mt-3 text-sm text-[#777777]">
        Your industrial equipment order has been logged for quality verification and
        shock-safe dispatch.
      </p>

      <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-[#EAEAEA] bg-white px-5 py-2.5 font-mono text-sm font-bold text-[#111111]">
        Order Reference: {order}
      </div>

      <div className="mt-8 grid grid-cols-1 gap-3 text-left sm:grid-cols-3">
        <div className="rounded-2xl border border-[#EAEAEA] bg-white p-4">
          <FileText className="h-4 w-4 text-[#111111]" />
          <p className="mt-2 text-xs font-semibold text-[#111111]">GST Tax Invoice</p>
          <p className="mt-0.5 text-[11px] text-[#777777]">
            Dispatched with package &amp; email copy
          </p>
        </div>
        <div className="rounded-2xl border border-[#EAEAEA] bg-white p-4">
          <PackageCheck className="h-4 w-4 text-[#111111]" />
          <p className="mt-2 text-xs font-semibold text-[#111111]">Bench QC Check</p>
          <p className="mt-0.5 text-[11px] text-[#777777]">
            Serial verification prior to sealing
          </p>
        </div>
        <div className="rounded-2xl border border-[#EAEAEA] bg-white p-4">
          <Truck className="h-4 w-4 text-[#111111]" />
          <p className="mt-2 text-xs font-semibold text-[#111111]">Insured Dispatch</p>
          <p className="mt-0.5 text-[11px] text-[#777777]">
            24–48 hrs standard dispatch window
          </p>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          href={`/orders/track?order=${encodeURIComponent(order)}`}
          className="inline-flex h-11 items-center gap-2 rounded-full bg-[#F5B900] px-6 text-sm font-semibold text-[#111111] transition hover:bg-[#E0A800]"
        >
          Track Order
          <ArrowRight className="h-4 w-4" />
        </Link>
        <Link
          href={`/orders/${encodeURIComponent(order)}`}
          className="inline-flex h-11 items-center rounded-full border border-[#111111] bg-white px-6 text-sm font-semibold text-[#111111] transition hover:bg-[#111111] hover:text-white"
        >
          View Order Details
        </Link>
        <Link
          href="/shop"
          className="inline-flex h-11 items-center rounded-full border border-[#EAEAEA] bg-white px-6 text-sm font-semibold text-[#777777] hover:text-[#111111]"
        >
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}

export default function OrderConfirmationPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string }>;
}) {
  return (
    <div className="bg-white py-14 lg:py-20">
      <div className="container-shell">
        <Suspense
          fallback={
            <div className="text-center text-sm text-[#777777]">
              Loading order confirmation...
            </div>
          }
        >
          <ConfirmationContent searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}
