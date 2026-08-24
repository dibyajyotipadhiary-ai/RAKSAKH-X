/**
 * src/components/voice/VoiceAssistantModal.tsx
 *
 * Full-featured interactive Voice Assistant Modal and Control Panel.
 * Connects speech recognition, text-to-speech, real application APIs,
 * navigation, and emergency actions in luxury Whisky Sour Golden Glass styling.
 */

import * as React from "react";
import { useNavigate } from "react-router-dom";
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  X,
  Radio,
  ExternalLink,
  Sparkles,
  RefreshCw,
  HelpCircle,
  Shield,
  Zap,
  ArrowRight,
  Trash2,
  MessageSquare,
} from "lucide-react";
import { useVoiceStore } from "@/stores/voiceStore";
import { useUiStore, useAlertsStore } from "@/stores";
import { useUserLocation } from "@/hooks/useUserLocation";
import { VoiceWaveformVisualizer } from "./VoiceWaveformVisualizer";
import type { ExecutionContext } from "@/services/voice";

const SUGGESTED_VOICE_COMMANDS = [
  "What is the current weather?",
  "Where am I?",
  "Find the nearest police station.",
  "Find the nearest hospital.",
  "Show active alerts.",
  "Open live map.",
  "Open incident history.",
  "Open hazards.",
  "Open analytics.",
  "Enable simple mode.",
  "What is AI?",
  "What is an earthquake?",
  "What should I do during a flood?",
  "Open disaster survival guide.",
];

export function VoiceAssistantModal() {
  const navigate = useNavigate();
  const userLocation = useUserLocation();
  const { simpleMode, setSimpleMode, setEmergencySosOpen, setHelpGuideOpen } = useUiStore();
  const setSearchQuery = useAlertsStore((s) => s.setSearchQuery);

  const {
    isPanelOpen,
    status,
    transcript,
    lastRecognizedText,
    lastResult,
    audioLevel,
    isMuted,
    error,
    history,
    closePanel,
    startListening,
    stopListening,
    toggleMute,
    clearHistory,
    handleVoiceInput,
    processManualCommand,
  } = useVoiceStore();

  const historyEndRef = React.useRef<HTMLDivElement>(null);
  const [manualInputText, setManualInputText] = React.useState("");

  const isListening = status === "listening";
  const isProcessing = status === "processing";
  const isResponding = status === "responding";

  // Build real ExecutionContext connecting to application state
  const executionContext: ExecutionContext = React.useMemo(() => {
    return {
      navigate,
      userCoords: userLocation.coords
        ? { latitude: userLocation.coords.latitude, longitude: userLocation.coords.longitude }
        : null,
      areaInfo: userLocation.areaInfo
        ? {
            locality: userLocation.areaInfo.locality,
            district: userLocation.areaInfo.district,
            state: userLocation.areaInfo.state,
          }
        : null,
      simpleMode,
      setSimpleMode,
      setEmergencySosOpen,
      setHelpGuideOpen,
      setSearchQuery,
    };
  }, [
    navigate,
    userLocation.coords,
    userLocation.areaInfo,
    simpleMode,
    setSimpleMode,
    setEmergencySosOpen,
    setHelpGuideOpen,
    setSearchQuery,
  ]);

  // Handle final speech recognition triggers
  React.useEffect(() => {
    if (lastRecognizedText && !isProcessing && !isResponding) {
      handleVoiceInput(lastRecognizedText, executionContext);
    }
  }, [lastRecognizedText]);

  // Auto-scroll chat history
  React.useEffect(() => {
    if (historyEndRef.current) {
      historyEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [history, transcript]);

  // Close on Escape key
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isPanelOpen) {
        closePanel();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isPanelOpen, closePanel]);

  if (!isPanelOpen) return null;

  const handleSuggestionClick = (cmdText: string) => {
    processManualCommand(cmdText, executionContext);
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualInputText.trim()) return;
    processManualCommand(manualInputText.trim(), executionContext);
    setManualInputText("");
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="voice-assistant-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-md animate-fade-in"
    >
      <div
        className="luxury-lightning-panel relative flex flex-col w-full max-w-2xl max-h-[90vh] rounded-[2rem] border-2 border-black/35 bg-gradient-to-b from-[#E8C89D] via-[#D39858] to-[#BA7B36] p-4 sm:p-6 shadow-[0_25px_60px_rgba(0,0,0,0.5),inset_0_1px_2px_rgba(255,255,255,0.7)] text-black overflow-hidden"
        style={{ fontFamily: "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif" }}
      >
        {/* Specular highlight border overlay */}
        <div className="pointer-events-none absolute inset-0 rounded-[2rem] border border-white/40 opacity-70" />

        {/* =========================================================================
            HEADER: Brand Title, Status Badge, Mute Toggle & Close Button
           ========================================================================= */}
        <div className="relative z-10 flex items-center justify-between border-b border-black/25 pb-3.5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-black text-[#E8C89D] shadow-md border border-black/30">
              <Sparkles className="h-5 w-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black uppercase tracking-widest text-black/75">
                  NATIONAL EMERGENCY VOICE COMMAND
                </span>
                <span className="h-1.5 w-1.5 rounded-full bg-black/40" />
                <span className="text-[10px] font-bold text-black/80 font-mono">NEOC TELEMETRY</span>
              </div>
              <h2
                id="voice-assistant-title"
                className="text-lg sm:text-xl font-black uppercase tracking-tight text-black"
              >
                VOICE ASSISTANT & COMMAND DESK
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {/* Audio Mute/Unmute toggle */}
            <button
              type="button"
              onClick={toggleMute}
              title={isMuted ? "Unmute Voice Responses" : "Mute Voice Responses"}
              aria-label={isMuted ? "Unmute Spoken Responses" : "Mute Spoken Responses"}
              className="p-2 rounded-xl border border-black/25 bg-black/10 hover:bg-black/20 text-black transition-all cursor-pointer shadow-xs active:scale-95"
            >
              {isMuted ? <VolumeX className="h-4 w-4 text-black" /> : <Volume2 className="h-4 w-4 text-black" />}
            </button>

            {/* Close button */}
            <button
              type="button"
              onClick={closePanel}
              title="Close Voice Assistant"
              aria-label="Close Voice Assistant"
              className="p-2 rounded-xl border border-black/25 bg-black/10 hover:bg-black/20 text-black transition-all cursor-pointer shadow-xs active:scale-95"
            >
              <X className="h-4 w-4 text-black" />
            </button>
          </div>
        </div>

        {/* =========================================================================
            MIDDLE BODY: Waveform, Live Speech Capture, History, Suggestions
           ========================================================================= */}
        <div className="relative z-10 flex-1 overflow-y-auto my-3 space-y-3.5 pr-1 max-h-[58vh]">
          {/* 1. Live Waveform Visualizer */}
          <div className="rounded-2xl border border-black/25 bg-black/10 p-2 shadow-inner">
            <VoiceWaveformVisualizer status={status} audioLevel={audioLevel} />

            {/* Active Speech Recognition Transcript Preview */}
            {transcript && (
              <div className="mt-2 p-2.5 rounded-xl border border-black/20 bg-black/15 text-center animate-fade-in">
                <span className="text-[10px] font-black uppercase tracking-wider text-black/70 block font-mono">
                  HEARING:
                </span>
                <p className="text-sm font-black text-black italic">"{transcript}"</p>
              </div>
            )}

            {/* Error banner if any */}
            {error && (
              <div className="mt-2 p-2.5 rounded-xl border border-red-800/40 bg-red-800/15 text-center text-xs font-bold text-red-950 animate-fade-in">
                ⚠️ {error}
              </div>
            )}
          </div>

          {/* 2. Interactive Voice Session History */}
          <div className="space-y-2">
            <div className="flex items-center justify-between px-1">
              <span className="text-[11px] font-black uppercase tracking-wider text-black/80 flex items-center gap-1.5">
                <MessageSquare className="h-3.5 w-3.5 text-black" />
                SESSION DIALOGUE
              </span>
              {history.length > 1 && (
                <button
                  type="button"
                  onClick={clearHistory}
                  className="text-[10px] font-black text-black/75 hover:text-black flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="h-3 w-3" /> Clear History
                </button>
              )}
            </div>

            <div className="space-y-2 rounded-2xl border border-black/25 bg-black/10 p-3 max-h-[160px] overflow-y-auto shadow-inner">
              {history.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col rounded-xl p-2.5 text-xs shadow-2xs ${
                    msg.role === "user"
                      ? "ml-6 border border-black/25 bg-black/15 text-black font-bold"
                      : "mr-6 border border-black/25 bg-gradient-to-b from-[#E8C89D]/60 via-[#D39858]/60 to-[#BA7B36]/60 text-black"
                  }`}
                >
                  <div className="flex items-center justify-between text-[9.5px] font-black uppercase font-mono text-black/75 mb-1">
                    <span>{msg.role === "user" ? "YOU" : "RAKSHAK-X ASSISTANT"}</span>
                    <span>
                      {msg.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </span>
                  </div>
                  <p className="leading-relaxed font-bold">{msg.text}</p>

                  {/* Optional Action Button embedded in Assistant Response */}
                  {msg.actionButton && (
                    <div className="mt-2 pt-1.5 border-t border-black/20 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          if (msg.actionButton?.targetRoute) {
                            navigate(msg.actionButton.targetRoute);
                            closePanel();
                          }
                        }}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-black/35 bg-black text-[#E8C89D] px-2.5 py-1 text-[10px] font-black hover:bg-black/90 active:scale-95 transition-all cursor-pointer shadow-xs"
                      >
                        <span>{msg.actionButton.label}</span>
                        <ExternalLink className="h-3 w-3" />
                      </button>
                    </div>
                  )}
                </div>
              ))}
              <div ref={historyEndRef} />
            </div>
          </div>

          {/* 3. Quick Suggestion Command Chips */}
          <div className="space-y-1.5">
            <span className="text-[11px] font-black uppercase tracking-wider text-black/80 block px-1">
              TRY SAYING OR TAP BELOW:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {SUGGESTED_VOICE_COMMANDS.map((cmd) => (
                <button
                  key={cmd}
                  type="button"
                  onClick={() => handleSuggestionClick(cmd)}
                  className="rounded-xl border border-black/25 bg-black/10 hover:bg-black/20 px-2.5 py-1 text-[11px] font-black text-black transition-all cursor-pointer shadow-2xs hover:scale-[1.02] active:scale-95"
                >
                  • {cmd}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* =========================================================================
            FOOTER CONTROLS: Large Push-to-Talk Microphone + Manual Text Fallback
           ========================================================================= */}
        <div className="relative z-10 pt-3 border-t border-black/25 flex flex-col sm:flex-row items-center justify-between gap-3">
          {/* Main Push/Tap to Talk Microphone Button */}
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={isListening ? stopListening : startListening}
              className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-2 rounded-2xl border-2 px-5 py-2.5 text-xs font-black shadow-md transition-all cursor-pointer active:scale-95 ${
                isListening
                  ? "border-red-900 bg-red-700 text-white animate-pulse"
                  : "border-black/40 bg-black text-[#E8C89D] hover:bg-black/90"
              }`}
            >
              {isListening ? (
                <>
                  <MicOff className="h-4 w-4 stroke-[2.5]" />
                  <span>STOP LISTENING</span>
                </>
              ) : (
                <>
                  <Mic className="h-4 w-4 stroke-[2.5]" />
                  <span>TAP TO SPEAK NOW</span>
                </>
              )}
            </button>
          </div>

          {/* Quick text input fallback */}
          <form
            onSubmit={handleManualSubmit}
            className="flex items-center gap-1.5 w-full sm:w-72"
          >
            <input
              type="text"
              value={manualInputText}
              onChange={(e) => setManualInputText(e.target.value)}
              placeholder="Or type a command..."
              className="flex-1 rounded-xl border border-black/30 bg-black/10 px-3 py-1.5 text-xs font-bold text-black placeholder:text-black/60 focus:outline-none focus:ring-1 focus:ring-black shadow-inner"
            />
            <button
              type="submit"
              disabled={!manualInputText.trim()}
              className="p-1.5 px-2.5 rounded-xl border border-black/30 bg-gradient-to-b from-[#E8C89D] via-[#D39858] to-[#BA7B36] text-xs font-black text-black hover:brightness-105 active:scale-95 disabled:opacity-50 cursor-pointer shadow-xs"
            >
              <ArrowRight className="h-3.5 w-3.5 stroke-[2.5]" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
