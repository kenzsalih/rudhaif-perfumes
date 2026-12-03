# Rudhaif Perfumes — Technology Stack Specification

---

## 1. Approved Architecture & Technology Stack

The technology stack for **Rudhaif Perfumes** is selected to deliver a blazing-fast, secure, and visually arresting e-commerce experience while maintaining developer ergonomics and long-term maintainability.

```
+-----------------------------------------------------------------------------------+
|                                  CLIENT LAYER                                     |
|               Next.js App Router (React Server Components + Client Islands)       |
|               Tailwind CSS  |  shadcn/ui (Radix Primitives)  |  Lucide Icons     |
+-----------------------------------------------------------------------------------+
                                         |
                                         v
+-----------------------------------------------------------------------------------+
|                             APPLICATION & SERVER LAYER                            |
|             Next.js Server Actions & Route Handlers (Edge & Node.js Runtime)      |
|             Auth.js (Session Security) | Zod (Contract Validation)                |
+-----------------------------------------------------------------------------------+
         |                             |                               |
         v                             v                               v
+--------------------+        +--------------------+        +--------------------+
|    PERSISTENCE     |        |   EXTERNAL MEDIA   |        |  COMMUNICATIONS   |
|  PostgreSQL (ACID) |        |  Cloudinary (CDN)  |        |  Resend (Email)   |
|   Prisma ORM       |        | Image Optimization |        |  React Email      |
+--------------------+        +--------------------+        +--------------------+
                                       |
                                       v
                              +--------------------+
|                              |  PAYMENT GATEWAY   |
                              |      Razorpay      |
                              | UPI/Cards/NetBank  |
                              +--------------------+
```

---

## 2. Technology Rationale & Component Evaluation

### 2.1 Core Application Framework: Next.js (App Router)
- **Selection:** Next.js (v14/v15 with React 19 / Server Components).
- **Rationale:**
  - **Server-Side Rendering (SSR) & Static Generation (SSG):** Critical for SEO of luxury fragrance pages and sub-second initial page loads.
  - **Server Actions:** Type-safe, mutation-focused backend logic eliminating excessive boilerplate API endpoints.
  - **Modular Architecture:** Facilitates hosting both the customer-facing storefront and administrative back-office in a single deployable unit while maintaining strict logical boundaries.

### 2.2 Language: TypeScript (Strict Mode)
- **Selection:** TypeScript (`strict: true`, `noImplicitAny: true`).
- **Rationale:** Prevents runtime bugs, establishes self-documenting data contracts across client and server, and seamlessly integrates with Prisma schema typings and Zod validators.

### 2.3 Styling & Design System: Tailwind CSS & shadcn/ui
- **Selection:** Tailwind CSS with headless Radix UI via `shadcn/ui`.
- **Rationale:**
  - Full aesthetic control without the rigid opinions of traditional component libraries (e.g., MUI or Bootstrap).
  - Perfect for crafting bespoke luxury brand styling (rich color palettes, bespoke gold/bronze accents, glassmorphic navigation, micro-interactions).
  - Zero runtime CSS overhead, ensuring high performance.

### 2.4 Database & ORM: PostgreSQL & Prisma
- **Selection:** PostgreSQL (hosted on Neon, Supabase, or AWS RDS) with Prisma ORM.
- **Rationale:**
  - E-commerce requires strict relational integrity (orders, line items, customer addresses, inventory counts, audit trails) that NoSQL databases handle poorly.
  - Prisma provides declarative schema modeling, automated deterministic migration workflows, and compile-time type safety.

### 2.5 Authentication & Access Control: Auth.js (NextAuth v5)
- **Selection:** Auth.js with Prisma Adapter.
- **Rationale:**
  - Native integration with Next.js App Router and Server Actions.
  - Role-Based Access Control (`CUSTOMER`, `ADMIN`, `FULFILLMENT`).
  - Supports frictionless authentication (Magic Links, Google OAuth, and secure credentials).

### 2.6 Digital Asset Management: Cloudinary
- **Selection:** Cloudinary Media API.
- **Rationale:**
  - Perfume flacons require high-fidelity imagery with dynamic format conversion (`webp`, `avif`), responsive auto-scaling, and global CDN caching.
  - Offloads storage and bandwidth from the primary hosting server.

### 2.7 Transactional Email Engine: Resend
- **Selection:** Resend with `@react-email/components`.
- **Rationale:**
  - High deliverability rates, modern REST API, and code-based transactional email authoring using React.
  - Enables beautiful, brand-aligned luxury receipts, shipping updates, and account notifications.

### 2.8 Version Control: Git & GitHub
- **Selection:** Git with GitHub repository hosting.
- **Rationale:** Industry standard version control, code review, branch protection, and CI/CD integration.

---

## 3. Unresolved Technical Decision: Payment Gateway Evaluation

Online payment processing in India requires strict adherence to Reserve Bank of India (RBI) regulations, two-factor authentication, and diverse payment rails (UPI Intent, Cards, Net Banking).

| Gateway Candidate | Strengths | Considerations | Recommendation |
| :--- | :--- | :--- | :--- |
| **Razorpay** | • Dominant market share in India<br>• Superior standard checkout UI<br>• Seamless UPI Intent flow<br>• Excellent Next.js integration libraries | • Standard onboarding review time | **Primary Recommended Candidate** |
| **Cashfree Payments** | • Highly competitive transaction pricing<br>• Robust developer webhooks<br>• Strong auto-refund and payout APIs | • Smaller community ecosystem than Razorpay | **Secondary Candidate** |
| **PhonePe PG** | • Very high success rate on UPI transactions<br>• Ubiquitous consumer familiarity | • Developer documentation less standardized for Next.js | **Alternative Candidate** |
| **Stripe India** | • Unrivaled international reputation<br>• Superb developer ergonomics | • Stricter merchant account requirements in India<br>• Historically limited domestic UPI optimization | **Reserved for Future International Expansion** |

*Status: **Unresolved**. Awaiting stakeholder approval on gateway merchant account details.*

---

## 4. Development & Production Tooling

| Category | Tool | Function |
| :--- | :--- | :--- |
| **Validation** | `zod` | Runtime schema validation for forms, Server Actions, and API inputs |
| **Icons** | `lucide-react` | Crisp, scalable iconography aligned with minimalist luxury aesthetics |
| **Code Quality** | `eslint`, `prettier` | Automated linting and formatting consistency |
| **State / Cart** | `zustand` | Lightweight client-side cart and UI drawer state management |

---

## 5. Canonical Environment Variable Specification

The following variables represent the planned environment configuration template (`.env.example`):

```bash
# Application Runtime
NEXT_PUBLIC_APP_URL="http://localhost:3000"
NODE_ENV="development"

# Database (PostgreSQL via Prisma)
DATABASE_URL="postgresql://user:password@localhost:5432/rudhaif_perfumes?schema=public"
DIRECT_URL="postgresql://user:password@localhost:5432/rudhaif_perfumes?schema=public"

# Auth.js (NextAuth)
AUTH_SECRET="generate_with_openssl_rand_base64_32"
AUTH_URL="http://localhost:3000"
# Google OAuth (Optional)
AUTH_GOOGLE_ID=""
AUTH_GOOGLE_SECRET=""

# Cloudinary (Media Assets)
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=""
CLOUDINARY_API_KEY=""
CLOUDINARY_API_SECRET=""

# Resend (Transactional Email)
RESEND_API_KEY=""
EMAIL_FROM="Rudhaif Perfumes <orders@rudhaifperfumes.com>"

# Payment Gateway (Keys to be populated upon vendor selection)
# PAYMENT_GATEWAY_KEY_ID=""
# PAYMENT_GATEWAY_KEY_SECRET=""
# PAYMENT_GATEWAY_WEBHOOK_SECRET=""
```
