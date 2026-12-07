export type ProductType = "PERFUME" | "OUD_BAKHOOR" | "CHARCOAL" | "ACCESSORY";

export type OlfactoryFamily =
  | "ORIENTAL"
  | "WOODY"
  | "FLORAL"
  | "FRESH"
  | "AMBER"
  | "GOURMAND";

export type Concentration =
  | "EXTRAIT_DE_PARFUM"
  | "EAU_DE_PARFUM"
  | "ATTAR_OIL";

export type NoteTier = "TOP" | "HEART" | "BASE";

export type UnitType = "ML" | "GRAMS" | "TOLA" | "COUNT" | "PIECE";

export interface ProductNote {
  name: string;
  tier: NoteTier;
  description?: string;
}

export interface ProductVariant {
  id: string;
  sku: string;
  label: string;
  unitType: UnitType;
  unitValue: number;
  priceInr: number;
  compareAtPriceInr?: number;
  stockQuantity: number;
  lowStockThreshold: number;
  isAvailable: boolean;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface ProductItem {
  id: string;
  slug: string;
  name: string;
  categorySlug: string;
  categoryName: string;
  productType: ProductType;
  tagline: string;
  description: string;
  olfactoryFamily?: OlfactoryFamily;
  concentration?: Concentration;
  longevity?: string;
  sillage?: string;
  notes: ProductNote[];
  specifications: ProductSpec[];
  variants: ProductVariant[];
  imageUrl?: string;
  accentTone: "gold" | "amber" | "ember" | "bronze";
  isFeatured: boolean;
}

export interface CategorySummary {
  slug: string;
  name: string;
  productType: ProductType;
  subtitle: string;
  description: string;
}

export interface CartLineItem {
  variantId: string;
  productId: string;
  productSlug: string;
  productName: string;
  productType: ProductType;
  variantLabel: string;
  sku: string;
  unitPriceInr: number;
  quantity: number;
  maxStock: number;
  accentTone: ProductItem["accentTone"];
}

