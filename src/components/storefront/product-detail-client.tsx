"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, ShieldCheck, ShoppingBag } from "lucide-react";
import type { ProductItem } from "@/types/domain";
import { cn, formatInr } from "@/lib/utils";
import { useCart } from "@/hooks/use-cart";
import { ProductVisual } from "./product-visual";
import { OlfactoryPyramid } from "./olfactory-pyramid";

interface ProductDetailClientProps {
  product: ProductItem;
}

export function ProductDetailClient({ product }: ProductDetailClientProps) {
  const { addItem } = useCart();
  const [selectedVariantId, setSelectedVariantId] = useState(
    product.variants[0]?.id ?? ""
  );
  const [addedFeedback, setAddedFeedback] = useState(false);

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ??
    product.variants[0];

  const handleAdd = () => {
    if (!activeVariant || !activeVariant.isAvailable || activeVariant.stockQuantity <= 0) {
      return;
    }
    addItem(product, activeVariant, 1);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1800);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <Link
          href={`/catalog?type=${product.productType}`}
          className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-neutral-400 transition-colors hover:text-gold-400"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to {product.categoryName}
        </Link>
      </div>

      <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
        {/* Left Studio Visual */}
        <div className="lg:sticky lg:top-28 lg:col-span-5">
          <ProductVisual
            productType={product.productType}
            accentTone={product.accentTone}
            title={product.name}
            imageUrl={product.imageUrl}
          />
        </div>

        {/* Right Details & Ritual Info */}
        <div className="space-y-8 lg:col-span-7">
          <div className="border-b border-noir-800 pb-6">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs uppercase tracking-[0.22em] text-gold-500">
                {product.categoryName}
              </span>
              {product.olfactoryFamily && (
                <span className="border border-noir-800 bg-noir-900 px-2.5 py-1 text-[10px] uppercase tracking-[0.18em] text-neutral-300">
                  {product.olfactoryFamily}
                </span>
              )}
              {product.concentration && (
                <span className="border border-gold-500/30 bg-gold-500/5 px-2.5 py-1 text-[10px] uppercase tracking-[0.18em] text-gold-400">
                  {product.concentration.replaceAll("_", " ")}
                </span>
              )}
            </div>

            <h1 className="mt-3 font-serif text-4xl text-alabaster-50 sm:text-5xl">
              {product.name}
            </h1>
            <p className="mt-3 text-base text-gold-500">{product.tagline}</p>
            <p className="mt-4 text-sm leading-relaxed text-neutral-300 sm:text-base">
              {product.description}
            </p>
          </div>

          {/* Variant Selector */}
          {activeVariant && (
            <div className="space-y-4">
              <div className="flex items-baseline justify-between">
                <div>
                  <span className="font-serif text-3xl text-alabaster-50">
                    {formatInr(activeVariant.priceInr)}
                  </span>
                  {activeVariant.compareAtPriceInr && (
                    <span className="ml-3 text-sm text-neutral-500 line-through">
                      {formatInr(activeVariant.compareAtPriceInr)}
                    </span>
                  )}
                  <p className="mt-1 text-xs text-neutral-400">
                    Inclusive of all taxes (GST) · SKU: {activeVariant.sku}
                  </p>
                </div>

                <span
                  className={cn(
                    "text-xs uppercase tracking-[0.16em]",
                    activeVariant.stockQuantity <= activeVariant.lowStockThreshold
                      ? "text-amber-400"
                      : "text-emerald-400"
                  )}
                >
                  {activeVariant.stockQuantity > 0
                    ? activeVariant.stockQuantity <= activeVariant.lowStockThreshold
                      ? `Only ${activeVariant.stockQuantity} left`
                      : "In Stock"
                    : "Sold Out"}
                </span>
              </div>

              <div>
                <p className="mb-2.5 text-xs uppercase tracking-[0.18em] text-neutral-400">
                  Select Format / Size
                </p>
                <div className="flex flex-wrap gap-3">
                  {product.variants.map((variant) => {
                    const selected = variant.id === activeVariant.id;
                    const disabled =
                      !variant.isAvailable || variant.stockQuantity <= 0;

                    return (
                      <button
                        key={variant.id}
                        type="button"
                        disabled={disabled}
                        onClick={() => setSelectedVariantId(variant.id)}
                        className={cn(
                          "min-h-[44px] min-w-[96px] cursor-pointer border px-4 py-2 text-xs uppercase tracking-[0.15em] transition-all",
                          disabled && "cursor-not-allowed opacity-40 line-through",
                          selected
                            ? "border-gold-400 bg-gold-400/10 text-gold-400 shadow-[0_0_16px_rgba(212,175,55,0.12)]"
                            : "border-noir-800 text-neutral-300 hover:border-gold-500/40"
                        )}
                      >
                        {variant.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleAdd}
                  disabled={activeVariant.stockQuantity <= 0}
                  className="flex h-12 w-full cursor-pointer items-center justify-center gap-2.5 bg-gold-500 px-8 text-xs font-medium uppercase tracking-[0.16em] text-noir-950 transition-all duration-300 hover:bg-gold-400 disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto sm:min-w-[260px]"
                >
                  {addedFeedback ? (
                    <>
                      <Check className="h-4 w-4" />
                      Added to Bag
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="h-4 w-4" />
                      Add to Bag — {formatInr(activeVariant.priceInr)}
                    </>
                  )}
                </button>
              </div>

              <div className="flex items-center gap-2 pt-1 text-xs text-neutral-400">
                <ShieldCheck className="h-4 w-4 text-gold-500" />
                <span>
                  100% Online Checkout via Razorpay (UPI, Cards, Net Banking). No COD.
                </span>
              </div>
            </div>
          )}

          {/* Olfactory Pyramid (Perfumes & Scented Oud/Bakhoor) */}
          {product.notes.length > 0 && <OlfactoryPyramid notes={product.notes} />}

          {/* Specifications Grid (Concentration / Origin / Burn Time / Material) */}
          {product.specifications.length > 0 && (
            <section className="border border-noir-800 bg-noir-900/60 p-6">
              <div className="mb-4 flex items-baseline justify-between border-b border-noir-800 pb-3">
                <h2 className="font-serif text-xl tracking-wide text-alabaster-50">
                  Craft &amp; Ritual Specifications
                </h2>
                <span className="text-[11px] uppercase tracking-[0.2em] text-gold-500">
                  Details
                </span>
              </div>
              <dl className="grid gap-4 sm:grid-cols-2">
                {product.specifications.map((spec) => (
                  <div key={spec.label} className="border-l border-gold-500/40 pl-3">
                    <dt className="text-[11px] uppercase tracking-[0.16em] text-neutral-400">
                      {spec.label}
                    </dt>
                    <dd className="mt-1 text-sm text-alabaster-50">
                      {spec.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}

