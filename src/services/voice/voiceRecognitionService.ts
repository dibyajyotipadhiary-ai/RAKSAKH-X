/**
 * src/services/voice/voiceRecognitionService.ts
 *
 * Real browser Speech Recognition (STT) and Web Audio API level monitoring.
 * Supports standard SpeechRecognition and webkitSpeechRecognition.
 */

import type { VoiceRecognitionOptions } from "./types";

// Polyfill type definitions for SpeechRecognition
declare global {
  interface Window {
    SpeechRecognition?: any;
    webkitSpeechRecognition?: any;
    AudioContext?: typeof AudioContext;
    webkitAudioContext?: typeof AudioContext;
  }
}

export type TranscriptCallback = (transcript: string, isFinal: boolean) => void;
export type AudioLevelCallback = (level: number) => void;
export type StatusCallback = (status: "listening" | "processing" | "idle" | "error", errorMsg?: string) => void;

class VoiceRecognitionService {
  private recognition: any | null = null;
  private isListeningActive: boolean = false;
  private audioContext: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private mediaStream: MediaStream | null = null;
  private animationFrameId: number | null = null;

  private onTranscriptCb: TranscriptCallback | null = null;
  private onAudioLevelCb: AudioLevelCallback | null = null;
  private onStatusCb: StatusCallback | null = null;

  public isSupported(): boolean {
    if (typeof window === "undefined") return false;
    return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
  }

  public init(options: VoiceRecognitionOptions = {}): boolean {
    if (!this.isSupported()) {
      return false;
    }

    try {
      const SpeechRecognitionClass = window.SpeechRecognition || window.webkitSpeechRecognition;
      this.recognition = new SpeechRecognitionClass();

      this.recognition.continuous = options.continuous ?? false;
      this.recognition.interimResults = options.interimResults ?? true;
      this.recognition.lang = options.lang || "en-IN"; // English (India) default with global fallback
      this.recognition.maxAlternatives = options.maxAlternatives || 1;

      this.setupRecognitionHandlers();
      return true;
    } catch (e) {
      console.warn("Failed to initialize SpeechRecognition:", e);
      return false;
    }
  }

  private setupRecognitionHandlers() {
    if (!this.recognition) return;

    this.recognition.onstart = () => {
      this.isListeningActive = true;
      if (this.onStatusCb) this.onStatusCb("listening");
    };

    this.recognition.onresult = (event: any) => {
      let interimTranscript = "";
      let finalTranscript = "";

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        const result = event.results[i];
        const text = result[0]?.transcript || "";
        if (result.isFinal) {
          finalTranscript += text;
        } else {
          interimTranscript += text;
        }
      }

      const activeText = finalTranscript.trim() || interimTranscript.trim();
      const isFinal = Boolean(finalTranscript.trim());

      if (this.onTranscriptCb && activeText) {
        this.onTranscriptCb(activeText, isFinal);
      }
    };

    this.recognition.onerror = (event: any) => {
      const errorType = event.error || "unknown";
      let userFriendlyMessage = "Speech recognition encountered an issue.";

      switch (errorType) {
        case "not-allowed":
        case "service-not-allowed":
          userFriendlyMessage = "Microphone access was denied. Please allow microphone permissions.";
          break;
        case "no-speech":
          userFriendlyMessage = "No speech was detected. Please try speaking again.";
          break;
        case "network":
          userFriendlyMessage = "Speech network connection interrupted. Please check connectivity.";
          break;
        case "audio-capture":
          userFriendlyMessage = "No audio capture device found. Check your microphone hardware.";
          break;
        case "aborted":
          // User or programmatic stop, don't report as critical error
          this.cleanup();
          return;
        default:
          userFriendlyMessage = `Voice recognition error: ${errorType}`;
      }

      this.isListeningActive = false;
      this.stopAudioAnalysis();
      if (this.onStatusCb) this.onStatusCb("error", userFriendlyMessage);
    };

    this.recognition.onend = () => {
      this.isListeningActive = false;
      this.stopAudioAnalysis();
      if (this.onStatusCb) this.onStatusCb("idle");
    };
  }

  /**
   * Start microphone audio analysis using Web Audio API for reactive waveform visualizer
   */
  private async startAudioAnalysis() {
    try {
      if (typeof window === "undefined" || !navigator.mediaDevices?.getUserMedia) return;

      this.mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const AudioCtxClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtxClass) return;

      this.audioContext = new AudioCtxClass();
      const source = this.audioContext.createMediaStreamSource(this.mediaStream);
      this.analyser = this.audioContext.createAnalyser();
      this.analyser.fftSize = 64;
      this.analyser.smoothingTimeConstant = 0.8;
      source.connect(this.analyser);

      const bufferLength = this.analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);

      const analyze = () => {
        if (!this.analyser || !this.isListeningActive) {
          if (this.onAudioLevelCb) this.onAudioLevelCb(0);
          return;
        }

        this.analyser.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < bufferLength; i++) {
          sum += dataArray[i];
        }
        const average = sum / bufferLength;
        // Normalize 0 to 100
        const normalizedLevel = Math.min(100, Math.round((average / 128) * 100));

        if (this.onAudioLevelCb) {
          this.onAudioLevelCb(normalizedLevel);
        }

        this.animationFrameId = requestAnimationFrame(analyze);
      };

      analyze();
    } catch (err) {
      console.debug("Audio analyzer unavailable or permission pending:", err);
    }
  }

  private stopAudioAnalysis() {
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach((track) => track.stop());
      this.mediaStream = null;
    }
    if (this.audioContext && this.audioContext.state !== "closed") {
      this.audioContext.close().catch(() => {});
      this.audioContext = null;
    }
    this.analyser = null;
    if (this.onAudioLevelCb) {
      this.onAudioLevelCb(0);
    }
  }

  public async startListening(
    onTranscript: TranscriptCallback,
    onStatus: StatusCallback,
    onAudioLevel?: AudioLevelCallback
  ): Promise<boolean> {
    this.onTranscriptCb = onTranscript;
    this.onStatusCb = onStatus;
    this.onAudioLevelCb = onAudioLevel || null;

    if (!this.recognition) {
      const initialized = this.init();
      if (!initialized) {
        onStatus("error", "Speech Recognition is not supported on this browser.");
        return false;
      }
    }

    try {
      if (this.isListeningActive) {
        this.recognition.stop();
      }

      this.recognition.start();
      await this.startAudioAnalysis();
      return true;
    } catch (err: any) {
      console.warn("Speech recognition start failed:", err);
      onStatus("error", "Could not start microphone listening. Please check permissions.");
      return false;
    }
  }

  public stopListening() {
    if (this.recognition && this.isListeningActive) {
      try {
        this.recognition.stop();
      } catch {}
    }
    this.isListeningActive = false;
    this.stopAudioAnalysis();
    if (this.onStatusCb) this.onStatusCb("idle");
  }

  public abort() {
    if (this.recognition) {
      try {
        this.recognition.abort();
      } catch {}
    }
    this.cleanup();
  }

  private cleanup() {
    this.isListeningActive = false;
    this.stopAudioAnalysis();
    if (this.onStatusCb) this.onStatusCb("idle");
  }

  public isListening(): boolean {
    return this.isListeningActive;
  }
}

export const voiceRecognitionService = new VoiceRecognitionService();
