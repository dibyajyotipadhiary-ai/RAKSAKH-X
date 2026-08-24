/**
 * src/stores/voiceStore.ts
 *
 * Global Zustand state store for the RAKSHAK-X Top Nav Voice Assistant.
 */

import { create } from "zustand";
import { devtools } from "zustand/middleware";
import {
  voiceRecognitionService,
  voiceCommandParser,
  voiceResponseService,
  voiceActionService,
  type VoiceStatus,
  type VoiceActionResult,
  type VoiceHistoryItem,
  type ExecutionContext,
} from "@/services/voice";

interface VoiceStoreState {
  isPanelOpen: boolean;
  status: VoiceStatus;
  transcript: string;
  lastRecognizedText: string;
  lastResult: VoiceActionResult | null;
  audioLevel: number;
  isMuted: boolean;
  error: string | null;
  history: VoiceHistoryItem[];

  // Actions
  openPanel: (startListeningNow?: boolean) => void;
  closePanel: () => void;
  togglePanel: () => void;
  startListening: () => void;
  stopListening: () => void;
  toggleMute: () => void;
  clearHistory: () => void;
  handleVoiceInput: (rawText: string, context: ExecutionContext) => Promise<void>;
  processManualCommand: (text: string, context: ExecutionContext) => Promise<void>;
}

export const useVoiceStore = create<VoiceStoreState>()(
  devtools(
    (set, get) => ({
      isPanelOpen: false,
      status: "idle",
      transcript: "",
      lastRecognizedText: "",
      lastResult: null,
      audioLevel: 0,
      isMuted: false,
      error: null,
      history: [
        {
          id: "welcome-msg",
          role: "assistant",
          text: "Hello! I am your RAKSHAK-X Voice Assistant. Ask me about live weather, nearest hospitals, active disaster alerts, or navigation.",
          timestamp: new Date(),
        },
      ],

      openPanel: (startListeningNow = true) => {
        set({ isPanelOpen: true, error: null, transcript: "" }, false, "openPanel");
        if (startListeningNow) {
          get().startListening();
        } else {
          set({ status: "ready" }, false, "statusReady");
        }
      },

      closePanel: () => {
        voiceRecognitionService.abort();
        voiceResponseService.stop();
        set(
          {
            isPanelOpen: false,
            status: "idle",
            transcript: "",
            audioLevel: 0,
          },
          false,
          "closePanel"
        );
      },

      togglePanel: () => {
        if (get().isPanelOpen) {
          get().closePanel();
        } else {
          get().openPanel(true);
        }
      },

      startListening: () => {
        voiceResponseService.stop();
        set({ status: "listening", transcript: "", error: null }, false, "startListening");

        voiceRecognitionService.startListening(
          // On transcript received
          (text, isFinal) => {
            set({ transcript: text }, false, "transcriptUpdate");
            if (isFinal) {
              set({ lastRecognizedText: text }, false, "finalTranscript");
            }
          },
          // On status callback
          (status, errorMsg) => {
            if (status === "error") {
              set({ status: "error", error: errorMsg || "Recognition error" }, false, "voiceError");
            } else if (status === "idle" && get().status === "listening") {
              set({ status: "ready" }, false, "voiceIdle");
            }
          },
          // On live audio level update
          (level) => {
            set({ audioLevel: level }, false, "audioLevelUpdate");
          }
        );
      },

      stopListening: () => {
        voiceRecognitionService.stopListening();
        set({ status: "ready", audioLevel: 0 }, false, "stopListening");
      },

      toggleMute: () => {
        const nextMuted = !get().isMuted;
        voiceResponseService.setMuted(nextMuted);
        set({ isMuted: nextMuted }, false, "toggleMute");
      },

      clearHistory: () => {
        set({ history: [] }, false, "clearHistory");
      },

      handleVoiceInput: async (rawText: string, context: ExecutionContext) => {
        if (!rawText.trim()) return;

        voiceRecognitionService.stopListening();
        set({ status: "processing", audioLevel: 0 }, false, "processingCommand");

        // 1. Add user message to history
        const userItem: VoiceHistoryItem = {
          id: `u-${Date.now()}`,
          role: "user",
          text: rawText,
          timestamp: new Date(),
        };

        set((state) => ({ history: [...state.history, userItem] }), false, "addUserHistory");

        // 2. Parse command
        const parsed = voiceCommandParser.parse(rawText);

        // 3. Execute action
        const result = await voiceActionService.execute(parsed, context);

        // 4. Add assistant response to history
        const assistantItem: VoiceHistoryItem = {
          id: `a-${Date.now()}`,
          role: "assistant",
          text: result.displayText,
          timestamp: new Date(),
          intent: result.intent,
          actionBadge: result.actionBadge,
          actionButton: result.actionButton,
        };

        set(
          (state) => ({
            status: "responding",
            lastResult: result,
            history: [...state.history, assistantItem],
          }),
          false,
          "addAssistantHistory"
        );

        // 5. Speak response aloud using Text-to-Speech
        await voiceResponseService.speak(
          result.spokenText,
          () => set({ status: "responding" }, false, "ttsStart"),
          () => set({ status: "ready" }, false, "ttsEnd"),
          () => set({ status: "ready" }, false, "ttsError")
        );
      },

      processManualCommand: async (text: string, context: ExecutionContext) => {
        set({ transcript: text, lastRecognizedText: text }, false, "manualCommand");
        await get().handleVoiceInput(text, context);
      },
    }),
    { name: "VoiceStore" }
  )
);
