import * as React from "react";
import { X, ChevronLeft, ChevronRight, Shield, Award, Sparkles, Building, Users } from "lucide-react";
import { useUiStore } from "@/stores";
import "./crisis-crew-overlay.css";

export interface CrewMember {
  id: string;
  name: string;
  role: string;
  institution: string;
  description: string;
  initials: string;
}

export const CREW_MEMBERS: CrewMember[] = [
  {
    id: "archita",
    name: "Archita Mohapatra",
    role: "Team Leader",
    institution: "ITER, SOA University",
    description:
      "Leads the RAKSHAK-X team and coordinates the overall project vision.\nHelps organize the team's workflow and brings different technical ideas together.\nContributes to decision-making, planning, and keeping the team focused on the project's mission.",
    initials: "AM",
  },
  {
    id: "ankita",
    name: "Ankita Mohanty",
    role: "UI/UX Designer • Frontend Developer",
    institution: "ITER, SOA University",
    description:
      "Designed and developed the visual experience of RAKSHAK-X with a focus on usability and interaction.\nWorks on creating intuitive interfaces and translating design concepts into functional frontend experiences.\nHelps maintain a consistent and engaging user experience across the platform.",
    initials: "AM",
  },
  {
    id: "paramjyoti",
    name: "Paramjyoti Padhiary",
    role: "Backend Developer",
    institution: "ITER, SOA University",
    description:
      "Works on the backend systems that support the RAKSHAK-X platform.\nContributes to data handling, server-side functionality, and connecting different parts of the application.\nHelps ensure that the platform's core systems work reliably behind the interface.",
    initials: "PP",
  },
  {
    id: "nishant",
    name: "Nishant Behera",
    role: "Backend Developer",
    institution: "ITER, SOA University",
    description:
      "Contributes to the backend architecture and technical infrastructure of RAKSHAK-X.\nWorks with server-side logic and data processing to support the platform's features.\nHelps build a reliable foundation for the application's monitoring and response systems.",
    initials: "NB",
  },
  {
    id: "ankit",
    name: "Ankit Sagar Mallik",
    role: "Vibe Coder",
    institution: "ITER, SOA University",
    description:
      "Turns ideas and concepts into interactive digital experiences through creative coding.\nFocuses on experimenting with modern development approaches and bringing the RAKSHAK-X interface to life.\nContributes to the overall visual experience, interactions, and creative implementation of the platform.",
    initials: "ASM",
  },
  {
    id: "dibyajyoti",
    name: "Dibyajyoti Padhiary",
    role: "UI/UX Designer",
    institution: "ITER, SOA University",
    description:
      "Contributes to the design and development of the RAKSHAK-X experience through collaborative problem-solving.\nWorks with the team to refine ideas and improve the overall user experience.\nHelps transform concepts into practical and engaging digital solutions.",
    initials: "DP",
  },
];

export function CrisisCrewOverlayModal() {
  const { crisisCrewOpen, setCrisisCrewOpen } = useUiStore();
  const [selectedIndex, setSelectedIndex] = React.useState<number>(0);
  const [slideDirection, setSlideDirection] = React.useState<"forward" | "backward">("forward");
  const [isClosing, setIsClosing] = React.useState<boolean>(false);
  const touchStartXRef = React.useRef<number | null>(null);

  const selectedMember = CREW_MEMBERS[selectedIndex] || CREW_MEMBERS[0];

  const handleSelectMember = React.useCallback(
    (index: number) => {
      if (index === selectedIndex) return;
      setSlideDirection(index > selectedIndex ? "forward" : "backward");
      setSelectedIndex(index);
    },
    [selectedIndex]
  );

  const handlePrev = React.useCallback(() => {
    setSlideDirection("backward");
    setSelectedIndex((prev) => (prev > 0 ? prev - 1 : CREW_MEMBERS.length - 1));
  }, []);

  const handleNext = React.useCallback(() => {
    setSlideDirection("forward");
    setSelectedIndex((prev) => (prev < CREW_MEMBERS.length - 1 ? prev + 1 : 0));
  }, []);

  const handleClose = React.useCallback(() => {
    setIsClosing(true);
    setTimeout(() => {
      setCrisisCrewOpen(false);
      setIsClosing(false);
    }, 280);
  }, [setCrisisCrewOpen]);

  // Keyboard navigation
  React.useEffect(() => {
    if (!crisisCrewOpen) return;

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
  }, [crisisCrewOpen, handleClose, handlePrev, handleNext]);

  // Touch Swipe for Mobile
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null) return;
    const diffX = e.changedTouches[0].clientX - touchStartXRef.current;
    if (Math.abs(diffX) > 40) {
      if (diffX > 0) {
        handlePrev();
      } else {
        handleNext();
      }
    }
    touchStartXRef.current = null;
  };

  if (!crisisCrewOpen) return null;

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 md:p-8 bg-black/65 crisis-crew-backdrop transition-opacity duration-300 ${
        isClosing ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="crisis-crew-heading"
      onClick={handleClose}
    >
      {/* Underlying Dashboard moving ambient highlights */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden z-0" aria-hidden="true">
        <div className="page3-blob-1 absolute -top-24 left-[10%] h-[550px] w-[550px] rounded-full bg-[#FFE2BE] opacity-25 blur-[140px]" />
        <div className="page3-blob-2 absolute top-[35%] right-[8%] h-[500px] w-[500px] rounded-full bg-[#85431E] opacity-25 blur-[160px]" />
        <div className="page3-blob-3 absolute -bottom-24 left-[30%] h-[650px] w-[650px] rounded-full bg-[#F3BA7A] opacity-25 blur-[180px]" />
      </div>

      {/* Main Gold-Plated Apple-Style Modal Container */}
      <div
        className={`crisis-crew-panel relative z-10 w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-[2rem] p-6 sm:p-8 md:p-10 shadow-2xl transition-transform duration-300 ${
          isClosing ? "scale-95 opacity-0" : "scale-100 opacity-100"
        }`}
        onClick={(e) => e.stopPropagation()}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {/* Top Minimal Close Button */}
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close Crisis Crew Modal"
          className="absolute top-5 right-5 z-30 flex h-10 w-10 items-center justify-center rounded-full border border-[#85431E]/40 bg-black/15 text-[#111111] transition-all hover:bg-black hover:text-white hover:scale-105 active:scale-95 shadow-sm cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        {/* =========================================================================
            HEADER SECTION
           ========================================================================= */}
        <div className="relative z-20 flex flex-col items-center text-center space-y-3 mb-8">
          {/* Official Crisis Crew Emblem Badge */}
          <div className="inline-flex items-center gap-2.5 rounded-full border border-[#85431E]/50 bg-black/10 px-4 py-1.5 backdrop-blur-md shadow-xs">
            <div className="h-6 w-6 overflow-hidden rounded-full border border-[#85431E]/40 shadow-xs">
              <img
                src="/crisis_crew_logo.png"
                alt="Crisis Crew Logo"
                className="h-full w-full object-cover"
              />
            </div>
            <span className="text-[11px] font-black tracking-widest text-[#111111] uppercase">
              OFFICIAL TEAM CREDENTIAL
            </span>
          </div>

          <h2
            id="crisis-crew-heading"
            className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-[#111111] uppercase"
          >
            CRISIS CREW
          </h2>

          <p className="text-xs sm:text-sm font-black tracking-[0.25em] text-[#2E120D] uppercase">
            THE TEAM BEHIND RAKSHAK-X
          </p>

          {/* Animated Gold/Black Divider */}
          <div className="w-full max-w-md h-0.5 my-2 bg-gradient-to-r from-transparent via-[#85431E] to-transparent relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent animate-pulse" />
          </div>
        </div>

        {/* =========================================================================
            APPLE-STYLE NAME BRACKETS (GRID OF 6 MEMBERS)
           ========================================================================= */}
        <div className="relative z-20 mb-8">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-3">
            {CREW_MEMBERS.map((member, index) => {
              const isActive = index === selectedIndex;
              return (
                <button
                  key={member.id}
                  type="button"
                  onClick={() => handleSelectMember(index)}
                  className={`crew-name-bracket flex flex-col items-center justify-center p-3 sm:p-4 rounded-2xl cursor-pointer text-center select-none ${
                    isActive ? "active ring-2 ring-[#85431E]/80" : "opacity-85 hover:opacity-100"
                  }`}
                >
                  <span className="text-[10px] font-mono font-bold text-[#85431E] uppercase tracking-wider mb-1">
                    0{index + 1}
                  </span>
                  <span
                    className={`crew-bracket-name text-xs sm:text-sm font-black leading-snug tracking-tight text-[#111111] transition-colors`}
                  >
                    {member.name}
                  </span>
                  <span className="crew-bracket-role-tag mt-2 inline-block px-2 py-0.5 rounded-md text-[9px] font-bold border border-[#85431E]/30 bg-black/5 text-[#2E120D] transition-colors line-clamp-1">
                    {member.role}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* =========================================================================
            ACTIVE MEMBER INFORMATION & LIGHTNING SLIDE DETAIL VIEW
           ========================================================================= */}
        <div className="relative z-20 mb-8">
          <div
            key={selectedMember.id}
            className={`crew-detail-container ${
              slideDirection === "forward" ? "slide-forward" : "slide-backward"
            } rounded-3xl border border-[#85431E]/40 bg-[#111111] text-white p-6 sm:p-8 shadow-xl relative overflow-hidden`}
          >
            {/* Lightning light sweep animation streak */}
            <div className="crew-lightning-streak" />

            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
              {/* Left Profile Details */}
              <div className="space-y-3 max-w-xl">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#E8C89A] to-[#BA7B3C] text-black font-black text-sm shadow-md">
                    {selectedMember.initials}
                  </span>
                  <div>
                    <h3 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                      {selectedMember.name}
                    </h3>
                    <div className="flex flex-wrap items-center gap-2 mt-0.5">
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[#D39858]">
                        <Award className="h-3.5 w-3.5" />
                        {selectedMember.role}
                      </span>
                      <span className="text-white/40">•</span>
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-300">
                        <Building className="h-3.5 w-3.5 text-[#D39858]" />
                        {selectedMember.institution}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5 pt-3 border-t border-white/10">
                  {selectedMember.description.split("\n").map((line, lIdx) => (
                    <p
                      key={lIdx}
                      className="text-xs sm:text-[13px] text-slate-200/95 leading-relaxed font-medium"
                    >
                      {line}
                    </p>
                  ))}
                </div>
              </div>

              {/* Right Emblem Stamp */}
              <div className="shrink-0 flex items-center justify-center self-center md:self-auto p-4 rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md">
                <div className="flex flex-col items-center text-center space-y-1">
                  <img
                    src="/crisis_crew_logo.png"
                    alt="Crisis Crew Logo"
                    className="h-16 w-16 object-contain drop-shadow-md"
                  />
                  <span className="text-[10px] font-mono tracking-widest text-[#D39858] font-bold uppercase">
                    RAKSHAK-X CORE
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* =========================================================================
            MEMBER NAVIGATION CONTROLS & DOTS INDICATORS
           ========================================================================= */}
        <div className="relative z-20 flex items-center justify-between pt-2 border-t border-[#85431E]/30">
          {/* Prev Button */}
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous Team Member"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#85431E]/40 bg-black/10 text-xs font-black text-[#111111] hover:bg-black hover:text-white transition-all shadow-xs cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
            <span className="hidden sm:inline">PREVIOUS</span>
          </button>

          {/* Dots Indicator: ● ○ ○ ○ ○ ○ */}
          <div className="flex items-center gap-2">
            {CREW_MEMBERS.map((_, dotIdx) => {
              const isDotActive = dotIdx === selectedIndex;
              return (
                <button
                  key={dotIdx}
                  type="button"
                  onClick={() => handleSelectMember(dotIdx)}
                  aria-label={`Go to member ${dotIdx + 1}`}
                  className={`transition-all duration-300 rounded-full cursor-pointer ${
                    isDotActive
                      ? "h-3 w-8 bg-[#111111] border border-[#85431E] shadow-sm shadow-[#85431E]/50"
                      : "h-3 w-3 bg-[#85431E]/40 hover:bg-[#85431E]/70"
                  }`}
                />
              );
            })}
          </div>

          {/* Next Button */}
          <button
            type="button"
            onClick={handleNext}
            aria-label="Next Team Member"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#85431E]/40 bg-black/10 text-xs font-black text-[#111111] hover:bg-black hover:text-white transition-all shadow-xs cursor-pointer"
          >
            <span className="hidden sm:inline">NEXT</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
