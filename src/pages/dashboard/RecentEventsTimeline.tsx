import * as React from "react";
import { Activity } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Timeline, type TimelineItem } from "@/components/ui/timeline";
import type { SeverityLevel } from "@/types";

interface TimelineEvent {
  id: string;
  time: string;
  title: string;
  description: string;
  severity: SeverityLevel;
}

interface RecentEventsTimelineProps {
  events?: TimelineEvent[];
}

export function RecentEventsTimeline({ events = [] }: RecentEventsTimelineProps) {
  const safeEvents = Array.isArray(events) ? events.filter(Boolean) : [];
  const timelineItems: TimelineItem[] = safeEvents.map((evt, idx) => ({
    id: evt?.id || `evt-${idx}`,
    time: evt?.time || "Recent",
    title: evt?.title || "Operational Response",
    description: evt?.description || "",
    severity: evt?.severity || "info",
  }));

  return (
    <Card
      className="relative overflow-hidden rounded-[2rem] border border-black/25 bg-gradient-to-r from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] p-2 sm:p-3 shadow-[0_16px_40px_rgba(133,67,30,0.22),inset_0_1px_2px_rgba(255,255,255,0.7)] text-black select-none"
      style={{ fontFamily: "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif" }}
    >
      {/* Specular top highlight border overlay */}
      <div className="pointer-events-none absolute inset-0 rounded-[2rem] border border-white/40 opacity-70" />

      <CardHeader className="relative z-10 border-b border-black/20 pb-3 pt-3 px-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-black text-[#E8C89A] shadow-xs border border-black/30">
            <Activity className="h-4.5 w-4.5 text-[#E8C89A]" aria-hidden="true" />
          </div>
          <div>
            <CardTitle className="text-base sm:text-lg font-black tracking-tight text-black uppercase">
              National Response Log
            </CardTitle>
            <CardDescription className="text-xs font-bold text-black">
              Chronological log of disaster response orders & NEOC actions
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="relative z-10 p-4">
        <Timeline items={timelineItems} />
      </CardContent>
    </Card>
  );
}
