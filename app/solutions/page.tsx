import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Factory } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { TrustStrip } from "@/components/ui/TrustStrip";
import { getAllSolutions } from "@/lib/data/catalog-service";

export const metadata: Metadata = {
  title: "Industry Solutions",
  description:
    "Industrial instrumentation solutions across Electronics Testing, R&D, Educational Institutions, Battery & Power Electronics, and Manufacturing QA.",
};

export default async function SolutionsPage() {
  const solutions = await getAllSolutions();

  return (
    <div className="bg-white">
      <section className="border-b border-[#EAEAEA] bg-[#F7F7F5] py-12 lg:py-16">
        <div className="container-shell">
          <Breadcrumbs items={[{ label: "Industry Solutions" }]} />
          <div className="mt-6 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="inline-flex items-center gap-2 rounded-full border border-[#EAEAEA] bg-white px-3.5 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#111111]">
                <span className="h-2 w-2 rounded-full bg-[#F5B900]" />
                Application-Engineered Instrumentation
              </p>
              <h1 className="mt-4 text-3xl font-bold tracking-tight text-[#111111] sm:text-5xl">
                Industry Solutions Built for Real Engineering Labs.
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#777777] sm:text-base">
                LOVOKIT equips electronics R&amp;D teams, EV power labs, automated factory
                lines, and academic institutions with calibrated oscilloscopes, programmable
                supplies, loads, and safety compliance instruments.
              </p>
            </div>
            <div className="lg:col-span-5">
              <div className="relative aspect-[16/10] overflow-hidden rounded-3xl border border-[#EAEAEA] bg-white">
                <Image
                  src="/images/industry-power-ev.jpg"
                  alt="Power electronics and EV testing racks"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 480px"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-14 lg:py-20">
        <div className="container-shell space-y-8">
          {solutions.map((sol, idx) => (
            <div
              key={sol.id}
              className="grid grid-cols-1 overflow-hidden rounded-3xl border border-[#EAEAEA] bg-white lg:grid-cols-12"
            >
              <div
                className={`relative min-h-[260px] lg:col-span-5 ${
                  idx % 2 === 1 ? "lg:order-2" : ""
                }`}
              >
                <Image
                  src={sol.heroImage}
                  alt={sol.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 500px"
                  className="object-cover"
                />
                <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 font-mono text-xs font-bold text-[#111111]">
                  {sol.code}
                </span>
              </div>

              <div className="flex flex-col justify-between p-7 sm:p-9 lg:col-span-7">
                <div>
                  <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#777777]">
                    {sol.subtitle}
                  </p>
                  <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#111111] sm:text-3xl">
                    {sol.title}
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-[#777777] sm:text-base">
                    {sol.summary}
                  </p>

                  <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {sol.recommendedEquipment.map((eq) => (
                      <div
                        key={eq}
                        className="flex items-center gap-2 rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] px-3.5 py-2.5 text-xs font-medium text-[#111111]"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#F5B900]" />
                        <span>{eq}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#EAEAEA] pt-5">
                  <div className="flex flex-wrap gap-5">
                    {sol.metrics.map((m) => (
                      <div key={m.label}>
                        <p className="font-mono text-xs font-bold text-[#111111]">
                          {m.value}
                        </p>
                        <p className="text-[11px] text-[#777777]">{m.label}</p>
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center gap-2.5">
                    <Link
                      href={`/solutions/${sol.slug}`}
                      className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#F5B900] px-5 text-xs font-semibold text-[#111111] transition hover:bg-[#E0A800]"
                    >
                      Explore Solution
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    <Link
                      href={`/contact?enquiry=${encodeURIComponent(sol.slug)}`}
                      className="inline-flex h-10 items-center rounded-full border border-[#111111] px-4 text-xs font-semibold text-[#111111] transition hover:bg-[#111111] hover:text-white"
                    >
                      Request Quote
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="border-t border-[#EAEAEA] py-14">
        <div className="container-shell">
          <div className="flex flex-col justify-between gap-6 rounded-3xl bg-[#111111] px-8 py-10 text-white lg:flex-row lg:items-center lg:px-12">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#F5B900]">
                <Factory className="h-4 w-4" />
                Institutional &amp; Enterprise Procurement
              </div>
              <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                Building a new test bay or university laboratory?
              </h2>
              <p className="mt-2 text-sm text-white/75">
                Send your equipment BOM for formal GST proforma quotations, bundle
                discounts, and technical compatibility verification.
              </p>
            </div>
            <Link
              href="/contact?enquiry=bulk-quote"
              className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-[#F5B900] px-7 text-sm font-semibold text-[#111111] transition hover:bg-[#E0A800]"
            >
              Request Lab BOM Quote
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <TrustStrip />
    </div>
  );
}
