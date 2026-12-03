"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { OlfactoryFamily, ProductItem, ProductType } from "@/types/domain";
import { ProductCard } from "./product-card";
import { cn } from "@/lib/utils";

interface CatalogGridProps {
  products: ProductItem[];
  initialType?: string;
}

const TYPE_FILTERS: { value: "ALL" | ProductType; label: string }[] = [
  { value: "ALL", label: "All Offerings" },
  { value: "PERFUME", label: "Perfumes" },
  { value: "OUD_BAKHOOR", label: "Oud & Bakhoor" },
  { value: "CHARCOAL", label: "Charcoal & Coal" },
  { value: "ACCESSORY", label: "Burners & Mabkhara" },
];

const OLFACTORY_FILTERS: { value: "ALL" | OlfactoryFamily; label: string }[] = [
  { value: "ALL", label: "All Families" },
  { value: "ORIENTAL", label: "Oriental" },
  { value: "WOODY", label: "Woody" },
  { value: "AMBER", label: "Amber" },
];

export function CatalogGrid({ products, initialType = "ALL" }: CatalogGridProps) {
  const router = useRouter();
  const normalizedInitial: "ALL" | ProductType =
    initialType === "PERFUME" ||
    initialType === "OUD_BAKHOOR" ||
    initialType === "CHARCOAL" ||
    initialType === "ACCESSORY"
      ? initialType
      : "ALL";

  const [selectedType, setSelectedType] = useState<"ALL" | ProductType>(
    normalizedInitial
  );
  const [selectedFamily, setSelectedFamily] = useState<"ALL" | OlfactoryFamily>(
    "ALL"
  );
  const [sortBy, setSortBy] = useState<"featured" | "price-asc" | "price-desc">(
    "featured"
  );

  const handleTypeSelect = (type: "ALL" | ProductType) => {
    setSelectedType(type);
    if (type === "CHARCOAL" || type === "ACCESSORY") {
      setSelectedFamily("ALL");
    }
    router.replace(type === "ALL" ? "/catalog" : `/catalog?type=${type}`, {
      scroll: false,
    });
  };

  const filtered = useMemo(() => {
    const base = products.filter((product) => {
      if (selectedType !== "ALL" && product.productType !== selectedType) {
        return false;
      }
      if (
        selectedFamily !== "ALL" &&
        product.olfactoryFamily !== selectedFamily
      ) {
        return false;
      }
      return true;
    });

    if (sortBy === "price-asc") {
      return [...base].sort(
        (a, b) =>
          Math.min(...a.variants.map((v) => v.priceInr)) -
          Math.min(...b.variants.map((v) => v.priceInr))
      );
    }
    if (sortBy === "price-desc") {
      return [...base].sort(
        (a, b) =>
          Math.min(...b.variants.map((v) => v.priceInr)) -
          Math.min(...a.variants.map((v) => v.priceInr))
      );
    }
    return base;
  }, [products, selectedType, selectedFamily, sortBy]);

  return (
    <div>
      {/* Filter Toolbar */}
      <div className="mb-10 flex flex-col gap-5 border-b border-noir-800 pb-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {TYPE_FILTERS.map((filter) => {
            const active = selectedType === filter.value;
            return (
              <button
                key={filter.value}
                type="button"
                onClick={() => handleTypeSelect(filter.value)}
                className={cn(
                  "h-11 cursor-pointer border px-4 text-xs uppercase tracking-[0.16em] transition-colors",
                  active
                    ? "border-gold-400 bg-gold-500/10 text-gold-400"
                    : "border-noir-800 text-neutral-300 hover:border-gold-500/40 hover:text-alabaster-50"
                )}
              >
                {filter.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {(selectedType === "ALL" ||
            selectedType === "PERFUME" ||
            selectedType === "OUD_BAKHOOR") && (
            <select
              aria-label="Filter by olfactory family"
              value={selectedFamily}
              onChange={(e) =>
                setSelectedFamily(e.target.value as "ALL" | OlfactoryFamily)
              }
              className="h-11 border border-noir-800 bg-noir-900 px-3 text-xs uppercase tracking-[0.14em] text-alabaster-50 focus:border-gold-400 focus:outline-none"
            >
              {OLFACTORY_FILTERS.map((f) => (
                <option key={f.value} value={f.value}>
                  {f.label}
                </option>
              ))}
            </select>
          )}

          <select
            aria-label="Sort offerings"
            value={sortBy}
            onChange={(e) =>
              setSortBy(e.target.value as "featured" | "price-asc" | "price-desc")
            }
            className="h-11 border border-noir-800 bg-noir-900 px-3 text-xs uppercase tracking-[0.14em] text-alabaster-50 focus:border-gold-400 focus:outline-none"
          >
            <option value="featured">Curated Order</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="border border-noir-800 bg-noir-900/50 p-12 text-center">
          <p className="font-serif text-2xl text-alabaster-50">
            No matching offerings found
          </p>
          <p className="mt-2 text-sm text-neutral-400">
            Reset your category or olfactory family filter to explore all Rudhaif creations.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedFamily("ALL");
              handleTypeSelect("ALL");
            }}
            className="mt-6 h-11 cursor-pointer bg-gold-500 px-6 text-xs font-medium uppercase tracking-[0.15em] text-noir-950"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}

