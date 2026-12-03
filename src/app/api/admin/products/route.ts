import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { authorizeAdminRequest } from "@/lib/auth/admin-api";
import { prisma } from "@/lib/db/prisma";
import { PRODUCTS } from "@/lib/catalog/sample-products";

const UpdateVariantStockSchema = z.object({
  sku: z.string().min(1),
  stockQuantity: z.number().int().nonnegative(),
  priceInr: z.number().positive().optional(),
  isAvailable: z.boolean().optional(),
});

export async function GET(req: Request) {
  if (!(await authorizeAdminRequest(req))) {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }

  if (process.env.DATABASE_URL) {
    try {
      const products = await prisma.product.findMany({
        orderBy: { createdAt: "desc" },
        include: {
          category: { select: { name: true, slug: true } },
          variants: { orderBy: { unitValue: "asc" } },
        },
      });

      return NextResponse.json({
        source: "database",
        products: products.map((p) => ({
          id: p.id,
          slug: p.slug,
          name: p.name,
          productType: p.productType,
          categoryName: p.category.name,
          isActive: p.isActive,
          variants: p.variants.map((v) => ({
            id: v.id,
            sku: v.sku,
            label: v.label,
            priceInr: Number(v.priceInr),
            stockQuantity: v.stockQuantity,
            lowStockThreshold: v.lowStockThreshold,
            isAvailable: v.isAvailable,
          })),
        })),
      });
    } catch {
      // Fallback to catalog snapshot if DB is not yet provisioned
    }
  }

  return NextResponse.json({
    source: "catalog-snapshot",
    products: PRODUCTS.map((p) => ({
      id: p.id,
      slug: p.slug,
      name: p.name,
      productType: p.productType,
      categoryName: p.categoryName,
      isActive: true,
      variants: p.variants.map((v) => ({
        id: v.id,
        sku: v.sku,
        label: v.label,
        priceInr: v.priceInr,
        stockQuantity: v.stockQuantity,
        lowStockThreshold: v.lowStockThreshold,
        isAvailable: v.isAvailable,
      })),
    })),
  });
}

export async function PATCH(req: Request) {
  if (!(await authorizeAdminRequest(req))) {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }

  if (!process.env.DATABASE_URL) {
    return NextResponse.json(
      { error: "DATABASE_URL is not configured for live catalog writes." },
      { status: 503 }
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = UpdateVariantStockSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid variant update" },
      { status: 422 }
    );
  }

  const { sku, stockQuantity, priceInr, isAvailable } = parsed.data;

  const updated = await prisma.productVariant.update({
    where: { sku },
    data: {
      stockQuantity,
      ...(priceInr !== undefined ? { priceInr } : {}),
      ...(isAvailable !== undefined ? { isAvailable } : {}),
    },
  });

  revalidatePath("/catalog");
  revalidatePath("/");

  return NextResponse.json({
    variant: {
      sku: updated.sku,
      label: updated.label,
      stockQuantity: updated.stockQuantity,
      priceInr: Number(updated.priceInr),
      isAvailable: updated.isAvailable,
    },
  });
}

