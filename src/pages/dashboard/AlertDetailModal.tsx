import * as React from "react";
import {
  ShieldAlert, MapPin, Users, Building, Clock, CheckCircle2,
  ExternalLink, Navigation, AlertTriangle, Radio,
} from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { SeverityBadge, ConfidenceBadge, StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatRelativeTime } from "@/lib/utils";
import type { DashboardAlert } from "@/data/mockDashboardData";

interface AlertDetailModalProps {
  alert: DashboardAlert | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAcknowledge?: (id: string) => void;
}

export function AlertDetailModal({
  alert,
  open,
  onOpenChange,
  onAcknowledge,
}: AlertDetailModalProps) {
  if (!alert) return null;

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      size="xl"
      title={alert.title}
      description={`Official Emergency Bulletin ${alert.id} • Issued by ${alert.issuedBy}`}
      footer={
        <div className="flex w-full items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <SeverityBadge severity={alert.severity} />
            <ConfidenceBadge value={alert.confidenceScore} />
          </div>

          <div className="flex items-center gap-2">
            {alert.status === "active" && onAcknowledge && (
              <Button
                variant="destructive"
                size="sm"
                onClick={() => {
                  onAcknowledge(alert.id);
                  onOpenChange(false);
                }}
                className="gap-1.5 font-bold"
              >
                <CheckCircle2 className="h-4 w-4" />
                Acknowledge Alert
              </Button>
            )}
            <Button variant="outline" size="sm" onClick={() => onOpenChange(false)} className="rounded-xl font-semibold">
              Close
            </Button>
          </div>
        </div>
      }
    >
      <div className="space-y-4">
        {/* Top Summary Banner */}
        <div className="rounded-2xl border border-border/80 liquid-glass-subtle p-4 shadow-sm">
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <p className="text-[10px] uppercase text-muted-foreground font-bold">Location</p>
              <p className="text-sm font-extrabold text-foreground flex items-center gap-1 mt-0.5">
                <MapPin className="h-4 w-4 text-primary shrink-0" />
                {alert.state}
              </p>
              <p className="text-xs text-muted-foreground">{alert.district}</p>
            </div>

            <div>
              <p className="text-[10px] uppercase text-muted-foreground font-bold">Population at Risk</p>
              <p className="text-sm font-extrabold text-foreground flex items-center gap-1 mt-0.5">
                <Users className="h-4 w-4 text-severity-high shrink-0" />
                {alert.affectedPopulation}
              </p>
              <p className="text-xs text-muted-foreground">Estimated exposure area</p>
            </div>

            <div>
              <p className="text-[10px] uppercase text-muted-foreground font-bold">Coordinates</p>
              <p className="text-sm font-mono font-bold text-foreground flex items-center gap-1 mt-0.5">
                <Navigation className="h-4 w-4 text-primary shrink-0" />
                {alert.coordinates?.lat ?? 20.59}°N, {alert.coordinates?.lng ?? 78.96}°E
              </p>
              <p className="text-xs text-muted-foreground font-medium">GIS Focal Center</p>
            </div>
          </div>
        </div>

        {/* Detailed Bulletin */}
        <div className="space-y-2">
          <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-muted-foreground">
            Emergency Bulletin & Advisories
          </h4>
          <p className="text-sm text-foreground leading-relaxed liquid-glass p-4.5 rounded-2xl border border-border/70 shadow-sm">
            {alert.summary}
          </p>
        </div>

        {/* Action Protocols */}
        <div className="rounded-2xl border border-severity-critical/30 bg-severity-critical-bg/20 p-4 space-y-2">
          <div className="flex items-center gap-2 text-severity-critical text-xs font-black uppercase tracking-wider">
            <AlertTriangle className="h-4 w-4" />
            Active Response Directives
          </div>
          <ul className="text-xs text-muted-foreground space-y-1.5 list-disc list-inside font-medium">
            <li>State Emergency Operations Centre (SEOC) activated level-3 response protocol.</li>
            <li>SDRF and NDRF quick response units prepositioned at vulnerable coastal/riverine blocks.</li>
            <li>Emergency helplines (1070 / 1077) synchronized with national intelligence grid.</li>
          </ul>
        </div>
      </div>
    </Modal>
  );
}

