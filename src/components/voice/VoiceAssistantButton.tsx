/**
 * src/components/voice/VoiceAssistantButton.tsx
 *
 * Dedicated Voice Assistant Button for the RAKSHAK-X Top Navigation Bar.
 * Features luxury Whiskey Sour Golden Glass styling, lightning-slide animation,
 * and live listening state visualization.
 */

import * as React from "react";
import { Mic, MicOff, Radio, Volume2 } from "lucide-react";
import { useVoiceStore } from "@/stores/voiceStore";

export interface VoiceAssistantButtonProps {
  className?: string;
  compact?: boolean;
}

export function VoiceAssistantButton({
  className = "",
  compact = false,
}: VoiceAssistantButtonProps) {
  const { isPanelOpen, status, togglePanel, startListening } = useVoiceStore();

  const isListening = status === "listening";
  const isProcessing = status === "processing";
  const isResponding = status === "responding";

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    togglePanel();
  };

  return (
    <button
      id="top-nav-voice-assistant-btn"
      type="button"
      onClick={handleClick}
      aria-label="Open Rakshak-X Voice Assistant"
      aria-expanded={isPanelOpen}
      title="Voice Assistant • Voice Commands & Real-Time Intelligence"
      className={`group relative flex h-9 items-center gap-1.5 sm:gap-2 rounded-xl border px-2.5 sm:px-3 text-xs font-black transition-all duration-200 cursor-pointer select-none active:scale-95 shrink-0 overflow-hidden shadow-xs ${
        isListening
          ? "border-black bg-gradient-to-r from-[#D39858] via-[#E8C89D] to-[#BA7B36] text-black shadow-md"
          : isPanelOpen
          ? "border-black bg-black text-[#E8C89D] shadow-sm"
          : "border-black/30 bg-gradient-to-b from-[#E8C89D] via-[#D39858] to-[#BA7B36] text-black hover:brightness-105"
      } ${className}`}
      style={{ fontFamily: "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif" }}
    >
      {/* 1. Lightning Sweep / Slide Overlay */}
      <span
        className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/40 to-transparent skew-x-[-25deg] transition-transform duration-700 group-hover:translate-x-[250%]"
        aria-hidden="true"
      />

      {/* 2. Active Listening Orbit Glow */}
      {isListening && (
        <span className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#BA7B36] via-white/30 to-[#D39858] opacity-40 animate-pulse pointer-events-none" />
      )}

      {/* 3. Icon (Microphone or Voice Wave with Status Ping) */}
      <div className="relative flex h-5 w-5 shrink-0 items-center justify-center">
        {isListening ? (
          <span className="relative flex h-4 w-4 items-center justify-center">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-800 opacity-75" />
            <Mic className="relative h-4 w-4 text-black stroke-[2.6]" />
          </span>
        ) : isProcessing ? (
          <Radio className="h-4 w-4 text-black animate-spin stroke-[2.4]" />
        ) : isResponding ? (
          <Volume2 className="h-4 w-4 text-black animate-pulse stroke-[2.4]" />
        ) : (
          <Mic className="h-4 w-4 text-black stroke-[2.2] transition-transform duration-200 group-hover:scale-110" />
        )}
      </div>

      {/* 4. Text Label (Responsive: hidden on very small mobile, visible on tablet/desktop) */}
      <span className="hidden lg:inline text-xs font-black uppercase tracking-wider whitespace-nowrap">
        {isListening ? "LISTENING..." : isProcessing ? "PARSING..." : "VOICE"}
      </span>

      {/* 5. Status indicator dot */}
      <span
        className={`h-1.5 w-1.5 rounded-full shrink-0 ${
          isListening
            ? "bg-emerald-800 animate-ping"
            : isProcessing
            ? "bg-amber-800 animate-pulse"
            : isResponding
            ? "bg-blue-800"
            : "bg-black/40"
        }`}
        aria-hidden="true"
      />
    </button>
  );
}
