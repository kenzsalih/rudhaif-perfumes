import type { Metadata } from "next";
import { Cinzel, Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import "@/styles/globals.css";
import { CartProvider } from "@/hooks/use-cart";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-cinzel",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Rudhaif Perfumes | Artisanal Fragrances, Oud & Ritual Coal",
    template: "%s | Rudhaif Perfumes",
  },
  description:
    "Luxury artisanal perfumery, wild-harvested Assam and Cambodian oud, smokeless coconut charcoal, and handcrafted brass mabkhara vessels delivered across India.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${jakarta.variable} ${cinzel.variable}`}
    >
      <body className="min-h-screen bg-noir-950 text-alabaster-50 antialiased">
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}

