import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ProductCard } from "@/components/ui/ProductCard";
import { SectionHeader } from "@/components/ui/SectionHeader";
import {
  getAllProducts,
  getAllSolutions,
  getSolutionBySlug,
} from "@/lib/data/catalog-service";

export async function generateStaticParams() {
  const solutions = await getAllSolutions();
  return solutions.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const solution = await getSolutionBySlug(slug);
  if (!solution) return { title: "Solution Not Found" };
  return {
    title: solution.title,
    description: solution.summary,
  };
}

export default async function SolutionDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const solution = await getSolutionBySlug(slug);
  if (!solution) notFound();

  const allProducts = await getAllProducts();
  const recommendedProducts = allProducts.filter((p) =>
    solution.productSlugs.includes(p.slug)
  );

  return (
    <div className="bg-white">
      <section className="border-b border-[#EAEAEA] bg-[#F7F7F5] py-12 lg:py-16">
        <div className="container-shell">
          <Breadcrumbs
            items={[
              { label: "Industry Solutions", href: "/solutions" },
              { label: solution.title },
            ]}
          />

          <div className="mt-6 grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="inline-block rounded-full bg-[#F5B900] px-3 py-1 font-mono text-xs font-bold text-[#111111]">
                {solution.code}
              </span>
              <h1 className="mt-4 text-3xl font-bold tracking-tight text-[#111111] sm:text-5xl">
                {solution.title}
              </h1>
              <p className="mt-3 text-base font-medium text-[#111111]">
                {solution.subtitle}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-[#777777] sm:text-base">
                {solution.overview}
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href={`/contact?enquiry=${encodeURIComponent(solution.slug)}`}
                  className="inline-flex h-11 items-center gap-2 rounded-full bg-[#F5B900] px-6 text-sm font-semibold text-[#111111] transition hover:bg-[#E0A800]"
                >
                  Request Custom Lab Quote
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/shop"
                  className="inline-flex h-11 items-center rounded-full border border-[#111111] bg-white px-6 text-sm font-semibold text-[#111111] transition hover:bg-[#111111] hover:text-white"
                >
                  Browse Full Catalogue
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative aspect-[16/10] overflow-hidden rounded-3xl border border-[#EAEAEA] bg-white">
                <Image
                  src={solution.heroImage}
                  alt={solution.title}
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

      {/* Metrics + Challenges + Stack */}
      <section className="py-12 lg:py-16">
        <div className="container-shell grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-6 rounded-3xl border border-[#EAEAEA] bg-white p-7 sm:p-8">
            <h2 className="text-lg font-bold text-[#111111]">
              Key Engineering Challenges Solved
            </h2>
            <ul className="mt-4 divide-y divide-[#EAEAEA]">
              {solution.challenges.map((ch) => (
                <li
                  key={ch}
                  className="flex items-start gap-3 py-3.5 text-sm text-[#777777]"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#F5B900]" />
                  <span>{ch}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-6 rounded-3xl border border-[#EAEAEA] bg-[#F7F7F5] p-7 sm:p-8">
            <h2 className="text-lg font-bold text-[#111111]">
              Recommended Instrument Stack
            </h2>
            <ul className="mt-4 space-y-2.5">
              {solution.recommendedEquipment.map((eq) => (
                <li
                  key={eq}
                  className="rounded-xl border border-[#EAEAEA] bg-white px-4 py-3 text-sm font-semibold text-[#111111]"
                >
                  {eq}
                </li>
              ))}
            </ul>

            <div className="mt-6 grid grid-cols-3 gap-3 border-t border-[#EAEAEA] pt-5">
              {solution.metrics.map((m) => (
                <div key={m.label}>
                  <p className="font-mono text-sm font-bold text-[#111111]">
                    {m.value}
                  </p>
                  <p className="text-[11px] text-[#777777]">{m.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {recommendedProducts.length > 0 && (
        <section className="border-t border-[#EAEAEA] bg-[#F7F7F5] py-14 lg:py-16">
          <div className="container-shell">
            <SectionHeader
              eyebrow="Specified Hardware"
              title="Recommended Instruments for This Solution"
              actionHref="/shop"
              actionLabel="View All Products"
            />
            <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {recommendedProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
