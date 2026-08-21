import * as React from "react";
import { useNavigate } from "react-router-dom";
import {
  X,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  Download,
  Globe,
  LayoutDashboard,
  Map,
  ShieldAlert,
  Waves,
  BarChart3,
  SlidersHorizontal,
  CheckCircle2,
  AlertTriangle,
  Flame,
  Radio,
  Layers,
  PhoneCall,
  Share2,
  Languages,
  FileText,
  Siren,
  Smartphone,
  Laptop,
  Compass,
  ArrowRight,
  ExternalLink,
  Sparkles,
} from "lucide-react";
import { useUiStore } from "@/stores";
import { toast } from "@/stores/toastStore";
import "./help-guide-modal.css";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function HelpGuideModal() {
  const { helpGuideOpen, setHelpGuideOpen, setEmergencySosOpen } = useUiStore();
  const navigate = useNavigate();

  const [currentStep, setCurrentStep] = React.useState<number>(0);
  const [slideDirection, setSlideDirection] = React.useState<"forward" | "backward">("forward");
  const [isClosing, setIsClosing] = React.useState<boolean>(false);
  const [deferredPrompt, setDeferredPrompt] = React.useState<BeforeInstallPromptEvent | null>(null);
  const [showInstallSteps, setShowInstallSteps] = React.useState<boolean>(false);

  const touchStartXRef = React.useRef<number | null>(null);

  // Capture PWA install prompt if available
  React.useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    return () => window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
  }, []);

  const handleClose = React.useCallback(() => {
    setIsClosing(true);
    setTimeout(() => {
      setHelpGuideOpen(false);
      setIsClosing(false);
    }, 280);
  }, [setHelpGuideOpen]);

  const handleSelectStep = React.useCallback(
    (index: number) => {
      if (index === currentStep) return;
      setSlideDirection(index > currentStep ? "forward" : "backward");
      setCurrentStep(index);
    },
    [currentStep]
  );

  const handlePrev = React.useCallback(() => {
    if (currentStep > 0) {
      setSlideDirection("backward");
      setCurrentStep((prev) => prev - 1);
    }
  }, [currentStep]);

  const handleNext = React.useCallback(() => {
    if (currentStep < 3) {
      setSlideDirection("forward");
      setCurrentStep((prev) => prev + 1);
    } else {
      // Step 4 "Finish" action
      toast.success("Help Guide completed! Explore RAKSHAK-X.");
      handleClose();
    }
  }, [currentStep, handleClose]);

  // Keyboard navigation & ESC
  React.useEffect(() => {
    if (!helpGuideOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleClose();
      } else if (e.key === "ArrowLeft") {
        handlePrev();
      } else if (e.key === "ArrowRight") {
        handleNext();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [helpGuideOpen, handleClose, handlePrev, handleNext]);

  // Touch Swipe for Mobile
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null) return;
    const diffX = e.changedTouches[0].clientX - touchStartXRef.current;
    if (Math.abs(diffX) > 45) {
      if (diffX > 0) {
        handlePrev();
      } else {
        handleNext();
      }
    }
    touchStartXRef.current = null;
  };

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      try {
        await deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        if (choice.outcome === "accepted") {
          toast.success("RAKSHAK-X installed successfully!");
          setDeferredPrompt(null);
        } else {
          toast.info("Installation dismissed. You can install anytime from your browser menu.");
        }
      } catch (err) {
        setShowInstallSteps(true);
      }
    } else {
      // Toggle clear step-by-step instructions
      setShowInstallSteps((prev) => !prev);
    }
  };

  const handleNavigateToModule = (path: string) => {
    handleClose();
    navigate(path);
  };

  if (!helpGuideOpen) return null;

  const STEPS_CONFIG = [
    {
      id: "step1",
      number: "01",
      tabTitle: "Getting Started",
      tag: "INSTALL & ACCESS",
    },
    {
      id: "step2",
      number: "02",
      tabTitle: "How to Use",
      tag: "5 CORE MODULES",
    },
    {
      id: "step3",
      number: "03",
      tabTitle: "Live Alerts & Map",
      tag: "HAZARDS & TELEMETRY",
    },
    {
      id: "step4",
      number: "04",
      tabTitle: "Understand Alerts",
      tag: "SEVERITY & ACTIONS",
    },
  ];

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 md:p-8 bg-black/70 help-guide-backdrop transition-opacity duration-300 ${
        isClosing ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="help-guide-title"
      onClick={handleClose}
    >
      {/* Underlying moving ambient light blobs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden z-0" aria-hidden="true">
        <div className="absolute -top-24 left-[15%] h-[500px] w-[500px] rounded-full bg-[#FFE2BE] opacity-25 blur-[140px]" />
        <div className="absolute top-[35%] right-[10%] h-[480px] w-[480px] rounded-full bg-[#85431E] opacity-30 blur-[160px]" />
        <div className="absolute -bottom-24 left-[35%] h-[550px] w-[550px] rounded-full bg-[#F3BA7A] opacity-25 blur-[180px]" />
      </div>

      {/* Main Gold-Plated Help Guide Modal Panel */}
      <div
        className={`help-guide-panel relative z-10 w-full max-w-5xl max-h-[94vh] flex flex-col rounded-[2rem] shadow-2xl transition-transform duration-300 overflow-hidden ${
          isClosing ? "scale-95 opacity-0" : "scale-100 opacity-100"
        }`}
        onClick={(e) => e.stopPropagation()}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {/* Specular metallic gold sweep */}
        <div className="help-guide-sweep" />

        {/* Top Specular Line */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-white/90 to-transparent" />

        {/* Top Right Close Button */}
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close Help Guide"
          className="absolute top-4 right-4 sm:top-5 sm:right-5 z-30 flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full border border-[#85431E]/40 bg-black/15 text-[#111111] transition-all hover:bg-black hover:text-white hover:scale-105 active:scale-95 shadow-sm cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        {/* =========================================================================
            HEADER & 4-STEP TABS
           ========================================================================= */}
        <div className="relative z-20 px-5 pt-5 pb-3 sm:px-8 sm:pt-6 border-b border-[#85431E]/30 shrink-0">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-xl bg-[#111111] text-[#E8C89A] border border-[#85431E]/50 shadow-md">
                <HelpCircle className="h-5 w-5 stroke-[2.5]" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs sm:text-sm font-black tracking-wider text-[#111111] uppercase">
                    RAKSHAK-X USER ONBOARDING
                  </span>
                  <span className="rounded-md bg-black/10 border border-[#85431E]/30 px-2 py-0.5 text-[9px] font-mono font-black text-[#2E120D]">
                    STEP {currentStep + 1} OF 4
                  </span>
                </div>
                <p className="text-[11px] font-bold text-[#451A03]">
                  India Hazard Intelligence & Emergency Platform Guide
                </p>
              </div>
            </div>

            {/* Platform Tagline */}
            <div className="hidden lg:flex items-center gap-1.5 rounded-full border border-[#85431E]/40 bg-black/10 px-3.5 py-1 text-[11px] font-black text-[#111111]">
              <Sparkles className="h-3.5 w-3.5 text-[#85431E]" />
              <span>Detect Early • Decide Smart • Stay Safe</span>
            </div>
          </div>

          {/* 4 Step Nav Brackets */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {STEPS_CONFIG.map((step, idx) => {
              const isActive = idx === currentStep;
              const isPassed = idx < currentStep;
              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => handleSelectStep(idx)}
                  className={`help-step-tab flex items-center justify-between p-2 sm:p-2.5 rounded-xl cursor-pointer select-none text-left ${
                    isActive ? "active ring-2 ring-[#85431E]/70" : ""
                  }`}
                  aria-label={`Go to section ${idx + 1}: ${step.tabTitle}`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-[10px] font-mono font-bold text-[#85431E] uppercase">
                      {step.number}
                    </span>
                    <span className="help-step-tab-title text-xs font-black text-[#111111] truncate">
                      {step.tabTitle}
                    </span>
                  </div>
                  {isPassed ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700 shrink-0 stroke-[2.5]" />
                  ) : (
                    <span className="help-step-tab-badge text-[8px] font-bold px-1.5 py-0.5 rounded border border-[#85431E]/30 bg-black/5 text-[#2E120D] shrink-0 hidden md:inline">
                      {step.tag}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* =========================================================================
            SCROLLABLE STEP CONTENT BODY
           ========================================================================= */}
        <div className="relative z-20 flex-1 overflow-y-auto p-5 sm:p-8 space-y-6">
          <div
            key={currentStep}
            className={`help-step-container ${
              slideDirection === "forward" ? "slide-forward" : "slide-backward"
            }`}
          >
            {/* ─────────────────────────────────────────────────────────────────
                SECTION 1 — GETTING STARTED / INSTALL RAKSHAK-X
               ───────────────────────────────────────────────────────────────── */}
            {currentStep === 0 && (
              <div className="space-y-6">
                {/* Title & Tagline Banner */}
                <div className="text-center sm:text-left space-y-1.5">
                  <span className="text-[11px] font-black tracking-widest text-[#85431E] uppercase">
                    SECTION 01 • PLATFORM INTRODUCTION & RAPID ACCESS
                  </span>
                  <h2
                    id="help-guide-title"
                    className="text-2xl sm:text-3xl md:text-4xl font-black text-[#111111] uppercase tracking-tight"
                  >
                    Get Started with RAKSHAK-X
                  </h2>
                  <p className="text-xs sm:text-sm text-[#2E120D] font-bold max-w-3xl leading-relaxed">
                    India's unified real-time disaster intelligence, hazard mapping, and emergency risk management platform. Built to empower decision-makers, response teams, and citizens with actionable disaster insights.
                  </p>
                </div>

                {/* 4 Core Pillars Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="help-glass-card rounded-2xl p-4 space-y-2">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#111111] text-[#E8C89A] border border-[#85431E]/40">
                        <ShieldAlert className="h-5 w-5 text-amber-400" />
                      </div>
                      <div>
                        <h3 className="text-sm font-black text-[#111111]">Real-Time Disaster Alerts</h3>
                        <p className="text-[10px] font-bold text-[#451A03]">Automated Multi-Hazard Detection</p>
                      </div>
                    </div>
                    <p className="text-xs text-[#2E120D] font-medium leading-relaxed">
                      Continuous real-time ingestion of floods, earthquakes, cyclones, wildfires, and extreme weather from national agencies (NDMA, IMD, CWC, NCS).
                    </p>
                  </div>

                  <div className="help-glass-card rounded-2xl p-4 space-y-2">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#111111] text-[#E8C89A] border border-[#85431E]/40">
                        <Map className="h-5 w-5 text-emerald-400" />
                      </div>
                      <div>
                        <h3 className="text-sm font-black text-[#111111]">Live National Mapping</h3>
                        <p className="text-[10px] font-bold text-[#451A03]">Geospatial GIS Telemetry</p>
                      </div>
                    </div>
                    <p className="text-xs text-[#2E120D] font-medium leading-relaxed">
                      Interactive 3D/2D map with high-precision hazard bounding polygons, seismic epicenters, evacuation routes, and critical hospital/shelter pins.
                    </p>
                  </div>

                  <div className="help-glass-card rounded-2xl p-4 space-y-2">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#111111] text-[#E8C89A] border border-[#85431E]/40">
                        <Radio className="h-5 w-5 text-blue-400" />
                      </div>
                      <div>
                        <h3 className="text-sm font-black text-[#111111]">Situational Awareness</h3>
                        <p className="text-[10px] font-bold text-[#451A03]">Population & Infrastructure Impact</p>
                      </div>
                    </div>
                    <p className="text-xs text-[#2E120D] font-medium leading-relaxed">
                      Instant impact assessment calculating exposed population count, water levels, rainfall anomalies, and nearby rescue resources across 36 States & UTs.
                    </p>
                  </div>

                  <div className="help-glass-card rounded-2xl p-4 space-y-2">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#111111] text-[#E8C89A] border border-[#85431E]/40">
                        <Siren className="h-5 w-5 text-red-500" />
                      </div>
                      <div>
                        <h3 className="text-sm font-black text-[#111111]">Emergency Intelligence</h3>
                        <p className="text-[10px] font-bold text-[#451A03]">Direct 112 / Response Dispatch</p>
                      </div>
                    </div>
                    <p className="text-xs text-[#2E120D] font-medium leading-relaxed">
                      Integrated 1-tap telephony to Unified 112, Police 100, Fire 101, and Medical 108 with regional multilingual audio broadcasts.
                    </p>
                  </div>
                </div>

                {/* Primary Action Card: Install App CTA & Web Continue */}
                <div className="help-dark-card rounded-2xl p-5 sm:p-6 space-y-4">
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="space-y-1 text-center sm:text-left">
                      <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                        <h3 className="text-base sm:text-lg font-black text-white">
                          Install RAKSHAK-X on Your Device
                        </h3>
                        <span className="rounded bg-amber-500/20 border border-amber-400/30 px-2 py-0.5 text-[10px] font-mono font-bold text-amber-300">
                          PWA READY
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 font-medium max-w-xl">
                        Install as a standalone application on Android, iOS, Windows, macOS, or Linux for instant home screen launch, offline disaster caching, and faster response times.
                      </p>
                    </div>

                    {/* CTAs */}
                    <div className="flex flex-wrap items-center justify-center gap-2.5 shrink-0">
                      <button
                        type="button"
                        onClick={handleInstallClick}
                        className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#FFF4E5] via-[#E8B478] to-[#D39858] px-5 py-2.5 text-xs font-black text-[#111111] shadow-lg shadow-amber-900/30 hover:scale-105 active:scale-95 transition-all border border-[#85431E]/60 cursor-pointer"
                      >
                        <Download className="h-4 w-4 stroke-[2.5]" />
                        <span>INSTALL RAKSHAK-X</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleSelectStep(1)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-bold text-white hover:bg-white/20 transition-all cursor-pointer"
                      >
                        <span>CONTINUE ON WEB</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Step-by-step install guide collapse/view */}
                  {showInstallSteps && (
                    <div className="pt-4 border-t border-white/15 grid grid-cols-1 sm:grid-cols-3 gap-3 animate-scale-in">
                      <div className="rounded-xl border border-white/10 bg-white/5 p-3 space-y-1">
                        <div className="flex items-center gap-2 text-[#E8C89A]">
                          <Laptop className="h-4 w-4" />
                          <span className="text-xs font-bold">1. Chrome / Edge</span>
                        </div>
                        <p className="text-[11px] text-slate-300 leading-snug">
                          Click the <strong>Install Icon (⊕)</strong> in the right of your address bar or browser menu (⋮) → "Install RAKSHAK-X".
                        </p>
                      </div>

                      <div className="rounded-xl border border-white/10 bg-white/5 p-3 space-y-1">
                        <div className="flex items-center gap-2 text-[#E8C89A]">
                          <Smartphone className="h-4 w-4" />
                          <span className="text-xs font-bold">2. Android Chrome</span>
                        </div>
                        <p className="text-[11px] text-slate-300 leading-snug">
                          Tap browser menu (⋮) → Select <strong>"Add to Home screen"</strong> or <strong>"Install App"</strong>.
                        </p>
                      </div>

                      <div className="rounded-xl border border-white/10 bg-white/5 p-3 space-y-1">
                        <div className="flex items-center gap-2 text-[#E8C89A]">
                          <Smartphone className="h-4 w-4" />
                          <span className="text-xs font-bold">3. Apple iOS (Safari)</span>
                        </div>
                        <p className="text-[11px] text-slate-300 leading-snug">
                          Tap the <strong>Share Icon (⎋)</strong> at the bottom of Safari → Scroll down and tap <strong>"Add to Home Screen"</strong>.
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ─────────────────────────────────────────────────────────────────
                SECTION 2 — HOW TO USE RAKSHAK-X
               ───────────────────────────────────────────────────────────────── */}
            {currentStep === 1 && (
              <div className="space-y-6">
                {/* Title & Tagline */}
                <div className="text-center sm:text-left space-y-1.5">
                  <span className="text-[11px] font-black tracking-widest text-[#85431E] uppercase">
                    SECTION 02 • SYSTEM NAVIGATION & COMMAND MODULES
                  </span>
                  <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-[#111111] uppercase tracking-tight">
                    How to Use RAKSHAK-X
                  </h2>
                  <p className="text-xs sm:text-sm text-[#2E120D] font-bold max-w-3xl leading-relaxed">
                    The platform is organized into 5 primary operational modules accessible from the central navigation bar. Each module fulfills a vital role in national disaster management.
                  </p>
                </div>

                {/* Mock Navigation Bar Callout Graphic */}
                <div className="help-dark-card rounded-2xl p-4 sm:p-5 space-y-3">
                  <div className="flex items-center justify-between border-b border-white/15 pb-2">
                    <span className="text-[11px] font-mono font-bold text-[#E8C89A] uppercase tracking-wider">
                      PRIMARY NAVIGATION TRACK OVERVIEW
                    </span>
                    <span className="text-[10px] text-slate-400 font-medium">Click any module below to jump directly</span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 py-2">
                    <button
                      type="button"
                      onClick={() => handleNavigateToModule("/dashboard")}
                      className="help-mock-nav-pill active flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-black cursor-pointer hover:scale-105 transition-all"
                    >
                      <LayoutDashboard className="h-3.5 w-3.5 text-amber-400" />
                      <span>Overview (Dashboard)</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleNavigateToModule("/live-map")}
                      className="help-mock-nav-pill flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold text-slate-200 cursor-pointer hover:bg-white/20 transition-all"
                    >
                      <Map className="h-3.5 w-3.5 text-emerald-400" />
                      <span>Live Map</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleNavigateToModule("/alerts")}
                      className="help-mock-nav-pill flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold text-slate-200 cursor-pointer hover:bg-white/20 transition-all"
                    >
                      <ShieldAlert className="h-3.5 w-3.5 text-red-400" />
                      <span>Alerts (Command)</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleNavigateToModule("/flood-history")}
                      className="help-mock-nav-pill flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold text-slate-200 cursor-pointer hover:bg-white/20 transition-all"
                    >
                      <Waves className="h-3.5 w-3.5 text-blue-400" />
                      <span>Incident History</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleNavigateToModule("/analytics")}
                      className="help-mock-nav-pill flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold text-slate-200 cursor-pointer hover:bg-white/20 transition-all"
                    >
                      <BarChart3 className="h-3.5 w-3.5 text-purple-400" />
                      <span>Analytics</span>
                    </button>
                  </div>
                </div>

                {/* 5 Core Modules Detail Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {/* Dashboard */}
                  <div className="help-glass-card rounded-2xl p-4 flex flex-col justify-between space-y-2">
                    <div>
                      <div className="flex items-center justify-between gap-2 border-b border-[#85431E]/20 pb-2">
                        <div className="flex items-center gap-2">
                          <LayoutDashboard className="h-4 w-4 text-[#85431E]" />
                          <h3 className="text-sm font-black text-[#111111]">1. Dashboard (Overview)</h3>
                        </div>
                        <span className="text-[9px] font-mono font-black rounded bg-black/10 px-1.5 py-0.5 text-[#2E120D]">
                          /dashboard
                        </span>
                      </div>
                      <p className="text-xs text-[#2E120D] font-medium leading-relaxed mt-2">
                        <strong>Purpose:</strong> Get the overall national emergency situation at a glance. Includes total active hazard counts, national risk meter, live telemetry ingestion status, and quick access to emergency hotlines.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleNavigateToModule("/dashboard")}
                      className="self-start inline-flex items-center gap-1 text-[11px] font-black text-[#111111] hover:underline cursor-pointer pt-1"
                    >
                      <span>Open Dashboard</span>
                      <ExternalLink className="h-3 w-3" />
                    </button>
                  </div>

                  {/* Live Map */}
                  <div className="help-glass-card rounded-2xl p-4 flex flex-col justify-between space-y-2">
                    <div>
                      <div className="flex items-center justify-between gap-2 border-b border-[#85431E]/20 pb-2">
                        <div className="flex items-center gap-2">
                          <Map className="h-4 w-4 text-emerald-800" />
                          <h3 className="text-sm font-black text-[#111111]">2. Live Map</h3>
                        </div>
                        <span className="text-[9px] font-mono font-black rounded bg-black/10 px-1.5 py-0.5 text-[#2E120D]">
                          /live-map
                        </span>
                      </div>
                      <p className="text-xs text-[#2E120D] font-medium leading-relaxed mt-2">
                        <strong>Purpose:</strong> View active disasters and alerts geographically across India. Toggle satellite/terrain layers, inspect flood inundation zones, and inspect live hospital and shelter pins.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleNavigateToModule("/live-map")}
                      className="self-start inline-flex items-center gap-1 text-[11px] font-black text-[#111111] hover:underline cursor-pointer pt-1"
                    >
                      <span>Open Live Map</span>
                      <ExternalLink className="h-3 w-3" />
                    </button>
                  </div>

                  {/* Command */}
                  <div className="help-glass-card rounded-2xl p-4 flex flex-col justify-between space-y-2">
                    <div>
                      <div className="flex items-center justify-between gap-2 border-b border-[#85431E]/20 pb-2">
                        <div className="flex items-center gap-2">
                          <Siren className="h-4 w-4 text-red-700" />
                          <h3 className="text-sm font-black text-[#111111]">3. Command Hub</h3>
                        </div>
                        <span className="text-[9px] font-mono font-black rounded bg-black/10 px-1.5 py-0.5 text-[#2E120D]">
                          TOP CONTROL
                        </span>
                      </div>
                      <p className="text-xs text-[#2E120D] font-medium leading-relaxed mt-2">
                        <strong>Purpose:</strong> Monitor important emergency information and operational status. Access Emergency SOS (112, 100, 101, 108), real-time alerts drawer, and Crisis Crew operational credentials.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        handleClose();
                        setEmergencySosOpen(true);
                      }}
                      className="self-start inline-flex items-center gap-1 text-[11px] font-black text-red-800 hover:underline cursor-pointer pt-1"
                    >
                      <span>Open Emergency SOS</span>
                      <ExternalLink className="h-3 w-3" />
                    </button>
                  </div>

                  {/* Intelligence & Alerts */}
                  <div className="help-glass-card rounded-2xl p-4 flex flex-col justify-between space-y-2">
                    <div>
                      <div className="flex items-center justify-between gap-2 border-b border-[#85431E]/20 pb-2">
                        <div className="flex items-center gap-2">
                          <ShieldAlert className="h-4 w-4 text-amber-700" />
                          <h3 className="text-sm font-black text-[#111111]">4. Intelligence (Alerts)</h3>
                        </div>
                        <span className="text-[9px] font-mono font-black rounded bg-black/10 px-1.5 py-0.5 text-[#2E120D]">
                          /alerts
                        </span>
                      </div>
                      <p className="text-xs text-[#2E120D] font-medium leading-relaxed mt-2">
                        <strong>Purpose:</strong> Understand alerts, affected areas, severity and emergency intelligence. Deep-dive into technical parameters, audio advisories, and survival safety checklists.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleNavigateToModule("/alerts")}
                      className="self-start inline-flex items-center gap-1 text-[11px] font-black text-[#111111] hover:underline cursor-pointer pt-1"
                    >
                      <span>Open Alerts Grid</span>
                      <ExternalLink className="h-3 w-3" />
                    </button>
                  </div>

                  {/* Analytics */}
                  <div className="help-glass-card rounded-2xl p-4 flex flex-col justify-between space-y-2 md:col-span-2">
                    <div>
                      <div className="flex items-center justify-between gap-2 border-b border-[#85431E]/20 pb-2">
                        <div className="flex items-center gap-2">
                          <BarChart3 className="h-4 w-4 text-purple-800" />
                          <h3 className="text-sm font-black text-[#111111]">5. Analytics & Incident Archive</h3>
                        </div>
                        <span className="text-[9px] font-mono font-black rounded bg-black/10 px-1.5 py-0.5 text-[#2E120D]">
                          /analytics & /flood-history
                        </span>
                      </div>
                      <p className="text-xs text-[#2E120D] font-medium leading-relaxed mt-2">
                        <strong>Purpose:</strong> Analyze historical and current disaster trends. Examine 5-year flood impact frequencies, rainfall anomalies, critical infrastructure vulnerability metrics, and photographic disaster evidence.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleNavigateToModule("/analytics")}
                      className="self-start inline-flex items-center gap-1 text-[11px] font-black text-[#111111] hover:underline cursor-pointer pt-1"
                    >
                      <span>Open Analytics Grid</span>
                      <ExternalLink className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* ─────────────────────────────────────────────────────────────────
                SECTION 3 — LIVE ALERTS & LOCATIONS
               ───────────────────────────────────────────────────────────────── */}
            {currentStep === 2 && (
              <div className="space-y-6">
                {/* Title & Tagline */}
                <div className="text-center sm:text-left space-y-1.5">
                  <span className="text-[11px] font-black tracking-widest text-[#85431E] uppercase">
                    SECTION 03 • HAZARD TELEMETRY & GEOGRAPHIC MONITORING
                  </span>
                  <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-[#111111] uppercase tracking-tight">
                    Stay Updated with Live Disaster Alerts
                  </h2>
                  <p className="text-xs sm:text-sm text-[#2E120D] font-bold max-w-3xl leading-relaxed">
                    RAKSHAK-X connects directly to national sensor grids across India. Every alert is geo-tagged, severity-ranked, and enriched with real-time operational context.
                  </p>
                </div>

                {/* 4 Severity Tiers Visual Banner */}
                <div className="help-dark-card rounded-2xl p-4 sm:p-5 space-y-3">
                  <div className="flex items-center justify-between border-b border-white/15 pb-2">
                    <span className="text-[11px] font-mono font-bold text-[#E8C89A] uppercase tracking-wider">
                      OFFICIAL 4-STAGE SEVERITY SCALE
                    </span>
                    <span className="text-[10px] text-slate-400 font-medium">Standard NDMA/IMD Scale</span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black text-emerald-400">LOW</span>
                        <span className="h-2 w-2 rounded-full bg-emerald-400" />
                      </div>
                      <p className="text-[10px] text-slate-300 font-medium leading-snug">
                        Early advisory. Routine monitoring with standard precautionary awareness.
                      </p>
                    </div>

                    <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black text-amber-400">MEDIUM</span>
                        <span className="h-2 w-2 rounded-full bg-amber-400" />
                      </div>
                      <p className="text-[10px] text-slate-300 font-medium leading-snug">
                        Developing threat. Check communications, secure equipment and stay alert.
                      </p>
                    </div>

                    <div className="rounded-xl border border-orange-500/40 bg-orange-500/10 p-3 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black text-orange-400">HIGH</span>
                        <span className="h-2 w-2 rounded-full bg-orange-400" />
                      </div>
                      <p className="text-[10px] text-slate-300 font-medium leading-snug">
                        Dangerous condition. Evacuation readiness and active protective measures.
                      </p>
                    </div>

                    <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-black text-red-400">CRITICAL</span>
                        <span className="h-2 w-2 rounded-full bg-red-400 animate-pulse" />
                      </div>
                      <p className="text-[10px] text-slate-300 font-medium leading-snug">
                        Extreme emergency. Life safety hazard; immediate evacuation / response.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Map Controls & Location Filtering Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {/* Live Map Controls */}
                  <div className="help-glass-card rounded-2xl p-4 space-y-3">
                    <div className="flex items-center gap-2 border-b border-[#85431E]/20 pb-2">
                      <Compass className="h-4 w-4 text-[#85431E]" />
                      <h3 className="text-sm font-black text-[#111111]">Live Map Layer Controls</h3>
                    </div>

                    <div className="space-y-2 text-xs text-[#2E120D]">
                      <div className="flex items-start gap-2">
                        <span className="font-black text-[#111111] shrink-0">🛰️ Satellite:</span>
                        <span className="font-medium">High-resolution multispectral imagery to track cyclone paths & cloud cover.</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <span className="font-black text-[#111111] shrink-0">🗺️ Default:</span>
                        <span className="font-medium">Clean vector street map showing road connectivity and municipal buildings.</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <span className="font-black text-[#111111] shrink-0">🏔️ Terrain:</span>
                        <span className="font-medium">Topographical elevation contours to predict river runoff and landslide flow.</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <span className="font-black text-[#111111] shrink-0">📋 Map Details:</span>
                        <span className="font-medium">Toggle flood polygons, hospital telemetry, cyclone shelters, and district lines.</span>
                      </div>
                    </div>
                  </div>

                  {/* Location Filtering & Jurisdiction */}
                  <div className="help-glass-card rounded-2xl p-4 space-y-3">
                    <div className="flex items-center gap-2 border-b border-[#85431E]/20 pb-2">
                      <SlidersHorizontal className="h-4 w-4 text-[#85431E]" />
                      <h3 className="text-sm font-black text-[#111111]">Jurisdiction & Location Filtering</h3>
                    </div>

                    <p className="text-xs text-[#2E120D] font-medium leading-relaxed">
                      Filter the entire platform to your state or district using the top-right <strong>Jurisdiction Selector</strong>:
                    </p>

                    <div className="rounded-xl border border-[#85431E]/30 bg-black/5 p-2.5 space-y-1.5 text-xs text-[#111111]">
                      <div className="flex items-center gap-2">
                        <span className="h-4 w-4 rounded-full bg-[#111111] text-[#E8C89A] flex items-center justify-center text-[10px] font-bold">1</span>
                        <span className="font-bold">Select All India or any of 36 States/UTs.</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="h-4 w-4 rounded-full bg-[#111111] text-[#E8C89A] flex items-center justify-center text-[10px] font-bold">2</span>
                        <span className="font-bold">Automatic Map Zoom & Localized Alert Feed.</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="h-4 w-4 rounded-full bg-[#111111] text-[#E8C89A] flex items-center justify-center text-[10px] font-bold">3</span>
                        <span className="font-bold">Access local emergency hospital & shelter assets.</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ─────────────────────────────────────────────────────────────────
                SECTION 4 — UNDERSTAND ALERTS & TAKE ACTION
               ───────────────────────────────────────────────────────────────── */}
            {currentStep === 3 && (
              <div className="space-y-6">
                {/* Title & Tagline */}
                <div className="text-center sm:text-left space-y-1.5">
                  <span className="text-[11px] font-black tracking-widest text-[#85431E] uppercase">
                    SECTION 04 • CRITICAL ACTION PROTOCOLS & VERIFICATION
                  </span>
                  <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-[#111111] uppercase tracking-tight">
                    Understand Alerts. Stay Safe.
                  </h2>
                  <p className="text-xs sm:text-sm text-[#2E120D] font-bold max-w-3xl leading-relaxed">
                    Clear guidance on how to interpret emergency alerts, verify official sources, and take life-saving actions using RAKSHAK-X built-in features.
                  </p>
                </div>

                {/* Golden Safety Rule Callout */}
                <div className="rounded-2xl border-2 border-red-600/70 bg-gradient-to-r from-[#1C0A07] via-[#2E120D] to-[#1C0A07] p-4 sm:p-5 text-white shadow-xl flex items-center gap-3.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-600 text-white shadow-md shadow-red-600/40">
                    <AlertTriangle className="h-6 w-6 stroke-[2.5]" />
                  </div>
                  <div>
                    <h3 className="text-sm sm:text-base font-black text-amber-300 uppercase tracking-wide">
                      MANDATORY DISASTER ACTION PRINCIPLE
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-200 font-semibold mt-0.5 leading-snug">
                      "Always check the alert source, affected location and latest update before taking action."
                    </p>
                  </div>
                </div>

                {/* Alert Anatomy Breakdown Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {/* What an alert contains */}
                  <div className="help-glass-card rounded-2xl p-4 space-y-3">
                    <div className="flex items-center gap-2 border-b border-[#85431E]/20 pb-2">
                      <FileText className="h-4 w-4 text-[#85431E]" />
                      <h3 className="text-sm font-black text-[#111111]">Anatomy of an Alert Card</h3>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="p-2 rounded-lg bg-black/5 border border-[#85431E]/20">
                        <span className="font-black text-[#111111] block">1. Event Type</span>
                        <span className="text-[10px] text-[#451A03]">Flood, Cyclone, Earthquake, Fire</span>
                      </div>
                      <div className="p-2 rounded-lg bg-black/5 border border-[#85431E]/20">
                        <span className="font-black text-[#111111] block">2. Severity Tier</span>
                        <span className="text-[10px] text-[#451A03]">Green, Yellow, Orange, Red</span>
                      </div>
                      <div className="p-2 rounded-lg bg-black/5 border border-[#85431E]/20">
                        <span className="font-black text-[#111111] block">3. Location</span>
                        <span className="text-[10px] text-[#451A03]">District & State Geobound</span>
                      </div>
                      <div className="p-2 rounded-lg bg-black/5 border border-[#85431E]/20">
                        <span className="font-black text-[#111111] block">4. Date & Validity</span>
                        <span className="text-[10px] text-[#451A03]">Issuance & Expiry Window</span>
                      </div>
                      <div className="p-2 rounded-lg bg-black/5 border border-[#85431E]/20">
                        <span className="font-black text-[#111111] block">5. Official Source</span>
                        <span className="text-[10px] text-[#451A03]">NDMA, IMD, CWC, NCS, SEOC</span>
                      </div>
                      <div className="p-2 rounded-lg bg-black/5 border border-[#85431E]/20">
                        <span className="font-black text-[#111111] block">6. Action Advisory</span>
                        <span className="text-[10px] text-[#451A03]">Standard Operating Procedures</span>
                      </div>
                    </div>
                  </div>

                  {/* Real Action Tools in RAKSHAK-X */}
                  <div className="help-glass-card rounded-2xl p-4 space-y-3">
                    <div className="flex items-center gap-2 border-b border-[#85431E]/20 pb-2">
                      <Sparkles className="h-4 w-4 text-[#85431E]" />
                      <h3 className="text-sm font-black text-[#111111]">Built-in Action Tools</h3>
                    </div>

                    <div className="space-y-2 text-xs text-[#2E120D]">
                      <div className="flex items-start gap-2">
                        <span className="font-black text-[#111111] shrink-0">🗺️ Map Pinpoint:</span>
                        <span className="font-medium">Directly zoom to the epicenter and inspect surrounding buffer zones on the Live Map.</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <span className="font-black text-[#111111] shrink-0">🌐 11-Language Translation:</span>
                        <span className="font-medium">Translate advisories into Hindi, Odia, Bengali, Tamil, Telugu, and more with audio speech.</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <span className="font-black text-[#111111] shrink-0">📤 Official Share:</span>
                        <span className="font-medium">Disseminate official advisories to emergency workers and community groups.</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <span className="font-black text-[#111111] shrink-0">🚨 Emergency SOS:</span>
                        <span className="font-medium">Instant 1-tap call to Unified 112, Police 100, Fire 101, and Ambulance 108.</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* =========================================================================
            BOTTOM NAVIGATION CONTROLS & PROGRESS DOTS
           ========================================================================= */}
        <div className="relative z-20 px-5 py-4 sm:px-8 sm:py-4 bg-[#2E120D]/90 border-t border-[#85431E]/40 shrink-0 flex items-center justify-between gap-3 text-white backdrop-blur-md">
          {/* Left Action: Close Button */}
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close Guide"
            className="px-3.5 py-1.5 rounded-xl border border-white/20 bg-white/5 text-xs font-bold text-slate-300 hover:bg-white/15 hover:text-white transition-all cursor-pointer"
          >
            Close
          </button>

          {/* Center Progress Dots: ● ○ ○ ○ */}
          <div className="flex items-center gap-2">
            {[0, 1, 2, 3].map((dotIdx) => {
              const isDotActive = dotIdx === currentStep;
              return (
                <button
                  key={dotIdx}
                  type="button"
                  onClick={() => handleSelectStep(dotIdx)}
                  aria-label={`Go to step ${dotIdx + 1}`}
                  className={`transition-all duration-300 rounded-full cursor-pointer ${
                    isDotActive
                      ? "h-2.5 w-7 bg-gradient-to-r from-[#E8C89A] to-[#D49D60] shadow-sm shadow-amber-500/50"
                      : "h-2.5 w-2.5 bg-white/25 hover:bg-white/50"
                  }`}
                />
              );
            })}
          </div>

          {/* Right Action: Back & Next / Finish */}
          <div className="flex items-center gap-2">
            {currentStep > 0 && (
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous step"
                className="flex items-center gap-1 px-3.5 py-1.5 rounded-xl border border-white/20 bg-white/10 text-xs font-bold text-white hover:bg-white/20 transition-all cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
                <span className="hidden sm:inline">Back</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleNext}
              aria-label={currentStep === 3 ? "Finish Guide" : "Next step"}
              className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-gradient-to-r from-[#FFF4E5] via-[#E8B478] to-[#D39858] text-xs font-black text-[#111111] shadow-md shadow-amber-900/40 hover:scale-105 active:scale-95 transition-all border border-[#85431E]/60 cursor-pointer"
            >
              <span>{currentStep === 3 ? "Finish" : "Next"}</span>
              <ChevronRight className="h-4 w-4 stroke-[2.5]" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
