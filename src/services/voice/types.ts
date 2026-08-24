/**
 * src/services/voice/types.ts
 *
 * Unified TypeScript definitions for the RAKSHAK-X Top Nav Voice Command System.
 */

export type VoiceStatus =
  | "idle"
  | "ready"
  | "listening"
  | "processing"
  | "responding"
  | "error";

export type VoiceIntentType =
  | "NAVIGATION"
  | "QUERY_WEATHER"
  | "QUERY_LOCATION"
  | "QUERY_HOSPITAL"
  | "QUERY_POLICE"
  | "QUERY_SHELTER"
  | "QUERY_ALERTS"
  | "QUERY_HAZARDS"
  | "QUERY_INCIDENTS"
  | "QUERY_STATUS"
  | "QUERY_GENERAL_AI"
  | "SYSTEM_SIMPLE_MODE_ENABLE"
  | "SYSTEM_SIMPLE_MODE_DISABLE"
  | "SYSTEM_EMERGENCY_SOS"
  | "SYSTEM_HELP"
  | "SYSTEM_SEARCH"
  | "UNKNOWN";

export interface ParsedVoiceCommand {
  rawText: string;
  normalizedText: string;
  intent: VoiceIntentType;
  confidence: number;
  entities: {
    targetRoute?: string;
    routeLabel?: string;
    locationName?: string;
    hazardType?: string;
    searchQuery?: string;
    infrastructureType?: "hospital" | "police" | "shelter" | "all";
    severityFilter?: string;
    extraParams?: Record<string, any>;
  };
}

export interface VoiceActionResult {
  success: boolean;
  intent: VoiceIntentType;
  spokenText: string;
  displayText: string;
  actionExecuted?: string;
  navigationTarget?: string;
  actionBadge?: string;
  actionButton?: {
    label: string;
    targetRoute?: string;
    onClickPayload?: string;
  };
  metadata?: Record<string, any>;
  error?: string;
}

export interface VoiceHistoryItem {
  id: string;
  role: "user" | "assistant";
  text: string;
  timestamp: Date;
  intent?: VoiceIntentType;
  actionBadge?: string;
  actionButton?: {
    label: string;
    targetRoute?: string;
  };
}

export interface VoiceRecognitionOptions {
  lang?: string;
  continuous?: boolean;
  interimResults?: boolean;
  maxAlternatives?: number;
}
