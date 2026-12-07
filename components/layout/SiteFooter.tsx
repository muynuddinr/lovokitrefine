import Image from "next/image";
import Link from "next/link";
import { Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import type { CatalogBrand, CatalogCategory } from "@/lib/types/catalog";

interface SiteFooterProps {
  categories: CatalogCategory[];
  brands: CatalogBrand[];
}

export function SiteFooter({ categories, brands }: SiteFooterProps) {
  const year = 2026;

  return (
    <footer className="border-t border-[#EAEAEA] bg-[#F7F7F5] text-[#111111]">
      <div className="container-shell py-14 lg:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-4">
            <Link href="/" className="inline-block">
              <Image
                src="/logo.png"
                alt="LOVOKIT"
                width={160}
                height={42}
                className="h-9 w-auto object-contain"
              />
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-[#777777]">
              Precision test, measurement, and laboratory instrumentation for R&amp;D
              facilities, industrial manufacturing, electrical safety compliance, and
              engineering institutions across India.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#EAEAEA] bg-white px-3.5 py-1.5 text-xs font-medium text-[#111111]">
              <ShieldCheck className="h-4 w-4 text-[#F5B900]" />
              Authorized Industrial Equipment Partner
            </div>
          </div>

          {/* Categories */}
          <div className="lg:col-span-2">
            <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#111111]">
              Catalogue
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#777777]">
              <li>
                <Link href="/shop" className="transition hover:text-[#111111]">
                  All Products
                </Link>
              </li>
              <li>
                <Link href="/categories" className="transition hover:text-[#111111]">
                  All Categories
                </Link>
              </li>
              <li>
                <Link href="/subcategories" className="transition hover:text-[#111111]">
                  Subcategories
                </Link>
              </li>
              <li>
                <Link href="/featured" className="transition hover:text-[#111111]">
                  Featured Products
                </Link>
              </li>
              <li>
                <Link href="/new-arrivals" className="transition hover:text-[#111111]">
                  New Arrivals
                </Link>
              </li>
              <li>
                <Link href="/best-sellers" className="transition hover:text-[#111111]">
                  Best Sellers
                </Link>
              </li>
              <li>
                <Link href="/deals" className="transition hover:text-[#111111]">
                  Featured Deals
                </Link>
              </li>
              {categories.slice(0, 2).map((cat) => (
                <li key={cat.id}>
                  <Link
                    href={`/categories/${cat.slug}`}
                    className="transition hover:text-[#111111]"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Brands & Solutions */}
          <div className="lg:col-span-2">
            <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#111111]">
              Brands &amp; Solutions
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#777777]">
              <li>
                <Link href="/brands" className="transition hover:text-[#111111]">
                  All Brands
                </Link>
              </li>
              {brands.slice(0, 4).map((brand) => (
                <li key={brand.id}>
                  <Link
                    href={`/brands/${brand.slug}`}
                    className="transition hover:text-[#111111]"
                  >
                    {brand.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/solutions" className="transition hover:text-[#111111]">
                  Industrial Solutions
                </Link>
              </li>
              <li>
                <Link href="/about" className="transition hover:text-[#111111]">
                  About LOVOKIT
                </Link>
              </li>
            </ul>
          </div>

          {/* Support & Policies */}
          <div className="lg:col-span-2">
            <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#111111]">
              Customer Care
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#777777]">
              <li>
                <Link href="/orders/track" className="transition hover:text-[#111111]">
                  Track Your Order
                </Link>
              </li>
              <li>
                <Link href="/account" className="transition hover:text-[#111111]">
                  My Account
                </Link>
              </li>
              <li>
                <Link href="/faq" className="transition hover:text-[#111111]">
                  FAQs
                </Link>
              </li>
              <li>
                <Link
                  href="/shipping-policy"
                  className="transition hover:text-[#111111]"
                >
                  Shipping Policy
                </Link>
              </li>
              <li>
                <Link href="/returns" className="transition hover:text-[#111111]">
                  Returns &amp; Refunds
                </Link>
              </li>
              <li>
                <Link href="/warranty" className="transition hover:text-[#111111]">
                  Warranty Information
                </Link>
              </li>
              <li>
                <Link href="/payment-info" className="transition hover:text-[#111111]">
                  Payment &amp; GST Info
                </Link>
              </li>
              <li>
                <Link href="/contact" className="transition hover:text-[#111111]">
                  Contact &amp; Bulk Quotes
                </Link>
              </li>
            </ul>
          </div>

          {/* Direct Contact */}
          <div className="lg:col-span-2">
            <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#111111]">
              Connect
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-[#777777]">
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#111111]" />
                <a
                  href="mailto:support@lovokit.com"
                  className="transition hover:text-[#111111]"
                >
                  support@lovokit.com
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#111111]" />
                <span>Mon–Sat · 9:30 AM – 6:30 PM IST</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#111111]" />
                <span>Pan-India Industrial &amp; Laboratory Supply</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-[#EAEAEA] pt-6 text-xs text-[#777777] sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} LOVOKIT. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/privacy-policy" className="transition hover:text-[#111111]">
              Privacy Policy
            </Link>
            <Link href="/terms" className="transition hover:text-[#111111]">
              Terms &amp; Conditions
            </Link>
            <span className="rounded-full border border-[#EAEAEA] bg-white px-3 py-1 font-mono text-[11px] text-[#111111]">
              INR (₹) · GST Compliant
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
