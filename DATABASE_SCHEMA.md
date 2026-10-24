# Rudhaif Perfumes — Database Schema & Data Modeling

---

## 1. Data Design Principles

The database schema for **Rudhaif Perfumes** is modeled for PostgreSQL using Prisma ORM. It prioritizes:
- **Financial & Transactional Integrity:** Full relational consistency with foreign key constraints, unique indexes, and audit timestamps.
- **Historical Snapshot Preservation:** Line items and orders store product titles, variant details, and prices at time of purchase to ensure price changes never corrupt past order records.
- **Perfume Domain Richness:** Dedicated entities for fragrance notes (Top, Heart, Base), volume variants, and olfactory classifications.
- **Controlled Finalization:** This document specifies the **conceptual and logical schema**. Physical Prisma model syntax and migrations will be formally generated in Phase 2.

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
                             +------------------+         +--------------------+
                                       | *                         | 1
                                       |                           |
                             +------------------+                  | *
                             |       Cart       |         +--------------------+
                             | (Guest / Member) |         | ProductNoteMap     |
                             +------------------+         +--------------------+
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
*The core fragrance entity.*
- `id` (UUID / CUID, Primary Key)
- `categoryId` (UUID, Foreign Key -> `Category.id`)
- `name` (String, e.g., "Sultan's Velvet")
- `slug` (String, Unique, Indexed)
- `tagline` (String, short sensory hook)
- `description` (Text, long-form poetic storytelling)
- `olfactoryFamily` (Enum: `ORIENTAL`, `WOODY`, `FLORAL`, `FRESH`, `AMBER`, `GOURMAND`)
- `concentration` (Enum: `EXTRAIT_DE_PARFUM`, `EAU_DE_PARFUM`, `ATTAR_OIL`)
- `longevity` (String, e.g., "12+ Hours")
- `sillage` (String, e.g., "Enormous / Pronounced")
- `isActive` (Boolean, default: true, Indexed)
- `isFeatured` (Boolean, default: false)
- `createdAt` / `updatedAt` (DateTime)

#### `FragranceNote` & `ProductNoteMap`
*Models individual olfactory notes and links them to products with note tiers.*
- `FragranceNote`:
  - `id` (UUID / CUID, Primary Key)
  - `name` (String, Unique, e.g., "Cambodian Oud", "Damascena Rose", "Bergamot")
  - `description` (String, optional)
- `ProductNoteMap`:
  - `productId` (UUID, Foreign Key -> `Product.id`)
  - `noteId` (UUID, Foreign Key -> `FragranceNote.id`)
  - `tier` (Enum: `TOP`, `HEART`, `BASE`)

#### `ProductVariant`
*Manages bottle volumes, SKUs, inventory, and pricing in INR.*
- `id` (UUID / CUID, Primary Key)
- `productId` (UUID, Foreign Key -> `Product.id`, Cascade Delete)
- `sku` (String, Unique, e.g., "RUD-SLV-50ML")
- `volumeMl` (Int, e.g., 30, 50, 100)
- `priceInr` (Decimal/Int, price in paise or rupees, e.g., 4999.00)
- `compareAtPriceInr` (Decimal/Int, optional MSRP/strikethrough)
- `stockQuantity` (Int, default: 0)
- `lowStockThreshold` (Int, default: 5)
- `isAvailable` (Boolean, default: true)

#### `ProductImage`
*Cloudinary-hosted product assets.*
- `id` (UUID / CUID, Primary Key)
- `productId` (UUID, Foreign Key -> `Product.id`, Cascade Delete)
- `publicId` (String, Cloudinary resource ID)
- `secureUrl` (String, optimized Cloudinary CDN URL)
- `altText` (String)
- `displayOrder` (Int, default: 0)
- `isPrimary` (Boolean, default: false)

---

### 3.3 Shopping Cart Domain

#### `Cart` & `CartItem`
- `Cart`:
  - `id` (UUID / CUID, Primary Key)
  - `userId` (UUID, Foreign Key -> `User.id`, nullable, Unique)
  - `sessionToken` (String, nullable, Indexed for guest carts)
  - `updatedAt` (DateTime)
- `CartItem`:
  - `id` (UUID / CUID, Primary Key)
  - `cartId` (UUID, Foreign Key -> `Cart.id`, Cascade Delete)
  - `variantId` (UUID, Foreign Key -> `ProductVariant.id`)
  - `quantity` (Int, default: 1)

---

### 3.4 Order & Financial Transaction Domain

#### `Order`
*Immutable record of confirmed or pending purchases.*
- `id` (UUID / CUID, Primary Key)
- `orderNumber` (String, Unique, e.g., `"RUD-2026-10492"`)
- `userId` (UUID, Foreign Key -> `User.id`, nullable for guest checkout)
- `customerEmail` (String, Indexed)
- `customerPhone` (String)
- `shippingAddressSnapshot` (JSON, immutable snapshot of delivery address)
- `status` (Enum: `PENDING_PAYMENT`, `PAID`, `PROCESSING`, `SHIPPED`, `DELIVERED`, `CANCELLED`, `REFUNDED`)
- `subtotalInr` (Decimal)
- `taxAmountInr` (Decimal, GST portion)
- `shippingFeeInr` (Decimal, default: 0.00 for free luxury delivery)
- `totalAmountInr` (Decimal, final paid amount in INR)
- `currency` (String, default: `"INR"`)
- `createdAt` / `updatedAt` (DateTime)

#### `OrderItem`
*Historical line-item snapshot preserving product state at checkout.*
- `id` (UUID / CUID, Primary Key)
- `orderId` (UUID, Foreign Key -> `Order.id`, Cascade Delete)
- `variantId` (UUID, nullable, Foreign Key -> `ProductVariant.id` with `SetNull` on delete)
- `productName` (String, snapshot)
- `variantSku` (String, snapshot)
- `volumeMl` (Int, snapshot)
- `unitPriceInr` (Decimal, snapshot)
- `quantity` (Int)
- `totalPriceInr` (Decimal)

#### `PaymentRecord`
*Cryptographically verified gateway transaction records.*
- `id` (UUID / CUID, Primary Key)
- `orderId` (UUID, Unique, Foreign Key -> `Order.id`)
- `gatewayProvider` (String, e.g., `"RAZORPAY"`, `"CASHFREE"`)
- `gatewayOrderId` (String, Unique, Indexed)
- `gatewayPaymentId` (String, nullable, Indexed)
- `gatewaySignature` (String, nullable)
- `status` (Enum: `INITIATED`, `SUCCESS`, `FAILED`, `REFUNDED`)
- `amountInr` (Decimal)
- `rawPayload` (JSON, webhook audit trace)
- `createdAt` / `updatedAt` (DateTime)

---

## 4. Key Constraints & Migration Rules

1. **Precision for Currency:** Monetary columns will use `Decimal(10, 2)` or integer cents/paise representation to avoid IEEE 754 floating-point rounding errors.
2. **Soft Deletions vs Inactive Flags:** Products and variants utilize `isActive: Boolean` rather than hard deletion to prevent broken foreign key references in historical orders.
3. **Optimistic Locking:** Stock reservation during checkout concurrency will employ versioning or transactional atomic updates (`stockQuantity >= requestedQuantity`).
