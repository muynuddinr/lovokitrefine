import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

export const metadata: Metadata = {
  title: "Shipping Policy",
  description: "LOVOKIT dispatch timelines, insured industrial packaging, and pan-India delivery policy.",
};

export default function ShippingPolicyPage() {
  return (
    <div className="bg-white">
      <section className="border-b border-[#EAEAEA] bg-[#F7F7F5] py-12">
        <div className="container-shell">
          <Breadcrumbs items={[{ label: "Shipping Policy" }]} />
          <h1 className="mt-5 text-3xl font-bold tracking-tight text-[#111111] sm:text-4xl">
            Shipping &amp; Dispatch Policy
          </h1>
        </div>
      </section>

      <section className="py-12 lg:py-16">
        <div className="container-shell max-w-3xl space-y-8 text-sm leading-relaxed text-[#777777] sm:text-base">
          <div>
            <h2 className="text-lg font-semibold text-[#111111]">1. Dispatch Timelines</h2>
            <p className="mt-2">
              In-stock standard instruments are inspected, packed, and dispatched within
              1–2 business days after order confirmation. Specialized high-power supplies,
              bulk institutional orders, or calibrated-to-order hardware include estimated
              lead times prior to confirmation.
            </p>
          </div>
          <div>
            <h2 className="text-lg font-semibold text-[#111111]">2. Industrial Protective Packaging</h2>
            <p className="mt-2">
              All benchtop instruments and laboratory equipment are shipped in factory foam
              cradles reinforced with outer corrugated protection to safeguard LCD displays,
              rotary encoders, and terminal bindings during transit.
            </p>
          </div>
          <div>
            <h2 className="text-lg font-semibold text-[#111111]">3. Tracking &amp; Delivery Verification</h2>
            <p className="mt-2">
              Tracking numbers and carrier details are updated directly in your LOVOKIT
              account and Track Order portal once the shipment leaves our warehouse. We
              recommend inspecting outer packaging seals upon delivery.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
