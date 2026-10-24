# Rudhaif Perfumes — System Architecture & Modular Design

---

## 1. Architectural Philosophy

**Rudhaif Perfumes** is architected as a **modular monolith** built on the Next.js App Router. This design maximizes engineering velocity, guarantees end-to-end type safety, simplifies deployment, and eliminates distributed-system complexity during the initial business stages, while preserving clean architectural boundaries for future service decoupling.

---

## 2. System Boundaries & Route Grouping

The single Next.js codebase is logically segmented into three distinct functional domains using Next.js **Route Groups**:

```
src/app/
├── (storefront)/        # Public Customer Experience (Luxury aesthetic, SSR/SSG, SEO-optimized)
├── (admin)/             # Back-Office Administrative Suite (RBAC-protected, data-dense)
├── (auth)/              # Authentication Flows (Login, Register, Password Reset)
└── api/                 # Webhooks & External Integration Route Handlers (Payment callbacks, Cloudinary)
```

### 2.1 Domain Responsibilities

```
+----------------------------------------------------------------------------------------------------+
|                                    NEXT.JS APPLICATION INSTANCE                                    |
+-----------------------------------+--------------------------------+-------------------------------+
|     (storefront) ROUTE GROUP      |       (admin) ROUTE GROUP      |        api/ ROUTE HANDLERS    |
+-----------------------------------+--------------------------------+-------------------------------+
| • Hero & Brand Landing            | • Product & Variant Catalog    | • Payment Gateway Webhooks    |
| • Fragrance Discovery & Notes     | • Order Lifecycle Pipeline     | • Cloudinary Signature API    |
| • Cart & Drawer State             | • Inventory Control            | • Healthcheck & Diagnostics   |
| • One-Page Checkout (INR/Online)  | • Customer Directory           |                               |
| • Customer Profile & Order Tracking| • Sales Metrics Overview       |                               |
+-----------------------------------+--------------------------------+-------------------------------+
                                                    |
                                                    v
+----------------------------------------------------------------------------------------------------+
|                                   SHARED APPLICATION CORE (src/)                                   |
+--------------------------+--------------------------+-----------------------+----------------------+
|       components/        |          lib/            |        actions/       |        types/        |
|  • ui/ (shadcn primitives)|  • prisma.ts (Client)    | • catalog-actions.ts  | • domain.d.ts        |
|  • storefront/ components |  • auth.ts (Auth.js)     | • checkout-actions.ts | • prisma types       |
|  • admin/ components      |  • validations/ (Zod)    | • order-actions.ts    | • cart types         |
|  • shared/ (Headers/Foot) |  • resend.ts (Email)     | • admin-actions.ts    |                      |
+--------------------------+--------------------------+-----------------------+----------------------+
```

---

## 3. Directory Layout Specification

The target project layout strictly enforces separation of concerns:

```text
rudhaif-perfumes/
├── .github/                     # GitHub Workflows & Issue templates
├── prisma/
│   ├── schema.prisma            # Declarative database models
│   └── seed.ts                  # Seed script for initial categories, notes & admin
├── public/
│   ├── images/                  # Static fallbacks, brand logos, favicons
│   └── fonts/                   # High-luxury serif & display fonts
├── src/
│   ├── actions/                 # Type-safe Server Actions (mutations)
│   │   ├── admin/               # Admin catalog & order operations
│   │   ├── cart/                # Cart manipulation & pricing recalculations
│   │   └── checkout/            # Order creation & payment session initialization
│   ├── app/
│   │   ├── (auth)/              # Auth views: /login, /register, /verify
│   │   ├── (admin)/             # Protected admin views: /admin/products, /admin/orders
│   │   ├── (storefront)/        # Public views: /, /perfumes, /perfumes/[slug], /checkout
│   │   └── api/                 # Webhooks: /api/webhooks/payment
│   ├── components/
│   │   ├── admin/               # Admin tables, forms, metric cards
│   │   ├── storefront/          # Fragrance note pyramids, flacon selectors, cart drawer
│   │   └── ui/                  # Atomic shadcn/ui components (Button, Dialog, Sheet, etc.)
│   ├── hooks/                   # Custom client React hooks (useCart, useMediaQuery)
│   ├── lib/
│   │   ├── auth/                # Auth.js configuration, callbacks, session utilities
│   │   ├── db/                  # Prisma database client singleton
│   │   ├── email/               # Resend client & React Email templates
│   │   ├── media/               # Cloudinary upload helpers & URL builders
│   │   ├── payments/            # Gateway adapter interface (vendor-agnostic)
│   │   └── validations/         # Zod schemas (catalog, order, checkout, address)
│   ├── styles/                  # Tailwind globals, luxury font variables
│   └── types/                   # Shared TypeScript interfaces & declarations
├── .env.example                 # Sanitized environment variable template
├── .gitignore                   # Rigorous git exclusion rules
├── package.json                 # Project manifest (to be initialized in Phase 2)
├── tsconfig.json                # TypeScript compiler configuration
└── README.md                    # Project documentation index
```

---

## 4. Data Flow & Mutation Architecture

```
[Customer Browser / Client]
          │
          │ 1. Triggers Action (e.g., placeOrderAction)
          ▼
[Next.js Server Action]
          │
          │ 2. Validates payload via Zod Schema (Input Sanitization)
          │ 3. Verifies Auth.js Session & Permissions
          ▼
[Business Service / Transaction]
          │
          │ 4. Acquires Prisma Database Transaction ($transaction)
          │ 5. Decrements stock reservation, generates pending Order record
          ▼
[Payment Adapter Interface]
          │
          │ 6. Creates secure Payment Gateway Session (e.g., Razorpay/Cashfree)
          ▼
[Client Response] ─── Returns Checkout Session ID / Token for Client-Side Gateway Modal
          │
          │ 7. Customer completes UPI/Card payment on gateway
          ▼
[Payment Gateway Webhook] ─── POST /api/webhooks/payment
          │
          │ 8. Verifies HMAC Webhook Signature
          │ 9. Marks Order as PAID in Database
          │ 10. Dispatches asynchronous Resend confirmation email
```

---

## 5. Security & Authorization Matrix

1. **Role-Based Access Control (RBAC):**
   - User roles defined as `CUSTOMER`, `ADMIN`, `FULFILLMENT`.
   - Next.js Middleware (`src/middleware.ts`) protects all `/(admin)/*` routes, redirecting unauthenticated or non-admin requests.
   - Server Actions enforce secondary permission checks at execution time, guarding against perimeter-bypass attacks.
2. **Payment Webhook Verification:**
   - Webhook endpoints strictly validate the HMAC SHA256 digital signature against raw request bodies before processing status changes.
3. **Data Validation:**
   - Zero untyped data passes into business logic. All query parameters, form bodies, and Server Action payloads are parsed through strict Zod schemas.
4. **Environment Isolation:**
   - Server-only secrets (`PRISMA_DATABASE_URL`, `AUTH_SECRET`, `PAYMENT_GATEWAY_KEY_SECRET`, `RESEND_API_KEY`) are isolated from client bundles by omitting `NEXT_PUBLIC_` prefixes.

---

## 6. Performance & Sensory Asset Delivery Strategy

1. **Media Strategy:**
   - Direct client-to-Cloudinary signed uploads for admin product image management.
   - Automatic serving in modern formats (`avif`, `webp`) with quality tuning (`q_auto,f_auto`).
2. **Next.js Caching & Revalidation:**
   - Product catalog pages use Incremental Static Regeneration (ISR) with tag-based revalidation (`revalidateTag('products')`).
   - Admin updates trigger deterministic cache invalidation without requiring full rebuilds.
