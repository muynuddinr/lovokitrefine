import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  CheckCircle2,
  FileCheck2,
  Layers,
  Quote,
  Star,
  Wrench,
} from "lucide-react";
import {
  getAllBrands,
  getAllCategories,
  getAllSolutions,
  getBestSellerProducts,
  getFeaturedProducts,
  getNewArrivalProducts,
} from "@/lib/data/catalog-service";
import { ProductCard } from "@/components/ui/ProductCard";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { TrustStrip } from "@/components/ui/TrustStrip";
import { NewsletterBanner } from "@/components/ui/NewsletterBanner";
import { Reveal } from "@/components/ui/MotionPrimitives";
import { formatINR } from "@/lib/utils";

const SPECIAL_COLLECTIONS = [
  {
    tag: "Collection 01",
    title: "Embedded & PCB Debug Bench",
    subtitle: "Oscilloscope + Dual Function Gen + Linear DC Supply",
    image: "/images/prod-oscilloscope-owon.jpg",
    href: "/solutions/research-and-development",
    accent: "14-Bit Signal Precision",
  },
  {
    tag: "Collection 02",
    title: "Power & EV Load Testing",
    subtitle: "300W Electronic Load + 1kVA AC Source + Hipot Safety",
    image: "/images/prod-electronic-load.jpg",
    href: "/solutions/battery-testing-power-electronics",
    accent: "25 kHz Dynamic Slew",
  },
  {
    tag: "Collection 03",
    title: "University & Polytechnic Lab",
    subtitle: "ET-210 Trainer Kits + USB Scopes + Triple Supplies",
    image: "/images/prod-trainer-kit.jpg",
    href: "/solutions/educational-institutions",
    accent: "Tender & GST Ready",
  },
];

const WHY_CHOOSE = [
  {
    icon: Award,
    title: "Direct Authorized Sourcing",
    detail:
      "100% authentic OEM equipment from OWON, MATRIX, Hantek, and UNI-T with verifiable serial numbers.",
  },
  {
    icon: FileCheck2,
    title: "GST Tax Invoicing",
    detail:
      "Seamless B2B GSTIN billing, HSN documentation, and institutional quotation support on every order.",
  },
  {
    icon: Wrench,
    title: "Engineering Guidance",
    detail:
      "Technical selection advice on bandwidth, probe ratings, programmable SCPI interfaces, and safety CAT tiers.",
  },
  {
    icon: Layers,
    title: "Shock-Safe Logistics",
    detail:
      "Multi-layer foam protection and insured pan-India courier dispatch built for benchtop instrumentation.",
  },
];

const TESTIMONIALS = [
  {
    name: "Arvind Kulkarni",
    role: "Lead Hardware Engineer, EV Powertrains",
    city: "Pune",
    quote:
      "We standardized our converter validation bench on MATRIX MEL-3030 loads and OWON 14-bit oscilloscopes from LOVOKIT. GST billing and delivery were effortless.",
  },
  {
    name: "Dr. Meenakshi Nair",
    role: "HOD Electronics & Communication",
    city: "Bengaluru",
    quote:
      "Equipped 30 student stations with ET-210 trainer kits and benchtop supplies. Documentation, serial tracking, and short-circuit protection saved our lab hours every week.",
  },
  {
    name: "Rohan Deshmukh",
    role: "QA & Compliance Manager, Switchgear Mfg.",
    city: "Ahmedabad",
    quote:
      "Having datasheets, exact model specs, and reliable lead times in one storefront makes sourcing Hipot testers and LCR bridges dramatically faster for our plant.",
  },
];

export default async function HomePage() {
  const [categories, brands, featured, bestSellers, newArrivals, solutions] =
    await Promise.all([
      getAllCategories(),
      getAllBrands(),
      getFeaturedProducts(),
      getBestSellerProducts(),
      getNewArrivalProducts(),
      getAllSolutions(),
    ]);

  const heroSpotlight = featured[0];

  return (
    <div className="bg-white">
      {/* 1. SKOT + VIVA INSPIRED EDITORIAL HERO */}
      <section className="pt-4 pb-8 sm:pt-6 sm:pb-10">
        <div className="container-shell">
          <div className="relative overflow-hidden rounded-[28px] border border-[#EAEAEA] bg-[#F7F7F5]">
            <div className="grid grid-cols-1 lg:grid-cols-12">
              {/* Left Editorial Copy */}
              <div className="relative z-10 flex flex-col justify-between p-7 sm:p-10 lg:col-span-6 lg:p-14">
                <div>
                  <div className="inline-flex items-center gap-2 rounded-full border border-[#EAEAEA] bg-white px-3.5 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#111111]">
                    <span className="h-2 w-2 rounded-full bg-[#F5B900]" />
                    Authorized Industrial Commerce
                  </div>

                  <h1 className="mt-5 text-4xl font-bold tracking-tight text-[#111111] sm:text-5xl lg:text-[54px] lg:leading-[1.05]">
                    Precision Instruments for Serious Engineering.
                  </h1>

                  <p className="mt-4 max-w-lg text-sm leading-relaxed text-[#777777] sm:text-base">
                    Digital oscilloscopes, programmable DC &amp; AC power sources,
                    electronic loads, spectrum analyzers, and academic trainer kits —
                    backed by authorized warranties and GST tax invoicing.
                  </p>

                  <div className="mt-7 flex flex-wrap items-center gap-3">
                    <Link
                      href="/shop"
                      className="inline-flex h-12 items-center gap-2 rounded-full bg-[#F5B900] px-7 text-sm font-semibold text-[#111111] transition hover:bg-[#E0A800]"
                    >
                      Shop Products
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link
                      href="/solutions"
                      className="inline-flex h-12 items-center gap-2 rounded-full border border-[#111111] bg-white px-6 text-sm font-semibold text-[#111111] transition hover:bg-[#111111] hover:text-white"
                    >
                      Industry Solutions
                    </Link>
                  </div>
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[#EAEAEA] pt-5 text-xs font-medium text-[#111111]">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-[#F5B900]" />
                    OWON · MATRIX · Hantek
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-[#F5B900]" />
                    18% GST Input Credit
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-[#F5B900]" />
                    Insured Pan-India Dispatch
                  </span>
                </div>
              </div>

              {/* Right Hero Photography + Skot-style Model Callout */}
              <div className="relative min-h-[300px] sm:min-h-[380px] lg:col-span-6 lg:min-h-[520px]">
                <Image
                  src="/images/hero-bench.jpg"
                  alt="LOVOKIT Digital Storage Oscilloscope and benchtop power supply engineering setup"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover object-right"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#F7F7F5] via-transparent to-transparent lg:w-20" />

                {heroSpotlight && (
                  <Link
                    href={`/products/${heroSpotlight.slug}`}
                    className="group absolute bottom-4 right-4 left-4 sm:left-auto sm:w-72 rounded-2xl border border-[#EAEAEA] bg-white/95 p-3.5 backdrop-blur-md transition hover:border-[#111111]"
                  >
                    <div className="flex items-center gap-3">
                      <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-[#F7F7F5] border border-[#EAEAEA]">
                        <Image
                          src={heroSpotlight.images[0]}
                          alt={heroSpotlight.name}
                          fill
                          sizes="56px"
                          className="object-contain p-1.5"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#777777]">
                          {heroSpotlight.brand?.name} · {heroSpotlight.modelNumber}
                        </p>
                        <p className="truncate text-xs font-semibold text-[#111111]">
                          {heroSpotlight.name}
                        </p>
                        <div className="mt-1 flex items-center justify-between">
                          <span className="font-mono text-xs font-bold text-[#111111]">
                            {formatINR(heroSpotlight.price)}
                          </span>
                          <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-[#111111] group-hover:underline">
                            Inspect
                            <ArrowUpRight className="h-3 w-3" />
                          </span>
                        </div>
                      </div>
                    </div>
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. TRUST INDICATORS */}
      <TrustStrip />

      {/* 3. SHOP BY CATEGORIES (Viva + Sneak Connect visual category tiles) */}
      <section className="py-14 lg:py-20">
        <div className="container-shell">
          <SectionHeader
            eyebrow="Equipment Taxonomy"
            title="Shop by Category"
            description="Every major test, measurement, power, and educational instrumentation line organized by engineering discipline."
            actionHref="/categories"
            actionLabel="View All Categories"
          />

          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {categories.map((cat, idx) => (
              <Reveal key={cat.id} delay={idx * 0.04}>
                <Link
                  href={`/categories/${cat.slug}`}
                  className="group flex h-full flex-col justify-between rounded-2xl border border-[#EAEAEA] bg-white p-4 transition-all duration-200 hover:border-[#111111] hover:shadow-[0_12px_28px_rgba(17,17,17,0.05)]"
                >
                  <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-[#F7F7F5]">
                    {cat.imageUrl && (
                      <Image
                        src={cat.imageUrl}
                        alt={cat.name}
                        fill
                        sizes="(max-width: 640px) 45vw, 200px"
                        className="object-contain p-3 transition-transform duration-300 group-hover:scale-105"
                      />
                    )}
                  </div>
                  <div className="mt-3.5">
                    <h3 className="text-sm font-semibold leading-snug text-[#111111]">
                      {cat.name}
                    </h3>
                    <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#777777]">
                      <span>{cat.subcategories?.length ?? 0} subcategories</span>
                      <ArrowRight className="h-3.5 w-3.5 text-[#111111] transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 4. FEATURED PRODUCTS (4-Column Studio Grid) */}
      <section className="border-t border-[#EAEAEA] bg-[#F7F7F5] py-14 lg:py-20">
        <div className="container-shell">
          <SectionHeader
            eyebrow="Flagship Selection"
            title="Featured Instruments"
            description="Bench-ready oscilloscopes, programmable power supplies, electronic loads, and safety analyzers selected for accuracy."
            actionHref="/featured"
            actionLabel="All Featured"
          />

          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featured.slice(0, 4).map((product, idx) => (
              <Reveal key={product.id} delay={idx * 0.05}>
                <ProductCard product={product} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 5. PROMOTIONAL CAMPAIGN BANNERS (2-Up Editorial Split) */}
      <section className="py-12 lg:py-16">
        <div className="container-shell grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className="group relative overflow-hidden rounded-3xl border border-[#EAEAEA] bg-[#F7F7F5]">
            <div className="grid grid-cols-1 sm:grid-cols-12 items-center">
              <div className="p-7 sm:col-span-7 sm:p-8">
                <span className="inline-block rounded-full bg-[#F5B900] px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-[#111111]">
                  Power &amp; EV Validation
                </span>
                <h3 className="mt-3 text-xl font-bold tracking-tight text-[#111111] sm:text-2xl">
                  Programmable DC Loads &amp; AC Sources
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#777777] sm:text-sm">
                  High-slew dynamic transient profiling for SMPS, EV BMS, and inverter R&amp;D.
                </p>
                <Link
                  href="/categories/power-supplies-loads"
                  className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#111111] hover:underline"
                >
                  Shop Power Systems
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              <div className="relative h-52 sm:col-span-5 sm:h-64">
                <Image
                  src="/images/industry-power-ev.jpg"
                  alt="Power electronics and EV battery testing rack"
                  fill
                  sizes="(max-width: 640px) 100vw, 300px"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
            </div>
          </div>

          <div className="group relative overflow-hidden rounded-3xl border border-[#EAEAEA] bg-[#111111] text-white">
            <div className="grid grid-cols-1 sm:grid-cols-12 items-center">
              <div className="p-7 sm:col-span-7 sm:p-8">
                <span className="inline-block rounded-full bg-[#F5B900] px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-[#111111]">
                  Academic &amp; Institutional
                </span>
                <h3 className="mt-3 text-xl font-bold tracking-tight sm:text-2xl">
                  Turnkey Engineering Lab Modernization
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-white/75 sm:text-sm">
                  Volume pricing on trainer kits, benchtop DSOs, and formal university tender quotes.
                </p>
                <Link
                  href="/solutions/educational-institutions"
                  className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#F5B900] hover:underline"
                >
                  Explore Academic Kits
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
              <div className="relative h-52 sm:col-span-5 sm:h-64">
                <Image
                  src="/images/about-lab-facility.jpg"
                  alt="Modern engineering calibration and university electronics lab"
                  fill
                  sizes="(max-width: 640px) 100vw, 300px"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. BEST SELLERS (Distinct Horizontal Spec Cards — non-repetitive layout!) */}
      <section className="border-t border-[#EAEAEA] py-14 lg:py-20">
        <div className="container-shell">
          <SectionHeader
            eyebrow="Most Ordered"
            title="Best Sellers Across Indian Labs"
            description="Proven benchtop instruments and field testers trusted by R&D engineers and plant QA teams."
            actionHref="/best-sellers"
            actionLabel="All Best Sellers"
          />

          <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-2">
            {bestSellers.slice(0, 4).map((product, idx) => (
              <Reveal key={product.id} delay={idx * 0.05}>
                <ProductCard product={product} variant="horizontal" />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 7. FEATURED BRANDS DIRECTORY */}
      <section className="border-y border-[#EAEAEA] bg-[#F7F7F5] py-14 lg:py-16">
        <div className="container-shell">
          <SectionHeader
            eyebrow="Authorized Ecosystem"
            title="Featured Instrumentation Brands"
            description="Direct manufacturer-backed hardware with full serial authenticity and technical documentation."
            actionHref="/brands"
            actionLabel="All Brands"
          />

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {brands.map((brand) => (
              <Link
                key={brand.id}
                href={`/brands/${brand.slug}`}
                className="group flex flex-col justify-between rounded-2xl border border-[#EAEAEA] bg-white p-5 transition hover:border-[#111111]"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-lg font-bold tracking-tight text-[#111111]">
                      {brand.name}
                    </span>
                    <span className="h-2 w-2 rounded-full bg-[#F5B900] opacity-70 transition group-hover:opacity-100" />
                  </div>
                  <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-[#777777]">
                    {brand.origin}
                  </p>
                  <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-[#777777]">
                    {brand.tagline}
                  </p>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-[#EAEAEA] pt-3 text-xs font-semibold text-[#111111]">
                  <span>{brand.productCount ?? 0} instruments</span>
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 8. NEW ARRIVALS (Editorial Split: Highlighted Release + Grid) */}
      <section className="py-14 lg:py-20">
        <div className="container-shell">
          <SectionHeader
            eyebrow="Latest Releases"
            title="New Arrivals"
            description="Newly added RF spectrum analyzers, 5.5-digit multimeters, LCR meters, and programmable AC sources."
            actionHref="/new-arrivals"
            actionLabel="Explore New Arrivals"
          />

          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {newArrivals.slice(0, 4).map((product, idx) => (
              <Reveal key={product.id} delay={idx * 0.05}>
                <ProductCard product={product} variant="minimal" />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 9. INDUSTRIAL SOLUTIONS SHOWCASE */}
      <section className="border-t border-[#EAEAEA] bg-[#F7F7F5] py-14 lg:py-20">
        <div className="container-shell">
          <SectionHeader
            eyebrow="Application Engineering"
            title="Industry Solutions Built Around Real Workflows"
            description="Explore domain-specific instrument stacks across R&D, power electronics, factory automation, and higher education."
            actionHref="/solutions"
            actionLabel="All Industry Solutions"
          />

          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
            {solutions.slice(0, 3).map((sol) => (
              <Link
                key={sol.id}
                href={`/solutions/${sol.slug}`}
                className="group overflow-hidden rounded-3xl border border-[#EAEAEA] bg-white transition hover:border-[#111111]"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F7F7F5]">
                  <Image
                    src={sol.heroImage}
                    alt={sol.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 420px"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <span className="absolute left-3.5 top-3.5 rounded-full bg-white/95 px-3 py-1 font-mono text-[10px] font-bold text-[#111111]">
                    {sol.code}
                  </span>
                </div>
                <div className="p-6">
                  <h3 className="text-lg font-bold text-[#111111]">{sol.title}</h3>
                  <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#777777] sm:text-sm">
                    {sol.summary}
                  </p>
                  <div className="mt-4 flex items-center justify-between border-t border-[#EAEAEA] pt-4 text-xs font-semibold text-[#111111]">
                    <span>View Solution Stack</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 10. SPECIAL PRODUCT COLLECTIONS */}
      <section className="border-t border-[#EAEAEA] py-14 lg:py-20">
        <div className="container-shell">
          <SectionHeader
            eyebrow="Curated Workstations"
            title="Special Engineering Collections"
            description="Pre-matched benchtop combinations for rapid laboratory setup."
            actionHref="/shop"
            actionLabel="Browse Catalogue"
          />

          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
            {SPECIAL_COLLECTIONS.map((col) => (
              <Link
                key={col.title}
                href={col.href}
                className="group flex items-center gap-4 rounded-2xl border border-[#EAEAEA] bg-[#F7F7F5] p-5 transition hover:border-[#111111] hover:bg-white"
              >
                <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-[#EAEAEA] bg-white">
                  <Image
                    src={col.image}
                    alt={col.title}
                    fill
                    sizes="96px"
                    className="object-contain p-2 transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="min-w-0">
                  <span className="inline-block rounded-full bg-[#F5B900] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#111111]">
                    {col.accent}
                  </span>
                  <h3 className="mt-2 text-base font-bold text-[#111111]">{col.title}</h3>
                  <p className="mt-1 text-xs text-[#777777]">{col.subtitle}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 11. WHY CHOOSE LOVOKIT */}
      <section className="border-t border-[#EAEAEA] bg-[#F7F7F5] py-14 lg:py-20">
        <div className="container-shell">
          <SectionHeader
            eyebrow="LOVOKIT Standard"
            title="Why Engineers & Procurement Teams Trust LOVOKIT"
            actionHref="/about"
            actionLabel="Our Story"
          />

          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {WHY_CHOOSE.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-[#EAEAEA] bg-white p-6"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#EAEAEA] bg-[#F7F7F5] text-[#111111]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-[#111111]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#777777]">
                    {item.detail}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 12. CUSTOMER TESTIMONIALS (Viva-inspired 3-up verification cards) */}
      <section className="border-t border-[#EAEAEA] py-14 lg:py-20">
        <div className="container-shell">
          <SectionHeader
            eyebrow="Verified Industrial Buyers"
            title="Trusted by R&D Labs, Plants & Universities"
          />

          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <div
                key={t.name}
                className="flex flex-col justify-between rounded-2xl border border-[#EAEAEA] bg-white p-6"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-0.5 text-[#F5B900]">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="h-3.5 w-3.5 fill-current" />
                      ))}
                    </div>
                    <Quote className="h-4 w-4 text-[#EAEAEA]" />
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-[#111111]">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                </div>
                <div className="mt-6 border-t border-[#EAEAEA] pt-4">
                  <p className="text-sm font-semibold text-[#111111]">{t.name}</p>
                  <p className="text-xs text-[#777777]">
                    {t.role} · {t.city}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 13. NEWSLETTER SUBSCRIPTION */}
      <NewsletterBanner />
    </div>
  );
}
