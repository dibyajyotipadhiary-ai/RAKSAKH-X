import * as React from "react";
import { Loader2, Radio, Database, ShieldAlert } from "lucide-react";

interface LiveMapLoadingStateProps {
  onComplete?: () => void;
}

export function LiveMapLoadingState({ onComplete }: LiveMapLoadingStateProps) {
  const [stage, setStage] = React.useState<number>(0);

  const stages = [
    {
      title: "INITIALIZING RAKSHAK SITUATIONAL AWARENESS",
      icon: Radio,
      detail: "Configuring high-resolution multi-layer geospatial engine...",
    },
    {
      title: "CONNECTING TO NATIONAL ALERT SOURCES",
      icon: Database,
      detail: "Establishing secure ingestion handshake with SACHET, IMD & CWC...",
    },
    {
      title: "SYNCING ACTIVE DISASTER ALERTS",
      icon: ShieldAlert,
      detail: "Ingesting verified regional multi-hazard early warning telemetry...",
    },
  ];

  React.useEffect(() => {
    const t1 = setTimeout(() => setStage(1), 500);
    const t2 = setTimeout(() => setStage(2), 1000);
    const t3 = setTimeout(() => {
      onComplete?.();
    }, 1500);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [onComplete]);

  const CurrentIcon = stages[stage]?.icon || Radio;

  return (
    <div
      className="flex flex-col items-center justify-center min-h-[520px] w-full rounded-3xl border border-black/30 bg-gradient-to-b from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] p-8 shadow-2xl text-center select-none text-black"
      style={{ fontFamily: "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif" }}
    >
      {/* Gold-Plated Icon Sphere */}
      <div className="relative mb-6 flex h-20 w-20 items-center justify-center rounded-2xl border border-black/30 bg-gradient-to-b from-[#E8C89A]/50 via-[#D49D60]/50 to-[#BA7B3C]/50 shadow-[inset_0_1px_1.5px_rgba(255,255,255,0.4),0_6px_16px_rgba(80,40,15,0.15)] backdrop-blur-md">
        <CurrentIcon className="h-10 w-10 text-black animate-pulse stroke-[2.4]" />
        <span className="absolute -top-1 -right-1 flex h-4 w-4">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-black opacity-60"></span>
          <span className="relative inline-flex rounded-full h-4 w-4 bg-black"></span>
        </span>
      </div>

      <h3 className="text-sm sm:text-base font-black tracking-widest text-black uppercase mb-2">
        {stages[stage]?.title}
      </h3>
      <p className="text-xs font-bold text-black/85 mb-6">
        {stages[stage]?.detail}
      </p>

      {/* Gold Progress Bar */}
      <div className="w-64 max-w-full h-3 rounded-full bg-black/15 overflow-hidden border border-black/30 p-0.5 shadow-inner">
        <div
          className="h-full bg-gradient-to-r from-black via-[#85431E] to-[#BA7B3C] transition-all duration-500 rounded-full shadow-xs"
          style={{ width: `${((stage + 1) / 3) * 100}%` }}
        />
      </div>

      <div className="mt-5 flex items-center gap-2 text-[11px] font-black text-black">
        <Loader2 className="h-3.5 w-3.5 animate-spin text-black stroke-[3]" />
        <span>Authoritative National Intelligence Ingestion Active • Launching Satellite Mode</span>
      </div>
    </div>
  );
}
