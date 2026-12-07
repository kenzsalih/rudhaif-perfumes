import Link from "next/link";
import { ArrowLeft } from "lucide-react";

interface PolicyLayoutProps {
  eyebrow: string;
  title: string;
  lastUpdated: string;
  children: React.ReactNode;
}

export function PolicyLayout({
  eyebrow,
  title,
  lastUpdated,
  children,
}: PolicyLayoutProps) {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <Link
        href="/"
        className="mb-8 inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-neutral-400 transition-colors hover:text-gold-400"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Storefront
      </Link>

      <header className="border-b border-noir-800 pb-6">
        <p className="text-xs uppercase tracking-[0.24em] text-gold-500">
          {eyebrow}
        </p>
        <h1 className="mt-2 font-serif text-4xl text-alabaster-50 sm:text-5xl">
          {title}
        </h1>
        <p className="mt-3 text-xs uppercase tracking-[0.16em] text-neutral-400">
          Last Updated: {lastUpdated}
        </p>
      </header>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-neutral-300 sm:text-base [&_h2]:mt-8 [&_h2]:font-serif [&_h2]:text-2xl [&_h2]:text-alabaster-50 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">
        {children}
      </div>
    </div>
  );
}

