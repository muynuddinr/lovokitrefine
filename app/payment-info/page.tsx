import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Building2, CreditCard, FileCheck2, Lock, ShieldCheck } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { TrustStrip } from "@/components/ui/TrustStrip";

export const metadata: Metadata = {
  title: "Payment Information",
  description:
    "Secure Razorpay online payments, corporate cards, UPI, institutional NEFT/PO billing, and GST tax invoices at LOVOKIT.",
};

const METHODS = [
  {
    icon: CreditCard,
    title: "Razorpay Online Checkout",
    detail:
      "Instant settlement via UPI, Visa/Mastercard/RuPay Corporate & Personal Cards, and 50+ Indian NetBanking providers.",
  },
  {
    icon: Building2,
    title: "Institutional PO & NEFT / RTGS",
    detail:
      "Universities, government R&D labs, and enterprise procurement teams can generate formal proforma invoices for bank transfer.",
  },
  {
    icon: FileCheck2,
    title: "18% GST Tax Invoices",
    detail:
      "Enter your 15-digit GSTIN and registered entity name at checkout to receive compliant B2B tax invoices for input credit.",
  },
  {
    icon: Lock,
    title: "PCI-DSS Encrypted Processing",
    detail:
      "All online payment credentials are handled directly over Razorpay's encrypted gateway. LOVOKIT never stores card data.",
  },
];

export default function PaymentInfoPage() {
  return (
    <div className="bg-white">
      <section className="border-b border-[#EAEAEA] bg-[#F7F7F5] py-12 lg:py-16">
        <div className="container-shell">
          <Breadcrumbs items={[{ label: "Payment Information" }]} />
          <div className="mt-5 max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#EAEAEA] bg-white px-3.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#111111]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#F5B900]" />
              Secure Industrial Billing
            </span>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-[#111111] sm:text-4xl">
              Payment Methods &amp; GST Invoicing
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#777777] sm:text-base">
              Built for both instant engineering bench purchases and formal B2B or
              academic institutional procurement.
            </p>
          </div>
        </div>
      </section>

      <section className="py-12 lg:py-16">
        <div className="container-shell space-y-8">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {METHODS.map((m) => {
              const Icon = m.icon;
              return (
                <div
                  key={m.title}
                  className="rounded-3xl border border-[#EAEAEA] bg-white p-7"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] text-[#111111]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h2 className="mt-5 text-lg font-bold text-[#111111]">{m.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#777777]">
                    {m.detail}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="flex flex-col justify-between gap-5 rounded-3xl border border-[#EAEAEA] bg-[#F7F7F5] p-7 sm:flex-row sm:items-center">
            <div>
              <h3 className="text-base font-bold text-[#111111]">
                Need a formal proforma invoice for bank/PO approval?
              </h3>
              <p className="mt-1 text-xs text-[#777777]">
                Choose Institutional PO at checkout or message our quotes desk directly.
              </p>
            </div>
            <Link
              href="/contact?enquiry=bulk-quote"
              className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full bg-[#F5B900] px-6 text-xs font-semibold text-[#111111] transition hover:bg-[#E0A800]"
            >
              Request Proforma Invoice
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      <TrustStrip />
    </div>
  );
}
