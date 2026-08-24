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
          className={`h-9 gap-1.5 sm:gap-2 rounded-xl border border-black/30 bg-gradient-to-b from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] px-2.5 sm:px-3 text-xs font-black text-black transition-all hover:brightness-105 hover:shadow-xs shadow-xs cursor-pointer ${className}`}
          style={{ fontFamily: "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif" }}
          aria-label="Select platform language"
          title="Change language / Select regional dialect"
        >
          <Languages className="h-4 w-4 text-black shrink-0 stroke-[2.2]" aria-hidden="true" />
          <span className="max-w-[90px] truncate font-black text-black uppercase tracking-wider text-xs">
            {compact ? activeLang.code.toUpperCase() : activeLang.nativeName}
          </span>
          <ChevronDown className="h-3.5 w-3.5 text-black/80 shrink-0" aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="max-h-80 w-64 overflow-y-auto rounded-2xl border border-black/25 bg-gradient-to-b from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] p-1.5 shadow-2xl text-black backdrop-blur-md"
        style={{ fontFamily: "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif" }}
      >
        <DropdownMenuLabel className="flex items-center justify-between text-[11px] font-black uppercase tracking-wider text-black px-2 py-1.5">
          <span>Select Language</span>
          <span className="text-[10px] font-mono text-black font-bold bg-black/10 px-1.5 py-0.5 rounded border border-black/20">22+ INCLUDED</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator className="bg-black/20" />
        <div className="grid grid-cols-1 gap-0.5 py-1">
          {SUPPORTED_LANGUAGES.map((lang) => {
            const isSelected = currentLanguage === lang.code;
            return (
              <DropdownMenuItem
                key={lang.code}
                onClick={() => setLanguage(lang.code)}
                className={`flex items-center justify-between rounded-xl px-2.5 py-2 text-xs transition-colors cursor-pointer ${
                  isSelected
                    ? "bg-black text-[#E8C89A] font-bold"
                    : "text-black hover:bg-black/10 hover:text-black font-bold"
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="font-bold">{lang.nativeName}</span>
                  <span className="text-[11px] opacity-80">({lang.name})</span>
                </div>
                {isSelected && <Check className="h-3.5 w-3.5 text-[#E8C89A] shrink-0" />}
              </DropdownMenuItem>
            );
          })}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
