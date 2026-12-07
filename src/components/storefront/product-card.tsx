"use client";

import Link from "next/link";
import type { ProductItem } from "@/types/domain";
import { formatInr } from "@/lib/utils";
import { ProductVisual } from "./product-visual";
import { useCart } from "@/hooks/use-cart";

interface ProductCardProps {
  product: ProductItem;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useCart();
  const primaryVariant =
    product.variants.find((v) => v.isAvailable && v.stockQuantity > 0) ??
    product.variants[0];

  const lowestPrice = Math.min(...product.variants.map((v) => v.priceInr));

  return (
    <article className="group flex flex-col border border-noir-800 bg-noir-900/50 transition-colors duration-300 hover:border-gold-500/50">
      <Link href={`/products/${product.slug}`} className="block overflow-hidden">
        <ProductVisual
          productType={product.productType}
          accentTone={product.accentTone}
          title={product.name}
          imageUrl={product.imageUrl}
        />
      </Link>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="text-[11px] uppercase tracking-[0.2em] text-gold-500">
              {product.categoryName}
            </span>
            {product.concentration && (
              <span className="text-[10px] uppercase tracking-[0.14em] text-neutral-400">
                {product.concentration.replaceAll("_", " ")}
              </span>
            )}
          </div>

          <Link href={`/products/${product.slug}`}>
            <h3 className="font-serif text-xl text-alabaster-50 transition-colors group-hover:text-gold-400">
              {product.name}
            </h3>
          </Link>

          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-neutral-400">
            {product.tagline}
          </p>
        </div>

        <div className="mt-5 border-t border-noir-800 pt-4">
          <div className="mb-3 flex items-baseline justify-between">
            <div>
              <span className="text-xs text-neutral-400">From </span>
              <span className="font-medium text-alabaster-50">
                {formatInr(lowestPrice)}
              </span>
            </div>
            <span className="text-xs text-neutral-400">
              {product.variants.map((v) => v.label).join(" · ")}
            </span>
          </div>

          <div className="flex gap-2">
            <Link
              href={`/products/${product.slug}`}
              className="flex h-11 flex-1 items-center justify-center border border-noir-800 text-xs uppercase tracking-[0.15em] text-alabaster-100 transition-colors hover:border-gold-500/50 hover:text-gold-400"
            >
              Inspect
            </Link>
            {primaryVariant && (
              <button
                type="button"
                onClick={() => addItem(product, primaryVariant, 1)}
                className="h-11 min-w-[110px] cursor-pointer bg-gold-500 px-4 text-xs font-medium uppercase tracking-[0.15em] text-noir-950 transition-colors hover:bg-gold-400 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-gold-400"
              >
                Add · {primaryVariant.label}
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

