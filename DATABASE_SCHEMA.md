# Rudhaif Perfumes — Database Schema & Data Modeling

---

## 1. Data Design Principles

The database schema for **Rudhaif Perfumes** is modeled for PostgreSQL using Prisma ORM. It prioritizes:
- **Financial & Transactional Integrity:** Full relational consistency with foreign key constraints, unique indexes, and audit timestamps.
- **Historical Snapshot Preservation:** Line items and orders store product titles, variant details, and prices at time of purchase to ensure price changes never corrupt past order records.
- **Perfume Domain Richness:** Dedicated entities for fragrance notes (Top, Heart, Base), volume variants, and olfactory classifications.
- **Controlled Finalization:** This document specifies the **conceptual and logical schema**. Physical Prisma model syntax and migrations will be formally generated in Phase 4.

---

## 2. Entity-Relationship Overview

```
+------------------+         +------------------+         +------------------+
|       User       | 1     * |     Address      |         |     Category     |
| (Auth & Roles)   |---------| (Indian Pincode) |         +------------------+
+------------------+         +------------------+                  | 1
         | 1                                                       |
         |                                                         | *
         | *                                              +------------------+
+------------------+ 1     * +------------------+         |     Product      |
|      Order       |---------|    OrderItem     |         | (Fragrance Core) |
| (INR / Online)   |         +------------------+         +------------------+
+------------------+                   |                           | 1
         | 1                           | *                         |
         |                   +------------------+                  |
         | 1                 |  ProductVariant  | * <--------------+
         +-------------------| (SKU, Vol, Price)|                  |
         |                   +------------------+                  | 1
         v 1                           ^                           |
+------------------+                   |                           | *
|  PaymentRecord   |                   | *                +--------------------+
| (Gateway Trans)  |         +------------------+         | ProductImage       |
+------------------+         |     CartItem     |         | (Cloudinary Media) |
         | 1                 +------------------+         +--------------------+
         |                             | *                         | 1
         v 1                           |                           |
+------------------+         +------------------+                  | *
|  ShipmentRecord  |         |       Cart       |         +--------------------+
| (AWB / Tracking) |         | (Guest / Member) |         | ProductNoteMap     |
+------------------+         +------------------+         +--------------------+
                                                                   | *
                                                                   | 1
                                                          +--------------------+
                                                          |   FragranceNote    |
                                                          | (Top, Heart, Base) |
                                                          +--------------------+
```

---

## 3. Logical Entity Specifications

### 3.1 Authentication & User Domain

#### `User`
*Represents customers, administrators, and fulfillment personnel.*
- `id` (UUID / CUID, Primary Key)
- `name` (String, nullable)
- `email` (String, Unique, Indexed)
- `emailVerified` (DateTime, nullable)
- `passwordHash` (String, nullable — null for OAuth/Magic Link users)
- `phone` (String, nullable, Indian format: `+91 XXXXX XXXXX`)
- `role` (Enum: `CUSTOMER`, `ADMIN`, `FULFILLMENT`, default: `CUSTOMER`)
- `createdAt` / `updatedAt` (DateTime)

#### `Address`
*Stores customer shipping and billing addresses tailored for India.*
- `id` (UUID / CUID, Primary Key)
- `userId` (UUID, Foreign Key -> `User.id`, nullable for guest checkout)
- `fullName` (String, recipient name)
- `phone` (String, recipient mobile number for courier dispatch)
- `addressLine1` (String, street / building / flat)
- `addressLine2` (String, landmark / locality, optional)
- `city` (String)
- `state` (String, Indian State or Union Territory)
- `pincode` (String, 6-digit Indian Postal PIN, Indexed)
- `country` (String, default: `"IN"`)
- `isDefault` (Boolean, default: false)

---

### 3.2 Product & Fragrance Catalog Domain

#### `Category` / `Collection`
*Organizes products into luxury collections (e.g., "The Oud Reserve", "Attar Essentials").*
- `id` (UUID / CUID, Primary Key)
- `name` (String, Unique)
- `slug` (String, Unique, Indexed)
- `description` (Text, optional)
- `imageUrl` (String, Cloudinary banner URL)
- `displayOrder` (Int, default: 0)

#### `Product`
*The core catalog entity supporting Perfumes, Oud & Bakhoor, Charcoal/Coal, and Burners/Mabkhara.*
- `id` (UUID / CUID, Primary Key)
- `categoryId` (UUID, Foreign Key -> `Category.id`)
- `productType` (Enum: `PERFUME`, `OUD_BAKHOOR`, `CHARCOAL`, `ACCESSORY`, Indexed)
- `name` (String, e.g., `"Sultan's Velvet"`, `"Assam Royal Agarwood Chips"`, `"Hexagonal Coconut Bakhoor Coal"`)
- `slug` (String, Unique, Indexed)
- `tagline` (String, short sensory or ritual hook)
- `description` (Text, long-form poetic storytelling & usage ritual)
- `olfactoryFamily` (Enum: `ORIENTAL`, `WOODY`, `FLORAL`, `FRESH`, `AMBER`, `GOURMAND`, nullable — required for perfumes, optional for oud, null for coal/burners)
- `concentration` (Enum: `EXTRAIT_DE_PARFUM`, `EAU_DE_PARFUM`, `ATTAR_OIL`, nullable — applicable to liquid/oil fragrances)
- `longevity` (String, nullable — e.g., `"12+ Hours"`)
- `sillage` (String, nullable — e.g., `"Enormous / Pronounced"`)
- `specifications` (JSON, nullable — flexible ritual/technical specs such as `{ origin, woodGrade, burnTime, smokeless, ignitionType, material, dimensions }`)
- `isActive` (Boolean, default: true, Indexed)
- `isFeatured` (Boolean, default: false)
- `createdAt` / `updatedAt` (DateTime)

#### `FragranceNote` & `ProductNoteMap`
*Models individual olfactory notes and links them to perfumes and scented oud/bakhoor with note tiers.*
- `FragranceNote`:
  - `id` (UUID / CUID, Primary Key)
  - `name` (String, Unique, e.g., `"Cambodian Oud"`, `"Damascena Rose"`, `"Bergamot"`)
  - `description` (String, optional)
- `ProductNoteMap`:
  - `productId` (UUID, Foreign Key -> `Product.id`)
  - `noteId` (UUID, Foreign Key -> `FragranceNote.id`)
  - `tier` (Enum: `TOP`, `HEART`, `BASE`)

#### `ProductVariant`
*Manages purchasable volumes, weights, pack counts, SKUs, inventory, and variant-specific pricing in INR.*
- `id` (UUID / CUID, Primary Key)
- `productId` (UUID, Foreign Key -> `Product.id`, Cascade Delete)
- `sku` (String, Unique, Indexed, e.g., `"RUD-SLV-50ML"`, `"RUD-OUD-25G"`, `"RUD-COAL-80PK"`)
- `label` (String, display label e.g., `"50 ml"`, `"25 g"`, `"Box of 80"`, `"1 Piece"`)
- `unitType` (Enum: `ML`, `GRAMS`, `TOLA`, `COUNT`, `PIECE`)
- `unitValue` (Decimal(10, 2), numeric magnitude e.g., `50`, `25`, `80`, `1`)
- `priceInr` (Decimal(10, 2), unit price in INR)
- `compareAtPriceInr` (Decimal(10, 2), optional MSRP/strikethrough)
- `stockQuantity` (Int, default: 0)
- `lowStockThreshold` (Int, default: 5)
- `isAvailable` (Boolean, default: true)

#### `ProductImage`
*Cloudinary-hosted product assets with deterministic ordering.*
- `id` (UUID / CUID, Primary Key)
- `productId` (UUID, Foreign Key -> `Product.id`, Cascade Delete)
- `publicId` (String, Cloudinary resource ID)
- `secureUrl` (String, optimized Cloudinary CDN URL)
- `altText` (String, descriptive accessibility text)
- `displayOrder` (Int, default: 0, determines visual presentation order)
- `isPrimary` (Boolean, default: false, thumbnail representation)

---

### 3.3 Shopping Cart Domain

#### `Cart` & `CartItem`
- `Cart`:
  - `id` (UUID / CUID, Primary Key)
  - `userId` (UUID, Foreign Key -> `User.id`, nullable, Unique)
  - `sessionToken` (String, nullable, Indexed for guest checkout persistence)
  - `updatedAt` (DateTime)
- `CartItem`:
  - `id` (UUID / CUID, Primary Key)
  - `cartId` (UUID, Foreign Key -> `Cart.id`, Cascade Delete)
  - `variantId` (UUID, Foreign Key -> `ProductVariant.id`)
  - `quantity` (Int, default: 1)

---

### 3.4 Order & Financial Transaction Domain

#### `Order`
*Immutable master record of customer purchases.*
- `id` (UUID / CUID, Primary Key)
- `orderNumber` (String, Unique, Indexed, e.g., `"RUD-2026-10492"`)
- `userId` (UUID, Foreign Key -> `User.id`, nullable for guest checkout)
- `customerEmail` (String, Indexed)
- `customerPhone` (String, 10-digit Indian mobile)
- `shippingAddressSnapshot` (JSON, immutable frozen snapshot of recipient address and PIN)
- `status` (Enum: `PENDING_PAYMENT`, `PAID`, `PROCESSING`, `SHIPPED`, `DELIVERED`, `CANCELLED`, `REFUNDED`)
- `subtotalInr` (Decimal(10, 2))
- `taxAmountInr` (Decimal(10, 2), GST portion — calculated based on approved tax policy)
- `shippingFeeInr` (Decimal(10, 2), default: 0.00 for complimentary luxury delivery)
- `totalAmountInr` (Decimal(10, 2), final paid amount in INR)
- `currency` (String, default: `"INR"`)
- `createdAt` / `updatedAt` (DateTime)

#### `OrderItem`
*Historical line-item snapshot preserving product details and price at time of purchase.*
- `id` (UUID / CUID, Primary Key)
- `orderId` (UUID, Foreign Key -> `Order.id`, Cascade Delete)
- `variantId` (UUID, nullable, Foreign Key -> `ProductVariant.id` with `SetNull` on delete)
- `productName` (String, frozen snapshot)
- `variantSku` (String, frozen snapshot)
- `variantLabel` (String, frozen snapshot e.g., `"50 ml"`, `"25 g"`, `"Box of 80"`)
- `unitPriceInr` (Decimal(10, 2), frozen snapshot)
- `quantity` (Int)
- `totalPriceInr` (Decimal(10, 2))

#### `PaymentRecord`
*Cryptographically verified gateway transaction records supporting webhook idempotency.*
- `id` (UUID / CUID, Primary Key)
- `orderId` (UUID, Unique, Foreign Key -> `Order.id`)
- `gatewayProvider` (String, e.g., `"RAZORPAY"`, `"CASHFREE"`)
- `gatewayOrderId` (String, Unique, Indexed)
- `gatewayPaymentId` (String, nullable, Indexed)
- `gatewaySignature` (String, nullable)
- `status` (Enum: `INITIATED`, `SUCCESS`, `FAILED`, `REFUNDED`)
- `amountInr` (Decimal(10, 2))
- `rawPayload` (JSON, immutable audit trace of webhook body)
- `createdAt` / `updatedAt` (DateTime)

#### `ShipmentRecord`
*Fulfillment tracking record for dispatched orders.*
- `id` (UUID / CUID, Primary Key)
- `orderId` (UUID, Unique, Foreign Key -> `Order.id`, Cascade Delete)
- `carrierName` (String, e.g., `"BlueDart"`, `"Delhivery"`, `"DTDC"`)
- `trackingNumber` (String, AWB number, Indexed)
- `trackingUrl` (String, optional direct tracking link)
- `dispatchedAt` (DateTime)
- `deliveredAt` (DateTime, nullable)
- `createdAt` / `updatedAt` (DateTime)

---

## 4. Key Constraints & Precision Rules

1. **Monetary Precision:** All currency fields store values using `Decimal(10, 2)` to eliminate floating-point representation errors. Currency is strictly Indian Rupee (`INR`).
2. **Order vs. Payment Decoupling:** `Order.status` represents fulfillment state (`PENDING_PAYMENT`, `PAID`, `PROCESSING`, `SHIPPED`, `DELIVERED`), whereas `PaymentRecord.status` tracks financial settlement (`INITIATED`, `SUCCESS`, `FAILED`, `REFUNDED`).
3. **Webhook Idempotency:** Webhook processing checks if `PaymentRecord` already contains `gatewayPaymentId` or if `Order.status === 'PAID'` before decrementing inventory or triggering emails, preventing duplicate side-effects.
4. **Soft Deletions vs Inactive Flags:** Products and variants utilize `isActive: Boolean` and `isAvailable: Boolean` rather than hard deletion to prevent broken foreign key references in historical orders.
5. **Optimistic Locking:** Stock reservation during checkout concurrency will employ transactional atomic updates (`stockQuantity >= requestedQuantity`).
