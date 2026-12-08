import type { Metadata } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { CustomerAuthProvider } from "@/components/auth/CustomerAuthProvider";
import { CartProvider } from "@/components/cart/CartProvider";
import { WishlistProvider } from "@/components/wishlist/WishlistProvider";
import { StorefrontShell } from "@/components/layout/StorefrontShell";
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
  const { categories, rawCategories, brands, products } =
    await getNavigationCatalog();

  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${plusJakarta.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-white text-[#111111]">
        <CustomerAuthProvider>
          <CartProvider>
            <WishlistProvider>
              <StorefrontShell
                categories={categories}
                rawCategories={rawCategories}
                brands={brands}
                products={products}
              >
                {children}
              </StorefrontShell>
            </WishlistProvider>
          </CartProvider>
        </CustomerAuthProvider>
      </body>
    </html>
  );
}
