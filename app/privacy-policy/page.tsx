import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How LOVOKIT handles account, GST billing, order, and enquiry information.",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="bg-white">
      <section className="border-b border-[#EAEAEA] bg-[#F7F7F5] py-12">
        <div className="container-shell">
          <Breadcrumbs items={[{ label: "Privacy Policy" }]} />
          <h1 className="mt-5 text-3xl font-bold tracking-tight text-[#111111] sm:text-4xl">
            Privacy Policy
          </h1>
        </div>
      </section>

      <section className="py-12 lg:py-16">
        <div className="container-shell max-w-3xl space-y-8 text-sm leading-relaxed text-[#777777] sm:text-base">
          <div>
            <h2 className="text-lg font-semibold text-[#111111]">1. Information We Collect</h2>
            <p className="mt-2">
              We collect only the customer profile, shipping/billing addresses, GSTIN
              details, and contact enquiry information required to fulfill orders, issue
              compliant tax invoices, and provide technical support.
            </p>
          </div>
          <div>
            <h2 className="text-lg font-semibold text-[#111111]">2. Payment Security</h2>
            <p className="mt-2">
              Card, UPI, and NetBanking credentials are processed directly by Razorpay over
              encrypted channels. LOVOKIT never stores raw card numbers or banking passwords.
            </p>
          </div>
          <div>
            <h2 className="text-lg font-semibold text-[#111111]">3. Data Protection</h2>
            <p className="mt-2">
              Account sessions and order records are secured using encrypted server-side
              tokens and access-controlled database policies. You may request profile updates
              or account assistance via support@lovokit.com.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
