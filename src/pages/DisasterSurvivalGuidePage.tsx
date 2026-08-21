import * as React from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  BookOpen,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  Package,
  Clock,
  Radio,
  Share2,
  Printer,
  Waves,
  Wind,
  Flame,
  Activity,
  Sun,
  Zap,
  Mountain,
  Snowflake,
  CloudLightning,
  CloudRain,
  CloudFog,
  Droplet,
  Users,
  ShieldAlert,
  Train,
  Plane,
  Anchor,
  Factory,
  Biohazard,
  Trees,
  Pickaxe,
  AlertOctagon,
  Building,
  ThermometerSnowflake,
  SunDim,
  Layers,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SearchBar } from "@/components/ui/search-bar";
import { DISASTER_GUIDES, type DisasterGuideItem } from "@/data/survivalGuideData";
import { toast } from "@/stores/toastStore";

// Micro-animation class helper based on hazard type
function getIconMicroAnimationClass(disasterId: string): string {
  switch (disasterId) {
    case "lightning":
      return "hazard-icon-lightning";
    case "cyclone":
    case "severe-storm":
      return "hazard-icon-cyclone";
    case "earthquake":
      return "hazard-icon-quake";
    case "flood":
    case "tsunami":
    case "coastal-flooding":
    case "flash-flood":
    case "glof":
    case "dam-failure":
      return "hazard-icon-wave";
    case "wildfire":
    case "urban-fire":
    case "volcano":
      return "hazard-icon-fire";
    case "landslide":
    case "avalanche":
      return "hazard-icon-landslide";
    case "heatwave":
      return "hazard-icon-heat";
    default:
      return "";
  }
}

// Icon mapping helper — returns clean, high-visibility SVG icons with solid stroke
function renderDisasterIcon(iconName: string, className = "h-5 w-5", disasterId = "") {
  const animClass = getIconMicroAnimationClass(disasterId);
  const combinedClass = `${className} ${animClass}`.trim();

  switch (iconName) {
    case "Waves":
      return <Waves className={combinedClass} aria-hidden="true" />;
    case "Wind":
      return <Wind className={combinedClass} aria-hidden="true" />;
    case "Activity":
      return <Activity className={combinedClass} aria-hidden="true" />;
    case "Mountain":
      return <Mountain className={combinedClass} aria-hidden="true" />;
    case "Snowflake":
      return <Snowflake className={combinedClass} aria-hidden="true" />;
    case "Zap":
      return <Zap className={combinedClass} aria-hidden="true" />;
    case "CloudLightning":
      return <CloudLightning className={combinedClass} aria-hidden="true" />;
    case "Sun":
      return <Sun className={combinedClass} aria-hidden="true" />;
    case "ThermometerSnowflake":
      return <ThermometerSnowflake className={combinedClass} aria-hidden="true" />;
    case "SunDim":
      return <SunDim className={combinedClass} aria-hidden="true" />;
    case "Flame":
      return <Flame className={combinedClass} aria-hidden="true" />;
    case "Biohazard":
      return <Biohazard className={combinedClass} aria-hidden="true" />;
    case "Factory":
      return <Factory className={combinedClass} aria-hidden="true" />;
    case "Radio":
      return <Radio className={combinedClass} aria-hidden="true" />;
    case "Building":
      return <Building className={combinedClass} aria-hidden="true" />;
    case "Train":
      return <Train className={combinedClass} aria-hidden="true" />;
    case "Plane":
      return <Plane className={combinedClass} aria-hidden="true" />;
    case "Anchor":
      return <Anchor className={combinedClass} aria-hidden="true" />;
    case "Users":
      return <Users className={combinedClass} aria-hidden="true" />;
    case "ShieldAlert":
      return <ShieldAlert className={combinedClass} aria-hidden="true" />;
    case "Droplet":
      return <Droplet className={combinedClass} aria-hidden="true" />;
    case "Trees":
      return <Trees className={combinedClass} aria-hidden="true" />;
    case "Pickaxe":
      return <Pickaxe className={combinedClass} aria-hidden="true" />;
    case "CloudFog":
      return <CloudFog className={combinedClass} aria-hidden="true" />;
    case "CloudRain":
      return <CloudRain className={combinedClass} aria-hidden="true" />;
    case "AlertOctagon":
      return <AlertOctagon className={combinedClass} aria-hidden="true" />;
    case "Layers":
      return <Layers className={combinedClass} aria-hidden="true" />;
    default:
      return <AlertTriangle className={combinedClass} aria-hidden="true" />;
  }
}

export default function DisasterSurvivalGuidePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = React.useState("");
  const [selectedFilter, setSelectedFilter] = React.useState<string>("all");
  const [clickAnimKey, setClickAnimKey] = React.useState(0);

  const selectedDisasterId = searchParams.get("disaster");

  const activeDisaster = React.useMemo(() => {
    if (!selectedDisasterId) return null;
    return DISASTER_GUIDES.find((d) => d.id === selectedDisasterId) || null;
  }, [selectedDisasterId]);

  const filteredDisasters = React.useMemo(() => {
    return DISASTER_GUIDES.filter((item) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        q === "" ||
        item.name.toLowerCase().includes(q) ||
        item.tagline.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.categoryLabel.toLowerCase().includes(q);

      const matchesFilter =
        selectedFilter === "all" ||
        item.categoryType === selectedFilter ||
        (selectedFilter === "hydrological" && (item.categoryLabel === "Hydrological" || item.categoryLabel === "Oceanographic")) ||
        (selectedFilter === "geophysical" && (item.categoryLabel === "Geophysical" || item.categoryLabel === "Cryospheric")) ||
        (selectedFilter === "hazmat" && (item.categoryLabel === "Hazmat" || item.categoryLabel === "Industrial" || item.categoryLabel === "Radiological"));

      return matchesSearch && matchesFilter;
    });
  }, [searchQuery, selectedFilter]);

  const selectDisaster = (id: string | null) => {
    setClickAnimKey((prev) => prev + 1);
    if (id) {
      setSearchParams({ disaster: id });
    } else {
      setSearchParams({});
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleShare = (disasterName: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      toast.success("Guidance link copied", {
        description: `Direct emergency guidance link for ${disasterName} copied to clipboard.`,
      });
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="rakshak-survival-guide-page relative overflow-hidden space-y-6 pb-16">
      {/* Ambient Moving Warm Glows */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden z-0" aria-hidden="true">
        <div className="futuristic-cyber-grid" />
        <div className="absolute -top-20 left-[10%] h-[450px] w-[450px] rounded-full bg-[#D39858] opacity-15 blur-[130px]" />
        <div className="absolute top-[40%] right-[5%] h-[480px] w-[480px] rounded-full bg-[#85431E] opacity-15 blur-[140px]" />
      </div>

      <div className="relative z-10 space-y-6">
        {/* Detail View — Lightning-Slide Entrance + Single Light-Sweep Reflection */}
        {activeDisaster ? (
          <div
            key={`detail-${activeDisaster.id}-${clickAnimKey}`}
            className="relative space-y-6 animate-lightning-slide overflow-hidden"
          >
            <div className="rakshak-single-sweep" aria-hidden="true" />

            {/* Top Navigation Bar */}
            <div className="rakshak-gold-alert-card lightning-card-interactive flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#85431E]/40 p-4 shadow-sm">
              <Button
                variant="outline"
                size="sm"
                onClick={() => selectDisaster(null)}
                className="gap-2 text-xs font-bold !bg-[#2E120D] !text-white hover:!bg-black !border-[#85431E]/50 shadow-xs active:scale-95 transition-transform"
              >
                <ArrowLeft className="h-4 w-4 text-[#D39858]" />
                <span>← Back to Disaster Guide</span>
              </Button>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="xs"
                  onClick={() => handleShare(activeDisaster.name)}
                  className="gap-1.5 text-xs font-bold !bg-[#2E120D] !text-white hover:!bg-black !border-[#85431E]/50 shadow-xs active:scale-95 transition-transform"
                  title="Copy link"
                >
                  <Share2 className="h-3.5 w-3.5 text-[#D39858]" />
                  <span>Share</span>
                </Button>
                <Button
                  variant="outline"
                  size="xs"
                  onClick={handlePrint}
                  className="gap-1.5 text-xs font-bold !bg-[#2E120D] !text-white hover:!bg-black !border-[#85431E]/50 shadow-xs active:scale-95 transition-transform"
                  title="Print emergency guide"
                >
                  <Printer className="h-3.5 w-3.5 text-[#D39858]" />
                  <span>Print PDF</span>
                </Button>
              </div>
            </div>

            {/* Disaster Hero Header — Premium Gold-Plated */}
            <div className="rakshak-gold-alert-card lightning-card-interactive relative rounded-3xl border border-[#85431E]/50 p-6 sm:p-8 shadow-2xl overflow-hidden">
              <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-5">
                <div className="flex items-start gap-4">
                  {/* High-Contrast Container with Dark Black Disaster Icon */}
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#2E120D] text-[#D39858] border border-[#85431E]/50 shadow-md transition-transform duration-300 hover:scale-105">
                    {renderDisasterIcon(
                      activeDisaster.iconName,
                      "h-8 w-8 text-[#D39858] stroke-[2.4]",
                      activeDisaster.id
                    )}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-[#2E120D] px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-white border border-[#85431E]/50 shadow-xs">
                        {activeDisaster.categoryLabel}
                      </span>
                      <span
                        className={`rounded-md px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-white shadow-xs ${
                          activeDisaster.severityLevel === "critical"
                            ? "bg-[#7F1D1D] border border-[#991B1B]"
                            : "bg-[#85431E] border border-[#A15324]"
                        }`}
                      >
                        {activeDisaster.severityLevel} PRIORITY
                      </span>
                    </div>

                    <h1 className="mt-2 text-2xl sm:text-3xl font-black tracking-tight text-[#111111]">
                      {activeDisaster.name.toUpperCase()}
                    </h1>
                    <p className="mt-1 text-sm text-[#2E120D] font-black">{activeDisaster.tagline}</p>
                    <p className="mt-2 text-xs sm:text-sm text-[#2E120D] max-w-2xl leading-relaxed font-bold">
                      {activeDisaster.description}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-2 rounded-2xl bg-[#BA7B3C]/25 border border-[#85431E]/40 p-4 shrink-0 md:max-w-xs shadow-xs">
                  <span className="text-[10px] font-black uppercase tracking-wider text-[#111111]">
                    Authoritative Alert Source
                  </span>
                  <span className="text-xs font-black text-[#111111] leading-snug">
                    {activeDisaster.officialAlertAgency}
                  </span>
                  <div className="mt-1 flex items-center gap-1.5 text-[11px] text-[#14532D] font-black">
                    <span className="h-2 w-2 rounded-full bg-[#14532D] animate-pulse" />
                    <span>NDMA & Civil Defense Aligned</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Active Rising & Emergency Guidance Directives Panel */}
            {activeDisaster.emergencyGuidance && activeDisaster.emergencyGuidance.length > 0 && (
              <div className="rakshak-gold-alert-card lightning-card-interactive rounded-3xl border border-[#85431E]/40 p-5 sm:p-6 shadow-xl space-y-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#2E120D] text-[#D39858] border border-[#85431E]/50 shadow-sm">
                    <ShieldAlert className="h-4.5 w-4.5 text-[#D39858]" />
                  </div>
                  <div>
                    <h2 className="text-base font-black text-[#111111] tracking-tight">
                      EMERGENCY GUIDANCE & ACTIVE RISING DIRECTIVES
                    </h2>
                    <p className="text-[11px] text-[#2E120D] font-bold">
                      Tactical immediate response procedures during rapid water inundation and surge onset
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  {activeDisaster.emergencyGuidance.map((guidance, idx) => (
                    <div
                      key={idx}
                      className="bg-[#BA7B3C]/20 border border-[#85431E]/30 rounded-2xl p-3.5 text-xs sm:text-sm text-[#2E120D] font-bold shadow-xs flex items-start gap-3"
                    >
                      <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#2E120D] text-[#D39858] font-black text-xs mt-0.5">
                        {idx + 1}
                      </div>
                      <span className="leading-relaxed">{guidance}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* DO and DO NOT Interactive Guidance Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* DO SECTION — MANDATORY ACTIONS (Green Accents on Gold-Plated Card) */}
              <div className="rakshak-gold-alert-card lightning-card-interactive rounded-3xl border-2 border-[#14532D]/50 p-6 shadow-xl relative overflow-hidden flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-[#85431E]/30 pb-3.5">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#14532D] text-white shadow-sm">
                        <CheckCircle2 className="h-5 w-5 stroke-[2.4]" />
                      </div>
                      <div>
                        <h2 className="text-lg font-black text-[#14532D] tracking-tight">
                          ✓ DO (MANDATORY ACTIONS)
                        </h2>
                        <span className="text-[11px] font-bold text-[#2E120D]">
                          Recommended safety measures to preserve life
                        </span>
                      </div>
                    </div>
                    <span className="rounded-full bg-[#14532D] px-2.5 py-0.5 text-xs font-black text-white shadow-xs">
                      {activeDisaster.dos.length} Steps
                    </span>
                  </div>

                  <ul className="space-y-3 pt-1">
                    {activeDisaster.dos.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-3 text-xs sm:text-sm text-[#2E120D] leading-relaxed">
                        <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#14532D] text-white mt-0.5 font-black text-xs shadow-xs">
                          ✓
                        </div>
                        <span className="font-bold text-[#111111]">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 pt-3 border-t border-[#85431E]/30 flex items-center justify-between text-[11px] text-[#14532D] font-black">
                  <span>Standard Operating Procedure</span>
                  <span>Safety Verified ✓</span>
                </div>
              </div>

              {/* DO NOT SECTION — CRITICAL WARNINGS (Red Accents on Gold-Plated Card) */}
              <div className="rakshak-gold-alert-card lightning-card-interactive rounded-3xl border-2 border-[#7F1D1D]/50 p-6 shadow-xl relative overflow-hidden flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-[#85431E]/30 pb-3.5">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#7F1D1D] text-white shadow-sm">
                        <XCircle className="h-5 w-5 stroke-[2.4]" />
                      </div>
                      <div>
                        <h2 className="text-lg font-black text-[#7F1D1D] tracking-tight">
                          ✕ DO NOT (CRITICAL WARNINGS)
                        </h2>
                        <span className="text-[11px] font-bold text-[#2E120D]">
                          Hazardous actions that escalate casualties
                        </span>
                      </div>
                    </div>
                    <span className="rounded-full bg-[#7F1D1D] px-2.5 py-0.5 text-xs font-black text-white shadow-xs">
                      {activeDisaster.donts.length} Warnings
                    </span>
                  </div>

                  <ul className="space-y-3 pt-1">
                    {activeDisaster.donts.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-3 text-xs sm:text-sm text-[#2E120D] leading-relaxed">
                        <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#7F1D1D] text-white mt-0.5 font-black text-xs shadow-xs">
                          ✕
                        </div>
                        <span className="font-bold text-[#111111]">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 pt-3 border-t border-[#85431E]/30 flex items-center justify-between text-[11px] text-[#7F1D1D] font-black">
                  <span>Hazard Mitigation Rule</span>
                  <span>Avoid High Risk ✕</span>
                </div>
              </div>
            </div>

            {/* Preparedness, Recommended Actions/Graph & Evacuation Protocol */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              {/* 1. Pre-Disaster Preparedness Card */}
              <Card className="rakshak-gold-alert-card lightning-card-interactive rounded-3xl border border-[#85431E]/40 p-5 shadow-xl space-y-3.5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2.5 text-sm font-black text-[#111111] uppercase tracking-wider pb-2 border-b border-[#85431E]/30">
                    <ShieldCheck className="h-5 w-5 text-[#85431E]" />
                    <span>Pre-Disaster Preparedness</span>
                  </div>
                  <ul className="space-y-2.5 text-xs text-[#2E120D] font-bold mt-3">
                    {activeDisaster.preparedness.map((p, i) => (
                      <li key={i} className="flex items-start gap-2.5 leading-relaxed">
                        <span className="text-[#85431E] font-black text-sm">•</span>
                        <span>{p}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Preparedness Readiness Indicator */}
                <div className="pt-3 border-t border-[#85431E]/30 space-y-1.5">
                  <div className="flex items-center justify-between text-[10px] font-black text-[#111111]">
                    <span>Preparedness Target</span>
                    <span className="text-[#14532D]">85% Ready</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-[#BA7B3C]/30 overflow-hidden border border-[#85431E]/30">
                    <div className="h-full bg-[#14532D] rounded-full w-[85%]" />
                  </div>
                </div>
              </Card>

              {/* 2. Recommended Actions & Grab Kit + Inundation Phase Chart */}
              <Card className="rakshak-gold-alert-card lightning-card-interactive rounded-3xl border border-[#85431E]/40 p-5 shadow-xl space-y-3.5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2.5 text-sm font-black text-[#111111] uppercase tracking-wider pb-2 border-b border-[#85431E]/30">
                    <Package className="h-5 w-5 text-[#85431E]" />
                    <span>Recommended Grab Kit & Actions</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-2.5">
                    {activeDisaster.emergencyKit.map((item, i) => (
                      <span
                        key={i}
                        className="rounded-xl border border-[#85431E]/40 bg-[#2E120D] px-2.5 py-1 text-xs font-bold text-white shadow-xs"
                      >
                        📦 {item}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Preparedness Phase Timeline Indicator */}
                <div className="pt-3 border-t border-[#85431E]/30 space-y-1.5">
                  <div className="flex items-center justify-between text-[10px] font-black text-[#111111]">
                    <span>Inundation Phase Progression</span>
                    <span className="text-[#85431E]">Phase 2: Rising</span>
                  </div>
                  <div className="grid grid-cols-4 gap-1 text-[9px] font-black text-center">
                    <div className="bg-[#14532D] text-white rounded-md py-1">Alert</div>
                    <div className="bg-[#85431E] text-white rounded-md py-1 ring-1 ring-[#D39858]">Rising</div>
                    <div className="bg-[#BA7B3C]/30 text-[#111111] rounded-md py-1">Peak</div>
                    <div className="bg-[#BA7B3C]/30 text-[#111111] rounded-md py-1">Recede</div>
                  </div>
                </div>
              </Card>

              {/* 3. How to Evacuate Card */}
              <Card className="rakshak-gold-alert-card lightning-card-interactive rounded-3xl border border-[#85431E]/40 p-5 shadow-xl space-y-3.5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2.5 text-sm font-black text-[#111111] uppercase tracking-wider pb-2 border-b border-[#85431E]/30">
                    <Clock className="h-5 w-5 text-[#7F1D1D]" />
                    <span>How to Evacuate</span>
                  </div>
                  <p className="text-xs text-[#2E120D] leading-relaxed font-bold mt-3">
                    {activeDisaster.whenToEvacuate}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#85431E]/30">
                  <div className="bg-[#7F1D1D] text-white p-2.5 px-3 rounded-xl border border-[#991B1B] flex items-center justify-between text-[11px] font-black shadow-xs">
                    <span>Emergency Helpline</span>
                    <span>Dial 112 (National Toll-Free)</span>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        ) : (
          /* Directory View — Lightning Slide Entrance on Open & Filter */
          <div
            key={`directory-${selectedFilter}-${clickAnimKey}`}
            className="space-y-6 animate-lightning-slide relative overflow-hidden"
          >
            <div className="rakshak-single-sweep" aria-hidden="true" />

            {/* Header Command Console */}
            <div className="rakshak-gold-alert-card lightning-card-interactive relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between rounded-3xl p-5 sm:p-6 shadow-xl border border-[#85431E]/40 overflow-hidden">
              <div className="relative z-10 flex items-center gap-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#2E120D] text-[#D39858] border border-[#85431E]/50 shadow-md transition-transform duration-300 hover:scale-105">
                  <BookOpen className="h-6 w-6 text-[#D39858]" aria-hidden="true" />
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h1 className="text-xl font-black tracking-tight text-[#111111] sm:text-2xl">
                      DISASTER SURVIVAL GUIDE
                    </h1>
                    <span className="flex items-center gap-1.5 rounded-full bg-[#14532D] px-2.5 py-0.5 text-[10px] font-black text-white border border-[#166534] shadow-xs">
                      <span className="h-1.5 w-1.5 rounded-full bg-white animate-ping-slow" />
                      38 NATIONAL HAZARD PROTOCOLS
                    </span>
                  </div>
                  <p className="text-xs text-[#2E120D] font-bold mt-1">
                    Essential Do & Do Not guidance for national disaster preparedness and emergency response.
                  </p>
                </div>
              </div>

              <div className="relative z-10 flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  asChild
                  className="rakshak-action-btn gap-2 text-xs font-bold !bg-[#2E120D] !text-white !border-[#85431E]/50 hover:!bg-black shadow-xs active:scale-95 transition-transform"
                >
                  <Link to="/alerts">
                    <Radio className="h-4 w-4 text-[#D39858] animate-pulse" />
                    <span>Live Bulletins</span>
                  </Link>
                </Button>
              </div>
            </div>

            {/* Filter / Search Console */}
            <div className="rakshak-gold-alert-card lightning-card-interactive relative flex flex-col gap-3.5 rounded-3xl p-4 sm:p-5 shadow-xl border border-[#85431E]/40 overflow-hidden">
              <div className="relative z-10 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="w-full sm:w-80">
                  <SearchBar
                    value={searchQuery}
                    onChange={setSearchQuery}
                    placeholder="Search disasters... (e.g. Flood, Cyclone, Fire)"
                    className="!bg-[#2E120D] !text-white !placeholder-[#D9C4B2] font-bold !border-[#85431E]/50 shadow-inner"
                    containerClassName="w-full text-white"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedFilter("all");
                      setClickAnimKey((prev) => prev + 1);
                    }}
                    className={`px-3 py-1 rounded-full text-xs font-black border transition-all active:scale-95 shadow-xs ${
                      selectedFilter === "all"
                        ? "bg-[#2E120D] text-white border-[#85431E]/60 shadow-md"
                        : "bg-[#BA7B3C]/20 text-[#111111] border-[#85431E]/40 hover:bg-[#2E120D] hover:text-white"
                    }`}
                  >
                    All Disasters ({DISASTER_GUIDES.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedFilter("hydrological");
                      setClickAnimKey((prev) => prev + 1);
                    }}
                    className={`px-3 py-1 rounded-full text-xs font-black border transition-all active:scale-95 shadow-xs ${
                      selectedFilter === "hydrological"
                        ? "bg-[#2E120D] text-white border-[#85431E]/60 shadow-md"
                        : "bg-[#BA7B3C]/20 text-[#111111] border-[#85431E]/40 hover:bg-[#2E120D] hover:text-white"
                    }`}
                  >
                    Water & Floods
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedFilter("geophysical");
                      setClickAnimKey((prev) => prev + 1);
                    }}
                    className={`px-3 py-1 rounded-full text-xs font-black border transition-all active:scale-95 shadow-xs ${
                      selectedFilter === "geophysical"
                        ? "bg-[#2E120D] text-white border-[#85431E]/60 shadow-md"
                        : "bg-[#BA7B3C]/20 text-[#111111] border-[#85431E]/40 hover:bg-[#2E120D] hover:text-white"
                    }`}
                  >
                    Seismic & Slopes
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedFilter("hazmat");
                      setClickAnimKey((prev) => prev + 1);
                    }}
                    className={`px-3 py-1 rounded-full text-xs font-black border transition-all active:scale-95 shadow-xs ${
                      selectedFilter === "hazmat"
                        ? "bg-[#2E120D] text-white border-[#85431E]/60 shadow-md"
                        : "bg-[#BA7B3C]/20 text-[#111111] border-[#85431E]/40 hover:bg-[#2E120D] hover:text-white"
                    }`}
                  >
                    Chemical & Industrial
                  </button>

                  {searchQuery !== "" && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      className="px-2.5 py-1 text-xs font-bold text-[#111111] hover:text-black underline underline-offset-2 ml-1"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Disaster Categories Grid with Gold-Plated Cards & Light-Sweep */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredDisasters.map((item, idx) => (
                <Card
                  key={item.id}
                  onClick={() => selectDisaster(item.id)}
                  style={{ animationDelay: `${idx * 15}ms` }}
                  className="rakshak-gold-alert-card lightning-card-interactive hazard-stagger-card group cursor-pointer rounded-3xl border border-[#85431E]/40 shadow-lg p-5 flex flex-col justify-between transition-all duration-200 ease-out hover:-translate-y-1 hover:border-[#85431E]/70 hover:shadow-2xl active:scale-95"
                >
                  <div className="relative z-10">
                    <div className="flex items-center justify-between gap-2 border-b border-[#85431E]/30 pb-3">
                      {/* High-Contrast Container with Dark Icon */}
                      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#2E120D] text-[#D39858] border border-[#85431E]/50 shadow-sm transition-all duration-200 group-hover:scale-110 group-hover:shadow-md">
                        {renderDisasterIcon(
                          item.iconName,
                          "h-5 w-5 text-[#D39858] stroke-[2.4]",
                          item.id
                        )}
                      </div>
                      <span className="rounded-md bg-[#BA7B3C]/25 px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-[#111111] border border-[#85431E]/30 shadow-xs">
                        {item.categoryLabel}
                      </span>
                    </div>

                    <h3 className="mt-3.5 text-base font-black text-[#111111] leading-snug tracking-tight group-hover:text-black transition-colors">
                      {item.name}
                    </h3>
                    <p className="mt-1 text-xs text-[#2E120D] font-bold line-clamp-2 leading-relaxed">
                      {item.tagline}
                    </p>
                  </div>

                  <div className="relative z-10 mt-4 pt-3 border-t border-[#85431E]/30 flex items-center justify-between text-xs font-black text-[#85431E] group-hover:text-[#111111]">
                    <span>View Guidance</span>
                    <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1 text-[#85431E]" />
                  </div>
                </Card>
              ))}
            </div>

            {filteredDisasters.length === 0 && (
              <div className="rakshak-gold-alert-card rounded-3xl border border-dashed border-[#85431E]/50 p-12 text-center text-sm text-[#2E120D] space-y-3">
                <AlertTriangle className="h-8 w-8 text-[#85431E] mx-auto animate-pulse" />
                <p className="font-black text-[#111111]">No disaster categories match your search query &quot;{searchQuery}&quot;.</p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSearchQuery("");
                    setSelectedFilter("all");
                  }}
                  className="font-bold !bg-[#2E120D] !text-white hover:!bg-black !border-[#85431E]/50 shadow-xs"
                >
                  Reset Search Filters
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
