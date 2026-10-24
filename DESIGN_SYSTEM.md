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
| #080808 | #121212       #FAF8F5 | #F3EFEA         #C5A880 | #D4AF37 | #9B7C56     |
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
- **Hero Title (`h1`):** `text-4xl md:text-6xl lg:text-7xl font-serif tracking-tight font-normal leading-[1.1]`
- **Section Heading (`h2`):** `text-2xl md:text-4xl font-serif tracking-wide`
- **Product Title (`h3`):** `text-xl md:text-2xl font-serif`
- **Body Text:** `text-sm md:text-base font-sans text-neutral-300 leading-relaxed`
- **Micro-Labels:** `text-xs font-mono uppercase tracking-[0.2em] text-gold-500`

---

## 4. UI Primitives & Component Consistency (shadcn/ui)

### 4.1 Border Radii Philosophy
- Luxury design favors **architectural precision** over bubble-rounded shapes.
- Base radius: `rounded-none` or `rounded-sm` (maximum `2px` to `4px`).
- Sharp, crystalline corners mirror the cut of perfume flacons.

### 4.2 Button Treatments
1. **Primary Luxury CTA:**
   - Background: `--color-gold-500` / Text: `#080808`
   - Hover: Subtle brightness lift + micro-scale (`transform hover:scale-[1.01] transition-all duration-300`).
   - Text style: Uppercase, `tracking-[0.15em] font-medium text-xs`.
   - Minimum touch target: `h-12 px-8 min-w-[160px]`.
2. **Secondary / Editorial Outline:**
   - Background: Transparent / Border: 1px solid `--color-gold-500/40`
   - Hover: Border `--color-gold-400`, subtle background glow `bg-gold-500/10`.
   - Text style: Uppercase, `tracking-[0.15em] font-medium text-xs text-gold-400`.

### 4.3 Flacon Volume Selector Chips
- Interactive chips for sizes (30ml, 50ml, 100ml):
  - Inactive: 1px solid `--color-noir-800`, text neutral-400, background transparent.
  - Active: 1px solid `--color-gold-400`, text `--color-gold-400`, background `bg-gold-400/5`, subtle gold drop shadow.
  - Out of stock: opacity-40, diagonal strike indicator, non-interactive.

### 4.4 Fragrance Note Pyramid Component
A signature UI element unique to Rudhaif Perfumes representing the three olfactory tiers:
- **Top Notes:** Illustrated with delicate airy badges (e.g., Bergamot, Saffron, Mandarin).
- **Heart Notes:** Anchored in the center with botanical gold accents (e.g., Damask Rose, Jasmine, Nutmeg).
- **Base Notes:** Displayed with rich, deep amber-bronze backing (e.g., Cambodian Oud, Ambergris, Sandalwood, Bourbon Vanilla).
- **Accessibility:** Contains explicit screen-reader helper labels (e.g., `aria-label="Fragrance note pyramid: Top notes include..."`).

---

## 5. Responsive Layout System & Breakpoints

The responsive grid ensures the luxury aura is preserved across all viewing dimensions:

| Breakpoint | Width Range | Layout Behavior & Grid Columns |
| :--- | :--- | :--- |
| **Mobile Compact** | `360px – 428px` | Single-column fluid; full-width product imagery; sticky bottom "Add to Bag" bar; 16px gutter margins. |
| **Tablet Portrait** | `640px – 768px` | 2-column catalog grid; side-by-side note pyramid; slide-over cart drawer (400px width); 24px gutters. |
| **Desktop Standard**| `1024px – 1280px`| 3-column catalog grid; split-screen PDP (fixed gallery left, scrolling details right); 32px gutters. |
| **Large & 4K Display**| `1440px – 2560px`| Max content container `max-w-7xl` or `max-w-[1600px]` centered; 4-column catalog; expansive editorial typography. |

---

## 6. Motion, Micro-Interactions & Reduced-Motion Support

- **Standard Motion:** Deliberate, smooth, cinematic ease curves (`cubic-bezier(0.16, 1, 0.3, 1)`):
  - Flacon image zoom: `group-hover:scale-105 duration-700 ease-out`.
  - Gold border glow: `transition-all duration-300 ease-out`.
  - Cart drawer entrance: Spring slide-in from right.
- **Accessibility & Reduced-Motion Rule (`prefers-reduced-motion: reduce`):**
  - When the user's OS has reduced motion enabled:
    ```css
    @media (prefers-reduced-motion: reduce) {
      *, ::before, ::after {
        animation-duration: 0.01ms !important;
        animation-iteration-count: 1 !important;
        transition-duration: 0.01ms !important;
        scroll-behavior: auto !important;
      }
    }
    ```
  - Instant opacity swaps replace scaling, sliding, and zooming animations.

---

## 7. Product Photography Art Direction & Guidelines

High-fidelity photography is essential to convey the tactile luxury of Rudhaif flacons. All assets uploaded to Cloudinary must comply with the following standards:

### 7.1 Image Specifications
- **Aspect Ratio:**
  - `3:4` Vertical Portrait (Primary flacon hero and PDP gallery — e.g., `1200 x 1600 px`).
  - `1:1` Square (Catalog listing thumbnail and cart preview — e.g., `1000 x 1000 px`).
  - `16:9` Cinematic Widescreen (Homepage editorial hero and collection banners).
- **Resolution:** Minimum `1200px` on shortest edge; 72 DPI sRGB; delivered via Cloudinary in `avif`/`webp`.
- **Background Treatment:** 
  - Studio shot against dark warm slate (`#141414`) or warm alabaster stone (`#F3EFEA`).
  - Subtle reflection / soft drop shadow beneath the heavy glass base.
  - Zero harsh digital cutouts; natural lighting only.

### 7.2 Shot List per Fragrance
1. **Hero Flacon (Primary):** Frontal 3/4 angle showing cap, label emboss, and liquid clarity.
2. **Cap & Atomiser Detail:** Close-up macro showing artisanal engraving and spray nozzle.
3. **Texture / Lifestyle Mood:** Composition featuring raw olfactory ingredients (e.g., oud wood chips, rose petals, vanilla pods).
4. **Unboxing Presentation:** The bespoke rigid box, velvet interior, and certificate of authenticity.

---

## 8. Accessibility & Compliance Standards (WCAG 2.1 AA)

1. **Color Contrast:**
   - All standard body text maintains `>= 4.5:1` contrast ratio against backgrounds.
   - Large display typography and active metallic borders maintain `>= 3.0:1` contrast ratio.
2. **Focus Visibility:**
   - Interactive elements feature a distinct gold focus ring (`focus-visible:ring-1 focus-visible:ring-gold-400 focus-visible:outline-none`).
3. **Screen Readers & ARIA:**
   - Visual-only indicators (e.g., sillage dots, note icons) include hidden screen-reader text (`<span className="sr-only">Sillage: Enormous</span>`).
   - Every product image includes detailed alt text describing bottle shape, liquid hue, and cap material.
4. **Touch Target Size:**
   - All interactive controls (buttons, variant selectors, cart adjusters) guarantee a minimum touch area of `44 x 44 px`.
