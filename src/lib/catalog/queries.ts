import { prisma } from "@/lib/db/prisma";
import {
  PRODUCTS,
  getProductBySlug as getSampleProductBySlug,
} from "@/lib/catalog/sample-products";
import type { ProductItem, ProductNote, ProductSpec } from "@/types/domain";

const ACCENT_BY_TYPE: Record<ProductItem["productType"], ProductItem["accentTone"]> = {
  PERFUME: "gold",
  OUD_BAKHOOR: "amber",
  CHARCOAL: "ember",
  ACCESSORY: "bronze",
};

function mapDbProduct(record: {
  id: string;
  slug: string;
  name: string;
  productType: ProductItem["productType"];
  tagline: string;
  description: string;
  olfactoryFamily: ProductItem["olfactoryFamily"] | null;
  concentration: ProductItem["concentration"] | null;
  longevity: string | null;
  sillage: string | null;
  specifications: unknown;
  isFeatured: boolean;
  category: { slug: string; name: string };
  notes: Array<{
    tier: ProductNote["tier"];
    note: { name: string; description: string | null };
  }>;
  images: Array<{
    secureUrl: string;
    isPrimary: boolean;
  }>;
  variants: Array<{
    id: string;
    sku: string;
    label: string;
    unitType: ProductItem["variants"][number]["unitType"];
    unitValue: unknown;
    priceInr: unknown;
    compareAtPriceInr: unknown;
    stockQuantity: number;
    lowStockThreshold: number;
    isAvailable: boolean;
  }>;
}): ProductItem {
  const specsObj =
    record.specifications && typeof record.specifications === "object"
      ? (record.specifications as Record<string, unknown>)
      : {};

  const specifications: ProductSpec[] = Object.entries(specsObj).map(
    ([label, value]) => ({
      label,
      value: String(value ?? ""),
    })
  );

  return {
    id: record.id,
    slug: record.slug,
    name: record.name,
    categorySlug: record.category.slug,
    categoryName: record.category.name,
    productType: record.productType,
    tagline: record.tagline,
    description: record.description,
    olfactoryFamily: record.olfactoryFamily ?? undefined,
    concentration: record.concentration ?? undefined,
    longevity: record.longevity ?? undefined,
    sillage: record.sillage ?? undefined,
    notes: record.notes.map((n) => ({
      name: n.note.name,
      tier: n.tier,
      description: n.note.description ?? undefined,
    })),
    specifications,
    variants: record.variants.map((v) => ({
      id: v.id,
      sku: v.sku,
      label: v.label,
      unitType: v.unitType,
      unitValue: Number(v.unitValue),
      priceInr: Number(v.priceInr),
      compareAtPriceInr: v.compareAtPriceInr
        ? Number(v.compareAtPriceInr)
        : undefined,
      stockQuantity: v.stockQuantity,
      lowStockThreshold: v.lowStockThreshold,
      isAvailable: v.isAvailable,
    })),
    imageUrl:
      record.images.find((img) => img.isPrimary)?.secureUrl ??
      record.images[0]?.secureUrl,
    accentTone: ACCENT_BY_TYPE[record.productType],
    isFeatured: record.isFeatured,
  };
}

/**
 * Fetch active products from PostgreSQL, falling back to static sample data
 * when DATABASE_URL is not yet provisioned.
 */
export async function getCatalogProducts(): Promise<ProductItem[]> {
  if (!process.env.DATABASE_URL) return PRODUCTS;

  try {
    const rows = await prisma.product.findMany({
      where: { isActive: true },
      orderBy: [{ isFeatured: "desc" }, { createdAt: "asc" }],
      include: {
        category: { select: { slug: true, name: true } },
        notes: {
          include: { note: { select: { name: true, description: true } } },
        },
        images: {
          orderBy: { displayOrder: "asc" },
          select: { secureUrl: true, isPrimary: true },
        },
        variants: { orderBy: { unitValue: "asc" } },
      },
    });

    if (rows.length === 0) return PRODUCTS;
    return rows.map(mapDbProduct);
  } catch {
    return PRODUCTS;
  }
}

export async function getCatalogProductBySlug(
  slug: string
): Promise<ProductItem | undefined> {
  if (!process.env.DATABASE_URL) return getSampleProductBySlug(slug);

  try {
    const row = await prisma.product.findUnique({
      where: { slug },
      include: {
        category: { select: { slug: true, name: true } },
        notes: {
          include: { note: { select: { name: true, description: true } } },
        },
        images: {
          orderBy: { displayOrder: "asc" },
          select: { secureUrl: true, isPrimary: true },
        },
        variants: { orderBy: { unitValue: "asc" } },
      },
    });

    if (!row || !row.isActive) {
      return getSampleProductBySlug(slug);
    }
    return mapDbProduct(row);
  } catch {
    return getSampleProductBySlug(slug);
  }
}

