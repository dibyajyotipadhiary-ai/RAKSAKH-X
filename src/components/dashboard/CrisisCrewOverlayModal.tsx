import * as React from "react";
import { X, ChevronLeft, ChevronRight, Award, Building2, CheckCircle2, ShieldCheck, UserCheck } from "lucide-react";
import { useUiStore } from "@/stores";
import "./crisis-crew-overlay.css";

export interface CrewMember {
  id: string;
  number: string;
  name: string;
  primaryRole: string;
  institution: string;
  photo: string | null;
  responsibilities: string[];
  descriptionLines: string[];
  initials: string;
}

export const CREW_MEMBERS: CrewMember[] = [
  {
    id: "archita",
    number: "01",
    name: "Archita Mohapatra",
    primaryRole: "Team Leader",
    institution: "ITER, SOA University",
    photo: "/team/archita.png",
    responsibilities: [
      "Crisis Response Team Lead",
      "Strategic Decision Coordinator",
      "Disaster Operations Coordinator",
      "Team & Mission Supervisor",
    ],
    descriptionLines: [
      "Directs RAKSHAK-X command operations, tactical roadmaps, and crisis workflows.",
      "Coordinates rapid incident escalation and multi-agency response protocols.",
      "Synchronizes real-time disaster telemetry with field rescue operations.",
      "Ensures mission readiness and resilience across regional emergency scenarios.",
    ],
    initials: "AM",
  },
  {
    id: "ankita",
    number: "02",
    name: "Ankita Mohanty",
    primaryRole: "UI/UX Designer • Frontend Developer",
    institution: "ITER, SOA University",
    photo: "/team/ankita.png",
    responsibilities: [
      "User Experience Architect",
      "Emergency Interface Designer",
      "Frontend Experience Developer",
      "Human-Centered Design Lead",
    ],
    descriptionLines: [
      "Architects high-urgency user experiences and emergency frontend interfaces.",
      "Designs intuitive telemetry dashboards, incident maps, and situational layouts.",
      "Transforms complex sensor feeds into actionable visuals for command operators.",
      "Enhances situational awareness and rapid decision-making during crisis events.",
    ],
    initials: "AM",
  },
  {
    id: "paramjyoti",
    number: "03",
    name: "Paramjyoti Padhiary",
    primaryRole: "Backend Developer",
    institution: "ITER, SOA University",
    photo: "/team/paramjyoti.png",
    responsibilities: [
      "Backend Systems Engineer",
      "API & Data Integration Developer",
      "Crisis Data Infrastructure Developer",
      "Server Architecture Coordinator",
    ],
    descriptionLines: [
      "Engineers high-throughput backend services and distributed infrastructure.",
      "Builds real-time API conduits, database clustering, and ingestion pipelines.",
      "Delivers sub-second data propagation and server uptime under extreme load.",
      "Guarantees 99.99% backend continuity and high-integrity crisis data flow.",
    ],
    initials: "PP",
  },
  {
    id: "nishant",
    number: "04",
    name: "Nishant Behera",
    primaryRole: "Backend Developer",
    institution: "ITER, SOA University",
    photo: "/team/nishant.png",
    responsibilities: [
      "Backend Systems Engineer",
      "Data Processing Developer",
      "Emergency Service Integration Developer",
      "System Reliability Coordinator",
    ],
    descriptionLines: [
      "Develops scalable data processing engines and server-side crisis telemetry.",
      "Integrates multi-source hazard feeds and emergency automated alert systems.",
      "Optimizes query speed, caching architectures, and server failover reliability.",
      "Maintains dependable incident routing and pipeline stability across nodes.",
    ],
    initials: "NB",
  },
  {
    id: "dibyajyoti",
    number: "05",
    name: "Dibyajyoti Padhiary",
    primaryRole: "UI/UX Designer • Frontend Developer",
    institution: "ITER, SOA University",
    photo: "/team/dibyajyoti.png",
    responsibilities: [
      "Interface Experience Designer",
      "Frontend Systems Developer",
      "Emergency Dashboard Designer",
      "Visual Interaction Coordinator",
    ],
    descriptionLines: [
      "Crafts interactive frontend architectures and emergency operational views.",
      "Implements high-performance visual dashboards, telemetry charts, and maps.",
      "Streamlines operator workflows for instant incident triage and verification.",
      "Delivers seamless interface responsiveness for coordinated crisis management.",
    ],
    initials: "DP",
  },
  {
    id: "ankit",
    number: "06",
    name: "Ankit Sagar Mallik",
    primaryRole: "Vibe Coder",
    institution: "ITER, SOA University",
    photo: "/team/ankit.png",
    responsibilities: [
      "Rapid Prototyping Developer",
      "Creative Technology Developer",
      "Interactive Experience Builder",
      "Innovation & Implementation Coordinator",
    ],
    descriptionLines: [
      "Spearheads rapid prototyping and innovative interactive technologies.",
      "Implements high-velocity digital features and responsive UI capabilities.",
      "Accelerates platform development with creative coding and reactive designs.",
      "Delivers agile problem-solving to strengthen core emergency capabilities.",
    ],
    initials: "ASM",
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
      className={`fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 bg-black/80 crisis-crew-backdrop transition-opacity duration-300 ${
        isClosing ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="crisis-crew-heading"
      onClick={handleClose}
    >
      {/* Main Luxury Whisky-Gold Modal Panel (Clean, Compact, Minimal Static Background) */}
      <div
        className={`crisis-crew-panel relative z-10 w-full max-w-4xl max-h-[96vh] overflow-y-auto rounded-2xl sm:rounded-3xl p-3.5 sm:p-5 md:p-6 shadow-2xl transition-transform duration-300 ${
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
          className="absolute top-3.5 right-3.5 sm:top-4 sm:right-4 z-30 flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full border border-black/30 bg-black/10 text-black transition-all hover:bg-black hover:text-[#E8C89A] hover:scale-105 active:scale-95 shadow-sm cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        {/* =========================================================================
            HEADER SECTION — OFFICIAL CREDENTIAL
           ========================================================================= */}
        <div className="relative z-20 flex flex-col items-center text-center space-y-1 sm:space-y-1.5 mb-3 sm:mb-4">
          {/* Official Emblem Badge */}
          <div className="inline-flex items-center gap-1.5 rounded-full border border-black/30 bg-black/10 px-3 py-0.5 shadow-xs">
            <div className="h-4 w-4 overflow-hidden rounded-full border border-black/40 shadow-xs">
              <img
                src="/crisis_crew_logo.png"
                alt="Crisis Crew Logo"
                className="h-full w-full object-cover"
              />
            </div>
            <span className="credential-badge-text text-[9.5px] sm:text-[10px] font-bold tracking-[0.2em] text-black uppercase">
              OFFICIAL TEAM CREDENTIAL
            </span>
          </div>

          <h2
            id="crisis-crew-heading"
            className="credential-main-title text-xl sm:text-2xl md:text-3xl font-black tracking-tight text-black uppercase"
          >
            CRISIS CREW
          </h2>

          <div className="flex items-center gap-2">
            <span className="h-[1px] w-4 sm:w-8 bg-black/30" />
            <p className="credential-subtitle text-[10px] sm:text-xs font-bold tracking-[0.22em] text-black uppercase">
              THE TEAM BEHIND RAKSHAK-X
            </p>
            <span className="h-[1px] w-4 sm:w-8 bg-black/30" />
          </div>
        </div>

        {/* =========================================================================
            6 REFINED TEAM CARDS (EXACT ORDER 01 TO 06)
           ========================================================================= */}
        <div className="relative z-20 mb-3 sm:mb-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-2.5">
            {CREW_MEMBERS.map((member, index) => {
              const isActive = index === selectedIndex;
              return (
                <button
                  key={member.id}
                  type="button"
                  onClick={() => handleSelectMember(index)}
                  className={`crew-member-card flex flex-col items-center justify-between p-2 sm:p-2.5 rounded-xl sm:rounded-2xl cursor-pointer text-center select-none ${
                    isActive ? "active" : ""
                  }`}
                >
                  {/* Member Index Number */}
                  <div className="w-full flex items-center justify-between mb-1">
                    <span className="card-number-badge text-[9px] font-bold text-black/80 tracking-widest uppercase">
                      {member.number}
                    </span>
                    {isActive && (
                      <span className="card-active-dot h-1.5 w-1.5 rounded-full bg-black shadow-xs" />
                    )}
                  </div>

                  {/* Member Photo Thumbnail (Untouched Photo Preservation) */}
                  <div className="relative mb-1.5">
                    <div
                      className={`member-photo-frame h-11 w-11 sm:h-12 sm:w-12 rounded-full overflow-hidden border ${
                        isActive
                          ? "border-black shadow-sm ring-2 ring-black/40"
                          : "border-black/25 shadow-xs"
                      } bg-black/15 flex items-center justify-center`}
                    >
                      {member.photo ? (
                        <img
                          src={member.photo}
                          alt={member.name}
                          className="h-full w-full object-cover object-top"
                          loading="lazy"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-black text-[#E8C89A] font-bold text-xs tracking-wider">
                          {member.initials}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Member Full Name */}
                  <span className="card-member-name text-[11px] sm:text-xs font-bold text-black leading-tight line-clamp-1">
                    {member.name}
                  </span>

                  {/* Member Primary Role */}
                  <span className="card-member-role mt-1 inline-block px-1.5 py-0.2 rounded text-[8.5px] sm:text-[9px] font-semibold border border-black/20 bg-black/10 text-black/90 line-clamp-1 w-full text-center">
                    {member.primaryRole}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* =========================================================================
            DYNAMIC MEMBER DETAIL PANEL (LEFT: DETAILS, RIGHT: MEMBER PHOTO)
           ========================================================================= */}
        <div className="relative z-20 mb-3 sm:mb-4">
          <div
            key={selectedMember.id}
            className={`crew-detail-panel ${
              slideDirection === "forward" ? "slide-forward" : "slide-backward"
            } rounded-2xl sm:rounded-3xl border border-black/25 bg-white/45 backdrop-blur-md text-black p-3.5 sm:p-4 md:p-5 shadow-lg relative overflow-hidden`}
          >
            {/* Fine Luxury Inner Border Accent */}
            <div className="pointer-events-none absolute inset-1 rounded-[1.1rem] border border-black/10" />

            <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-6 items-stretch">
              {/* ==========================================
                  LEFT SIDE: INFORMATION & 4-LINE DESCRIPTION
                 ========================================== */}
              <div className="md:col-span-8 flex flex-col justify-between space-y-3">
                <div>
                  {/* Credential Header Tag */}
                  <div className="flex flex-wrap items-center justify-between gap-1.5 pb-2 border-b border-black/15">
                    <div className="flex items-center gap-1.5">
                      <span className="px-2 py-0.2 rounded bg-black text-[#E8C89A] text-[9px] font-bold tracking-widest uppercase">
                        CREDENTIAL {selectedMember.number} / 06
                      </span>
                      <span className="text-[10px] font-bold text-black/80 tracking-wider uppercase">
                        RAKSHAK-X OFFICIAL ROSTER
                      </span>
                    </div>

                    <div className="flex items-center gap-1 text-[10px] font-semibold text-black/80">
                      <Building2 className="h-3 w-3 text-black" />
                      <span>{selectedMember.institution}</span>
                    </div>
                  </div>

                  {/* Member Name & Role Title */}
                  <div className="mt-2">
                    <h3 className="panel-member-name text-lg sm:text-xl md:text-2xl font-black tracking-tight text-black leading-tight">
                      {selectedMember.name}
                    </h3>

                    <div className="inline-flex items-center gap-1 mt-1 px-2.5 py-0.5 rounded-md bg-black/10 border border-black/20">
                      <Award className="h-3.5 w-3.5 text-black" />
                      <span className="panel-member-role text-[11px] sm:text-xs font-bold text-black uppercase tracking-wide">
                        {selectedMember.primaryRole}
                      </span>
                    </div>
                  </div>

                  {/* Additional Responsibilities Badges */}
                  <div className="mt-2.5">
                    <span className="panel-section-label block text-[9.5px] font-bold tracking-[0.16em] text-black/90 uppercase mb-1.5">
                      KEY CRISIS-RESPONSE RESPONSIBILITIES
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      {selectedMember.responsibilities.map((resp, rIdx) => (
                        <div
                          key={rIdx}
                          className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-black/15 bg-white/50 text-[11px] font-semibold text-black shadow-2xs"
                        >
                          <CheckCircle2 className="h-3 w-3 text-black shrink-0" />
                          <span className="line-clamp-1">{resp}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* 4-Line Professional Contribution / Description */}
                <div className="pt-2.5 border-t border-black/15">
                  <span className="panel-section-label block text-[9.5px] font-bold tracking-[0.16em] text-black/90 uppercase mb-1">
                    MISSION CONTRIBUTION & SYSTEM IMPACT
                  </span>
                  <div className="space-y-1">
                    {selectedMember.descriptionLines.map((line, lIdx) => (
                      <div key={lIdx} className="flex items-start gap-1.5">
                        <span className="panel-line-number text-[10px] font-bold text-black/75 shrink-0 pt-0.5">
                          0{lIdx + 1}.
                        </span>
                        <p className="panel-description-text text-[11.5px] sm:text-xs text-black leading-snug font-medium">
                          {line}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* ==========================================
                  RIGHT SIDE: MEMBER'S ACTUAL PHOTO & NAME
                 ========================================== */}
              <div className="md:col-span-4 flex flex-col items-center justify-center p-3 rounded-xl sm:rounded-2xl border border-black/20 bg-white/50 backdrop-blur-md shadow-sm text-center">
                {/* Member Portrait Frame (Untouched Photo Preservation) */}
                <div className="relative w-full max-w-[130px] sm:max-w-[150px] aspect-[4/5] rounded-xl overflow-hidden border-2 border-black/30 shadow-md bg-black/10 mb-2 flex items-center justify-center">
                  {selectedMember.photo ? (
                    <img
                      src={selectedMember.photo}
                      alt={selectedMember.name}
                      className="h-full w-full object-cover object-top"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center h-full w-full bg-gradient-to-b from-[#111111] to-[#2E120D] text-[#E8C89A] p-3 text-center">
                      <div className="h-12 w-12 rounded-full border border-[#E8C89A]/40 flex items-center justify-center mb-2 bg-[#E8C89A]/10">
                        <span className="text-lg font-bold">{selectedMember.initials}</span>
                      </div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#E8C89A]">
                        CRISIS CREW
                      </span>
                    </div>
                  )}

                  {/* Corner Verification Stamp Watermark */}
                  <div className="absolute top-1.5 right-1.5 flex items-center gap-1 rounded bg-black/85 px-1.5 py-0.2 text-[8px] font-bold text-[#E8C89A]">
                    <ShieldCheck className="h-2.5 w-2.5" />
                    <span>VERIFIED</span>
                  </div>
                </div>

                {/* Selected Member's Full Name (Replaced RAKSHAK-X CORE) */}
                <h4 className="panel-portrait-name text-xs sm:text-sm font-black tracking-wider text-black uppercase">
                  {selectedMember.name}
                </h4>

                {/* Sub-label under photo */}
                <span className="panel-portrait-role text-[9px] font-bold tracking-widest text-black/80 uppercase mt-0.5">
                  {selectedMember.primaryRole}
                </span>

                {/* Official Command Stamp Badge */}
                <div className="mt-2 flex items-center gap-1 px-2.5 py-0.5 rounded-full border border-black/20 bg-black/10 text-[8.5px] font-bold text-black uppercase tracking-wider">
                  <UserCheck className="h-2.5 w-2.5" />
                  <span>COMMAND CORPS // RAKSHAK-X</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* =========================================================================
            MEMBER NAVIGATION CONTROLS & DOTS INDICATORS
           ========================================================================= */}
        <div className="relative z-20 flex items-center justify-between pt-2 border-t border-black/20">
          {/* Prev Button */}
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous Team Member"
            className="crew-nav-btn flex items-center gap-1 px-3 py-1 rounded-lg border border-black/30 bg-black/10 text-[11px] font-bold text-black hover:bg-black hover:text-[#E8C89A] transition-all shadow-xs cursor-pointer"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">PREVIOUS</span>
          </button>

          {/* Dots Indicator: 1 to 6 */}
          <div className="flex items-center gap-1.5">
            {CREW_MEMBERS.map((member, dotIdx) => {
              const isDotActive = dotIdx === selectedIndex;
              return (
                <button
                  key={dotIdx}
                  type="button"
                  onClick={() => handleSelectMember(dotIdx)}
                  aria-label={`Go to ${member.name}`}
                  className={`transition-all duration-200 rounded-full cursor-pointer ${
                    isDotActive
                      ? "h-2 w-6 bg-black border border-black shadow-xs"
                      : "h-2 w-2 bg-black/25 hover:bg-black/50"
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
            className="crew-nav-btn flex items-center gap-1 px-3 py-1 rounded-lg border border-black/30 bg-black/10 text-[11px] font-bold text-black hover:bg-black hover:text-[#E8C89A] transition-all shadow-xs cursor-pointer"
          >
            <span className="hidden sm:inline">NEXT</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
