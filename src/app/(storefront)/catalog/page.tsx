import type { Metadata } from "next";
import { getCatalogProducts } from "@/lib/catalog/queries";
import { CatalogGrid } from "@/components/storefront/catalog-grid";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Catalog — Perfumes, Oud, Charcoal & Mabkhara",
  description:
    "Browse Rudhaif Perfumes extrait fragrances, pure attars, Assam agarwood chips, bakhoor muattar, smokeless coal, and brass mabkhara burners.",
};

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string; q?: string }>;
}) {
  const [params, products] = await Promise.all([
    searchParams,
    getCatalogProducts(),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-10 max-w-2xl">
        <p className="text-xs uppercase tracking-[0.24em] text-gold-500">
          The Rudhaif Archive
        </p>
        <h1 className="mt-2 font-serif text-4xl text-alabaster-50 sm:text-5xl">
          Perfumes, Oud &amp; Ritual Coal
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-neutral-300 sm:text-base">
          Select by pillar or olfactory character. Every creation is priced in
          INR inclusive of GST and ships insured across India.
        </p>
      </div>

      <CatalogGrid
        key={params.q ?? ""}
        products={products}
        initialType={params.type}
        initialQuery={params.q}
      />
    </div>
  );
}

