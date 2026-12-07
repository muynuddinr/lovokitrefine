"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, ArrowRight } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { cn } from "@/lib/utils";

const FAQS = [
  {
    q: "Do you provide GST tax invoices for business and institutional purchases?",
    a: "Yes. Every order placed on LOVOKIT ships with a compliant GST tax invoice. You can enter your company name and GSTIN at checkout to claim input tax credit.",
  },
  {
    q: "Are OWON, MATRIX, and Hantek products genuine and covered by warranty?",
    a: "Yes. LOVOKIT supplies 100% genuine instruments sourced through authorized distribution channels, backed by standard manufacturer warranty and serial verification.",
  },
  {
    q: "Can colleges, universities, and R&D labs request formal quotations or PO billing?",
    a: "Yes. Use our Contact Us page and choose Bulk / Institutional Quote to share your Bill of Materials (BOM). We issue formal proforma invoices with GST and dispatch schedules.",
  },
  {
    q: "How is delicate test & measurement equipment packed for shipping?",
    a: "Benchtop oscilloscopes, power supplies, and analyzers are packed in multi-layer shock-absorbing foam cartons and shipped via insured express logistics across India.",
  },
  {
    q: "What payment methods are supported at checkout?",
    a: "Online orders are processed securely via Razorpay supporting UPI, Corporate & Personal Credit/Debit Cards, NetBanking, and standard digital wallets.",
  },
  {
    q: "How can I track my order after dispatch?",
    a: "Once your order is verified and packed, you can view live status updates in My Orders inside your customer account or directly on the Track Order page.",
  },
];

export default function FaqPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="bg-white">
      <section className="border-b border-[#EAEAEA] bg-[#F7F7F5] py-12 lg:py-16">
        <div className="container-shell">
          <Breadcrumbs items={[{ label: "FAQs" }]} />
          <h1 className="mt-5 text-3xl font-bold tracking-tight text-[#111111] sm:text-4xl">
            Frequently Asked Questions
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#777777] sm:text-base">
            Answers on GST billing, authorized brand warranties, lab procurement, shipping,
            and order tracking.
          </p>
        </div>
      </section>

      <section className="py-14 lg:py-16">
        <div className="container-shell max-w-4xl">
          <div className="divide-y divide-[#EAEAEA] rounded-3xl border border-[#EAEAEA] bg-white px-6 sm:px-8">
            {FAQS.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div key={item.q} className="py-5">
                  <button
                    type="button"
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 text-left"
                    aria-expanded={isOpen}
                  >
                    <span className="text-base font-semibold text-[#111111]">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={cn(
                        "h-4 w-4 shrink-0 text-[#777777] transition-transform",
                        isOpen && "rotate-180 text-[#111111]"
                      )}
                    />
                  </button>
                  {isOpen && (
                    <p className="mt-3 text-sm leading-relaxed text-[#777777]">
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#EAEAEA] bg-[#F7F7F5] p-6 sm:flex-row sm:items-center">
            <div>
              <p className="text-base font-semibold text-[#111111]">
                Need technical specification guidance?
              </p>
              <p className="mt-1 text-sm text-[#777777]">
                Our engineering team can help verify compatibility before you order.
              </p>
            </div>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 rounded-full bg-[#F5B900] px-6 py-3 text-sm font-semibold text-[#111111] transition hover:bg-[#E0A800]"
            >
              Contact Support
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
