# Rudhaif Perfumes — Luxury Design System & Brand Identity

---

## 1. Brand Philosophy & Aesthetic Direction

**Rudhaif Perfumes** embodies the timeless heritage of Haute Parfumerie. The aesthetic bridges oriental opulence and contemporary French minimalism: **restrained, architectural, and deeply sensory**.

The interface is not merely an online shop; it is a digital sanctuary for fragrance connoisseurs. Every element—from the whisper of a hover transition to the typographic hierarchy of an olfactory pyramid—is engineered to evoke intimacy, craftsmanship, and prestige.

---

## 2. Color Palette & Materiality

The color tokens are inspired by amber resins, distilled oils, hand-blown crystal flacons, and gold leaf accents.

```
+-----------------------------------------------------------------------------------+
| NOIR / ONYX BASE        CREAM / ALABASTER         ROYAL GOLD & CHAMPAGNE          |
| Dark Luxury Foundation  Light Luxury Surface      Metallic Accent Accents         |
| #0B0B0B | #141414       #FAF8F5 | #F3EFEA         #C5A880 | #D4AF37 | #E5D3B3     |
+-----------------------------------------------------------------------------------+
```

### 2.1 Color Tokens

| Token Name | Hex Code | HSL Value | Application |
| :--- | :--- | :--- | :--- |
| `--color-noir-950` | `#080808` | `0 0% 3%` | Deepest background canvas (Dark Theme / Luxury Hero) |
| `--color-noir-900` | `#121212` | `0 0% 7%` | Card background, footer, elevated surfaces |
| `--color-noir-800` | `#1E1E1E` | `0 0% 12%` | Subtle borders, inputs, divider lines |
| `--color-alabaster-50`| `#FAF8F5` | `38 27% 97%` | Light mode primary canvas, crisp high-contrast cards |
| `--color-alabaster-100`| `#F3EFEA` | `36 24% 94%` | Secondary background, subtle hover fills |
| `--color-gold-400` | `#D4AF37` | `46 65% 52%` | Primary metallic brand accent, active states, key CTAs |
| `--color-gold-500` | `#C5A880` | `35 39% 64%` | Warm artisanal bronze-gold, borders, tags, icons |
| `--color-gold-600` | `#9B7C56` | `33 29% 47%` | Subdued gold for secondary text, breadcrumbs |
| `--color-amber-muted` | `#92400E` | `24 83% 31%` | Olfactory accent for warm resin/oriental scent tags |

---

## 3. Typographic Hierarchy

Typography reflects the refined editorial standard of luxury fashion and fragrance publications.

### 3.1 Font Families
- **Display & Headings:** `Cormorant Garamond` (Google Font)
  - *Character:* Majestic, high-contrast serif with classic European perfumery heritage.
  - *Usage:* `h1`, `h2`, `h3`, fragrance titles, collection banners, quote callouts.
- **Body & Interface:** `Plus Jakarta Sans` or `Inter` (Google Font)
  - *Character:* Geometric, clean, modern, with pristine legibility on mobile screens.
  - *Usage:* Product descriptions, specifications, cart tables, checkout inputs, buttons.
- **Olfactory Metrics & Accents:** `Cinzel` or tracked uppercase `Plus Jakarta Sans` (`tracking-widest`)
  - *Usage:* Note tiers (`TOP NOTE`, `HEART NOTE`, `BASE NOTE`), volume specifications (`50 ML / 1.7 FL. OZ.`), SKU badges.

### 3.2 Scale & Sizing (Tailwind Classes)
- **Hero Title (`h1`):** `text-4xl md:text-6xl font-serif tracking-tight font-normal`
- **Section Heading (`h2`):** `text-2xl md:text-4xl font-serif tracking-wide`
- **Product Title (`h3`):** `text-xl md:text-2xl font-serif`
- **Body Text:** `text-sm md:text-base font-sans text-neutral-300 leading-relaxed`
- **Micro-Labels:** `text-xs font-mono uppercase tracking-[0.2em] text-gold-500`

---

## 4. UI Primitives & Component Customization (shadcn/ui)

### 4.1 Border Radii Philosophy
- Luxury design favors **architectural precision** over bubble-rounded shapes.
- Base radius: `rounded-none` or `rounded-sm` (maximum `2px` to `4px`).
- Sharp, crystalline corners mirror the cut of perfume flacons.

### 4.2 Button Treatments
1. **Primary Luxury CTA:**
   - Background: `--color-gold-500` / Text: `#080808`
   - Hover: Subtle brightness lift + micro-scale (`transform hover:scale-[1.01] transition-all duration-300`).
   - Text style: Uppercase, `tracking-[0.15em] font-medium text-xs`.
2. **Secondary / Editorial Outline:**
   - Background: Transparent / Border: 1px solid `--color-gold-500/40`
   - Hover: Border `--color-gold-400`, subtle background glow `bg-gold-500/10`.

### 4.3 Fragrance Note Pyramid Component
A signature UI element unique to Rudhaif Perfumes:
- **Top Notes:** Illustrated with delicate airy badges (e.g., Bergamot, Saffron, Mandarin).
- **Heart Notes:** Anchored in the center with botanical gold accents (e.g., Damask Rose, Jasmine, Nutmeg).
- **Base Notes:** Displayed with rich, deep amber-bronze backing (e.g., Cambodian Oud, Ambergris, Sandalwood, Bourbon Vanilla).

---

## 5. Motion & Micro-Interactions

- **Speed:** Deliberate and smooth (ease-out curves, `duration-300` to `duration-500`).
- **Hover Effects:**
  - Flacon image zoom: Smooth container zoom `group-hover:scale-105 duration-700 ease-out`.
  - Gold border shimmer on interactive cards.
- **Cart Slide-over:** Smooth spring motion (`Sheet` drawer opening from right).
- **Transitions:** Page navigations fade subtly without abrupt flashes.

---

## 6. Accessibility & Contrast Standards

- All text meets **WCAG 2.1 AA** contrast ratio standards (`4.5:1` for regular text, `3:1` for large text).
- Interactive focus states feature a high-contrast gold focus ring (`focus-visible:ring-1 focus-visible:ring-gold-400`).
- All product imagery requires comprehensive descriptive `alt` tags describing bottle, cap, and liquid color.
