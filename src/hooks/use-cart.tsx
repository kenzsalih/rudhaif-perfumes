"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import type { CartLineItem, ProductItem, ProductVariant } from "@/types/domain";

interface CartContextValue {
  items: CartLineItem[];
  isOpen: boolean;
  totalItems: number;
  subtotalInr: number;
  openCart: () => void;
  closeCart: () => void;
  addItem: (product: ProductItem, variant: ProductVariant, quantity?: number) => void;
  updateQuantity: (variantId: string, quantity: number) => void;
  removeItem: (variantId: string) => void;
  clearCart: () => void;
}

const STORAGE_KEY = "rudhaif_cart_v1";
const EMPTY_ITEMS: CartLineItem[] = [];
const listeners = new Set<() => void>();
let cachedRaw: string | null = null;
let cachedParsed: CartLineItem[] = EMPTY_ITEMS;

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (typeof window !== "undefined") {
    window.addEventListener("storage", listener);
  }
  return () => {
    listeners.delete(listener);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", listener);
    }
  };
}

function getSnapshot(): CartLineItem[] {
  if (typeof window === "undefined") return EMPTY_ITEMS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedParsed;
    cachedRaw = raw;
    if (!raw) {
      cachedParsed = EMPTY_ITEMS;
      return cachedParsed;
    }
    const parsed = JSON.parse(raw);
    cachedParsed = Array.isArray(parsed) ? (parsed as CartLineItem[]) : EMPTY_ITEMS;
    return cachedParsed;
  } catch {
    return EMPTY_ITEMS;
  }
}

function getServerSnapshot(): CartLineItem[] {
  return EMPTY_ITEMS;
}

function writeCart(nextItems: CartLineItem[]) {
  if (typeof window === "undefined") return;
  try {
    const raw = JSON.stringify(nextItems);
    cachedRaw = raw;
    cachedParsed = nextItems;
    window.localStorage.setItem(STORAGE_KEY, raw);
    for (const listener of listeners) {
      listener();
    }
  } catch {
    // Ignore storage quota errors
  }
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const items = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [isOpen, setIsOpen] = useState(false);

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);

  const addItem = useCallback(
    (product: ProductItem, variant: ProductVariant, quantity = 1) => {
      const current = getSnapshot();
      const existing = current.find((item) => item.variantId === variant.id);
      const next = existing
        ? current.map((item) =>
            item.variantId === variant.id
              ? {
                  ...item,
                  quantity: Math.min(item.maxStock, item.quantity + quantity),
                }
              : item
          )
        : [
            ...current,
            {
              variantId: variant.id,
              productId: product.id,
              productSlug: product.slug,
              productName: product.name,
              productType: product.productType,
              variantLabel: variant.label,
              sku: variant.sku,
              unitPriceInr: variant.priceInr,
              quantity: Math.min(variant.stockQuantity, quantity),
              maxStock: variant.stockQuantity,
              accentTone: product.accentTone,
            },
          ];
      writeCart(next);
      setIsOpen(true);
    },
    []
  );

  const removeItem = useCallback((variantId: string) => {
    const next = getSnapshot().filter((item) => item.variantId !== variantId);
    writeCart(next);
  }, []);

  const updateQuantity = useCallback(
    (variantId: string, quantity: number) => {
      if (quantity <= 0) {
        removeItem(variantId);
        return;
      }
      const next = getSnapshot().map((item) =>
        item.variantId === variantId
          ? { ...item, quantity: Math.min(item.maxStock, quantity) }
          : item
      );
      writeCart(next);
    },
    [removeItem]
  );

  const clearCart = useCallback(() => {
    writeCart([]);
  }, []);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      isOpen,
      totalItems: items.reduce((sum, i) => sum + i.quantity, 0),
      subtotalInr: items.reduce((sum, i) => sum + i.unitPriceInr * i.quantity, 0),
      openCart,
      closeCart,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    }),
    [items, isOpen, openCart, closeCart, addItem, updateQuantity, removeItem, clearCart]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return ctx;
}
