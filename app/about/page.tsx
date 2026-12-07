import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  Building2,
  CheckCircle2,
  Compass,
  FileCheck2,
  Globe2,
  ShieldCheck,
  Target,
} from "lucide-react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { TrustStrip } from "@/components/ui/TrustStrip";
import { NewsletterBanner } from "@/components/ui/NewsletterBanner";
import { getAllBrands } from "@/lib/data/catalog-service";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Discover LOVOKIT — India's precision industrial test, measurement, and laboratory instrumentation platform.",
};

const PILLARS = [
  {
    icon: ShieldCheck,
    title: "100% Authentic OEM Supply",
    body: "Direct authorized sourcing from OWON, MATRIX, Hantek, and UNI-T with verifiable serial numbers and factory warranties.",
  },
  {
    icon: FileCheck2,
    title: "GST & Tender Ready",
    body: "Automated GST tax invoicing, formal BOM quotations, and institutional PO support built for B2B & university procurement.",
  },
  {
    icon: Award,
    title: "Engineering Expertise",
    body: "Specification guidance on oscilloscope bandwidth, probe ratings, programmable SCPI control, and safety CAT compliance.",
  },
  {
    icon: Globe2,
    title: "Shock-Safe Pan-India Freight",
    body: "Multi-layer protective packaging and insured express courier dispatch engineered for sensitive benchtop equipment.",
  },
];

export default async function AboutPage() {
  const brands = await getAllBrands();

  return (
    <div className="bg-white">
      {/* Visual Hero Section */}
      <section className="pt-4 pb-10 sm:pt-6">
        <div className="container-shell">
          <Breadcrumbs items={[{ label: "About Us" }]} />
          <div className="mt-5 overflow-hidden rounded-[28px] border border-[#EAEAEA] bg-[#F7F7F5]">
            <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
              <div className="p-7 sm:p-10 lg:col-span-6 lg:p-14">
                <p className="inline-flex items-center gap-2 rounded-full border border-[#EAEAEA] bg-white px-3.5 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#111111]">
                  <span className="h-2 w-2 rounded-full bg-[#F5B900]" />
                  About LOVOKIT
                </p>
                <h1 className="mt-5 text-3xl font-bold tracking-tight text-[#111111] sm:text-5xl lg:leading-[1.08]">
                  Precision Equipment for Engineers Who Build What Matters.
                </h1>
                <p className="mt-4 text-sm leading-relaxed text-[#777777] sm:text-base">
                  LOVOKIT is an industrial instrumentation commerce platform connecting
                  global test and measurement brands with R&amp;D laboratories,
                  manufacturing plants, and engineering institutions across India.
                </p>
                <div className="mt-7 flex flex-wrap gap-3">
                  <Link
                    href="/shop"
                    className="inline-flex h-11 items-center gap-2 rounded-full bg-[#F5B900] px-6 text-sm font-semibold text-[#111111] transition hover:bg-[#E0A800]"
                  >
                    Explore Catalogue
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/contact"
                    className="inline-flex h-11 items-center rounded-full border border-[#111111] bg-white px-6 text-sm font-semibold text-[#111111] transition hover:bg-[#111111] hover:text-white"
                  >
                    Partner With Us
                  </Link>
                </div>
              </div>

              <div className="relative min-h-[280px] sm:min-h-[360px] lg:col-span-6 lg:min-h-[460px]">
                <Image
                  src="/images/about-lab-facility.jpg"
                  alt="LOVOKIT calibration and instrumentation engineering facility"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Company Story & Metrics */}
      <section className="py-12 lg:py-18">
        <div className="container-shell grid grid-cols-1 gap-12 lg:grid-cols-12 items-center">
          <div className="lg:col-span-6">
            <div className="relative aspect-[16/10] overflow-hidden rounded-3xl border border-[#EAEAEA] bg-[#F7F7F5]">
              <Image
                src="/images/industry-rd-lab.jpg"
                alt="Electronics R&D laboratory benches equipped with oscilloscopes and supplies"
                fill
                sizes="(max-width: 1024px) 100vw, 580px"
                className="object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-6 space-y-5">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#777777]">
              Our Story
            </p>
            <h2 className="text-2xl font-bold tracking-tight text-[#111111] sm:text-3xl">
              Removing friction from industrial instrument procurement.
            </h2>
            <p className="text-sm leading-relaxed text-[#777777] sm:text-base">
              Engineers and lab managers shouldn&apos;t have to chase opaque middlemen,
              unverified listings, or incomplete technical specs to equip a workbench.
              LOVOKIT was built to deliver verified datasheets, transparent INR + GST
              pricing, and dependable manufacturer-backed hardware in one modern platform.
            </p>
            <p className="text-sm leading-relaxed text-[#777777] sm:text-base">
              Whether a startup needs its first 100 MHz oscilloscope or a university is
              commissioning 40 power electronics trainer stations, our platform combines
              instant online ordering with responsive technical consultation.
            </p>

            <div className="grid grid-cols-3 gap-4 border-t border-[#EAEAEA] pt-6">
              <div>
                <p className="font-mono text-2xl font-bold text-[#111111]">100%</p>
                <p className="mt-1 text-xs text-[#777777]">Authorized OEM Hardware</p>
              </div>
              <div>
                <p className="font-mono text-2xl font-bold text-[#111111]">18%</p>
                <p className="mt-1 text-xs text-[#777777]">GST Input Credit Ready</p>
              </div>
              <div>
                <p className="font-mono text-2xl font-bold text-[#111111]">24–48h</p>
                <p className="mt-1 text-xs text-[#777777]">Standard Dispatch Window</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="border-y border-[#EAEAEA] bg-[#F7F7F5] py-14 lg:py-20">
        <div className="container-shell grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-3xl border border-[#EAEAEA] bg-white p-8">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F5B900] text-[#111111]">
              <Target className="h-5 w-5" />
            </div>
            <h2 className="mt-5 text-xl font-bold text-[#111111]">Our Mission</h2>
            <p className="mt-3 text-sm leading-relaxed text-[#777777] sm:text-base">
              Make laboratory-grade test, measurement, and power instrumentation accessible
              across India with transparent technical specifications, genuine OEM
              warranties, and seamless B2B GST fulfillment.
            </p>
          </div>

          <div className="rounded-3xl border border-[#EAEAEA] bg-white p-8">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#111111] text-[#F5B900]">
              <Compass className="h-5 w-5" />
            </div>
            <h2 className="mt-5 text-xl font-bold text-[#111111]">Our Vision</h2>
            <p className="mt-3 text-sm leading-relaxed text-[#777777] sm:text-base">
              Become the most trusted digital engineering commerce partner for R&amp;D
              organizations, industrial QA teams, EV power labs, and technical
              universities.
            </p>
          </div>
        </div>
      </section>

      {/* Why Customers Choose Us */}
      <section className="py-14 lg:py-20">
        <div className="container-shell">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#777777]">
              Why Choose LOVOKIT
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#111111] sm:text-3xl">
              Built on technical credibility and reliable fulfillment
            </h2>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {PILLARS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-[#EAEAEA] bg-[#F7F7F5] p-6"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#EAEAEA] bg-white text-[#111111]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-[#111111]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#777777]">
                    {item.body}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Who We Serve + Brand Expertise */}
      <section className="border-t border-[#EAEAEA] bg-[#F7F7F5] py-14 lg:py-20">
        <div className="container-shell grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-6 rounded-3xl border border-[#EAEAEA] bg-white p-7 sm:p-8">
            <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#777777]">
              <Building2 className="h-4 w-4 text-[#111111]" />
              Industries &amp; Institutions Served
            </div>
            <ul className="mt-5 divide-y divide-[#EAEAEA]">
              {[
                "Electronics R&D & Embedded Product Companies",
                "EV Powertrain, BMS & Solar Inverter Testing Labs",
                "Manufacturing QA/QC & Electrical Safety Compliance",
                "Engineering Colleges, IITs, NITs & Polytechnics",
                "Industrial Automation & Field Service Engineers",
              ].map((row) => (
                <li
                  key={row}
                  className="flex items-center gap-3 py-3.5 text-sm font-medium text-[#111111]"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#F5B900]" />
                  <span>{row}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-6 rounded-3xl border border-[#EAEAEA] bg-white p-7 sm:p-8">
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#777777]">
              Authorized Brand Ecosystem
            </p>
            <h3 className="mt-2 text-xl font-bold text-[#111111]">
              Direct Manufacturer Partnerships
            </h3>
            <div className="mt-5 space-y-3">
              {brands.map((b) => (
                <Link
                  key={b.id}
                  href={`/brands/${b.slug}`}
                  className="flex items-center justify-between rounded-2xl border border-[#EAEAEA] bg-[#F7F7F5] px-4 py-3.5 transition hover:border-[#111111] hover:bg-white"
                >
                  <div>
                    <p className="font-mono text-sm font-bold text-[#111111]">{b.name}</p>
                    <p className="text-xs text-[#777777]">{b.tagline}</p>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-[#111111]" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <TrustStrip />
      <NewsletterBanner />
    </div>
  );
}
