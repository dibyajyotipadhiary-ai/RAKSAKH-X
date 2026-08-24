/**
 * src/components/voice/VoiceWaveformVisualizer.tsx
 *
 * Real-time audio waveform visualizer for the RAKSHAK-X Voice Assistant.
 * Uses reactive audio volume levels and CSS transforms in Whisky Sour Amber styling.
 */

import * as React from "react";
import type { VoiceStatus } from "@/services/voice";

interface VoiceWaveformVisualizerProps {
  status: VoiceStatus;
  audioLevel: number; // 0 to 100
  className?: string;
}

export function VoiceWaveformVisualizer({
  status,
  audioLevel = 0,
  className = "",
}: VoiceWaveformVisualizerProps) {
  const isListening = status === "listening";
  const isProcessing = status === "processing";
  const isResponding = status === "responding";

  // Generate 16 distinct frequency bars
  const bars = React.useMemo(() => {
    return Array.from({ length: 16 }).map((_, i) => {
      // Natural bell curve multiplier for center bars
      const centerFactor = 1 - Math.abs(i - 7.5) / 8;
      return { id: i, factor: Math.max(0.25, centerFactor) };
    });
  }, []);

  return (
    <div className={`flex flex-col items-center justify-center p-3 sm:p-4 ${className}`}>
      {/* Waveform Bar Spectrum Container */}
      <div className="flex h-14 w-full max-w-[280px] items-center justify-center gap-1.5 sm:gap-2 px-3 py-2 rounded-2xl border border-black/20 bg-black/10 shadow-inner">
        {bars.map((bar) => {
          let heightPct = 15;

          if (isListening) {
            // Scale height dynamically according to microphone audio level
            const dynamicScale = Math.min(100, Math.max(12, (audioLevel * bar.factor * 1.6) + (Math.sin(Date.now() / 200 + bar.id) * 10)));
            heightPct = dynamicScale;
          } else if (isProcessing) {
            // Elegant scanning ripple wave
            const wave = (Math.sin((Date.now() / 150) + bar.id * 0.5) + 1) * 40 + 20;
            heightPct = wave;
          } else if (isResponding) {
            // Gentle rhythmic speaking pulse
            const pulse = (Math.sin((Date.now() / 120) + bar.id * 0.8) + 1) * 35 + 25;
            heightPct = pulse;
          }

          return (
            <div
              key={bar.id}
              className="w-1.5 sm:w-2 rounded-full transition-all duration-75 ease-out"
              style={{
                height: `${heightPct}%`,
                background: isListening
                  ? "linear-gradient(to top, #BA7B36, #D39858, #E8C89D)"
                  : isProcessing
                  ? "linear-gradient(to top, #35160A, #BA7B36, #D39858)"
                  : isResponding
                  ? "linear-gradient(to top, #064e3b, #10b981, #6ee7b7)"
                  : "rgba(0, 0, 0, 0.25)",
                boxShadow: isListening
                  ? "0 0 8px rgba(211, 152, 88, 0.45)"
                  : "none",
              }}
            />
          );
        })}
      </div>

      {/* Live Status Description Badge */}
      <div className="mt-2.5 flex items-center gap-2">
        <span className="relative flex h-2 w-2">
          {isListening && (
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-700 opacity-75" />
          )}
          <span
            className={`relative inline-flex rounded-full h-2 w-2 ${
              isListening
                ? "bg-emerald-800"
                : isProcessing
                ? "bg-amber-800 animate-pulse"
                : isResponding
                ? "bg-blue-800"
                : status === "error"
                ? "bg-red-800"
                : "bg-black/50"
            }`}
          />
        </span>
        <span className="text-[11px] font-black uppercase tracking-widest text-black/85 font-mono">
          {isListening
            ? "LISTENING • SPEAK NOW"
            : isProcessing
            ? "PARSING INTENT..."
            : isResponding
            ? "SPEAKING RESPONSE..."
            : status === "error"
            ? "ERROR DETECTED"
            : "READY • TAP MIC TO TALK"}
        </span>
      </div>
    </div>
  );
}
