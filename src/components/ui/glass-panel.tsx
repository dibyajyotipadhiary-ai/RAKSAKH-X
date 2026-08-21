import * as React from "react";
import { cn } from "@/lib/utils";

export interface GlassPanelProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "subtle" | "elevated" | "interactive" | "accent";
  glow?: "none" | "primary" | "critical" | "high" | "success";
  inset?: boolean;
}

export const GlassPanel = React.forwardRef<HTMLDivElement, GlassPanelProps>(
  ({ className, variant = "default", glow = "none", inset = false, children, ...props }, ref) => {
    const variantClasses = {
      default: "liquid-glass rounded-2xl",
      subtle: "liquid-glass-subtle rounded-xl",
      elevated: "liquid-glass-elevated rounded-3xl",
      interactive: "liquid-glass liquid-glass-interactive rounded-2xl cursor-pointer",
      accent: "liquid-glass rounded-2xl border-primary/30 shadow-primary/10",
    }[variant];

    const glowClasses = {
      none: "",
      primary: "shadow-[0_0_28px_-6px_hsl(28_95%_55%_/_0.25)] border-primary/40",
      critical: "shadow-[0_0_32px_-6px_hsl(0_85%_58%_/_0.3)] border-severity-critical/50",
      high: "shadow-[0_0_28px_-6px_hsl(22_95%_56%_/_0.25)] border-severity-high/40",
      success: "shadow-[0_0_28px_-6px_hsl(142_55%_48%_/_0.25)] border-severity-low/40",
    }[glow];

    return (
      <div
        ref={ref}
        className={cn(
          variantClasses,
          glowClasses,
          inset && "card-inset",
          "relative overflow-hidden text-card-foreground",
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);
GlassPanel.displayName = "GlassPanel";
