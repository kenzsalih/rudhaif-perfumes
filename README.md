# Rudhaif Perfumes — Luxury E-Commerce Platform

> **Artisanal Fragrance House | Digital Flagship Storefront & Management System**

---

## 1. Executive Overview

**Rudhaif Perfumes** is a premium e-commerce platform dedicated to offering fine artisanal fragrances alongside traditional scent ritual essentials—including **Oud & Bakhoor**, **Smokeless Charcoal/Coal**, and **Mabkhara Burners & Accessories**. The platform combines a luxurious, guest-first customer web storefront with a dedicated **Admin Mobile App** powered by Next.js `/api/admin/*` REST endpoints.

- **Primary Market:** India (INR currency `₹`, pan-India shipping, Indian address/pincode validation).
- **Expansion Readiness:** Architectural readiness for international markets (multi-currency, cross-border shipping).
- **Payment Policy:** Exclusively digital/online payments via **Razorpay** (strict **No Cash on Delivery** policy).
- **Aesthetic Benchmark:** Haute-parfumerie digital luxury — refined typography, immersive scent profiles (Top, Heart, Base notes), ritual specifications for oud & coal, seamless interactions, and high-performance visual storytelling.

---

## 2. Project Status & Methodology

This project follows a structured **11-phase milestone delivery lifecycle**. Per stakeholder direction, Phase 1 documentation has been expanded to include Oud, Charcoal, and Burners, Razorpay has been selected, and **Phase 3 — Application Foundation** is actively underway.

* **Current Stage:** Phase 3 — Application Foundation (Next.js App Router, TypeScript, Tailwind CSS, Design Tokens, and Storefront Foundation).
* **Next Stage:** Phase 4 — Database & Backend Foundation (PostgreSQL, Prisma Migrations, Auth.js, Cloudinary, Resend).
* **Branch Strategy:** `main` (production-ready releases), `develop` (integration), and feature branches (`feat/*`, `fix/*`, `docs/*`).

---

## 3. Approved Technology Stack

| Layer | Technology | Purpose & Justification |
| :--- | :--- | :--- |
| **Framework** | Next.js (App Router) | High-performance React framework supporting SSR, SSG, and Server Actions |
| **Language** | TypeScript (v5+) | Strict type safety, self-documenting models, and runtime bug minimization |
| **Styling** | Tailwind CSS | Utility-first, performance-oriented CSS design system |
| **UI Components** | shadcn/ui (Radix UI) | Accessible, unstyled headless primitives customized for luxury aesthetics |
| **Database** | PostgreSQL | Enterprise-grade relational database for transactional integrity and ACID compliance |
| **ORM** | Prisma | Type-safe database client and schema migration workflow |
| **Authentication** | Auth.js (NextAuth v5) | Robust session management, OAuth providers, and role-based access control (RBAC) |
| **Media Management**| Cloudinary | Cloud-hosted, responsive image transformation, optimization, and CDN delivery |
| **Transactional Email** | Resend | Modern developer-first API for transactional order confirmations and notifications |
| **Version Control** | Git & GitHub | Distributed version control and collaboration workflow |
| **Payment Gateway** | Razorpay | India-focused online payments (UPI, Cards, Net Banking) with HMAC webhook verification |

---

## 4. Documentation Index

The repository maintains comprehensive architectural and engineering documentation:

1. [PROJECT_REQUIREMENTS.md](file:///C:/Users/KENZ%20SALIH/.gemini/antigravity-ide/scratch/rudhaif-perfumes/PROJECT_REQUIREMENTS.md) — Business requirements, MVP scope, user personas, and regulatory assumptions.
2. [TECH_STACK.md](file:///C:/Users/KENZ%20SALIH/.gemini/antigravity-ide/scratch/rudhaif-perfumes/TECH_STACK.md) — Detailed technical stack justification, dependencies, and environment definitions.
3. [ARCHITECTURE.md](file:///C:/Users/KENZ%20SALIH/.gemini/antigravity-ide/scratch/rudhaif-perfumes/ARCHITECTURE.md) — System boundaries, application structure, security model, and performance patterns.
4. [DATABASE_SCHEMA.md](file:///C:/Users/KENZ%20SALIH/.gemini/antigravity-ide/scratch/rudhaif-perfumes/DATABASE_SCHEMA.md) — Conceptual and logical entity-relationship design, indexing, and migration rules.
5. [API_CONTRACTS.md](file:///C:/Users/KENZ%20SALIH/.gemini/antigravity-ide/scratch/rudhaif-perfumes/API_CONTRACTS.md) — Server Actions and Route Handler conventions, validation schemas, and error shapes.
6. [DESIGN_SYSTEM.md](file:///C:/Users/KENZ%20SALIH/.gemini/antigravity-ide/scratch/rudhaif-perfumes/DESIGN_SYSTEM.md) — Visual luxury design tokens, color palette, typography, micro-interactions, and UI rules.
7. [IMPLEMENTATION_PLAN.md](file:///C:/Users/KENZ%20SALIH/.gemini/antigravity-ide/scratch/rudhaif-perfumes/IMPLEMENTATION_PLAN.md) — Phased milestone delivery, tasks, acceptance criteria, and dependency mapping.

---

## 5. Development Conventions & Setup

### Prerequisites
- **Node.js:** `>= 20.x LTS`
- **Package Manager:** `npm` (`>= 10.x`) or `pnpm`
- **PostgreSQL Database:** Local or managed instance (e.g., Neon / Supabase)
- **Git:** `>= 2.40`

### Repository Setup Workflow
```bash
# Clone the repository
git clone <repository-url>
cd rudhaif-perfumes

# Environment Configuration
cp .env.example .env.local

# Dependency Installation (Run only after Phase 1 sign-off)
npm install

# Database Synchronization (Prisma)
npx prisma generate
npx prisma db push
```

### Environment Security & Hygiene
- Secrets (`.env`, `.env.local`, credentials) must **never** be committed to version control.
- Review `.gitignore` before staging any changes.
- Use `.env.example` as the canonical template for required environment keys.

---

## 6. License & Proprietary Notice

Copyright © 2026 Rudhaif Perfumes. All rights reserved. Commercial proprietary software.
