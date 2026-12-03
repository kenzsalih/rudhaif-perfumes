import type { ProductNote } from "@/types/domain";

interface OlfactoryPyramidProps {
  notes: ProductNote[];
}

const TIERS = [
  { key: "TOP" as const, label: "Top Notes", subtitle: "First Impression" },
  { key: "HEART" as const, label: "Heart Notes", subtitle: "Signature Core" },
  { key: "BASE" as const, label: "Base Notes", subtitle: "Lasting Sillage" },
];

export function OlfactoryPyramid({ notes }: OlfactoryPyramidProps) {
  if (notes.length === 0) return null;

  const ariaSummary = TIERS.map((tier) => {
    const items = notes.filter((n) => n.tier === tier.key).map((n) => n.name);
    return items.length > 0 ? `${tier.label}: ${items.join(", ")}` : null;
  })
    .filter(Boolean)
    .join("; ");

  return (
    <section
      aria-label={`Fragrance note pyramid: ${ariaSummary}`}
      className="border border-noir-800 bg-noir-900/70 p-6"
    >
      <div className="mb-5 flex items-baseline justify-between border-b border-noir-800 pb-3">
        <h2 className="font-serif text-xl tracking-wide text-alabaster-50">
          Olfactory Pyramid
        </h2>
        <span className="text-[11px] uppercase tracking-[0.2em] text-gold-500">
          Scent Architecture
        </span>
      </div>

      <div className="space-y-4">
        {TIERS.map((tier) => {
          const tierNotes = notes.filter((n) => n.tier === tier.key);
          if (tierNotes.length === 0) return null;

          return (
            <div
              key={tier.key}
              className="grid gap-2 border-b border-noir-800/70 pb-4 last:border-b-0 last:pb-0 sm:grid-cols-[140px_1fr] sm:items-center"
            >
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.18em] text-gold-400">
                  {tier.label}
                </p>
                <p className="text-[11px] text-neutral-400">{tier.subtitle}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {tierNotes.map((note) => (
                  <span
                    key={`${tier.key}-${note.name}`}
                    className={
                      tier.key === "BASE"
                        ? "border border-amber-muted/60 bg-amber-muted/15 px-3 py-1.5 text-xs text-alabaster-50"
                        : tier.key === "HEART"
                        ? "border border-gold-500/40 bg-gold-500/10 px-3 py-1.5 text-xs text-alabaster-50"
                        : "border border-noir-800 bg-noir-950 px-3 py-1.5 text-xs text-neutral-200"
                    }
                  >
                    {note.name}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

