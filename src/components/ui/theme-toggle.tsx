import * as React from "react";
import { Sun, Moon } from "lucide-react";
import { useUiStore } from "@/stores";
import { cn } from "@/lib/utils";

interface ThemeToggleProps {
  className?: string;
  compact?: boolean;
}

export function ThemeToggle({ className, compact = false }: ThemeToggleProps) {
  const { theme, setTheme } = useUiStore();
  const isDark = theme === "dark";

  const toggleTheme = () => {
    const nextTheme = isDark ? "light" : "dark";
    setTheme(nextTheme);
  };

  // Sync class on documentElement
  React.useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add("dark");
      root.classList.remove("light");
      root.setAttribute("data-theme", "dark");
    } else {
      root.classList.remove("dark");
      root.classList.add("light");
      root.setAttribute("data-theme", "light");
    }
  }, [isDark]);

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "Switch to Day Mode (Light Theme)" : "Switch to Night Mode (Dark Theme)"}
      title={isDark ? "Switch to Day Mode (☀️)" : "Switch to Night Mode (🌙)"}
      className={cn(
        "group relative flex items-center justify-between rounded-full p-1 transition-all duration-300 ease-out",
        "liquid-glass shadow-inner hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
        compact ? "h-8 w-16" : "h-9 w-20 px-1.5",
        className
      )}
    >
      {/* Background Icons */}
      <div className="flex w-full items-center justify-between px-1 text-muted-foreground pointer-events-none">
        <Sun
          className={cn(
            "h-3.5 w-3.5 transition-all duration-300",
            !isDark ? "text-amber-500 opacity-100 scale-110" : "opacity-40 scale-90"
          )}
        />
        <Moon
          className={cn(
            "h-3.5 w-3.5 transition-all duration-300",
            isDark ? "text-blue-400 opacity-100 scale-110" : "opacity-40 scale-90"
          )}
        />
      </div>

      {/* Sliding Glass Thumb */}
      <span
        className={cn(
          "absolute top-1 flex items-center justify-center rounded-full shadow-md transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
          compact ? "h-6 w-6" : "h-7 w-7",
          isDark
            ? "left-[calc(100%-1.75rem)] bg-gradient-to-br from-indigo-500 to-blue-600 text-white shadow-blue-500/30 ring-1 ring-white/20"
            : "left-1 bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-orange-500/30 ring-1 ring-white/40",
          compact && (isDark ? "left-[calc(100%-1.65rem)]" : "left-0.5")
        )}
      >
        {isDark ? (
          <Moon className={cn("transition-transform duration-300 group-hover:rotate-12", compact ? "h-3 w-3" : "h-3.5 w-3.5")} />
        ) : (
          <Sun className={cn("transition-transform duration-300 group-hover:rotate-45", compact ? "h-3 w-3" : "h-3.5 w-3.5")} />
        )}
      </span>
    </button>
  );
}
