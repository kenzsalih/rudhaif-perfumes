# Rudhaif Perfumes — Business & System Requirements Specification

---

## 1. Executive Summary & Vision

**Rudhaif Perfumes** is an artisanal luxury perfume house establishing its primary digital presence in India, with architectural foresight for future global expansion. The platform must project an aura of timeless luxury, craftsmanship, and exclusivity while providing an effortless, friction-free purchasing experience.

Every touchpoint—from visual aesthetics and fragrance notes breakdowns to checkout security—must reflect the craftsmanship of fine perfumery.

---

## 2. Business Foundations & Constraints

### 2.1 Primary Market: India
- **Currency:** Indian Rupee (INR - `₹`).
- **Geographic Coverage:** Domestic pan-India shipping across all serviceable postal pincodes.
- **Address Validation:** 6-digit Indian PIN codes, State/Union Territory mapping, and mandatory 10-digit Indian mobile contact numbers.
- **Taxation:** Goods and Services Tax (GST) compliant pricing models (inclusive display on storefront, transparent tax breakdown on invoices).

### 2.2 Payment Policy
- **Strictly 100% Online Payments:** No Cash on Delivery (COD).
- **Rationale:** Minimizes Return-To-Origin (RTO) rates, secures high-value artisanal inventory transit, eliminates courier cash-handling liabilities, and maintains brand positioning as an exclusive luxury retailer.
- **Supported Payment Channels (via Gateway):** UPI (Google Pay, PhonePe, Paytm, BHIM), Credit/Debit Cards (Visa, MasterCard, RuPay, Amex), and Net Banking.

### 2.3 International Expansion Readiness
- Multi-currency architecture must be anticipated in data structures (e.g., base currency stored with pricing exchange hooks).
- Multi-country address formatting to be cleanly decoupled from Indian-specific validation schemas.
- International shipping customs and duty calculations are deferred to Phase 2+.

---

## 3. Brand & Presentation Requirements

- **Sensory Olfactory Storytelling (Perfumes & Oud):** Perfumes and artisanal bakhoor cannot be smelled through screens; the platform must vividly articulate fragrance character:
  - Product Categories: **Artisanal Perfumes** (Extrait de Parfum, Eau de Parfum, Attar/Oud Oil), **Oud & Bakhoor** (Agarwood Chips, Oud Muattar, Bakhoor Blocks), **Charcoal & Coal** (Smokeless Coconut Coal, Quick-Light Bakhoor Discs), and **Burners & Accessories** (Brass/Ceramic Mabkhara, Tongs, Gift Sets).
  - Fragrance Families (Oriental, Woody, Floral, Fresh, Amber, Gourmand, Woody-Smoky).
  - Note Pyramid (for Perfumes & Scented Oud/Bakhoor): **Top Notes** (initial impression), **Heart/Middle Notes** (main theme), and **Base Notes** (lasting sillage).
  - Longevity & Sillage indicators (e.g., Moderate, Long-lasting, Intimate, Enormous) for perfumes; Origin, Wood Grade, and Burn Duration/Smokelessness specs for Oud, Charcoal, and Burners.
  - Concentration classifications (`Extrait de Parfum`, `Eau de Parfum`, `Attar / Pure Oil`, plus `Not Applicable` for raw charcoal & burners).
- **High-Definition Imagery:** Multiple visual angles (flacon/product detail, atomiser or wood grain close-up, burning/ritual mood compositions, unboxing experience).
- **Flexible Variants:** Multi-unit variant support tailored per category (e.g., `30 ml`, `50 ml`, `100 ml` for perfumes; `10 g`, `25 g`, `50 g`, `1 Tola` for oud & bakhoor; `Pack of 10`, `Box of 80`, `500 g` for charcoal; `1 Piece` / `Gift Set` for mabkhara & accessories).

---

## 4. User Personas

| Persona | Role | Key Goals & Needs |
| :--- | :--- | :--- |
| **Fragrance Enthusiast / Connoisseur** | Guest / Registered Customer | Discovers signature scents, reviews olfactory pyramids, reads poetic descriptions, orders securely via UPI/Card, and tracks delivery status. |
| **Store Administrator** | Business Owner / Catalog Manager | Manages product listings, fragrance notes, inventory levels, promotional banners, prices, and views sales analytics. |
| **Fulfillment Manager** | Operations Specialist | Views paid orders, updates fulfillment statuses (Processing, Shipped, Delivered), assigns tracking numbers, and generates printable packing slips. |

---

## 5. Scope Definition: MVP vs. Future Horizons

### 5.1 MVP Scope (Phases 1 through 10 of the Approved 11-Phase Plan)
- **Storefront & Catalog:**
  - Curated homepage with hero brand story, featured fragrances, and olfactory family collections.
  - Product Listing Page (PLP) with filtering by Olfactory Family, Concentration, and Price.
  - Product Detail Page (PDP) with high-res gallery, size selector, note pyramid display, and stock availability.
  - Persistent shopping cart (session-based for guests, database-synced for registered users).
  - Single-page checkout with Indian address validation and online payment gateway integration.
  - Order confirmation screen and instant email receipt via Resend.
- **Customer Storefront Experience (Guest-First):**
  - Frictionless guest browsing, persistent local bag, and single-page Indian checkout without requiring account login or registration.
  - Customer account login/order-history portal is deferred to a future post-MVP release.
- **Admin Mobile App (Operations & Catalog):**
  - Dedicated **Admin Mobile App** (instead of a web `/admin` portal) authenticated via Bearer token against Next.js `/api/admin/*` REST endpoints.
  - Product catalog CRUD (metadata, pricing, multi-unit variants, note pyramids, Cloudinary signed uploads).
  - Order management pipeline (`PAID` -> `PROCESSING` -> `SHIPPED` -> `DELIVERED` / `REFUNDED`).
  - Basic analytics (gross revenue, order counts, top-selling offerings, low-stock alerts).

### 5.2 Out of Scope for MVP (Future Roadmap)
- Cash on Delivery (COD) — explicitly rejected.
- Multi-currency live currency conversion.
- Automated carrier dispatch APIs (e.g., automated Shiprocket label generation; manual tracking entry in MVP).
- Complex subscription / perfume club memberships.
- Multi-vendor marketplace capabilities.

---

## 6. Non-Functional Requirements

| Metric | Target | Rationale |
| :--- | :--- | :--- |
| **Performance** | Core Web Vitals (LCP < 2.0s, CLS < 0.05, FID/INP < 100ms) | Luxury perception degrades sharply with sluggish load times. |
| **Security** | OWASP Top 10 compliance, CSRF protection, secure HTTP-only cookies, strict Zod schema validation on all inputs. | Financial transactions and customer data protection. |
| **Availability** | 99.9% uptime on serverless hosting infrastructure. | Continuous accessibility. |
| **Accessibility** | WCAG 2.1 Level AA compliance. | High contrast readability, accessible screen reader tags, keyboard navigation. |
| **SEO & Social** | Dynamic OpenGraph images, semantic JSON-LD Schema (`Product`, `Organization`, `BreadcrumbList`). | High organic discoverability in luxury fragrance search queries. |

---

## 7. Explicitly Unresolved Business & Operational Decisions

The following items are documented as **unresolved** and require formal stakeholder approval before implementation:

1. **Payment Gateway Provider Selection:**
   - **Selected:** **Razorpay** (UPI, Credit/Debit Cards, Net Banking, HMAC webhook verification).
   - *Decision Status:* **Approved (Razorpay)**.
2. **Legal & Compliance Documents:**
   - Terms of Service, Return & Exchange Policy (fragrances typically non-returnable once unsealed for hygienic reasons), Shipping Policy, and Privacy Policy texts.
   - *Decision Status:* **Pending Stakeholder Provision**.
3. **Logistics & Courier Partner:**
   - Determination of whether shipping tracking is handled via manual AWB entry in MVP or integrated shipping aggregator API (e.g., Shiprocket / Delhivery).
   - *Decision Status:* **Recommended Manual AWB entry for MVP**.
4. **GST & Invoicing Requirements:**
   - Business GSTIN, SAC/HSN codes for perfumery products (typically HSN 3303), and state of origin for CGST/SGST vs IGST calculation.
   - *Decision Status:* **Pending Business Tax Registration Details**.
