import { NextResponse } from "next/server";
import { authorizeAdminRequest } from "@/lib/auth/admin-api";
import { prisma } from "@/lib/db/prisma";
import { PRODUCTS } from "@/lib/catalog/sample-products";

export async function GET(req: Request) {
  if (!(await authorizeAdminRequest(req))) {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }

  if (process.env.DATABASE_URL) {
    try {
      const [productCount, variantCount, orderCount, lowStock] =
        await Promise.all([
          prisma.product.count({ where: { isActive: true } }),
          prisma.productVariant.count({ where: { isAvailable: true } }),
          prisma.order.count(),
          prisma.productVariant.findMany({
            where: { stockQuantity: { lte: 5 } },
            include: { product: { select: { name: true, productType: true } } },
          }),
        ]);

      return NextResponse.json({
        source: "database",
        metrics: {
          productCount,
          variantCount,
          orderCount,
          lowStockCount: lowStock.length,
        },
        lowStock: lowStock.map((v) => ({
          sku: v.sku,
          label: v.label,
          stockQuantity: v.stockQuantity,
          productName: v.product.name,
          productType: v.product.productType,
        })),
      });
    } catch {
      // Fallback to catalog summary if DB is not yet provisioned
    }
  }

  const lowStock = PRODUCTS.flatMap((p) =>
    p.variants
      .filter((v) => v.stockQuantity <= v.lowStockThreshold)
      .map((v) => ({
        sku: v.sku,
        label: v.label,
        stockQuantity: v.stockQuantity,
        productName: p.name,
        productType: p.productType,
      }))
  );

  return NextResponse.json({
    source: "catalog-snapshot",
    metrics: {
      productCount: PRODUCTS.length,
      variantCount: PRODUCTS.reduce((sum, p) => sum + p.variants.length, 0),
      orderCount: 0,
      lowStockCount: lowStock.length,
    },
    lowStock,
  });
}

