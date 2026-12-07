import type { ProductItem, ProductType } from "@/types/domain";
import { cn } from "@/lib/utils";

interface ProductVisualProps {
  productType: ProductType;
  accentTone?: ProductItem["accentTone"];
  title: string;
  imageUrl?: string;
  compact?: boolean;
  className?: string;
}

const TONE_GLOW: Record<ProductItem["accentTone"], string> = {
  gold: "from-gold-400/20 via-gold-500/5 to-transparent",
  amber: "from-amber-muted/30 via-gold-500/10 to-transparent",
  ember: "from-orange-700/25 via-amber-muted/10 to-transparent",
  bronze: "from-gold-600/25 via-gold-500/5 to-transparent",
};

/**
 * Editorial SVG visual placeholder tailored to each Rudhaif product category
 * (Crystal Flacon, Agarwood Chips, Glowing Charcoal Briquette, Brass Mabkhara).
 */
export function ProductVisual({
  productType,
  accentTone = "gold",
  title,
  imageUrl,
  compact = false,
  className,
}: ProductVisualProps) {
  if (imageUrl) {
    return (
      <div
        className={cn(
          "relative overflow-hidden bg-noir-900 border border-noir-800",
          compact ? "aspect-square" : "aspect-[3/4]",
          className
        )}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imageUrl}
          alt={title}
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
        <span className="absolute bottom-3 left-3 bg-noir-950/75 px-2 py-0.5 text-[10px] font-sans uppercase tracking-[0.22em] text-gold-500">
          {productType.replace("_", " ")}
        </span>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "relative flex items-center justify-center overflow-hidden bg-noir-900 border border-noir-800",
        compact ? "aspect-square" : "aspect-[3/4]",
        className
      )}
      role="img"
      aria-label={`${title} studio product illustration`}
    >
      <div
        className={cn(
          "pointer-events-none absolute inset-0 bg-radial",
          TONE_GLOW[accentTone]
        )}
      />
      <div className="pointer-events-none absolute inset-3 border border-gold-500/10" />

      {productType === "PERFUME" && (
        <svg
          viewBox="0 0 180 240"
          className="relative z-10 h-3/5 w-3/5 transition-transform duration-700 ease-out group-hover:scale-105"
          fill="none"
        >
          {/* Cap */}
          <rect x="70" y="28" width="40" height="28" stroke="#D4AF37" strokeWidth="1.5" fill="#181818" />
          <rect x="78" y="56" width="24" height="12" stroke="#C5A880" strokeWidth="1.2" fill="#121212" />
          {/* Crystal Bottle */}
          <rect x="44" y="68" width="92" height="132" stroke="#C5A880" strokeWidth="1.5" fill="#0B0B0B" />
          {/* Amber Liquid */}
          <rect x="50" y="96" width="80" height="98" fill="url(#perfumeGlow)" opacity="0.8" />
          {/* Label */}
          <rect x="58" y="108" width="64" height="58" stroke="#D4AF37" strokeOpacity="0.55" strokeWidth="1" fill="#080808" />
          <line x1="70" y1="126" x2="110" y2="126" stroke="#D4AF37" strokeWidth="1" />
          <line x1="76" y1="138" x2="104" y2="138" stroke="#C5A880" strokeOpacity="0.6" strokeWidth="1" />
          <line x1="68" y1="150" x2="112" y2="150" stroke="#C5A880" strokeOpacity="0.4" strokeWidth="1" />
          <defs>
            <linearGradient id="perfumeGlow" x1="90" y1="96" x2="90" y2="194" gradientUnits="userSpaceOnUse">
              <stop stopColor="#D4AF37" stopOpacity="0.35" />
              <stop offset="1" stopColor="#92400E" stopOpacity="0.6" />
            </linearGradient>
          </defs>
        </svg>
      )}

      {productType === "OUD_BAKHOOR" && (
        <svg
          viewBox="0 0 180 240"
          className="relative z-10 h-3/5 w-3/5 transition-transform duration-700 ease-out group-hover:scale-105"
          fill="none"
        >
          {/* Wisps of Oud Smoke */}
          <path
            d="M84 95 C72 72, 102 60, 86 38"
            stroke="#C5A880"
            strokeOpacity="0.5"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
          <path
            d="M102 102 C116 80, 88 64, 106 44"
            stroke="#D4AF37"
            strokeOpacity="0.4"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          {/* Sculpted Agarwood Chips */}
          <path
            d="M42 152 L74 114 L120 120 L142 154 L104 176 L56 172 Z"
            fill="#1D140E"
            stroke="#C5A880"
            strokeWidth="1.4"
          />
          <path
            d="M66 128 L108 134 L126 156 L84 166 Z"
            fill="#3B2314"
            stroke="#D4AF37"
            strokeOpacity="0.45"
            strokeWidth="1"
          />
          <ellipse cx="90" cy="190" rx="52" ry="8" fill="#050505" stroke="#9B7C56" strokeOpacity="0.3" />
        </svg>
      )}

      {productType === "CHARCOAL" && (
        <svg
          viewBox="0 0 180 240"
          className="relative z-10 h-3/5 w-3/5 transition-transform duration-700 ease-out group-hover:scale-105"
          fill="none"
        >
          {/* Subtle Ember Glow */}
          <circle cx="90" cy="128" r="54" fill="url(#emberCore)" />
          {/* Hexagonal Charcoal Briquette */}
          <polygon
            points="90,74 134,100 134,152 90,178 46,152 46,100"
            fill="#151515"
            stroke="#C5A880"
            strokeWidth="1.4"
          />
          <polygon
            points="90,90 118,107 118,145 90,162 62,145 62,107"
            fill="#1E1815"
            stroke="#EA580C"
            strokeOpacity="0.5"
            strokeWidth="1"
          />
          {/* Glowing Ember Veins */}
          <path d="M74 118 L90 126 L106 118" stroke="#F97316" strokeWidth="1.5" strokeOpacity="0.8" />
          <path d="M90 126 L90 144" stroke="#F59E0B" strokeWidth="1.4" strokeOpacity="0.7" />
          <defs>
            <radialGradient id="emberCore" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#EA580C" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#080808" stopOpacity="0" />
            </radialGradient>
          </defs>
        </svg>
      )}

      {productType === "ACCESSORY" && (
        <svg
          viewBox="0 0 180 240"
          className="relative z-10 h-3/5 w-3/5 transition-transform duration-700 ease-out group-hover:scale-105"
          fill="none"
        >
          {/* Smoke Line */}
          <path
            d="M90 66 C78 48, 102 36, 90 22"
            stroke="#D4AF37"
            strokeOpacity="0.45"
            strokeWidth="1.2"
          />
          {/* Architectural Brass Mabkhara */}
          <polygon points="56,74 124,74 112,114 68,114" fill="#1A150E" stroke="#D4AF37" strokeWidth="1.5" />
          <rect x="76" y="114" width="28" height="36" fill="#14110B" stroke="#C5A880" strokeWidth="1.3" />
          <polygon points="62,150 118,150 132,184 48,184" fill="#1A150E" stroke="#D4AF37" strokeWidth="1.5" />
          <line x1="66" y1="90" x2="114" y2="90" stroke="#D4AF37" strokeOpacity="0.5" strokeWidth="1" />
          <line x1="72" y1="102" x2="108" y2="102" stroke="#D4AF37" strokeOpacity="0.4" strokeWidth="1" />
        </svg>
      )}

      <span className="absolute bottom-3 left-3 text-[10px] font-sans uppercase tracking-[0.22em] text-gold-500/70">
        {productType.replace("_", " ")}
      </span>
    </div>
  );
}

