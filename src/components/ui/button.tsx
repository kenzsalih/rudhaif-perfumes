import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-none text-xs font-medium uppercase tracking-[0.15em] transition-all duration-300 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-gold-400 disabled:pointer-events-none disabled:opacity-40 cursor-pointer",
  {
    variants: {
      variant: {
        primary:
          "bg-gold-500 text-noir-950 hover:bg-gold-400 hover:scale-[1.01] shadow-[0_0_24px_rgba(197,168,128,0.15)]",
        outline:
          "border border-gold-500/40 bg-transparent text-gold-400 hover:border-gold-400 hover:bg-gold-500/10",
        ghost:
          "bg-transparent text-alabaster-100 hover:bg-noir-800/80 hover:text-gold-400",
        noir:
          "border border-noir-800 bg-noir-900 text-alabaster-50 hover:border-gold-500/60 hover:text-gold-400",
      },
      size: {
        default: "h-12 px-8 min-w-[160px]",
        sm: "h-11 px-5 min-w-[110px]",
        icon: "h-11 w-11 min-w-[44px]",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
);
Button.displayName = "Button";

