import * as React from "react";
import { Search, X, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SearchBarProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange"> {
  value: string;
  onChange: (value: string) => void;
  onClear?: () => void;
  isLoading?: boolean;
  /** Additional right-side element (e.g. keyboard shortcut hint) */
  rightElement?: React.ReactNode;
  containerClassName?: string;
}

const SearchBar = React.forwardRef<HTMLInputElement, SearchBarProps>(
  ({
    value, onChange, onClear, isLoading,
    placeholder = "Search…",
    rightElement,
    className, containerClassName,
    id,
    ...props
  }, ref) => {
    const inputId = id ?? "search-bar";

    function handleClear() {
      onChange("");
      onClear?.();
    }

    return (
      <div className={cn("relative flex items-center", containerClassName)}>
        {/* Search icon / spinner */}
        <span className="pointer-events-none absolute left-3 flex h-4 w-4 items-center justify-center text-[#451A03]" aria-hidden="true">
          {isLoading
            ? <Loader2 className="h-4 w-4 animate-spin text-[#85431E]" />
            : <Search className="h-4 w-4 text-[#451A03]" />
          }
        </span>

        <input
          ref={ref}
          id={inputId}
          type="search"
          role="searchbox"
          aria-label={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={cn(
            "h-9 w-full rounded-xl",
            "bg-gradient-to-r from-[#FFF4E5] via-[#E8B478] to-[#D39858]",
            "border border-[#85431E]/60",
            "pl-9 pr-4 text-sm font-bold text-[#111111] placeholder:text-[#451A03]/75",
            "shadow-[inset_0_1.5px_3px_rgba(133,67,30,0.25),0_1px_2px_rgba(255,255,255,0.7)]",
            "transition-all duration-150",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#85431E] focus-visible:border-[#85431E]",
            "disabled:cursor-not-allowed disabled:opacity-40",
            (value || rightElement) && "pr-9",
            className,
          )}
          {...props}
        />

        {/* Clear button */}
        {value && (
          <button
            type="button"
            onClick={handleClear}
            aria-label="Clear search"
            className={cn(
              "absolute right-2.5 flex h-5 w-5 items-center justify-center rounded text-[#451A03]",
              "hover:text-black transition-colors",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#85431E]",
              rightElement && "right-8",
            )}
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}

        {/* Right element (e.g. kbd shortcut) */}
        {!value && rightElement && (
          <span className="absolute right-2.5 pointer-events-none">
            {rightElement}
          </span>
        )}
      </div>
    );
  },
);
SearchBar.displayName = "SearchBar";

export { SearchBar };
