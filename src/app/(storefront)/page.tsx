import Link from "next/link";
import { ArrowRight, Flame, ShieldCheck, Sparkles } from "lucide-react";
import { CATEGORIES } from "@/lib/catalog/sample-products";
import { getCatalogProducts } from "@/lib/catalog/queries";
import { ProductCard } from "@/components/storefront/product-card";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const products = await getCatalogProducts();
  const featured = products.filter((p) => p.isFeatured);

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-noir-800 bg-noir-950">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(212,175,55,0.12),transparent_55%)]" />
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-[1fr_auto] lg:items-center">
          <div className="max-w-3xl">
            <p className="mb-4 text-xs uppercase tracking-[0.26em] text-gold-500">
              House of Haute Parfumerie &amp; Sacred Smoke · India
            </p>
            <h1 className="font-serif text-4xl font-normal leading-[1.08] tracking-tight text-alabaster-50 sm:text-6xl lg:text-7xl">
              Liquid Oud, Wild Resin &amp;{" "}
              <span className="text-gold-400">Smokeless Ember</span>.
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-neutral-300 sm:text-lg">
              Rudhaif Perfumes unites high-concentration extrait fragrances with
              wild-harvested agarwood chips, pure bakhoor muattar, odorless
              coconut charcoal, and solid brass mabkhara vessels.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                href="/catalog"
                className="inline-flex h-12 min-w-[190px] items-center justify-center gap-2 bg-gold-500 px-8 text-xs font-medium uppercase tracking-[0.15em] text-noir-950 transition-all duration-300 hover:bg-gold-400"
              >
                Explore the House
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/catalog?type=OUD_BAKHOOR"
                className="inline-flex h-12 min-w-[190px] items-center justify-center border border-gold-500/40 px-8 text-xs font-medium uppercase tracking-[0.15em] text-gold-400 transition-colors hover:border-gold-400 hover:bg-gold-500/10"
              >
                Oud &amp; Coal Ritual
              </Link>
            </div>
          </div>

          <div className="hidden lg:flex lg:justify-end">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/rudhaif-logo-gold.svg"
              alt="Rudhaif De Fumes Official Crest"
              className="h-80 w-auto drop-shadow-[0_0_32px_rgba(212,175,55,0.16)]"
            />
          </div>
          </div>

          <div className="mt-14 grid gap-4 border-t border-noir-800 pt-8 sm:grid-cols-3">
            <div className="flex items-start gap-3">
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-alabaster-50">
                  Extrait &amp; Pure Attar
                </p>
                <p className="mt-1 text-xs text-neutral-400">
                  Up to 32% oil concentration &amp; copper-distilled oud oils.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Flame className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-alabaster-50">
                  Complete Bakhoor Ritual
                </p>
                <p className="mt-1 text-xs text-neutral-400">
                  Oud chips paired with zero-sulfur coal &amp; brass mabkharas.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-alabaster-50">
                  Pan-India Prepaid Delivery
                </p>
                <p className="mt-1 text-xs text-neutral-400">
                  Secure UPI &amp; card payments via Razorpay. Zero COD risk.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Four Pillar Categories */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-gold-500">
              Curated Pillars
            </p>
            <h2 className="mt-2 font-serif text-3xl text-alabaster-50 sm:text-4xl">
              Four Worlds of Scent
            </h2>
          </div>
          <Link
            href="/catalog"
            className="text-xs uppercase tracking-[0.18em] text-gold-400 hover:underline"
          >
            View All Offerings →
          </Link>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORIES.map((category) => (
            <Link
              key={category.slug}
              href={`/catalog?type=${category.productType}`}
              className="group flex flex-col justify-between border border-noir-800 bg-noir-900/50 p-6 transition-colors duration-300 hover:border-gold-500/60"
            >
              <div>
                <span className="text-[11px] uppercase tracking-[0.2em] text-gold-500">
                  {category.subtitle}
                </span>
                <h3 className="mt-2 font-serif text-2xl text-alabaster-50 group-hover:text-gold-400">
                  {category.name}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-neutral-400">
                  {category.description}
                </p>
              </div>
              <span className="mt-6 inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-gold-400">
                Browse Pillar
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Offerings */}
      <section className="border-t border-noir-800 bg-noir-900/30">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs uppercase tracking-[0.22em] text-gold-500">
                Signature Creations
              </p>
              <h2 className="mt-2 font-serif text-3xl text-alabaster-50 sm:text-4xl">
                Featured Perfumes, Oud &amp; Coal
              </h2>
            </div>
            <Link
              href="/catalog"
              className="text-xs uppercase tracking-[0.18em] text-gold-400 hover:underline"
            >
              Explore Full Catalog →
            </Link>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Bakhoor Ritual Callout */}
      <section className="border-t border-noir-800">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:items-center lg:px-8">
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-gold-500">
              The Rudhaif Ritual
            </p>
            <h2 className="mt-2 font-serif text-3xl text-alabaster-50 sm:text-4xl">
              Why Quality Coal Matters as Much as Pure Oud
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-neutral-300 sm:text-base">
              Even grade-A Assam agarwood loses its honeyed floral depth over
              harsh, chemical-laced charcoal. Pair our wild wood chips and
              bakhoor muattar with odorless compressed coconut shell coal inside a
              vented brass mabkhara for a clean, meditative bloom.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="border border-noir-800 bg-noir-900/60 p-5">
              <span className="font-display text-lg text-gold-400">01</span>
              <h3 className="mt-2 font-serif text-lg text-alabaster-50">
                Ignite Clean Coal
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-neutral-400">
                Light until a thin layer of white ash coats the ember.
              </p>
            </div>
            <div className="border border-noir-800 bg-noir-900/60 p-5">
              <span className="font-display text-lg text-gold-400">02</span>
              <h3 className="mt-2 font-serif text-lg text-alabaster-50">
                Rest the Oud
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-neutral-400">
                Place one chip or bakhoor pinch atop the ash bed.
              </p>
            </div>
            <div className="border border-noir-800 bg-noir-900/60 p-5">
              <span className="font-display text-lg text-gold-400">03</span>
              <h3 className="mt-2 font-serif text-lg text-alabaster-50">
                Layer on Skin
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-neutral-400">
                Mist Sultan&apos;s Velvet to lock warm smoke into silk and skin.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

