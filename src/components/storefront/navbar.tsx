"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Search, ShoppingBag } from "lucide-react";
import { useCart } from "@/hooks/use-cart";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/catalog", label: "Catalog" },
  { href: "/checkout", label: "Checkout" },
];

export function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const { totalItems, openCart } = useCart();
  const [query, setQuery] = useState("");

  const isLinkActive = (href: string) => {
    if (href === "/") return pathname === "/";
    if (href === "/catalog") {
      return pathname.startsWith("/catalog") || pathname.startsWith("/products");
    }
    return pathname.startsWith(href);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    router.push(
      trimmed ? `/catalog?q=${encodeURIComponent(trimmed)}` : "/catalog"
    );
  };

  return (
    <header className="sticky top-0 z-40 border-b border-noir-800/80 bg-noir-950/90 backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="group flex shrink-0 items-center gap-3">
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
          className="hidden items-center gap-7 md:flex"
        >
          {NAV_LINKS.map((link) => {
            const active = isLinkActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "text-xs uppercase tracking-[0.18em] transition-colors hover:text-gold-400",
                  active ? "text-gold-400 font-medium" : "text-neutral-300"
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex flex-1 items-center justify-end gap-3 md:flex-initial">
          <form
            onSubmit={handleSearch}
            role="search"
            className="hidden items-center border border-noir-800 bg-noir-900/80 transition-colors focus-within:border-gold-500/60 sm:flex"
          >
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search perfumes, oud, coal..."
              aria-label="Search products"
              className="h-11 w-48 bg-transparent px-3 text-xs text-alabaster-50 placeholder:text-neutral-500 focus:outline-none lg:w-64"
            />
            <button
              type="submit"
              aria-label="Submit search"
              className="flex h-11 w-10 cursor-pointer items-center justify-center text-neutral-400 transition-colors hover:text-gold-400"
            >
              <Search className="h-4 w-4" />
            </button>
          </form>

          <button
            type="button"
            onClick={openCart}
            aria-label="Open shopping bag"
            className="flex h-11 shrink-0 cursor-pointer items-center gap-2 border border-gold-500/40 bg-gold-500/5 px-4 text-xs uppercase tracking-[0.16em] text-gold-400 transition-colors hover:border-gold-400 hover:bg-gold-500/10"
          >
            <ShoppingBag className="h-4 w-4" />
            <span>Bag ({totalItems})</span>
          </button>
        </div>
      </div>

      {/* Mobile navigation & search row */}
      <div className="flex items-center justify-between gap-3 border-t border-noir-800/60 px-4 py-2.5 md:hidden">
        <nav aria-label="Mobile Navigation" className="flex gap-4">
          {NAV_LINKS.map((link) => {
            const active = isLinkActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "shrink-0 text-[11px] uppercase tracking-[0.16em] hover:text-gold-400",
                  active ? "text-gold-400 font-medium" : "text-neutral-300"
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <form
          onSubmit={handleSearch}
          role="search"
          className="flex flex-1 max-w-[200px] items-center border border-noir-800 bg-noir-900/80 sm:hidden"
        >
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search..."
            aria-label="Search products"
            className="h-9 w-full bg-transparent px-2.5 text-xs text-alabaster-50 placeholder:text-neutral-500 focus:outline-none"
          />
          <button
            type="submit"
            aria-label="Submit search"
            className="flex h-9 w-8 cursor-pointer items-center justify-center text-neutral-400 hover:text-gold-400"
          >
            <Search className="h-3.5 w-3.5" />
          </button>
        </form>
      </div>
    </header>
  );
}
