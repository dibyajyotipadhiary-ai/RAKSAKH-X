import * as React from "react";
import { Languages, ChevronDown, Check } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown";
import { Button } from "@/components/ui/button";
import { useLanguageStore, SUPPORTED_LANGUAGES } from "@/stores/languageStore";

interface LanguageSelectorProps {
  compact?: boolean;
  className?: string;
}

export function LanguageSelector({ compact = false, className = "" }: LanguageSelectorProps) {
  const { currentLanguage, setLanguage } = useLanguageStore();

  const activeLang = SUPPORTED_LANGUAGES.find((l) => l.code === currentLanguage) || SUPPORTED_LANGUAGES[0];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className={`gap-1.5 rounded-xl border-white/20 bg-white/5 text-xs font-bold text-foreground transition-all hover:bg-white/10 hover:border-primary/40 backdrop-blur-md shadow-sm ${className}`}
          aria-label="Select platform language"
          title="Change language / Select regional dialect"
        >
          <Languages className="h-4 w-4 text-primary" aria-hidden="true" />
          <span className="max-w-[100px] truncate font-bold text-slate-100">
            {compact ? activeLang.code.toUpperCase() : activeLang.nativeName}
          </span>
          <ChevronDown className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="max-h-80 w-64 overflow-y-auto rounded-2xl border-white/20 bg-slate-900/95 p-1.5 shadow-2xl backdrop-blur-2xl"
      >
        <DropdownMenuLabel className="flex items-center justify-between text-[11px] font-black uppercase tracking-wider text-slate-400 px-2 py-1.5">
          <span>Select Language</span>
          <span className="text-[10px] font-mono text-emerald-400">22+ INCLUDED</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator className="bg-white/10" />
        <div className="grid grid-cols-1 gap-0.5 py-1">
          {SUPPORTED_LANGUAGES.map((lang) => {
            const isSelected = currentLanguage === lang.code;
            return (
              <DropdownMenuItem
                key={lang.code}
                onClick={() => setLanguage(lang.code)}
                className={`flex items-center justify-between rounded-xl px-2.5 py-2 text-xs transition-colors cursor-pointer ${
                  isSelected
                    ? "bg-emerald-500/20 text-emerald-300 font-bold"
                    : "text-slate-200 hover:bg-white/10 hover:text-white"
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-foreground">{lang.nativeName}</span>
                  <span className="text-[11px] text-muted-foreground">({lang.name})</span>
                </div>
                {isSelected && <Check className="h-3.5 w-3.5 text-emerald-400 shrink-0" />}
              </DropdownMenuItem>
            );
          })}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
