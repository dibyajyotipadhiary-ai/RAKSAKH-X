import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  // Base — shared across all variants
  [
    "inline-flex items-center justify-center gap-2 whitespace-nowrap",
    "text-xs sm:text-sm font-semibold leading-none",
    "rounded-xl border border-transparent",
    "transition-all duration-200 cubic-bezier(0.16, 1, 0.3, 1)",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background",
    "disabled:pointer-events-none disabled:opacity-40",
    "select-none active:scale-[0.97]",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0",
  ],
  {
    variants: {
      variant: {
        // ── Neomorphic Honey Garlic Primary ──
        default:
          "bg-gradient-to-b from-[#9A5025] to-[#85431E] hover:from-[#A85829] hover:to-[#914921] text-white border border-[#D39858]/45 shadow-[0_6px_16px_rgba(0,0,0,0.6),inset_0_1px_1px_rgba(211,152,88,0.4)] hover:shadow-[0_8px_20px_rgba(0,0,0,0.7),0_0_12px_rgba(211,152,88,0.3)] hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-[inset_0_3px_6px_rgba(0,0,0,0.7)]",
        destructive:
          "bg-severity-critical/90 hover:bg-severity-critical text-white shadow-md shadow-severity-critical/25 border-t-white/30 hover:-translate-y-0.5 active:translate-y-0",
        success:
          "bg-severity-low/90 hover:bg-severity-low text-white shadow-md shadow-severity-low/25 border-t-white/30 hover:-translate-y-0.5 active:translate-y-0",
        // ── Outlined Neomorphic Glass ──
        outline:
          "liquid-glass text-foreground hover:border-[#D39858]/60 hover:bg-[#85431E]/20 hover:-translate-y-0.5 active:translate-y-0 shadow-sm",
        "outline-primary":
          "liquid-glass border-[#D39858]/40 bg-[#85431E]/25 text-[#D39858] hover:bg-[#85431E]/40 hover:border-[#D39858]/70 hover:-translate-y-0.5 active:translate-y-0",
        // ── Ghost ──
        ghost:
          "bg-transparent text-foreground hover:bg-[#85431E]/20 hover:text-[#D39858]",
        "ghost-destructive":
          "bg-transparent text-severity-critical hover:bg-severity-critical-bg",
        // ── Secondary Glass ──
        secondary:
          "liquid-glass-subtle text-foreground hover:bg-[#85431E]/30 hover:border-[#D39858]/50 hover:-translate-y-0.5 active:translate-y-0",
        // ── Link ──
        link:
          "text-[#D39858] underline-offset-4 hover:underline p-0 h-auto",
      },
      size: {
        xs:    "h-7  px-2.5 text-xs gap-1   rounded-lg [&_svg]:size-3",
        sm:    "h-8  px-3   text-xs gap-1.5 rounded-lg [&_svg]:size-3.5",
        default:"h-9 px-4   text-xs sm:text-sm gap-2 rounded-xl [&_svg]:size-4",
        lg:    "h-11 px-6   text-sm sm:text-base gap-2 rounded-2xl [&_svg]:size-4",
        xl:    "h-13 px-8   text-base gap-2.5 rounded-2xl [&_svg]:size-5",
        icon:  "h-9  w-9    rounded-xl [&_svg]:size-4",
        "icon-sm": "h-7 w-7 rounded-lg [&_svg]:size-3.5",
        "icon-lg": "h-11 w-11 rounded-2xl [&_svg]:size-5",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  loading?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, loading, children, disabled, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        disabled={disabled ?? loading}
        aria-disabled={disabled ?? loading}
        aria-busy={loading}
        {...props}
      >
        {loading ? (
          <>
            <span
              className="h-3.5 w-3.5 rounded-full border-2 border-current border-t-transparent animate-spin"
              aria-hidden="true"
            />
            {children}
          </>
        ) : (
          children
        )}
      </Comp>
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };

