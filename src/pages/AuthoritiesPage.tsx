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
    <div className="space-y-6 pb-16">
      {/* Console Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-severity-critical-border bg-card p-5 shadow-lg">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl gradient-saffron text-white">
            <Shield className="h-6 w-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                Authority Command & Control Console
              </h1>
              <span className="rounded bg-severity-critical/20 px-2 py-0.5 text-[10px] font-bold text-severity-critical uppercase border border-severity-critical/30">
                RESTRICTED EOC ACCESS
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              National Disaster Management Authority (NDMA) Officer Operations & Audit Enforcement Grid
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono text-muted-foreground">
          <span className="flex items-center gap-1.5 text-severity-low">
            <CheckCircle2 className="h-4 w-4" />
            Authenticated Officer ID: NDMA-OFFICER-4821
          </span>
        </div>
      </div>

      {/* Main Console Tabs */}
      <Tabs defaultValue="active_alerts" className="w-full">
        <TabsList className="w-full justify-start border-b border-border bg-muted/20 p-1 flex-wrap h-auto gap-1">
          <TabsTrigger value="active_alerts" icon={<ShieldAlert className="h-3.5 w-3.5" />}>
            Active Alerts ({activeAlerts.length})
          </TabsTrigger>
          <TabsTrigger value="pending_reports" icon={<Clock className="h-3.5 w-3.5" />}>
            Pending Reports ({pendingReports.length})
          </TabsTrigger>
          <TabsTrigger value="review_reports" icon={<FileText className="h-3.5 w-3.5" />}>
            Under Review ({reviewReports.length})
          </TabsTrigger>
          <TabsTrigger value="false_reports" icon={<XCircle className="h-3.5 w-3.5" />}>
            False Reports ({falseReports.length})
          </TabsTrigger>
          <TabsTrigger value="expired_alerts" icon={<Clock className="h-3.5 w-3.5" />}>
            Expired Alerts ({expiredAlerts.length})
          </TabsTrigger>
          <TabsTrigger value="anomalies" icon={<ServerOff className="h-3.5 w-3.5" />}>
            System Anomalies ({anomalies.length})
          </TabsTrigger>
          <TabsTrigger value="audit_logs" icon={<Activity className="h-3.5 w-3.5" />}>
            Audit Stream ({auditLogs.length})
          </TabsTrigger>
        </TabsList>

        {/* 1. Active Alerts Section */}
        <TabsContent value="active_alerts" className="mt-4 space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            {activeAlerts.map((alert) => (
              <Card key={alert.id} className="border-border p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <SeverityBadge severity={alert.severity} size="sm" />
                    <span className="font-mono text-xs font-bold text-foreground">{alert.id}</span>
                  </div>
                  <span className="text-[10px] text-muted-foreground font-mono">{alert.state}</span>
                </div>

                <p className="text-sm font-bold text-foreground leading-snug">{alert.title}</p>
                <p className="text-xs text-muted-foreground line-clamp-2">{alert.summary}</p>

                {/* Officer Actions Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/50 pt-3">
                  <span className="text-[10px] text-muted-foreground font-mono">Issued by: {alert.issuedBy}</span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Button
                      variant="destructive"
                      size="xs"
                      onClick={() => openActionModal(alert.id, "Alert", "escalate_alert", "Escalate Alert Level")}
                      className="text-xs"
                    >
                      Escalate
                    </Button>
                    <Button
                      variant="outline"
                      size="xs"
                      onClick={() => openActionModal(alert.id, "Alert", "resolve_alert", "Resolve Alert")}
                      className="text-xs"
                    >
                      Resolve
                    </Button>
                    <Button
                      variant="ghost"
                      size="xs"
                      onClick={() => openActionModal(alert.id, "Alert", "expire_alert", "Expire Alert")}
                      className="text-xs text-muted-foreground"
                    >
                      Expire
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* 2. Pending Reports Section */}
        <TabsContent value="pending_reports" className="mt-4 space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            {pendingReports.map((report) => (
              <Card key={report.id} className="border-border p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-primary">{report.id}</span>
                  <span className="text-[10px] font-bold uppercase text-severity-moderate">Pending Review</span>
                </div>
                <p className="text-sm font-bold text-foreground">{report.title}</p>
                <p className="text-xs text-muted-foreground">{report.location} ({report.state})</p>

                <div className="flex items-center justify-between border-t border-border/50 pt-3">
                  <span className="text-xs text-muted-foreground">Reporter: {report.reporterRole}</span>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="success"
                      size="xs"
                      onClick={() => openActionModal(report.id, "Report", "confirm_report", "Confirm & Verify Report")}
                    >
                      Confirm Report
                    </Button>
                    <Button
                      variant="destructive"
                      size="xs"
                      onClick={() => openActionModal(report.id, "Report", "reject_report", "Reject False Report")}
                    >
                      Reject
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* 3. Reports Under Review */}
        <TabsContent value="review_reports" className="mt-4 space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            {reviewReports.map((report) => (
              <Card key={report.id} className="border-border p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-primary">{report.id}</span>
                  <span className="text-[10px] font-bold uppercase text-severity-info">Under Review</span>
                </div>
                <p className="text-sm font-bold text-foreground">{report.title}</p>
                <p className="text-xs text-muted-foreground">{report.description}</p>
                <div className="flex items-center justify-end gap-2 pt-2">
                  <Button
                    variant="success"
                    size="xs"
                    onClick={() => openActionModal(report.id, "Report", "confirm_report", "Confirm Report")}
                  >
                    Confirm
                  </Button>
                  <Button
                    variant="destructive"
                    size="xs"
                    onClick={() => openActionModal(report.id, "Report", "reject_report", "Reject Report")}
                  >
                    Reject
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* 4. False Reports */}
        <TabsContent value="false_reports" className="mt-4 space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            {falseReports.map((report) => (
              <Card key={report.id} className="border-border p-4 space-y-2 opacity-75">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-severity-critical">{report.id}</span>
                  <span className="text-[10px] font-bold uppercase text-severity-critical">Rejected False Alarm</span>
                </div>
                <p className="text-sm font-bold text-foreground">{report.title}</p>
                <p className="text-xs text-muted-foreground">{report.description}</p>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* 5. Expired Alerts */}
        <TabsContent value="expired_alerts" className="mt-4 space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            {expiredAlerts.map((alert) => (
              <Card key={alert.id} className="border-border p-4 space-y-2 opacity-75">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-muted-foreground">{alert.id}</span>
                  <span className="text-[10px] font-bold uppercase text-severity-low">Status: {alert.status}</span>
                </div>
                <p className="text-sm font-bold text-foreground">{alert.title}</p>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* 6. System Anomalies */}
        <TabsContent value="anomalies" className="mt-4 space-y-3">
          {anomalies.map((anm) => (
            <Card key={anm.id} className="border-border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <SeverityBadge severity={anm.severity} size="sm" />
                  <span className="font-mono text-xs font-bold text-foreground">{anm.source}</span>
                </div>
                <p className="text-xs text-muted-foreground">{anm.description}</p>
              </div>
              <Button
                variant="outline"
                size="xs"
                onClick={() => {
                  toast.success(`Anomaly ${anm.id} marked under investigation`);
                }}
              >
                Investigate Telemetry
              </Button>
            </Card>
          ))}
        </TabsContent>

        {/* 7. Immutable Audit Stream */}
        <TabsContent value="audit_logs" className="mt-4">
          <AuditLogTable logs={auditLogs} />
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