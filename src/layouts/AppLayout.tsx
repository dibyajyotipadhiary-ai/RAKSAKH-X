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

interface AppLayoutProps {
  children: ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  useScrollToTop();

  return (
    <div className="relative flex h-screen overflow-hidden bg-[#D39858] bg-gradient-to-b from-[#E8B478] via-[#D39858] to-[#BA7B3C] text-foreground transition-colors duration-500">
      {/* =========================================================================
          GLOBAL MOVING AMBIENT LIGHT BLOBS (Whiskey Sour #D39858 & Champagne Highlights)
         ========================================================================= */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden z-0" aria-hidden="true">
        {/* Blob 1: Light Champagne Gold */}
        <div className="page3-blob-1 absolute -top-24 left-[10%] h-[550px] w-[550px] rounded-full bg-[#FFE2BE] opacity-35 blur-[140px]" />
        
        {/* Blob 2: Warm Amber / Honey Garlic */}
        <div className="page3-blob-2 absolute top-[35%] right-[8%] h-[500px] w-[500px] rounded-full bg-[#85431E] opacity-25 blur-[160px]" />
        
        {/* Blob 3: Rich Whiskey Sour Glow */}
        <div className="page3-blob-3 absolute -bottom-24 left-[30%] h-[650px] w-[650px] rounded-full bg-[#F3BA7A] opacity-30 blur-[180px]" />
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
            <ErrorBoundary>
              {children}
            </ErrorBoundary>
          </div>
        </main>

        {/* Status bar — Apple Liquid Glass Footer */}
        <footer
          className="flex h-7 items-center justify-between border-t border-[#85431E]/30 bg-[#2E120D]/90 px-4 backdrop-blur-md"
          aria-label="Status bar"
        >
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5 text-[10px] font-semibold text-slate-200">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping-slow" aria-hidden="true" />
              National Sensor Telemetry: <span className="text-emerald-400 font-bold">ONLINE</span>
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-[10px] font-medium text-[#F5E6D3] hidden sm:inline">
              Integrated National Disaster Intelligence Grid
            </span>
            <span className="text-[10px] font-bold text-[#D39858]">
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

