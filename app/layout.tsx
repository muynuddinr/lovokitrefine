import type { Metadata } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/components/cart/CartProvider";
import { WishlistProvider } from "@/components/wishlist/WishlistProvider";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { getNavigationCatalog } from "@/lib/supabase/catalog-shell";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "LOVOKIT | Industrial Test, Measurement & Laboratory Equipment",
    template: "%s | LOVOKIT",
  },
  description:
    "Authorized industrial commerce platform for digital oscilloscopes, multimeters, DC power supplies, spectrum analyzers, educational trainer kits, and laboratory instrumentation.",
  metadataBase: new URL("https://lovokit.com"),
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const { categories, brands, products } = await getNavigationCatalog();

  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${plusJakarta.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-white text-[#111111]">
        <CartProvider>
          <WishlistProvider>
            <AnnouncementBar />
            <SiteHeader categories={categories} brands={brands} products={products} />
            <main className="flex-1">{children}</main>
            <SiteFooter categories={categories} brands={brands} />
            <CartDrawer />
          </WishlistProvider>
        </CartProvider>
      </body>
    </html>
  );
}
