import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { CATEGORIES, PRODUCTS } from "../src/lib/catalog/sample-products";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding Rudhaif Perfumes database...");

  // 1. Seed default admin user (change password in production)
  const adminEmail =
    process.env.SEED_ADMIN_EMAIL ?? "admin@rudhaifperfumes.com";
  const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? "RudhaifAdmin@2026";
  const passwordHash = await bcrypt.hash(adminPassword, 12);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: { role: "ADMIN" },
    create: {
      email: adminEmail,
      name: "Rudhaif Store Administrator",
      role: "ADMIN",
      passwordHash,
      emailVerified: new Date(),
    },
  });

  // 2. Seed Categories
  const categoryMap = new Map<string, string>();
  for (const [index, cat] of CATEGORIES.entries()) {
    const record = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {
        name: cat.name,
        description: cat.description,
        displayOrder: index,
      },
      create: {
        name: cat.name,
        slug: cat.slug,
        description: cat.description,
        displayOrder: index,
      },
    });
    categoryMap.set(cat.slug, record.id);
  }

  // 3. Seed Fragrance Notes
  const uniqueNoteNames = Array.from(
    new Set(PRODUCTS.flatMap((p) => p.notes.map((n) => n.name)))
  );
  const noteMap = new Map<string, string>();
  for (const noteName of uniqueNoteNames) {
    const note = await prisma.fragranceNote.upsert({
      where: { name: noteName },
      update: {},
      create: { name: noteName },
    });
    noteMap.set(noteName, note.id);
  }

  // 4. Seed Products, Variants, Specifications, and Note Maps
  for (const item of PRODUCTS) {
    const categoryId = categoryMap.get(item.categorySlug);
    if (!categoryId) continue;

    const specsRecord = Object.fromEntries(
      item.specifications.map((s) => [s.label, s.value])
    );

    const product = await prisma.product.upsert({
      where: { slug: item.slug },
      update: {
        categoryId,
        productType: item.productType,
        name: item.name,
        tagline: item.tagline,
        description: item.description,
        olfactoryFamily: item.olfactoryFamily ?? null,
        concentration: item.concentration ?? null,
        longevity: item.longevity ?? null,
        sillage: item.sillage ?? null,
        specifications: specsRecord,
        isFeatured: item.isFeatured,
        isActive: true,
      },
      create: {
        categoryId,
        productType: item.productType,
        name: item.name,
        slug: item.slug,
        tagline: item.tagline,
        description: item.description,
        olfactoryFamily: item.olfactoryFamily ?? null,
        concentration: item.concentration ?? null,
        longevity: item.longevity ?? null,
        sillage: item.sillage ?? null,
        specifications: specsRecord,
        isFeatured: item.isFeatured,
        isActive: true,
      },
    });

    for (const variant of item.variants) {
      await prisma.productVariant.upsert({
        where: { sku: variant.sku },
        update: {
          productId: product.id,
          label: variant.label,
          unitType: variant.unitType,
          unitValue: variant.unitValue,
          priceInr: variant.priceInr,
          compareAtPriceInr: variant.compareAtPriceInr ?? null,
          stockQuantity: variant.stockQuantity,
          lowStockThreshold: variant.lowStockThreshold,
          isAvailable: variant.isAvailable,
        },
        create: {
          productId: product.id,
          sku: variant.sku,
          label: variant.label,
          unitType: variant.unitType,
          unitValue: variant.unitValue,
          priceInr: variant.priceInr,
          compareAtPriceInr: variant.compareAtPriceInr ?? null,
          stockQuantity: variant.stockQuantity,
          lowStockThreshold: variant.lowStockThreshold,
          isAvailable: variant.isAvailable,
        },
      });
    }

    for (const note of item.notes) {
      const noteId = noteMap.get(note.name);
      if (!noteId) continue;
      await prisma.productNoteMap.upsert({
        where: {
          productId_noteId_tier: {
            productId: product.id,
            noteId,
            tier: note.tier,
          },
        },
        update: {},
        create: {
          productId: product.id,
          noteId,
          tier: note.tier,
        },
      });
    }
  }

  console.log(
    `Seeded ${CATEGORIES.length} categories, ${uniqueNoteNames.length} notes, and ${PRODUCTS.length} products.`
  );
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

