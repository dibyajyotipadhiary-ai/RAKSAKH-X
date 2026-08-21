import * as React from "react";
import { Activity, Clock } from "lucide-react";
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
    <Card className="liquid-glass rounded-3xl border border-border/80 shadow-xl overflow-hidden">
      <CardHeader className="border-b border-border/60 pb-3.5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary/10 text-primary border border-primary/20">
            <Activity className="h-4.5 w-4.5" aria-hidden="true" />
          </div>
          <div>
            <CardTitle className="text-base sm:text-lg font-black tracking-tight">National Response Log</CardTitle>
            <CardDescription className="text-xs font-medium">
              Chronological log of disaster response orders & NEOC actions
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-4 sm:p-5">
        <Timeline items={timelineItems} />
      </CardContent>
    </Card>
  );
}

