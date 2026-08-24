/**
 * src/services/voice/voiceResponseService.ts
 *
 * Text-to-Speech (TTS) layer utilizing the native SpeechSynthesis API.
 * Manages utterance queues, voice selection, mute toggles, and response delivery.
 */

class VoiceResponseService {
  private isSpeakingActive: boolean = false;
  private isMuted: boolean = false;
  private currentUtterance: SpeechSynthesisUtterance | null = null;
  private selectedVoice: SpeechSynthesisVoice | null = null;

  constructor() {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      // Pre-load voices
      if (speechSynthesis.onvoiceschanged !== undefined) {
        speechSynthesis.onvoiceschanged = () => this.loadVoices();
      }
      this.loadVoices();
    }
  }

  private loadVoices() {
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    const voices = window.speechSynthesis.getVoices();
    if (!voices || voices.length === 0) return;

    // Prioritize natural Indian English, then British/US English, then default
    const indianVoice = voices.find(
      (v) => v.lang === "en-IN" || v.name.includes("India") || v.name.includes("Indian")
    );
    const naturalVoice = voices.find(
      (v) => (v.lang.startsWith("en-") && v.name.includes("Natural")) || v.name.includes("Google")
    );
    const englishVoice = voices.find((v) => v.lang.startsWith("en"));

    this.selectedVoice = indianVoice || naturalVoice || englishVoice || voices[0] || null;
  }

  public isSupported(): boolean {
    return typeof window !== "undefined" && Boolean(window.speechSynthesis);
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    if (muted) {
      this.stop();
    }
  }

  public getIsMuted(): boolean {
    return this.isMuted;
  }

  public speak(
    text: string,
    onStart?: () => void,
    onEnd?: () => void,
    onError?: (err: any) => void
  ): Promise<void> {
    return new Promise((resolve) => {
      if (!this.isSupported() || this.isMuted || !text.trim()) {
        if (onEnd) onEnd();
        resolve();
        return;
      }

      try {
        // Cancel any pending speech synthesis
        window.speechSynthesis.cancel();

        const utterance = new SpeechSynthesisUtterance(text);
        this.currentUtterance = utterance;

        if (this.selectedVoice) {
          utterance.voice = this.selectedVoice;
        }

        utterance.rate = 1.02; // natural pace
        utterance.pitch = 1.0;
        utterance.volume = 1.0;

        utterance.onstart = () => {
          this.isSpeakingActive = true;
          if (onStart) onStart();
        };

        utterance.onend = () => {
          this.isSpeakingActive = false;
          this.currentUtterance = null;
          if (onEnd) onEnd();
          resolve();
        };

        utterance.onerror = (e) => {
          this.isSpeakingActive = false;
          this.currentUtterance = null;
          if (onError) onError(e);
          if (onEnd) onEnd();
          resolve();
        };

        window.speechSynthesis.speak(utterance);
      } catch (err) {
        console.warn("Speech synthesis invocation error:", err);
        this.isSpeakingActive = false;
        if (onEnd) onEnd();
        resolve();
      }
    });
  }

  public stop() {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      try {
        window.speechSynthesis.cancel();
      } catch {}
    }
    this.isSpeakingActive = false;
    this.currentUtterance = null;
  }

  /**
   * Universal action announcer for critical UI interactions.
   * Asynchronously speaks a brief confirmation without blocking the UI thread.
   */
  public announce(message: string): Promise<void> {
    if (!message || this.isMuted || !this.isSupported()) {
      return Promise.resolve();
    }
    return this.speak(message);
  }

  public isSpeaking(): boolean {
    return this.isSpeakingActive;
  }
}

export const voiceResponseService = new VoiceResponseService();
export const announceAction = (message: string) => voiceResponseService.announce(message);

