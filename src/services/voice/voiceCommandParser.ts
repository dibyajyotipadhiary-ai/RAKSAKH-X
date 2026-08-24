/**
 * src/services/voice/voiceCommandParser.ts
 *
 * Intelligent Natural Language Parser for RAKSHAK-X Voice Commands.
 * Handles fuzzy variations, intent mapping, entity extraction, and multi-lingual phrases.
 */

import type { ParsedVoiceCommand, VoiceIntentType } from "./types";

export class VoiceCommandParser {
  /**
   * Parse recognized speech string into a structured intent and executable entity payload.
   */
  public parse(rawTranscript: string): ParsedVoiceCommand {
    const raw = (rawTranscript || "").trim();
    const text = raw.toLowerCase().replace(/[.,/#!$%^&*;:{}=\-_`~()?'"]/g, " ").replace(/\s+/g, " ").trim();

    // Default return template
    const result: ParsedVoiceCommand = {
      rawText: raw,
      normalizedText: text,
      intent: "UNKNOWN",
      confidence: 0.5,
      entities: {},
    };

    if (!text) {
      return result;
    }

    // ─────────────────────────────────────────────────────────────────────────
    // 1. SIMPLE MODE COMMANDS
    // ─────────────────────────────────────────────────────────────────────────
    if (
      this.matchesAny(text, [
        "enable simple mode",
        "turn on simple mode",
        "activate simple mode",
        "switch to simple mode",
        "open simple mode",
        "start simple mode",
        "turn on emergency mode",
        "enable emergency mode",
        "simple mode on",
      ])
    ) {
      result.intent = "SYSTEM_SIMPLE_MODE_ENABLE";
      result.confidence = 0.95;
      return result;
    }

    if (
      this.matchesAny(text, [
        "disable simple mode",
        "turn off simple mode",
        "deactivate simple mode",
        "exit simple mode",
        "close simple mode",
        "stop simple mode",
        "switch to normal mode",
        "switch to standard mode",
        "simple mode off",
        "standard mode",
      ])
    ) {
      result.intent = "SYSTEM_SIMPLE_MODE_DISABLE";
      result.confidence = 0.95;
      return result;
    }

    // ─────────────────────────────────────────────────────────────────────────
    // 2. EMERGENCY SOS
    // ─────────────────────────────────────────────────────────────────────────
    if (
      this.matchesAny(text, [
        "emergency sos",
        "open emergency sos",
        "call for help",
        "send sos",
        "trigger sos",
        "emergency helpline",
        "open emergency hotline",
        "i need emergency help",
        "call ambulance",
        "call police",
        "call ndrf",
      ])
    ) {
      result.intent = "SYSTEM_EMERGENCY_SOS";
      result.confidence = 0.95;
      return result;
    }

    // ─────────────────────────────────────────────────────────────────────────
    // 3. HELP & USAGE ASSISTANCE
    // ─────────────────────────────────────────────────────────────────────────
    if (
      this.matchesAny(text, [
        "open help",
        "open help desk",
        "help desk",
        "how do i use rakshak",
        "how does this work",
        "what can you do",
        "show voice commands",
        "help me",
        "system guide",
      ])
    ) {
      result.intent = "SYSTEM_HELP";
      result.confidence = 0.95;
      return result;
    }

    // ─────────────────────────────────────────────────────────────────────────
    // 4. WEATHER QUERIES
    // ─────────────────────────────────────────────────────────────────────────
    if (
      this.matchesAny(text, [
        "what is the weather",
        "what s the weather",
        "tell me the weather",
        "show weather",
        "weather report",
        "current weather",
        "weather near me",
        "how is the weather",
        "today s weather",
        "todays weather",
        "temperature today",
        "is it going to rain",
        "will it rain",
        "wind speed",
        "weather forecast",
        "what is the temperature",
      ]) ||
      (text.includes("weather") && (text.includes("how") || text.includes("what") || text.includes("tell") || text.includes("show")))
    ) {
      result.intent = "QUERY_WEATHER";
      result.confidence = 0.92;

      // Extract location if user said "weather in [City]"
      const locMatch = text.match(/weather (?:in|for|at) ([a-z\s]+)/i);
      if (locMatch && locMatch[1]) {
        result.entities.locationName = locMatch[1].trim();
      }
      return result;
    }

    // ─────────────────────────────────────────────────────────────────────────
    // 5. NEAREST INFRASTRUCTURE (HOSPITALS, POLICE, SHELTERS)
    // ─────────────────────────────────────────────────────────────────────────
    if (
      this.matchesAny(text, [
        "nearest hospital",
        "find hospital",
        "closest hospital",
        "hospital near me",
        "find the nearest hospital",
        "where is the closest hospital",
        "which hospital is nearest",
        "medical center near me",
        "nearest doctor",
        "emergency hospital",
        "find medical help",
        "show hospitals",
      ]) ||
      (text.includes("hospital") && (text.includes("near") || text.includes("closest") || text.includes("find") || text.includes("where")))
    ) {
      result.intent = "QUERY_HOSPITAL";
      result.entities.infrastructureType = "hospital";
      result.confidence = 0.95;
      return result;
    }

    if (
      this.matchesAny(text, [
        "nearest police",
        "nearest police station",
        "find police",
        "police near me",
        "closest police station",
        "police station near me",
        "where is the nearest police",
      ]) ||
      (text.includes("police") && (text.includes("near") || text.includes("closest") || text.includes("find") || text.includes("station")))
    ) {
      result.intent = "QUERY_POLICE";
      result.entities.infrastructureType = "police";
      result.confidence = 0.95;
      return result;
    }

    if (
      this.matchesAny(text, [
        "nearest shelter",
        "find shelter",
        "relief shelter",
        "cyclone shelter",
        "shelter near me",
        "evacuation shelter",
        "closest shelter",
        "where is the nearest shelter",
        "relief camp",
      ]) ||
      (text.includes("shelter") && (text.includes("near") || text.includes("closest") || text.includes("find") || text.includes("where")))
    ) {
      result.intent = "QUERY_SHELTER";
      result.entities.infrastructureType = "shelter";
      result.confidence = 0.95;
      return result;
    }

    // ─────────────────────────────────────────────────────────────────────────
    // 6. ALERTS & DISASTER WARNINGS QUERIES
    // ─────────────────────────────────────────────────────────────────────────
    if (
      this.matchesAny(text, [
        "show active alerts",
        "active alerts",
        "are there any alerts",
        "show alerts",
        "show critical alerts",
        "disaster warnings",
        "what alerts are active",
        "any flood alerts",
        "any cyclone alerts",
        "any earthquake alerts",
        "latest warnings",
        "emergency bulletins",
      ])
    ) {
      result.intent = "QUERY_ALERTS";
      result.confidence = 0.92;
      if (text.includes("critical")) result.entities.severityFilter = "critical";
      if (text.includes("flood")) result.entities.hazardType = "flood";
      if (text.includes("cyclone")) result.entities.hazardType = "cyclone";
      if (text.includes("earthquake")) result.entities.hazardType = "earthquake";
      return result;
    }

    // ─────────────────────────────────────────────────────────────────────────
    // 7. CURRENT LIVE LOCATION ("Where am I?")
    // ─────────────────────────────────────────────────────────────────────────
    if (
      this.matchesAny(text, [
        "where am i",
        "what is my current location",
        "what is my location",
        "show my current location",
        "show my location",
        "locate me",
        "where is my current position",
        "where am i right now",
        "current location",
        "my location",
        "my current coordinates",
        "what are my coordinates",
      ])
    ) {
      result.intent = "QUERY_LOCATION";
      result.confidence = 0.95;
      return result;
    }

    // ─────────────────────────────────────────────────────────────────────────
    // 8. GENERAL AI & DISASTER KNOWLEDGE ("What is AI?", "What is an earthquake?", etc.)
    // ─────────────────────────────────────────────────────────────────────────
    if (this.matchesAny(text, ["what is ai", "what s ai", "explain ai", "what is artificial intelligence", "tell me about ai"])) {
      result.intent = "QUERY_GENERAL_AI";
      result.entities.extraParams = { topic: "ai" };
      result.confidence = 0.96;
      return result;
    }

    if (this.matchesAny(text, ["what is an earthquake", "what is earthquake", "explain earthquake", "how do earthquakes occur", "tell me about earthquake"])) {
      result.intent = "QUERY_GENERAL_AI";
      result.entities.extraParams = { topic: "earthquake" };
      result.confidence = 0.95;
      return result;
    }

    if (this.matchesAny(text, [
      "what should i do during a flood",
      "what to do during a flood",
      "what to do in a flood",
      "flood safety",
      "flood survival",
      "how to survive a flood",
      "flood precautions",
    ])) {
      result.intent = "QUERY_GENERAL_AI";
      result.entities.extraParams = { topic: "flood_safety" };
      result.confidence = 0.95;
      return result;
    }

    if (this.matchesAny(text, ["what is a cyclone", "what is cyclone", "explain cyclone", "tell me about cyclones", "cyclone warning"])) {
      result.intent = "QUERY_GENERAL_AI";
      result.entities.extraParams = { topic: "cyclone" };
      result.confidence = 0.95;
      return result;
    }

    if (this.matchesAny(text, ["what does this alert mean", "explain this alert", "explain this hazard", "what are alert levels", "what is red alert"])) {
      result.intent = "QUERY_GENERAL_AI";
      result.entities.extraParams = { topic: "alert_meaning" };
      result.confidence = 0.92;
      return result;
    }

    // ─────────────────────────────────────────────────────────────────────────
    // 9. USER RISK & AREA SAFETY STATUS
    // ─────────────────────────────────────────────────────────────────────────
    if (
      this.matchesAny(text, [
        "what is my risk",
        "am i in danger",
        "is my area safe",
        "check my risk",
        "my risk score",
        "vulnerability status",
        "hazard risk near me",
      ])
    ) {
      result.intent = "QUERY_STATUS";
      result.confidence = 0.90;
      return result;
    }

    // ─────────────────────────────────────────────────────────────────────────
    // 8. GLOBAL SEARCH INTENT
    // ─────────────────────────────────────────────────────────────────────────
    if (text.startsWith("search for ") || text.startsWith("search ") || text.startsWith("find ")) {
      const q = text.replace(/^(search for|search|find)\s+/i, "").trim();
      if (q && !this.matchesAny(q, ["hospital", "shelter", "police", "weather"])) {
        result.intent = "SYSTEM_SEARCH";
        result.entities.searchQuery = q;
        result.confidence = 0.90;
        return result;
      }
    }

    // ─────────────────────────────────────────────────────────────────────────
    // 9. NAVIGATION INTENTS (EXHAUSTIVE ROUTE MATCHING)
    // ─────────────────────────────────────────────────────────────────────────
    const navRoutes: Array<{ keys: string[]; path: string; label: string }> = [
      { keys: ["dashboard", "home", "main screen", "overview", "central command"], path: "/dashboard", label: "Dashboard" },
      { keys: ["live map", "map", "satellite view", "radar map", "hazard map"], path: "/live-map", label: "Live Map" },
      { keys: ["alerts", "bulletins", "warning list", "active alerts page"], path: "/alerts", label: "Active Alerts" },
      { keys: ["incident history", "flood history", "past incidents", "flood evidence", "incident timeline"], path: "/flood-history", label: "Incident History" },
      { keys: ["weather", "meteorology", "weather module", "forecast page"], path: "/weather", label: "Weather Intelligence" },
      { keys: ["rivers", "river gauges", "cwc telemetry", "river basins", "water discharge"], path: "/rivers", label: "River Basins" },
      { keys: ["earthquakes", "seismic", "earthquake telemetry", "ncs seismology"], path: "/earthquakes", label: "Earthquakes" },
      { keys: ["forest fires", "fires", "fire hotspots", "nasa firms", "thermal satellite"], path: "/fires", label: "Forest Fires" },
      { keys: ["hazards", "multi hazard", "hazard tracker"], path: "/hazards", label: "Hazard Explorer" },
      { keys: ["infrastructure", "facilities", "critical assets", "hospital network"], path: "/infrastructure", label: "Infrastructure Directory" },
      { keys: ["crowd reports", "citizen reports", "ground reports", "community reports"], path: "/crowd-reports", label: "Crowd Reports" },
      { keys: ["survival guide", "disaster guide", "safety instructions", "emergency protocols"], path: "/survival-guide", label: "Disaster Survival Guide" },
      { keys: ["analytics", "disaster analytics", "vulnerability charts", "trend analysis"], path: "/analytics", label: "Analytics & Trends" },
      { keys: ["simulator", "evacuation drill", "disaster simulator"], path: "/simulator", label: "Disaster Simulator" },
      { keys: ["resources", "resource deployment", "relief inventory", "supplies"], path: "/resources", label: "Resource Deployment" },
      { keys: ["rescue teams", "rescue dispatch", "ndrf dispatch", "dispatch teams"], path: "/rescue-dispatch", label: "Rescue Team Dispatch" },
      { keys: ["shelters", "shelter capacity", "relief shelters"], path: "/shelters", label: "Shelter Capacity" },
      { keys: ["authorities", "ndma", "seoc", "district magistrates"], path: "/authorities", label: "Authorities Directory" },
      { keys: ["settings", "preferences", "configuration"], path: "/settings", label: "Settings" },
      { keys: ["profile", "crisis crew", "my account"], path: "/profile", label: "Profile" },
    ];

    for (const route of navRoutes) {
      for (const key of route.keys) {
        if (
          text === `open ${key}` ||
          text === `go to ${key}` ||
          text === `show ${key}` ||
          text === `navigate to ${key}` ||
          text === `view ${key}` ||
          text === key
        ) {
          result.intent = "NAVIGATION";
          result.entities.targetRoute = route.path;
          result.entities.routeLabel = route.label;
          result.confidence = 0.95;
          return result;
        }
      }
    }

    // Partial navigation fallback ("open live map", "go to alerts", etc.)
    for (const route of navRoutes) {
      for (const key of route.keys) {
        if (text.includes(key) && (text.includes("open") || text.includes("go to") || text.includes("show") || text.includes("navigate"))) {
          result.intent = "NAVIGATION";
          result.entities.targetRoute = route.path;
          result.entities.routeLabel = route.label;
          result.confidence = 0.88;
          return result;
        }
      }
    }

    return result;
  }

  private matchesAny(text: string, phrases: string[]): boolean {
    return phrases.some((p) => text === p || text.startsWith(p + " ") || text.endsWith(" " + p) || text.includes(p));
  }
}

export const voiceCommandParser = new VoiceCommandParser();
