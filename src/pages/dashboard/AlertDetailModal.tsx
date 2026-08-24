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
        <div className="flex w-full items-center justify-between gap-3 select-none" style={{ fontFamily: "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif" }}>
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
                className="gap-1.5 font-black bg-red-700 hover:bg-red-800 text-white rounded-xl shadow-xs"
              >
                <CheckCircle2 className="h-4 w-4" />
                Acknowledge Alert
              </Button>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={() => onOpenChange(false)}
              className="rounded-xl font-black border border-black/30 bg-gradient-to-b from-[#FFF5E6] via-[#FFE8CC] to-[#F5D2A0] text-black shadow-xs hover:border-black/50"
            >
              Close
            </Button>
          </div>
        </div>
      }
    >
      <div className="space-y-4 select-none text-black" style={{ fontFamily: "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif" }}>
        {/* Top Summary Banner */}
        <div className="rounded-2xl border border-black/25 bg-gradient-to-b from-[#FFF5E6] via-[#FFE8CC] to-[#F5D2A0] p-4 shadow-xs">
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <p className="text-[10px] uppercase text-black/75 font-black">Location</p>
              <p className="text-sm font-black text-black flex items-center gap-1 mt-0.5">
                <MapPin className="h-4 w-4 text-black shrink-0" />
                {alert.state}
              </p>
              <p className="text-xs text-black/80 font-bold">{alert.district}</p>
            </div>

            <div>
              <p className="text-[10px] uppercase text-black/75 font-black">Population at Risk</p>
              <p className="text-sm font-black text-black flex items-center gap-1 mt-0.5">
                <Users className="h-4 w-4 text-black shrink-0" />
                {alert.affectedPopulation}
              </p>
              <p className="text-xs text-black/80 font-bold">Estimated exposure area</p>
            </div>

            <div>
              <p className="text-[10px] uppercase text-black/75 font-black">Coordinates</p>
              <p className="text-sm font-mono font-black text-black flex items-center gap-1 mt-0.5">
                <Navigation className="h-4 w-4 text-black shrink-0" />
                {alert.coordinates?.lat ?? 20.59}°N, {alert.coordinates?.lng ?? 78.96}°E
              </p>
              <p className="text-xs text-black/80 font-bold">GIS Focal Center</p>
            </div>
          </div>
        </div>

        {/* Detailed Bulletin */}
        <div className="space-y-2">
          <h4 className="text-[11px] font-black uppercase tracking-wider text-black">
            Emergency Bulletin & Advisories
          </h4>
          <p className="text-sm text-black font-semibold leading-relaxed bg-gradient-to-b from-[#FFF5E6] via-[#FFE8CC] to-[#F5D2A0] p-4.5 rounded-2xl border border-black/25 shadow-xs">
            {alert.summary}
          </p>
        </div>

        {/* Action Protocols */}
        <div className="rounded-2xl border border-red-700/40 bg-gradient-to-b from-[#FFF5E6] via-[#FFE8CC] to-[#F5D2A0] p-4 space-y-2">
          <div className="flex items-center gap-2 text-red-800 text-xs font-black uppercase tracking-wider">
            <AlertTriangle className="h-4 w-4" />
            Active Response Directives
          </div>
          <ul className="text-xs text-black/85 space-y-1.5 list-disc list-inside font-bold">
            <li>State Emergency Operations Centre (SEOC) activated level-3 response protocol.</li>
            <li>SDRF and NDRF quick response units prepositioned at vulnerable coastal/riverine blocks.</li>
            <li>Emergency helplines (1070 / 1077) synchronized with national intelligence grid.</li>
          </ul>
        </div>
      </div>
    </Modal>
  );
}

