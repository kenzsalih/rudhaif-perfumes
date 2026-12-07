import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { v2 as cloudinary } from "cloudinary";
import { z } from "zod";
import { authorizeAdminRequest } from "@/lib/auth/admin-api";
import { isCloudinaryConfigured } from "@/lib/media/cloudinary";
import { prisma } from "@/lib/db/prisma";
import { PRODUCTS } from "@/lib/catalog/sample-products";

const UpdateVariantStockSchema = z.object({
  sku: z.string().min(1),
  stockQuantity: z.number().int().nonnegative(),
  priceInr: z.number().positive().optional(),
  isAvailable: z.boolean().optional(),
});

const EditProductSchema = z.object({
  action: z.literal("edit_product"),
  productId: z.string().min(1),
  name: z.string().min(2),
  productType: z.enum(["PERFUME", "OUD_BAKHOOR", "CHARCOAL", "ACCESSORY"]),
  tagline: z.string().min(4).max(120),
  description: z.string().min(10),
  isFeatured: z.boolean().optional(),
  image: z
    .object({
      publicId: z.string().min(1),
      secureUrl: z.string().url(),
      altText: z.string().optional(),
    })
    .optional(),
});

const AddVariantSchema = z.object({
  action: z.literal("add_variant"),
  productId: z.string().min(1),
  sku: z.string().min(3),
  label: z.string().min(1),
  unitType: z.enum(["ML", "GRAMS", "TOLA", "COUNT", "PIECE"]),
  unitValue: z.number().positive(),
  priceInr: z.number().positive(),
  stockQuantity: z.number().int().nonnegative(),
});

const DeleteVariantSchema = z.object({
  action: z.literal("delete_variant"),
  variantId: z.string().min(1),
});

const CATEGORY_BY_TYPE: Record<
  "PERFUME" | "OUD_BAKHOOR" | "CHARCOAL" | "ACCESSORY",
  { slug: string; name: string }
> = {
  PERFUME: { slug: "perfumes", name: "Artisanal Perfumes" },
  OUD_BAKHOOR: { slug: "oud-bakhoor", name: "Oud & Bakhoor" },
  CHARCOAL: { slug: "charcoal", name: "Charcoal & Coal" },
  ACCESSORY: { slug: "accessories", name: "Burners & Mabkhara" },
};

const CreateProductSchema = z.object({
  name: z.string().min(2, "Product name is required"),
  productType: z.enum(["PERFUME", "OUD_BAKHOOR", "CHARCOAL", "ACCESSORY"]),
  tagline: z.string().min(4).max(120),
  description: z.string().min(10),
  sku: z.string().min(3, "SKU is required"),
  variantLabel: z.string().min(1, "Size/format label is required"),
  unitType: z.enum(["ML", "GRAMS", "TOLA", "COUNT", "PIECE"]),
  unitValue: z.number().positive(),
  priceInr: z.number().positive(),
  stockQuantity: z.number().int().nonnegative(),
  isFeatured: z.boolean().optional().default(true),
  image: z
    .object({
      publicId: z.string().min(1),
      secureUrl: z.string().url(),
      altText: z.string().optional(),
    })
    .optional(),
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
          images: { orderBy: { displayOrder: "asc" }, select: { secureUrl: true, isPrimary: true } },
          variants: { orderBy: { unitValue: "asc" } },
        },
      });

      return NextResponse.json({
        source: "database",
        products: products.map((p) => ({
          id: p.id,
          slug: p.slug,
          name: p.name,
          tagline: p.tagline,
          description: p.description,
          productType: p.productType,
          categoryName: p.category.name,
          isActive: p.isActive,
          isFeatured: p.isFeatured,
          imageUrl:
            p.images.find((img) => img.isPrimary)?.secureUrl ??
            p.images[0]?.secureUrl,
          variants: p.variants.map((v) => ({
            id: v.id,
            sku: v.sku,
            label: v.label,
            unitType: v.unitType,
            unitValue: Number(v.unitValue),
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
      tagline: p.tagline,
      description: p.description,
      productType: p.productType,
      categoryName: p.categoryName,
      isActive: true,
      isFeatured: p.isFeatured,
      imageUrl: p.imageUrl,
      variants: p.variants.map((v) => ({
        id: v.id,
        sku: v.sku,
        label: v.label,
        unitType: v.unitType,
        unitValue: v.unitValue,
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
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid request body" }, { status: 422 });
  }

  const action = (body as { action?: string }).action;

  if (action === "edit_product") {
    const parsed = EditProductSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid edit payload" },
        { status: 422 }
      );
    }

    const d = parsed.data;
    const categoryMeta = CATEGORY_BY_TYPE[d.productType];
    const category = await prisma.category.upsert({
      where: { slug: categoryMeta.slug },
      update: {},
      create: { name: categoryMeta.name, slug: categoryMeta.slug },
    });

    const updated = await prisma.$transaction(async (tx) => {
      if (d.image) {
        await tx.productImage.deleteMany({ where: { productId: d.productId } });
      }
      return tx.product.update({
        where: { id: d.productId },
        data: {
          categoryId: category.id,
          productType: d.productType,
          name: d.name,
          tagline: d.tagline,
          description: d.description,
          ...(d.isFeatured !== undefined ? { isFeatured: d.isFeatured } : {}),
          ...(d.image
            ? {
                images: {
                  create: {
                    publicId: d.image.publicId,
                    secureUrl: d.image.secureUrl,
                    altText: d.image.altText ?? d.name,
                    isPrimary: true,
                    displayOrder: 0,
                  },
                },
              }
            : {}),
        },
        include: { variants: true, images: true },
      });
    });

    revalidatePath("/catalog");
    revalidatePath("/");
    revalidatePath(`/products/${updated.slug}`);
    return NextResponse.json({ product: updated });
  }

  if (action === "add_variant") {
    const parsed = AddVariantSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid variant payload" },
        { status: 422 }
      );
    }
    const d = parsed.data;
    const variant = await prisma.productVariant.create({
      data: {
        productId: d.productId,
        sku: d.sku.toUpperCase(),
        label: d.label,
        unitType: d.unitType,
        unitValue: d.unitValue,
        priceInr: d.priceInr,
        stockQuantity: d.stockQuantity,
        isAvailable: true,
      },
    });
    revalidatePath("/catalog");
    revalidatePath("/");
    return NextResponse.json({ variant }, { status: 201 });
  }

  if (action === "delete_variant") {
    const parsed = DeleteVariantSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid variantId" },
        { status: 422 }
      );
    }
    const target = await prisma.productVariant.findUnique({
      where: { id: parsed.data.variantId },
      select: { id: true, productId: true },
    });
    if (!target) {
      return NextResponse.json({ error: "Variant not found" }, { status: 404 });
    }
    const count = await prisma.productVariant.count({
      where: { productId: target.productId },
    });
    if (count <= 1) {
      return NextResponse.json(
        { error: "A product must keep at least 1 variant." },
        { status: 400 }
      );
    }
    await prisma.$transaction(async (tx) => {
      await tx.cartItem.deleteMany({ where: { variantId: target.id } });
      await tx.productVariant.delete({ where: { id: target.id } });
    });
    revalidatePath("/catalog");
    revalidatePath("/");
    return NextResponse.json({ deletedVariantId: target.id });
  }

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

export async function POST(req: Request) {
  if (!(await authorizeAdminRequest(req))) {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }

  if (!process.env.DATABASE_URL) {
    return NextResponse.json(
      { error: "DATABASE_URL is not configured." },
      { status: 503 }
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = CreateProductSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid product payload" },
      { status: 422 }
    );
  }

  const data = parsed.data;
  const baseSlug = data.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  const slug = `${baseSlug}-${Math.floor(100 + Math.random() * 900)}`;

  const categoryMeta = CATEGORY_BY_TYPE[data.productType];
  const category = await prisma.category.upsert({
    where: { slug: categoryMeta.slug },
    update: {},
    create: {
      name: categoryMeta.name,
      slug: categoryMeta.slug,
    },
  });

  const created = await prisma.product.create({
    data: {
      categoryId: category.id,
      productType: data.productType,
      name: data.name,
      slug,
      tagline: data.tagline,
      description: data.description,
      isFeatured: data.isFeatured,
      isActive: true,
      variants: {
        create: {
          sku: data.sku.toUpperCase(),
          label: data.variantLabel,
          unitType: data.unitType,
          unitValue: data.unitValue,
          priceInr: data.priceInr,
          stockQuantity: data.stockQuantity,
          isAvailable: true,
        },
      },
      ...(data.image
        ? {
            images: {
              create: {
                publicId: data.image.publicId,
                secureUrl: data.image.secureUrl,
                altText: data.image.altText ?? data.name,
                isPrimary: true,
                displayOrder: 0,
              },
            },
          }
        : {}),
    },
    include: {
      variants: true,
      images: true,
    },
  });

  revalidatePath("/catalog");
  revalidatePath("/");

  return NextResponse.json({ product: created }, { status: 201 });
}

const DeleteProductSchema = z.object({
  productId: z.string().min(1, "productId is required"),
});

export async function DELETE(req: Request) {
  if (!(await authorizeAdminRequest(req))) {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }

  if (!process.env.DATABASE_URL) {
    return NextResponse.json(
      { error: "DATABASE_URL is not configured." },
      { status: 503 }
    );
  }

  const body = await req.json().catch(() => null);
  const parsed = DeleteProductSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid delete payload" },
      { status: 422 }
    );
  }

  const existing = await prisma.product.findUnique({
    where: { id: parsed.data.productId },
    include: { images: true, variants: { select: { id: true } } },
  });

  if (!existing) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }

  // Remove any CartItems referencing this product's variants first (CartItem has no cascade on variant)
  const variantIds = existing.variants.map((v) => v.id);
  await prisma.$transaction(async (tx) => {
    if (variantIds.length > 0) {
      await tx.cartItem.deleteMany({
        where: { variantId: { in: variantIds } },
      });
    }
    await tx.product.delete({
      where: { id: existing.id },
    });
  });

  // Clean up Cloudinary assets if configured
  if (isCloudinaryConfigured() && existing.images.length > 0) {
    cloudinary.config({
      cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
    });
    await Promise.allSettled(
      existing.images.map((img) => cloudinary.uploader.destroy(img.publicId))
    );
  }

  revalidatePath("/catalog");
  revalidatePath("/");

  return NextResponse.json({ deletedId: existing.id });
}

