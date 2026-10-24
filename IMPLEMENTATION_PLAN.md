# Rudhaif Perfumes — Implementation Plan & Milestone Roadmap

---

## 1. Project Delivery Lifecycle

The development of **Rudhaif Perfumes** adheres strictly to a **milestone-gated, documentation-first engineering workflow**. Progression between phases requires meeting all defined acceptance criteria and obtaining formal stakeholder sign-off.

```
+-----------------------------------------------------------------------------------+
| PHASE 1: Initialization & Foundation Documentation (CURRENT)                      |
+-----------------------------------------------------------------------------------+
                                         │
                                         ▼ [Approval Gate 1]
+-----------------------------------------------------------------------------------+
| PHASE 2: Application Scaffolding, Tooling & Database Core                         |
+-----------------------------------------------------------------------------------+
                                         │
                                         ▼ [Approval Gate 2]
+-----------------------------------------------------------------------------------+
| PHASE 3: Luxury Storefront & Fragrance Catalog Experience                         |
+-----------------------------------------------------------------------------------+
                                         │
                                         ▼ [Approval Gate 3]
+-----------------------------------------------------------------------------------+
| PHASE 4: Cart, Checkout, Online Payment Gateway & Resend Notification Pipeline   |
+-----------------------------------------------------------------------------------+
                                         │
                                         ▼ [Approval Gate 4]
+-----------------------------------------------------------------------------------+
| PHASE 5: Customer Account Portal & Administrative Back-Office                     |
+-----------------------------------------------------------------------------------+
                                         │
                                         ▼ [Approval Gate 5]
+-----------------------------------------------------------------------------------+
| PHASE 6: Security Audit, Core Web Vitals Optimization & Production Deployment     |
+-----------------------------------------------------------------------------------+
```

---

## 2. Detailed Milestone Breakdown

### Phase 1: Initialization & Foundation Preparation (Current Stage)
- **Status:** **In Progress / Ready for Review**
- **Objective:** Establish architectural guidelines, requirements, database models, API contracts, design system, and Git baseline before generating code.
- **Key Deliverables:**
  - Complete project documentation suite (`README.md`, `PROJECT_REQUIREMENTS.md`, `TECH_STACK.md`, `ARCHITECTURE.md`, `DATABASE_SCHEMA.md`, `API_CONTRACTS.md`, `DESIGN_SYSTEM.md`, `IMPLEMENTATION_PLAN.md`).
  - `.gitignore` configured to prevent leakage of environment keys and artifacts.
  - Initialized Git repository on branch `main`.
  - Comprehensive report highlighting unresolved decisions for stakeholder sign-off.
- **Acceptance Criteria:**
  - [x] Zero application or package code generated prematurely.
  - [x] All 8 foundational documentation files created and strictly aligned.
  - [x] Payment gateway ambiguity explicitly flagged without premature assumption.
  - [x] Indian market constraints (INR, PIN codes, online-only) embedded across all documents.
  - [x] Git repository initialized locally with clean initial state.

---

### Phase 2: Application Scaffolding & Core Infrastructure
- **Prerequisites:** Formal sign-off on Phase 1 deliverables.
- **Objective:** Initialize the Next.js application, configure styling, setup database models in Prisma, and integrate core third-party SDKs.
- **Key Tasks:**
  1. Initialize Next.js (App Router, TypeScript, ESLint, Tailwind CSS).
  2. Install and configure `shadcn/ui` with custom luxury tokens (`rounded-none`/`rounded-sm`, gold/noir theme).
  3. Author `prisma/schema.prisma` matching the logical schema in `DATABASE_SCHEMA.md`.
  4. Run initial database migration against PostgreSQL.
  5. Configure Cloudinary client and signed upload route handler.
  6. Configure Resend client and React Email layout boilerplate.
  7. Implement Auth.js session handling with Prisma adapter.
- **Acceptance Criteria:**
  - Next.js application builds without TypeScript errors or lint warnings.
  - PostgreSQL schema successfully synchronized via Prisma.
  - Seed script successfully populates initial categories and sample fragrance notes.
  - Environment variable validator (via Zod) confirms all required keys at startup.

---

### Phase 3: Brand Identity & Storefront Experience
- **Prerequisites:** Successful completion of Phase 2.
- **Objective:** Deliver an immersive, high-luxury customer storefront.
- **Key Tasks:**
  1. Build global layout: luxury navigation bar with glassmorphic effect, brand logo, bag trigger, and footer.
  2. Implement Homepage: Hero section with storytelling typography, Featured Fragrances, Olfactory Family Collections, and Artisanal Philosophy section.
  3. Implement Product Listing Page (PLP) with dynamic filters: Olfactory Family, Concentration, and Price Range.
  4. Implement Product Detail Page (PDP):
     - Interactive Cloudinary image gallery.
     - Volume selector (30ml / 50ml / 100ml) with live price update.
     - Signature Olfactory Pyramid component (Top, Heart, Base notes).
     - Longevity and sillage indicators.
     - "Add to Bag" mutation with optimistic UI feedback.
  5. Implement persistent Cart Slide-over drawer with item quantity adjustments.
- **Acceptance Criteria:**
  - Perfect adherence to `DESIGN_SYSTEM.md` typography and color palette.
  - Mobile responsive from 360px viewport up to 4K displays.
  - Zero layout shift during image or font loading (CLS < 0.05).

---

### Phase 4: Cart, Checkout, Online Payment & Notifications
- **Prerequisites:** Payment Gateway merchant credentials confirmed; completion of Phase 3.
- **Objective:** Seamless, secure, online-only purchasing pipeline tailored to the Indian market.
- **Key Tasks:**
  1. Implement single-page checkout flow with Indian address input (6-digit PIN validation, auto-state detection, 10-digit mobile number).
  2. Integrate selected Payment Gateway (e.g., Razorpay / Cashfree):
     - Server Action to initialize order session in INR.
     - Client-side checkout modal supporting UPI (QR/Intent), Cards, and Net Banking.
  3. Implement payment webhook endpoint (`/api/webhooks/payment`):
     - Cryptographic HMAC signature verification.
     - Idempotent order status update (`PAID`).
     - Real-time stock decrement inside database transaction.
  4. Implement transactional emails via Resend:
     - HTML luxury order confirmation email with itemized invoice.
- **Acceptance Criteria:**
  - Successful end-to-end test checkout using gateway sandbox.
  - Cash on Delivery (COD) strictly unavailable.
  - Tamper-proof server-side price calculation.
  - Instant transactional email delivered on successful payment.

---

### Phase 5: Customer Portal & Administrative Back-Office
- **Prerequisites:** Completion of Phase 4.
- **Objective:** Empower customers to track orders and provide administrators full operational control.
- **Key Tasks:**
  1. Customer Portal:
     - Order history list with current delivery status.
     - Saved Indian shipping addresses management.
  2. Admin Authentication & RBAC protection (`/admin/*`).
  3. Admin Product Management:
     - Multi-step product creation/editing modal (details, notes, variants, Cloudinary image upload).
     - Stock inventory adjustments with low-stock alerts.
  4. Admin Order Pipeline:
     - Filter orders by status (`PAID`, `PROCESSING`, `SHIPPED`, `DELIVERED`).
     - AWB tracking number entry and dispatch notification trigger.
  5. Executive Dashboard: Basic revenue metrics, order volumes, and top-selling fragrances.
- **Acceptance Criteria:**
  - Non-admin users are strictly blocked from accessing `/admin` routes.
  - Admins can create and edit products with live storefront reflection.
  - Admins can update order statuses and enter courier tracking IDs.

---

### Phase 6: Performance, Security Audit & Launch Readiness
- **Prerequisites:** Completion of Phase 5.
- **Objective:** Hardening, audit, and production deployment.
- **Key Tasks:**
  1. Core Web Vitals optimization (LCP < 2.0s, INP < 100ms).
  2. Security audit: OWASP Top 10 checklist, CSRF checks, rate limiting on sensitive routes.
  3. Dynamic SEO: OpenGraph tags, sitemap.xml, robots.txt, and JSON-LD structured data for products.
  4. Legal document integration (Terms, Returns, Privacy).
  5. Production deployment and monitoring configuration.
- **Acceptance Criteria:**
  - 95+ score on Google Lighthouse across Desktop & Mobile.
  - Passing security review with no sensitive environment variables exposed.
  - Production payment gateway keys switched from test mode to live mode.

---

## 3. Dependency & Risk Matrix

| Risk / Dependency | Impact | Mitigation Strategy |
| :--- | :--- | :--- |
| **Payment Gateway KYC Approval Delay** | High | Abstract payment gateway behind a clean adapter interface (`lib/payments/adapter.ts`). Develop against mock or test mode until merchant verification completes. |
| **Fragrance Asset Quality** | Medium | Utilize Cloudinary automated transformations; define minimum flacon asset guidelines (1200x1600px clean background). |
| **Concurrent Inventory Depletion** | High | Execute checkout orders within Prisma `$transaction` with row-level stock checks to prevent overselling limited batches. |
