"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { useCart } from "@/hooks/use-cart";

const NAV_LINKS = [
  { href: "/catalog", label: "All Offerings" },
  { href: "/catalog?type=PERFUME", label: "Perfumes" },
  { href: "/catalog?type=OUD_BAKHOOR", label: "Oud & Bakhoor" },
  { href: "/catalog?type=CHARCOAL", label: "Charcoal" },
  { href: "/catalog?type=ACCESSORY", label: "Mabkhara" },
];

export function Navbar() {
  const { totalItems, openCart } = useCart();

  return (
    <header className="sticky top-0 z-40 border-b border-noir-800/80 bg-noir-950/85 backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="group flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/rudhaif-kufic.svg"
            alt="Rudhaif Kufic Emblem"
            className="h-9 w-9 shrink-0 transition-transform duration-300 group-hover:scale-105"
          />
          <div className="flex flex-col">
            <span className="font-display text-lg tracking-[0.28em] text-alabaster-50 transition-colors group-hover:text-gold-400 sm:text-xl">
              RUDHAIF
            </span>
            <span className="text-[10px] uppercase tracking-[0.3em] text-gold-500">
              De Fumes · Oud
            </span>
          </div>
        </Link>

        <nav
          aria-label="Primary Storefront Navigation"
          className="hidden items-center gap-7 lg:flex"
        >
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-xs uppercase tracking-[0.18em] text-neutral-300 transition-colors hover:text-gold-400"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center">
          <button
            type="button"
            onClick={openCart}
            aria-label="Open shopping bag"
            className="flex h-11 cursor-pointer items-center gap-2 border border-gold-500/40 bg-gold-500/5 px-4 text-xs uppercase tracking-[0.16em] text-gold-400 transition-colors hover:border-gold-400 hover:bg-gold-500/10"
          >
            <ShoppingBag className="h-4 w-4" />
            <span>Bag ({totalItems})</span>
          </button>
        </div>
      </div>

      {/* Compact mobile category ribbon */}
      <nav
        aria-label="Mobile Categories"
        className="flex gap-4 overflow-x-auto border-t border-noir-800/60 px-4 py-2.5 lg:hidden"
      >
        {NAV_LINKS.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="shrink-0 text-[11px] uppercase tracking-[0.16em] text-neutral-300 hover:text-gold-400"
          >
            {link.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
