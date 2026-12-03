# Rudhaif Perfumes — Implementation Plan & Milestone Roadmap

---

## 1. Project Delivery Lifecycle

The development of **Rudhaif Perfumes** adheres strictly to the approved **11-phase, milestone-gated, documentation-first engineering roadmap**. Progression between phases requires meeting all defined acceptance criteria and obtaining formal stakeholder sign-off.

```
Phase 1: Project Planning & Architecture (COMPLETED — Expanded for Oud, Charcoal & Mabkhara)
   │
   ▼ [Fast-Tracked per Stakeholder Directive]
Phase 2: Design Exploration (Tokens & Guidelines Embedded in Phase 3)
   │
   ▼ [Active]
Phase 3: Application Foundation (Next.js App Router, TypeScript, Tailwind, Luxury UI Shell) (CURRENT)
   │
   ▼ [Approval Gate 3]
Phase 4: Database & Backend Foundation (PostgreSQL, Prisma schema, Auth.js, Cloudinary, Resend)
   │
   ▼ [Approval Gate 4]
Phase 5: Storefront Implementation & Integration (Homepage, catalog PLP, sensory PDP, note pyramids)
   │
   ▼ [Approval Gate 5]
Phase 6: Cart & Checkout (Cart drawer persistence, Indian address & pincode validation)
   │
   ▼ [Approval Gate 6]
Phase 7: Payments & Notifications (Gateway integration, UPI/card modal, webhooks, Resend emails)
   │
   ▼ [Approval Gate 7]
Phase 8: Administrative Dashboard (Catalog CRUD, variant inventory, order pipeline, tracking)
   │
   ▼ [Approval Gate 8]
Phase 9: UI/UX Refinement (Micro-interactions, mobile polish, accessibility, reduced-motion)
   │
   ▼ [Approval Gate 9]
Phase 10: QA, Security & Deployment (Audits, Core Web Vitals, production launch, live mode)
   │
   ▼ [Approval Gate 10]
Phase 11: Post-Launch Improvements (International expansion, multi-currency, loyalty, analytics)
```

> **Critical Process Rule:** Application scaffolding (Phase 3) must NOT precede Design Exploration (Phase 2). All visual foundations and design tokens must be explored and aligned before writing application code.

---

## 2. Detailed Milestone Breakdown (Approved 11-Phase Plan)

### Phase 1: Project Planning & Architecture (Current Stage)
- **Status:** **Ready for Sign-Off**
- **Objective:** Establish the comprehensive documentation suite, architecture boundaries, conceptual data models, API contracts, design system specifications, and Git foundation.
- **Key Deliverables:**
  - All 8 foundational documents (`README.md`, `PROJECT_REQUIREMENTS.md`, `TECH_STACK.md`, `ARCHITECTURE.md`, `DATABASE_SCHEMA.md`, `API_CONTRACTS.md`, `DESIGN_SYSTEM.md`, `IMPLEMENTATION_PLAN.md`).
  - Production-grade `.gitignore` and sanitized `.env.example`.
  - Initialized Git repository on `main` branch with clean initial commit.
  - Identification of all unresolved business decisions (payment gateway vendor, logistics partner, GST details, legal texts).
- **Acceptance Criteria:**
  - [x] Zero application code or npm dependencies installed prematurely.
  - [x] All 8 foundational documents complete, mutually consistent, and cross-referenced.
  - [x] Indian market constraints (INR, PIN codes, 10-digit mobile, online-only/no COD) fully articulated.
  - [x] Payment gateway vendor left unresolved without premature assumption.
  - [x] Git repository clean with no credentials tracked.

---

### Phase 2: Design Exploration
- **Prerequisites:** Formal sign-off on Phase 1 deliverables.
- **Objective:** Translate the luxury brand vision into detailed visual design explorations, tokens, component mockups, and sensory art direction before engineering code.
- **Key Tasks:**
  1. Explore and validate the luxury color palette: Noir foundation, Alabaster cream, and Royal Gold/Bronze metallic accents.
  2. Typographic pairings and editorial hierarchy validation (`Cormorant Garamond` + `Plus Jakarta Sans`).
  3. Design tactile component specifications:
     - Signature Olfactory Pyramid component (Top, Heart, Base visual hierarchy).
     - Flacon volume selector chips (30ml, 50ml, 100ml) with luxury border treatments.
     - Glassmorphic navigation bar and Slide-over Cart drawer.
  4. Establish comprehensive Product Photography Art Direction (lighting, flacon angles, 3:4 aspect ratio, background tones).
  5. Responsive layout wireframes for mobile (360px–428px), tablet (768px), and wide desktop (1440px+).
  6. Accessibility and reduced-motion interaction definitions.
- **Acceptance Criteria:**
  - Complete visual design spec approved by stakeholders.
  - Photography guidelines documented for catalog asset onboarding.
  - No application code written; pure design artifact and token exploration.

---

### Phase 3: Application Foundation
- **Prerequisites:** Sign-off on Phase 2 design exploration.
- **Objective:** Scaffold the single modular Next.js application with TypeScript, Tailwind CSS, and headless UI primitives.
- **Key Tasks:**
  1. Initialize Next.js project using App Router and strict TypeScript configuration.
  2. Configure Tailwind CSS with the approved luxury tokens from Phase 2.
  3. Install and customize `shadcn/ui` base primitives (sharp `rounded-none`/`rounded-sm` geometry, custom gold focus states).
  4. Implement application route group structure: `(storefront)`, `(admin)`, `(auth)`, and `api/`.
  5. Establish global layout shells, root providers, font loaders (`next/font`), and SEO metadata templates.
- **Acceptance Criteria:**
  - Clean build without TypeScript errors or lint warnings.
  - Design tokens correctly configured and rendered in isolation.
  - Route groups separated according to architectural boundaries.

---

### Phase 4: Database & Backend Foundation
- **Prerequisites:** Sign-off on Phase 3 foundation.
- **Objective:** Instantiate the PostgreSQL database, generate physical Prisma models, configure Auth.js, and connect third-party media/email services.
- **Key Tasks:**
  1. Author physical `prisma/schema.prisma` matching the logical schema in `DATABASE_SCHEMA.md`.
  2. Execute initial database migration to PostgreSQL.
  3. Create database seed script (`prisma/seed.ts`) populating fragrance categories, sample olfactory notes, and default admin user.
  4. Configure Auth.js (NextAuth v5) with Prisma adapter and Role-Based Access Control (`CUSTOMER`, `ADMIN`, `FULFILLMENT`).
  5. Set up Cloudinary server-side SDK and signed upload endpoint (`/api/media/sign`).
  6. Set up Resend client and React Email layout scaffolding.
- **Acceptance Criteria:**
  - Database schema successfully migrated and verified via Prisma Studio.
  - Seed script runs idempotently.
  - Auth.js session persists securely with role-based middleware enforcement.
  - Cloudinary signed upload token generator verified.

---

### Phase 5: Storefront Implementation & Integration
- **Prerequisites:** Sign-off on Phase 4 backend foundation.
- **Objective:** Deliver the customer-facing digital flagship storefront.
- **Key Tasks:**
  1. Luxury Homepage: Hero storytelling section, curated collections, featured artisanal perfumes, brand heritage showcase.
  2. Product Listing Page (PLP): Grid layout, filters (Olfactory Family, Concentration, Price), sorting.
  3. Product Detail Page (PDP):
     - High-resolution Cloudinary gallery with responsive image zoom.
     - Dynamic volume variant selector (30ml, 50ml, 100ml) with instantaneous price/SKU synchronization.
     - Signature Olfactory Pyramid component (Top, Heart, Base notes).
     - Longevity, sillage, and formulation metadata.
     - "Add to Bag" Server Action with optimistic UI.
  4. Fragrance Discovery Guide / Notes exploration module.
- **Acceptance Criteria:**
  - Storefront renders with sub-second page loads and zero layout shifts.
  - Olfactory pyramid component fully interactive and responsive.
  - Accurate data fetching via React Server Components with tag-based revalidation.

---

### Phase 6: Cart & Checkout
- **Prerequisites:** Sign-off on Phase 5 storefront.
- **Objective:** Frictionless shopping cart and single-page checkout optimized for Indian consumers.
- **Key Tasks:**
  1. Cart Drawer: Persistent slide-over sheet supporting guest session tokens and database syncing for authenticated users.
  2. Quantity adjustments, item removal, and subtotal recalculation.
  3. Single-Page Checkout view:
     - Contact details (mandatory 10-digit Indian mobile number).
     - Indian delivery address form (6-digit PIN code validation, automated state resolution).
     - Transparent order summary (subtotal, shipping charges, GST tax breakdown).
- **Acceptance Criteria:**
  - Guest cart seamless transition upon user login.
  - Strictly online checkout (Cash on Delivery options completely absent).
  - Indian address validation prevents invalid PIN or phone inputs.

---

### Phase 7: Payments & Notifications
- **Prerequisites:** Merchant gateway approval (Razorpay/Cashfree); sign-off on Phase 6.
- **Objective:** Secure, RBI-compliant online payment processing and automated transactional emails.
- **Key Tasks:**
  1. Integrate selected Payment Gateway client SDK (UPI Intent, Cards, Net Banking).
  2. Implement order creation Server Action (`initiateCheckoutAction`) with server-side price verification and stock checking.
  3. Implement webhook handler (`POST /api/webhooks/payment`) with cryptographic HMAC signature verification.
  4. Idempotent payment processing: Mark order `PAID`, record transaction in `PaymentRecord`, atomically decrement inventory.
  5. Resend transactional emails: Beautiful HTML order confirmation receipt with itemized invoice.
- **Acceptance Criteria:**
  - 100% successful sandbox checkout across UPI, Card, and Net Banking channels.
  - Webhooks reject spoofed signatures and handle duplicate callbacks idempotently.
  - Confirmation emails dispatched instantaneously upon successful payment capture.

---

### Phase 8: Admin Mobile App & Operations API
- **Prerequisites:** Sign-off on Phase 7 payments.
- **Objective:** Deliver a dedicated **Admin Mobile App** backed by secure `/api/admin/*` REST endpoints for store owners and fulfillment staff.
- **Key Tasks:**
  1. Secure `/api/admin/*` REST endpoints (`GET /api/admin/overview`, `GET/PATCH /api/admin/orders`, `/api/admin/products`, `/api/media/sign`) protected by Bearer token authentication (`ADMIN_API_SECRET`).
  2. Build the Admin Mobile App (React Native / Expo or Flutter) consuming the `/api/admin/*` API.
  3. Catalog Management: CRUD for products, variants (SKU, price, stock), categories, and fragrance notes.
  4. Cloudinary direct-upload flow from mobile camera/gallery for perfume, oud, and coal photography.
  5. Order Lifecycle Pipeline: Filter by status (`PAID`, `PROCESSING`, `SHIPPED`, `DELIVERED`, `CANCELLED`).
  6. Shipment Fulfillment: Enter courier name and AWB tracking number; trigger dispatch notification email to customer.
  7. Inventory Monitoring: Real-time stock counts and low-inventory push/alert indicators.
- **Acceptance Criteria:**
  - Unauthenticated requests to `/api/admin/*` strictly return `401 Unauthorized`.
  - Admin mobile app updates immediately reflect on the storefront via Next.js cache revalidation.
  - Fulfillment operators can assign tracking numbers and transition order statuses from mobile.

---

### Phase 9: UI/UX Refinement
- **Prerequisites:** Sign-off on Phase 8 admin dashboard.
- **Objective:** Elevate visual polish, micro-animations, mobile feel, and accessibility to luxury standards.
- **Key Tasks:**
  1. Micro-animations: Smooth flacon zooms, gold border shimmers, modal entrance transitions.
  2. Implement `@media (prefers-reduced-motion: reduce)` fallbacks across all animated elements.
  3. Comprehensive WCAG 2.1 AA accessibility audit: screen reader testing for note pyramids, color contrast verification.
  4. Mobile UX ergonomics review: touch targets (minimum 44x44px), sticky checkout actions, thumb-friendly cart drawer.
- **Acceptance Criteria:**
  - Zero jarring animations or layout jumps.
  - Perfect accessibility compliance across keyboard navigation and assistive technology.
  - 100% adherence to luxury aesthetic principles.

---

### Phase 10: QA, Security & Deployment
- **Prerequisites:** Sign-off on Phase 9 refinement.
- **Objective:** Final system hardening, comprehensive testing, and production deployment.
- **Key Tasks:**
  1. End-to-end purchasing test suite (Cart -> Address -> Payment -> Webhook -> Email).
  2. Security hardening: OWASP Top 10 review, rate limiting on auth and checkout endpoints, CSRF validation.
  3. SEO audit: Dynamic OpenGraph meta tags, XML sitemap, `robots.txt`, JSON-LD Schema (`Product`, `BreadcrumbList`).
  4. Core Web Vitals optimization (LCP < 2.0s, CLS < 0.05, INP < 100ms).
  5. Production deployment to Vercel/managed cloud; switch payment gateway from Test to Live credentials.
- **Acceptance Criteria:**
  - 95+ score on Google Lighthouse across Desktop & Mobile.
  - Zero sensitive environment variables exposed in client bundles.
  - Live end-to-end transaction verified in production environment.

---

### Phase 11: Post-Launch Improvements
- **Prerequisites:** Live store operation and stakeholder review.
- **Objective:** Continuous enhancement and scaling beyond the MVP baseline.
- **Key Tasks:**
  1. International expansion readiness: Multi-currency display, international shipping carrier integrations.
  2. Customer review and rating system with olfactory feedback (longevity rating, sillage rating).
  3. Personalized fragrance finder quiz / discovery concierge.
  4. Loyalty program and exclusive sample discovery club.
  5. Advanced analytics: Conversion funnel tracking, cohort retention, olfactory preference insights.
- **Acceptance Criteria:**
  - New capabilities introduced iteratively without disrupting core storefront operations.

---

## 3. Dependency & Risk Matrix

| Risk / Dependency | Impact | Mitigation Strategy |
| :--- | :--- | :--- |
| **Payment Gateway KYC Approval Delay** | High | Abstract payment gateway behind vendor-agnostic adapter (`lib/payments/adapter.ts`). Develop against mock sandbox until merchant KYC verification completes. |
| **Fragrance Asset Quality** | Medium | Establish rigid Phase 2 photography guidelines; utilize Cloudinary automated transformations (`f_auto, q_auto`). |
| **Concurrent Inventory Depletion** | High | Execute checkout orders within Prisma `$transaction` with row-level stock checks to prevent overselling limited flacon batches. |
| **Pincode Delivery Serviceability** | Medium | Maintain serviceable Indian postal PIN code list in database; validate during checkout address entry before initiating payment. |
