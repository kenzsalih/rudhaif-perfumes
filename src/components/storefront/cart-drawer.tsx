"use client";

import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useCart } from "@/hooks/use-cart";
import { formatInr } from "@/lib/utils";
import { ProductVisual } from "./product-visual";

export function CartDrawer() {
  const { items, isOpen, totalItems, subtotalInr, closeCart, updateQuantity, removeItem } =
    useCart();

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
    >
      <div className="flex h-full w-full max-w-md flex-col border-l border-noir-800 bg-noir-950 text-alabaster-50">
        <div className="flex items-center justify-between border-b border-noir-800 px-6 py-5">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-4 w-4 text-gold-400" />
            <h2 className="font-serif text-xl tracking-wide">
              Your Bag ({totalItems})
            </h2>
          </div>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Close bag"
            className="flex h-11 w-11 cursor-pointer items-center justify-center border border-noir-800 text-neutral-300 transition-colors hover:border-gold-500/50 hover:text-gold-400"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <p className="font-serif text-2xl text-alabaster-100">
                Your bag is empty
              </p>
              <p className="mt-2 max-w-xs text-sm text-neutral-400">
                Explore artisanal perfumes, wild Assam oud, and smokeless coconut charcoal.
              </p>
              <Link
                href="/catalog"
                onClick={closeCart}
                className="mt-6 inline-flex h-12 items-center justify-center bg-gold-500 px-8 text-xs font-medium uppercase tracking-[0.15em] text-noir-950 transition-colors hover:bg-gold-400"
              >
                Explore Collection
              </Link>
            </div>
          ) : (
            <ul className="space-y-4">
              {items.map((item) => (
                <li
                  key={item.variantId}
                  className="flex gap-4 border border-noir-800 bg-noir-900/60 p-3"
                >
                  <div className="w-20 shrink-0">
                    <ProductVisual
                      productType={item.productType}
                      accentTone={item.accentTone}
                      title={item.productName}
                      compact
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link
                          href={`/products/${item.productSlug}`}
                          onClick={closeCart}
                          className="font-serif text-base text-alabaster-50 hover:text-gold-400"
                        >
                          {item.productName}
                        </Link>
                        <p className="text-xs text-gold-500">
                          {item.variantLabel} · {item.sku}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.variantId)}
                        aria-label={`Remove ${item.productName}`}
                        className="flex h-9 w-9 cursor-pointer items-center justify-center text-neutral-400 hover:text-red-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="flex items-center border border-noir-800">
                        <button
                          type="button"
                          aria-label="Decrease quantity"
                          onClick={() =>
                            updateQuantity(item.variantId, item.quantity - 1)
                          }
                          className="flex h-9 w-9 cursor-pointer items-center justify-center text-neutral-300 hover:bg-noir-800"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-8 text-center text-xs">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label="Increase quantity"
                          onClick={() =>
                            updateQuantity(item.variantId, item.quantity + 1)
                          }
                          className="flex h-9 w-9 cursor-pointer items-center justify-center text-neutral-300 hover:bg-noir-800"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      <span className="text-sm font-medium text-alabaster-50">
                        {formatInr(item.unitPriceInr * item.quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-noir-800 bg-noir-900/80 p-6">
            <div className="mb-2 flex items-center justify-between text-sm">
              <span className="text-neutral-400">Subtotal (GST Inclusive)</span>
              <span className="font-medium text-alabaster-50">
                {formatInr(subtotalInr)}
              </span>
            </div>
            <p className="mb-4 text-xs text-neutral-400">
              Complimentary insured pan-India shipping. Online payment via Razorpay only (No COD).
            </p>
            <Link
              href="/checkout"
              onClick={closeCart}
              className="flex h-12 w-full items-center justify-center bg-gold-500 text-xs font-medium uppercase tracking-[0.15em] text-noir-950 transition-colors hover:bg-gold-400"
            >
              Proceed to Checkout
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

