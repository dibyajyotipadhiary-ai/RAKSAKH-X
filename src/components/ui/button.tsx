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
        // ── Gold Metallic Primary ──
        default:
          "bg-gradient-to-r from-[#FFF5E6] via-[#FFE8CC] to-[#F5D2A0] text-black font-black border border-black/30 shadow-[0_4px_12px_rgba(133,67,30,0.2),inset_0_1px_1.5px_rgba(255,255,255,0.85)] hover:from-[#FFFFFF] hover:to-[#FFE2BE] hover:border-black/50 hover:-translate-y-0.5 active:translate-y-0.5",
        destructive:
          "bg-severity-critical/90 hover:bg-severity-critical text-white shadow-md shadow-severity-critical/25 border-t-white/30 hover:-translate-y-0.5 active:translate-y-0",
        success:
          "bg-severity-low/90 hover:bg-severity-low text-white shadow-md shadow-severity-low/25 border-t-white/30 hover:-translate-y-0.5 active:translate-y-0",
        // ── Outlined Gold Glass ──
        outline:
          "liquid-glass text-black font-bold border border-black/25 hover:border-black/50 hover:bg-black/5 hover:-translate-y-0.5 active:translate-y-0 shadow-sm",
        "outline-primary":
          "border border-black/40 bg-black text-[#E8C89A] hover:bg-black/90 hover:border-black/60 hover:-translate-y-0.5 active:translate-y-0 shadow-md font-black",
        // ── Ghost ──
        ghost:
          "bg-transparent text-black font-bold hover:bg-black/10 hover:text-black",
        "ghost-destructive":
          "bg-transparent text-severity-critical hover:bg-severity-critical-bg",
        // ── Secondary Glass ──
        secondary:
          "liquid-glass-subtle text-black font-bold border border-black/20 hover:bg-black/5 hover:border-black/40 hover:-translate-y-0.5 active:translate-y-0",
        // ── Link ──
        link:
          "text-black font-bold underline-offset-4 hover:underline p-0 h-auto",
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

