import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Award, CheckCircle2, FileText, ShieldCheck, Wrench } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { TrustStrip } from "@/components/ui/TrustStrip";

export const metadata: Metadata = {
  title: "Warranty Information",
  description:
    "OEM warranty coverage, serial verification, and RMA support for OWON, MATRIX, Hantek, UNI-T, and LOVOKIT Systems instruments.",
};

const BRAND_WARRANTIES = [
  { brand: "OWON", duration: "3 Years", scope: "Benchtop Oscilloscopes, DMMs & RF Analyzers (probes/leads 6 months)" },
  { brand: "MATRIX", duration: "2 Years", scope: "Programmable DC/AC Supplies, Electronic Loads, LCR & Hipot Testers" },
  { brand: "LOVOKIT Systems", duration: "2 Years", scope: "Academic Trainer Kits & Modular Lab Benches (institutional coverage)" },
  { brand: "Hantek", duration: "1 Year", scope: "USB PC Oscilloscopes & Field Diagnostic Modules" },
  { brand: "UNI-T", duration: "1 Year", scope: "Handheld Multimeters & Environmental Anemometers" },
];

export default function WarrantyPage() {
  return (
    <div className="bg-white">
      <section className="border-b border-[#EAEAEA] bg-[#F7F7F5] py-12 lg:py-16">
        <div className="container-shell">
          <Breadcrumbs items={[{ label: "Warranty Information" }]} />
          <div className="mt-5 max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#EAEAEA] bg-white px-3.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#111111]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#F5B900]" />
              Authorized OEM Coverage
            </span>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-[#111111] sm:text-4xl">
              Warranty &amp; Calibration Support
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#777777] sm:text-base">
              Every instrument supplied through LOVOKIT carries official manufacturer
              warranty coverage backed by serial-number registration and GST invoice
              verification.
            </p>
          </div>
        </div>
      </section>

      <section className="py-12 lg:py-16">
        <div className="container-shell space-y-10">
          <div className="overflow-hidden rounded-3xl border border-[#EAEAEA] bg-white">
            <div className="border-b border-[#EAEAEA] bg-[#F7F7F5] px-6 py-4">
              <h2 className="flex items-center gap-2 text-base font-bold text-[#111111]">
                <Award className="h-4 w-4 text-[#F5B900]" />
                Standard OEM Warranty Schedule
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#EAEAEA] text-xs font-mono uppercase text-[#777777]">
                  <tr>
                    <th className="px-6 py-3.5">Brand</th>
                    <th className="px-6 py-3.5">Coverage Period</th>
                    <th className="px-6 py-3.5">Covered Hardware</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAEAEA]">
                  {BRAND_WARRANTIES.map((row) => (
                    <tr key={row.brand} className="hover:bg-[#F7F7F5]/60">
                      <td className="px-6 py-4 font-mono font-bold text-[#111111]">
                        {row.brand}
                      </td>
                      <td className="px-6 py-4">
                        <span className="rounded-full bg-[#F5B900] px-3 py-1 font-mono text-xs font-bold text-[#111111]">
                          {row.duration}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-[#777777]">{row.scope}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="rounded-3xl border border-[#EAEAEA] bg-[#F7F7F5] p-7">
              <h3 className="flex items-center gap-2 text-base font-bold text-[#111111]">
                <Wrench className="h-4 w-4" />
                How to Initiate a Warranty Claim
              </h3>
              <ul className="mt-4 space-y-3 text-sm text-[#777777]">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#F5B900]" />
                  <span>Keep your LOVOKIT order number, GST invoice, and chassis serial number ready.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#F5B900]" />
                  <span>Submit a support ticket via Contact Us with fault symptoms or error codes.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#F5B900]" />
                  <span>Our engineering desk issues an RMA authorization for repair or swap.</span>
                </li>
              </ul>
            </div>

            <div className="rounded-3xl border border-[#EAEAEA] bg-white p-7 flex flex-col justify-between">
              <div>
                <h3 className="flex items-center gap-2 text-base font-bold text-[#111111]">
                  <FileText className="h-4 w-4" />
                  Warranty Exclusions
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#777777]">
                  Manufacturer warranties do not cover over-voltage probe damage, reversed
                  DC polarity on non-protected inputs, broken LCD glass from physical
                  impact, or unauthorized internal board modifications.
                </p>
              </div>
              <Link
                href="/contact?enquiry=warranty"
                className="mt-6 inline-flex h-11 items-center justify-center gap-2 self-start rounded-full bg-[#F5B900] px-6 text-xs font-semibold text-[#111111] transition hover:bg-[#E0A800]"
              >
                Open Warranty Support Request
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <TrustStrip />
    </div>
  );
}
