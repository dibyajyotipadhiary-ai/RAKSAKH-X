import * as React from "react";
import {
  Shield, ShieldAlert, CheckCircle2, XCircle, AlertTriangle, Layers,
  Clock, Activity, FileText, CheckSquare, RefreshCw, Eye, ArrowUpRight,
  ServerOff, Building2,
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { SeverityBadge, StatusBadge, ConfidenceBadge } from "@/components/ui/badge";
import { ActionReasonModal } from "@/features/authorities/ActionReasonModal";
import { AuditLogTable } from "@/features/authorities/AuditLogTable";
import { MOCK_AUDIT_LOGS, MOCK_SYSTEM_ANOMALIES } from "@/features/authorities/mockAuthorityData";
import { alertService } from "@/services/alertService";
import { crowdReportService } from "@/services/crowdReportService";
import { toast } from "@/stores/toastStore";
import type { AuditLogEntry, AuthorityActionType, SystemAnomaly } from "@/features/authorities/types";
import type { DetailedAlert } from "@/features/alerts/types";
import type { CrowdReportItem } from "@/features/crowdsourcing/types";

export default function AuthoritiesPage() {
  const [alerts, setAlerts] = React.useState<DetailedAlert[]>([]);
  const [crowdReports, setCrowdReports] = React.useState<CrowdReportItem[]>([]);
  const [auditLogs, setAuditLogs] = React.useState<AuditLogEntry[]>([]);
  const [anomalies, setAnomalies] = React.useState<SystemAnomaly[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);

  // Fetch real data from backend
  const loadData = React.useCallback(async () => {
    setIsLoading(true);
    try {
      const [alertsRes, reportsRes, statusRes] = await Promise.allSettled([
        alertService.getAlerts({ page_size: 50 }),
        crowdReportService.getReports(),
        alertService.getIngestionStatus(),
      ]);

      if (alertsRes.status === "fulfilled") {
        setAlerts(alertsRes.value);
      }
      if (reportsRes.status === "fulfilled") {
        setCrowdReports(reportsRes.value);
      }
      if (statusRes.status === "fulfilled" && statusRes.value) {
        // Map any degraded sources to anomalies
        const degraded: SystemAnomaly[] = [];
        Object.entries(statusRes.value.sources || {}).forEach(([src, sInfo]) => {
          if (sInfo.status !== "healthy") {
            degraded.push({
              id: `ANOM-${src}`,
              source: src,
              type: "feed_disconnect",
              description: sInfo.last_error || `Telemetry feed ${src.toUpperCase()} response latency elevated`,
              severity: "medium",
              timestamp: sInfo.last_run_at || new Date().toISOString(),
              status: "active",
            });
          }
        });
        setAnomalies(degraded);
      }
    } catch (err) {
      console.error("Failed to fetch authority portal data:", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    loadData();
  }, [loadData]);

  // Modal State
  const [modalOpen, setModalOpen] = React.useState(false);
  const [modalTarget, setModalTarget] = React.useState<{
    id: string;
    type: "Alert" | "Report";
    action: AuthorityActionType;
    label: string;
    extra?: any;
  } | null>(null);

  // Action Triggers
  const openActionModal = (
    id: string,
    type: "Alert" | "Report",
    action: AuthorityActionType,
    label: string,
    extra?: any,
  ) => {
    setModalTarget({ id, type, action, label, extra });
    setModalOpen(true);
  };

  // Perform Authority Action & Add Audit Log
  const handleConfirmAction = (reason: string) => {
    if (!modalTarget) return;

    const timestamp = new Date().toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
      timeZone: "Asia/Kolkata",
    }) + " IST";

    const newLog: AuditLogEntry = {
      id: `LOG-${Math.floor(5000 + Math.random() * 9000)}`,
      targetId: modalTarget.id,
      targetType: modalTarget.type,
      action: modalTarget.action,
      actionLabel: modalTarget.label,
      performedBy: "Officer A. Sharma (NDMA EOC Operations)",
      createdBy: modalTarget.type === "Alert" ? "IMD Detection Engine" : "Aapda Mitra Volunteer",
      timestamp,
      reason,
    };

    // Update state based on action
    if (modalTarget.type === "Alert") {
      setAlerts((prev) =>
        prev.map((a) => {
          if (a.id === modalTarget.id) {
            if (modalTarget.action === "escalate_alert") return { ...a, severity: "critical", status: "escalated" };
            if (modalTarget.action === "resolve_alert") return { ...a, status: "resolved" };
            if (modalTarget.action === "expire_alert") return { ...a, status: "expired" };
          }
          return a;
        }),
      );
    } else if (modalTarget.type === "Report") {
      setCrowdReports((prev) =>
        prev.map((r) => {
          if (r.id === modalTarget.id) {
            if (modalTarget.action === "confirm_report") return { ...r, status: "verified" };
            if (modalTarget.action === "reject_report") return { ...r, status: "rejected" };
          }
          return r;
        }),
      );
    }

    setAuditLogs((prev) => [newLog, ...prev]);

    toast.success(`Action Executed: ${modalTarget.label}`, {
      description: `Target: ${modalTarget.type} #${modalTarget.id} • Audit Logged`,
    });
  };

  const safeAlerts = React.useMemo(
    () => (Array.isArray(alerts) ? alerts.filter(Boolean) : []),
    [alerts],
  );
  const safeCrowdReports = React.useMemo(
    () => (Array.isArray(crowdReports) ? crowdReports.filter(Boolean) : []),
    [crowdReports],
  );

  // Category slices
  const activeAlerts = safeAlerts.filter((a) => {
    const st = (a?.status || "").toLowerCase();
    return st === "active" || st === "escalated" || st === "updated";
  });
  const expiredAlerts = safeAlerts.filter((a) => {
    const st = (a?.status || "").toLowerCase();
    return st === "expired" || st === "resolved";
  });
  const pendingReports = safeCrowdReports.filter((r) => (r?.status || "").toLowerCase() === "pending");
  const reviewReports = safeCrowdReports.filter((r) => (r?.status || "").toLowerCase() === "under_review");
  const falseReports = safeCrowdReports.filter((r) => (r?.status || "").toLowerCase() === "rejected");
  return (
    <div
      className="rakshak-page3-container space-y-6 pb-16 select-none"
      style={{ fontFamily: "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif" }}
    >
      {/* Console Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between rounded-3xl border border-black/25 bg-gradient-to-r from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] p-5 sm:p-6 shadow-xl text-black">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-black text-[#E8C89A] border border-black/30 shadow-md">
            <Shield className="h-6 w-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-black tracking-tight text-black font-serif">
                Authority Command & Control Console
              </h1>
              <span className="rounded-full bg-red-700 px-2.5 py-0.5 text-[10px] font-black text-white uppercase tracking-wider shadow-sm">
                RESTRICTED EOC ACCESS
              </span>
            </div>
            <p className="text-xs sm:text-sm font-extrabold text-black/85 mt-0.5">
              National Disaster Management Authority (NDMA) Officer Operations & Audit Enforcement Grid
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono font-black text-black">
          <span className="flex items-center gap-1.5 rounded-full bg-black/10 border border-black/20 px-3 py-1">
            <CheckCircle2 className="h-4 w-4 text-emerald-800" />
            Officer ID: NDMA-OFFICER-4821
          </span>
        </div>
      </div>

      {/* Main Console Tabs */}
      <Tabs defaultValue="active_alerts" className="w-full">
        <TabsList className="w-full justify-start border border-black/20 bg-gradient-to-r from-[#FFF5E6] via-[#FFE8CC] to-[#F5D2A0] p-1.5 rounded-2xl flex-wrap h-auto gap-1.5 shadow-sm">
          <TabsTrigger value="active_alerts" icon={<ShieldAlert className="h-3.5 w-3.5" />} className="font-bold text-black data-[state=active]:bg-black data-[state=active]:text-[#E8C89A]">
            Active Alerts ({activeAlerts.length})
          </TabsTrigger>
          <TabsTrigger value="pending_reports" icon={<Clock className="h-3.5 w-3.5" />} className="font-bold text-black data-[state=active]:bg-black data-[state=active]:text-[#E8C89A]">
            Pending Reports ({pendingReports.length})
          </TabsTrigger>
          <TabsTrigger value="review_reports" icon={<FileText className="h-3.5 w-3.5" />} className="font-bold text-black data-[state=active]:bg-black data-[state=active]:text-[#E8C89A]">
            Under Review ({reviewReports.length})
          </TabsTrigger>
          <TabsTrigger value="false_reports" icon={<XCircle className="h-3.5 w-3.5" />} className="font-bold text-black data-[state=active]:bg-black data-[state=active]:text-[#E8C89A]">
            False Reports ({falseReports.length})
          </TabsTrigger>
          <TabsTrigger value="expired_alerts" icon={<Clock className="h-3.5 w-3.5" />} className="font-bold text-black data-[state=active]:bg-black data-[state=active]:text-[#E8C89A]">
            Expired Alerts ({expiredAlerts.length})
          </TabsTrigger>
          <TabsTrigger value="anomalies" icon={<ServerOff className="h-3.5 w-3.5" />} className="font-bold text-black data-[state=active]:bg-black data-[state=active]:text-[#E8C89A]">
            System Anomalies ({anomalies.length})
          </TabsTrigger>
          <TabsTrigger value="audit_logs" icon={<Activity className="h-3.5 w-3.5" />} className="font-bold text-black data-[state=active]:bg-black data-[state=active]:text-[#E8C89A]">
            Audit Stream ({auditLogs.length})
          </TabsTrigger>
        </TabsList>

        {/* 1. Active Alerts Section */}
        <TabsContent value="active_alerts" className="mt-4 space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            {activeAlerts.map((alert) => (
              <div key={alert.id} className="liquid-glass rounded-3xl p-5 border border-black/20 shadow-lg space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <SeverityBadge severity={alert.severity} size="sm" />
                    <span className="font-mono text-xs font-black text-black">{alert.id}</span>
                  </div>
                  <span className="text-[10px] text-black/75 font-mono font-bold">{alert.state}</span>
                </div>

                <p className="text-sm font-black text-black leading-snug font-serif">{alert.title}</p>
                <p className="text-xs text-black/80 font-medium line-clamp-2">{alert.summary}</p>

                {/* Officer Actions Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-black/20 pt-3">
                  <span className="text-[10px] text-black/70 font-mono font-bold">Issued by: {alert.issuedBy}</span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Button
                      variant="destructive"
                      size="xs"
                      onClick={() => openActionModal(alert.id, "Alert", "escalate_alert", "Escalate Alert Level")}
                      className="text-xs bg-red-700 hover:bg-red-800 text-white font-black"
                    >
                      Escalate
                    </Button>
                    <Button
                      variant="outline"
                      size="xs"
                      onClick={() => openActionModal(alert.id, "Alert", "resolve_alert", "Resolve Alert")}
                      className="text-xs font-black bg-gradient-to-r from-[#FFF5E6] to-[#FFE8CC] text-black border-black/30"
                    >
                      Resolve
                    </Button>
                    <Button
                      variant="ghost"
                      size="xs"
                      onClick={() => openActionModal(alert.id, "Alert", "expire_alert", "Expire Alert")}
                      className="text-xs text-black/70 hover:text-black font-bold"
                    >
                      Expire
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </TabsContent>

        {/* 2. Pending Reports Section */}
        <TabsContent value="pending_reports" className="mt-4 space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            {pendingReports.map((report) => (
              <div key={report.id} className="liquid-glass rounded-3xl p-5 border border-black/20 shadow-lg space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-black text-black">{report.id}</span>
                  <span className="text-[10px] font-black uppercase text-amber-800">Pending Review</span>
                </div>
                <p className="text-sm font-black text-black font-serif">{report.title}</p>
                <p className="text-xs text-black/80 font-medium">{report.location} ({report.state})</p>

                <div className="flex items-center justify-between border-t border-black/20 pt-3">
                  <span className="text-xs text-black/70 font-bold">Reporter: {report.reporterRole}</span>
                  <div className="flex items-center gap-2">
                    <Button
                      size="xs"
                      onClick={() => openActionModal(report.id, "Report", "confirm_report", "Confirm & Verify Report")}
                      className="bg-emerald-800 hover:bg-emerald-900 text-white font-black text-xs"
                    >
                      Confirm Report
                    </Button>
                    <Button
                      variant="destructive"
                      size="xs"
                      onClick={() => openActionModal(report.id, "Report", "reject_report", "Reject False Report")}
                      className="bg-red-700 hover:bg-red-800 text-white font-black text-xs"
                    >
                      Reject
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </TabsContent>

        {/* 3. Reports Under Review */}
        <TabsContent value="review_reports" className="mt-4 space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            {reviewReports.map((report) => (
              <div key={report.id} className="liquid-glass rounded-3xl p-5 border border-black/20 shadow-lg space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-black text-black">{report.id}</span>
                  <span className="text-[10px] font-black uppercase text-blue-800">Under Review</span>
                </div>
                <p className="text-sm font-black text-black font-serif">{report.title}</p>
                <p className="text-xs text-black/80 font-medium">{report.description}</p>
                <div className="flex items-center justify-end gap-2 pt-2 border-t border-black/20">
                  <Button
                    size="xs"
                    onClick={() => openActionModal(report.id, "Report", "confirm_report", "Confirm Report")}
                    className="bg-emerald-800 hover:bg-emerald-900 text-white font-black text-xs"
                  >
                    Confirm
                  </Button>
                  <Button
                    variant="destructive"
                    size="xs"
                    onClick={() => openActionModal(report.id, "Report", "reject_report", "Reject Report")}
                    className="bg-red-700 hover:bg-red-800 text-white font-black text-xs"
                  >
                    Reject
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </TabsContent>

        {/* 4. False Reports */}
        <TabsContent value="false_reports" className="mt-4 space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            {falseReports.map((report) => (
              <div key={report.id} className="liquid-glass rounded-3xl p-5 border border-black/20 shadow-md space-y-2 opacity-85">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-black text-red-700">{report.id}</span>
                  <span className="text-[10px] font-black uppercase text-red-700">Rejected False Alarm</span>
                </div>
                <p className="text-sm font-black text-black font-serif">{report.title}</p>
                <p className="text-xs text-black/80">{report.description}</p>
              </div>
            ))}
          </div>
        </TabsContent>

        {/* 5. Expired Alerts */}
        <TabsContent value="expired_alerts" className="mt-4 space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            {expiredAlerts.map((alert) => (
              <div key={alert.id} className="liquid-glass rounded-3xl p-5 border border-black/20 shadow-md space-y-2 opacity-85">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-black/70">{alert.id}</span>
                  <span className="text-[10px] font-black uppercase text-emerald-800">Status: {alert.status}</span>
                </div>
                <p className="text-sm font-black text-black font-serif">{alert.title}</p>
              </div>
            ))}
          </div>
        </TabsContent>

        {/* 6. System Anomalies */}
        <TabsContent value="anomalies" className="mt-4 space-y-3">
          {anomalies.map((anm) => (
            <div key={anm.id} className="liquid-glass rounded-3xl p-5 border border-black/20 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <SeverityBadge severity={anm.severity} size="sm" />
                  <span className="font-mono text-xs font-black text-black">{anm.source}</span>
                </div>
                <p className="text-xs text-black/80 font-semibold">{anm.description}</p>
              </div>
              <Button
                variant="outline"
                size="xs"
                onClick={() => {
                  toast.success(`Anomaly ${anm.id} marked under investigation`);
                }}
                className="bg-gradient-to-r from-[#FFF5E6] to-[#FFE8CC] text-black font-black border-black/30 hover:border-black/50"
              >
                Investigate Telemetry
              </Button>
            </div>
          ))}
        </TabsContent>

        {/* 7. Immutable Audit Stream */}
        <TabsContent value="audit_logs" className="mt-4">
          <div className="liquid-glass rounded-3xl p-5 border border-black/20 shadow-xl overflow-hidden">
            <AuditLogTable logs={auditLogs} />
          </div>
        </TabsContent>
      </Tabs>
      {/* Action Reason Confirmation Modal */}
      {modalTarget && (
        <ActionReasonModal
          open={modalOpen}
          onOpenChange={setModalOpen}
          targetId={modalTarget.id}
          targetType={modalTarget.type}
          action={modalTarget.action}
          actionLabel={modalTarget.label}
          onConfirm={handleConfirmAction}
        />
      )}
    </div>
  );
}