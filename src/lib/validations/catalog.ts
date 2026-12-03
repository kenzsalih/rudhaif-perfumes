import { z } from "zod";

export const ProductMutationSchema = z.object({
  name: z.string().min(3, "Product name must be at least 3 characters"),
  slug: z.string().regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, and hyphens"),
  categoryId: z.string().min(1),
  productType: z.enum(["PERFUME", "OUD_BAKHOOR", "CHARCOAL", "ACCESSORY"]),
  tagline: z.string().max(120),
  description: z.string().min(20),
  olfactoryFamily: z
    .enum(["ORIENTAL", "WOODY", "FLORAL", "FRESH", "AMBER", "GOURMAND"])
    .optional(),
  concentration: z
    .enum(["EXTRAIT_DE_PARFUM", "EAU_DE_PARFUM", "ATTAR_OIL"])
    .optional(),
  longevity: z.string().optional(),
  sillage: z.string().optional(),
  specifications: z.record(z.string(), z.string()).optional(),
  notes: z
    .array(
      z.object({
        noteId: z.string().min(1),
        tier: z.enum(["TOP", "HEART", "BASE"]),
      })
    )
    .default([]),
  variants: z
    .array(
      z.object({
        sku: z.string().min(3),
        label: z.string().min(1),
        unitType: z.enum(["ML", "GRAMS", "TOLA", "COUNT", "PIECE"]),
        unitValue: z.number().positive(),
        priceInr: z.number().positive(),
        stockQuantity: z.number().int().nonnegative(),
      })
    )
    .min(1),
});

export const AddToCartSchema = z.object({
  variantId: z.string().min(1),
  quantity: z.number().int().min(1).max(10),
});

