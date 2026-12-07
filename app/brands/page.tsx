import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { getAllBrands } from "@/lib/data/catalog-service";

export const metadata: Metadata = {
  title: "Our Brands",
  description:
    "Authorized OEM brand partners available at LOVOKIT: OWON, MATRIX, Hantek, UNI-T, and LOVOKIT Systems.",
};

export default async function BrandsPage() {
  const brands = await getAllBrands();

  return (
    <div className="bg-white">
      <section className="border-b border-[#EAEAEA] bg-[#F7F7F5] py-12 lg:py-16">
        <div className="container-shell">
          <Breadcrumbs items={[{ label: "Brands" }]} />
          <div className="mt-4 max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#EAEAEA] bg-white px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#111111]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#F5B900]" />
              Authorized Manufacturer Ecosystem
            </div>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-[#111111] sm:text-4xl">
              Our Instrumentation Brand Partners
            </h1>
            <p className="mt-2 text-sm text-[#777777] sm:text-base">
              Every instrument supplied by LOVOKIT is 100% authentic and backed by official
              manufacturer warranties and GST documentation.
            </p>
          </div>
        </div>
      </section>

      <section className="py-12 lg:py-16">
        <div className="container-shell grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {brands.map((brand) => (
            <Link
              key={brand.id}
              href={`/brands/${brand.slug}`}
              className="group flex flex-col justify-between rounded-3xl border border-[#EAEAEA] bg-white p-7 transition hover:border-[#111111]"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="rounded-xl bg-[#F7F7F5] border border-[#EAEAEA] px-4 py-2 font-mono text-xl font-bold text-[#111111]">
                    {brand.name}
                  </span>
                  <span className="rounded-full bg-[#F5B900] px-3 py-1 font-mono text-xs font-bold text-[#111111]">
                    {brand.productCount ?? 0} Products
                  </span>
                </div>
                {brand.origin && (
                  <p className="mt-4 font-mono text-xs uppercase tracking-wider text-[#777777]">
                    {brand.origin}
                  </p>
                )}
                <h2 className="mt-1.5 text-base font-semibold text-[#111111]">
                  {brand.tagline}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#777777]">
                  {brand.description}
                </p>
              </div>

              <div className="mt-6 flex items-center gap-1.5 border-t border-[#EAEAEA] pt-4 text-xs font-semibold text-[#111111]">
                <span>Explore {brand.name} Catalogue</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
