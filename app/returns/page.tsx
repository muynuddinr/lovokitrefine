import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

export const metadata: Metadata = {
  title: "Returns & Refunds",
  description: "LOVOKIT return eligibility, dead-on-arrival replacement, and refund timelines.",
};

export default function ReturnsPage() {
  return (
    <div className="bg-white">
      <section className="border-b border-[#EAEAEA] bg-[#F7F7F5] py-12">
        <div className="container-shell">
          <Breadcrumbs items={[{ label: "Returns & Refunds" }]} />
          <h1 className="mt-5 text-3xl font-bold tracking-tight text-[#111111] sm:text-4xl">
            Returns, Replacements &amp; Refunds
          </h1>
        </div>
      </section>

      <section className="py-12 lg:py-16">
        <div className="container-shell max-w-3xl space-y-8 text-sm leading-relaxed text-[#777777] sm:text-base">
          <div>
            <h2 className="text-lg font-semibold text-[#111111]">1. Transit Damage or DOA Claims</h2>
            <p className="mt-2">
              If an instrument arrives with physical transit damage or fails initial power-on
              verification (Dead on Arrival), please contact support within 48 hours of
              delivery with your order ID and unboxing photos or short video.
            </p>
          </div>
          <div>
            <h2 className="text-lg font-semibold text-[#111111]">2. Return Condition Requirements</h2>
            <p className="mt-2">
              Approved returns must include all original accessories, test leads, probes,
              calibration certificates, manuals, and undamaged OEM packaging.
            </p>
          </div>
          <div>
            <h2 className="text-lg font-semibold text-[#111111]">3. Refund Processing</h2>
            <p className="mt-2">
              Once our technical inspection team verifies the returned unit, refunds are
              initiated to the original Razorpay payment instrument within 5–7 business days.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
