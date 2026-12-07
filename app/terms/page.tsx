import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "Commercial terms, warranty coverage, and ordering terms for LOVOKIT.",
};

export default function TermsPage() {
  return (
    <div className="bg-white">
      <section className="border-b border-[#EAEAEA] bg-[#F7F7F5] py-12">
        <div className="container-shell">
          <Breadcrumbs items={[{ label: "Terms & Conditions" }]} />
          <h1 className="mt-5 text-3xl font-bold tracking-tight text-[#111111] sm:text-4xl">
            Terms &amp; Conditions
          </h1>
        </div>
      </section>

      <section className="py-12 lg:py-16">
        <div className="container-shell max-w-3xl space-y-8 text-sm leading-relaxed text-[#777777] sm:text-base">
          <div>
            <h2 className="text-lg font-semibold text-[#111111]">1. Pricing &amp; GST</h2>
            <p className="mt-2">
              All storefront prices are displayed in Indian Rupees (INR). Applicable GST
              rates are itemized clearly during checkout and on your final tax invoice.
            </p>
          </div>
          <div>
            <h2 className="text-lg font-semibold text-[#111111]">2. Technical Specifications</h2>
            <p className="mt-2">
              Specifications published on LOVOKIT product pages reflect manufacturer
              datasheets. Please verify measurement ranges, safety category ratings (CAT II /
              CAT III / CAT IV), and voltage limits prior to deployment.
            </p>
          </div>
          <div>
            <h2 className="text-lg font-semibold text-[#111111]">3. Manufacturer Warranty</h2>
            <p className="mt-2">
              Warranty claims cover manufacturing defects under normal operating conditions
              and exclude damage resulting from over-voltage input, probe misuse, or
              unauthorized physical modification.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
