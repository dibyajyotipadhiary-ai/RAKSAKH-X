import type { ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { Sidebar } from "./Sidebar";
import { TopNav } from "./TopNav";
import { MobileNav } from "./MobileNav";
import { Toaster } from "@/components/ui/toast";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { useScrollToTop } from "@/hooks/useScrollToTop";
import { CrisisCrewOverlayModal } from "@/components/dashboard/CrisisCrewOverlayModal";
import { EmergencySosModal } from "@/components/emergency/EmergencySosModal";
import { HelpGuideModal } from "@/components/help/HelpGuideModal";
import { SimpleModeBanner } from "@/components/emergency/SimpleModeBanner";

interface AppLayoutProps {
  children: ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  useScrollToTop();

  return (
    <div className="relative flex h-screen overflow-hidden bg-gradient-to-b from-[#E5C192] via-[#D5A36A] to-[#C2894D] text-foreground transition-colors duration-500">
      {/* =========================================================================
          GLOBAL MOVING AMBIENT LIGHT BLOBS (Whiskey Sour & Soft Amber Highlights)
         ========================================================================= */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden z-0" aria-hidden="true">
        {/* Blob 1: Soft Cream Whiskey */}
        <div className="page3-blob-1 absolute -top-24 left-[10%] h-[550px] w-[550px] rounded-full bg-[#FFF6EB] opacity-40 blur-[140px] animate-[luxury-amber-pulse_11s_ease-in-out_infinite]" />
        
        {/* Blob 2: Warm Amber-Gold */}
        <div className="page3-blob-2 absolute top-[35%] right-[8%] h-[500px] w-[500px] rounded-full bg-[#E5C192] opacity-35 blur-[160px] animate-[luxury-amber-pulse_13s_ease-in-out_infinite_2s]" />
        
        {/* Blob 3: Rich Whiskey Sour */}
        <div className="page3-blob-3 absolute -bottom-24 left-[30%] h-[650px] w-[650px] rounded-full bg-[#CD965A] opacity-30 blur-[180px] animate-[luxury-amber-pulse_15s_ease-in-out_infinite_4s]" />
      </div>

      {/* Desktop sidebar */}
      <div className="hidden md:block z-20">
        <Sidebar />
      </div>

      {/* Mobile nav drawer */}
      <MobileNav />

      {/* Main content area */}
      <div className="flex flex-1 flex-col overflow-hidden relative z-10">
        <TopNav />

        <main
          id="main-content"
          tabIndex={-1}
          className="flex-1 overflow-y-auto scroll-smooth"
          aria-label="Main content"
        >
          <div className="mx-auto max-w-[1480px] animate-fade-in px-3 py-5 sm:px-6 sm:py-6">
            {/* Accessible Simple Emergency Mode Quick Grid */}
            <SimpleModeBanner />

            <ErrorBoundary>
              {children}
            </ErrorBoundary>
          </div>
        </main>

        {/* Status bar — Whiskey Sour Footer */}
        <footer
          className="flex h-7 items-center justify-between border-t border-black/15 bg-gradient-to-r from-[#E5C192] via-[#D5A36A] to-[#C2894D] px-4 backdrop-blur-md text-black select-none"
          style={{ fontFamily: "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif" }}
          aria-label="Status bar"
        >
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5 text-[10px] font-bold text-black">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-700 animate-ping-slow" aria-hidden="true" />
              National Sensor Telemetry: <span className="text-black font-black">ONLINE</span>
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-[10px] font-semibold text-black/80 hidden sm:inline">
              Integrated National Disaster Intelligence Grid
            </span>
            <span className="text-[10px] font-black text-black">
              NDMA • IMD • CWC • NCS
            </span>
          </div>
        </footer>
      </div>

      {/* Toast notifications */}
      <Toaster />

      {/* Crisis Crew Interactive Gold-Plated Overlay */}
      <CrisisCrewOverlayModal />

      {/* Emergency SOS Interactive Gold-Plated Modal */}
      <EmergencySosModal />

      {/* Help & Getting Started Interactive Gold-Plated Onboarding Modal */}
      <HelpGuideModal />
    </div>
  );
}

