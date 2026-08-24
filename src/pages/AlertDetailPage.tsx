import * as React from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import {
  ShieldAlert, MapPin, Users, Building2, Clock, CheckCircle2,
  ArrowLeft, Share2, Printer, Navigation, AlertTriangle, Radio,
  CloudRain, Waves, Activity, Flame, Shield, Layers, FileText,
  UserCheck, HeartPulse, Building, ChevronRight,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { SeverityBadge, ConfidenceBadge, StatusBadge } from "@/components/ui/badge";
import { ProgressBar, ConfidenceMeter } from "@/components/ui/progress";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Timeline, type TimelineItem } from "@/components/ui/timeline";
import { HourglassLoader } from "@/components/ui/hourglass-loader";
import { toast } from "@/stores/toastStore";
import { formatRelativeTime } from "@/lib/utils";
import type { DetailedAlert, AlertManagementStatus } from "@/features/alerts/types";

import { alertService } from "@/services/alertService";

export default function AlertDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [alert, setAlert] = React.useState<DetailedAlert | null>(null);
  const [isLoading, setIsLoading] = React.useState<boolean>(true);

  React.useEffect(() => {
    let isMounted = true;
    if (id) {
      alertService
        .getAlertById(id)
        .then((liveAlert) => {
          if (!isMounted) return;
          setAlert(liveAlert);
          setIsLoading(false);
        })
        .catch((err: unknown) => {
          if (!isMounted) return;
          console.error("Failed to load alert detail from backend:", err);
          setAlert(null);
          setIsLoading(false);
        });
    }
    return () => {
      isMounted = false;
    };
  }, [id]);

  if (isLoading) {
    return (
      <div className="py-24 text-center flex items-center justify-center">
        <HourglassLoader
          size="md"
          message="Retrieving incident telemetry dossier..."
          submessage="Connecting to National Incident Registry database"
        />
      </div>
    );

  }

  if (!alert) {
    return (
      <div className="py-20 text-center rounded-3xl border border-border/80 liquid-glass p-12 max-w-lg mx-auto shadow-xl">
        <AlertTriangle className="h-10 w-10 text-amber-400 mx-auto mb-3" />
        <p className="text-lg font-bold text-foreground">Alert Bulletin Not Found</p>
        <p className="text-xs text-muted-foreground mt-1">The requested alert ID may have expired or does not exist in the live database.</p>
        <Button variant="outline" onClick={() => navigate("/alerts")} className="mt-5 rounded-xl font-bold">
          Back to Alert Directory
        </Button>
      </div>
    );
  }

  // Convert evidence timeline to Timeline items
  const timelineItems: TimelineItem[] = alert.evidenceTimeline.map((item, idx) => ({
    id: `tl-${idx}`,
    time: item.time,
    title: item.event,
    severity: item.severity,
  }));

  const handleShare = () => {
    navigator.clipboard?.writeText?.(window.location.href);
    toast.success("Alert URL copied to clipboard");
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 pb-16">
      {/* Back button */}
      <div>
        <Button variant="ghost" size="sm" asChild className="gap-2 text-xs font-bold rounded-xl hover:bg-white/10">
          <Link to="/alerts">
            <ArrowLeft className="h-4 w-4" />
            Back to Alert Directory
          </Link>
        </Button>
      </div>

      {/* SECTION 1: Alert Overview Banner */}
      <div className="rounded-3xl border border-severity-critical-border/50 liquid-glass p-5.5 sm:p-7 shadow-2xl space-y-4.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <SeverityBadge severity={alert.severity} />
            <ConfidenceBadge value={alert.confidenceScore} />
            <span className="rounded-full bg-severity-critical/20 px-3 py-0.5 text-xs font-extrabold text-severity-critical uppercase tracking-wider shadow-sm">
              Status: {alert.status}
            </span>
            <span className="font-mono text-xs text-muted-foreground font-bold">{alert.id}</span>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleShare} className="gap-1.5 text-xs rounded-xl font-semibold">
              <Share2 className="h-3.5 w-3.5" />
              Share
            </Button>
            <Button variant="outline" size="sm" onClick={handlePrint} className="gap-1.5 text-xs rounded-xl font-semibold">
              <Printer className="h-3.5 w-3.5" />
              Print SitRep
            </Button>
          </div>
        </div>

        <div className="space-y-1.5">
          <h1 className="text-xl font-black tracking-tight text-foreground sm:text-3xl">
            {alert.title}
          </h1>
          <p className="text-xs text-muted-foreground font-medium">
            Issued by <strong className="text-foreground">{alert.issuedBy}</strong> • Originally issued:{" "}
            {new Date(alert.issuedAt).toLocaleString("en-IN")} IST
          </p>
        </div>

        {/* Location & Key Meta Bar */}
        <div className="grid gap-3 rounded-2xl border border-border/80 liquid-glass-subtle p-4.5 sm:grid-cols-4 shadow-sm">
          <div>
            <p className="text-[10px] uppercase font-bold text-muted-foreground">State & District</p>
            <p className="text-sm font-extrabold text-foreground flex items-center gap-1 mt-0.5">
              <MapPin className="h-4 w-4 text-primary shrink-0" />
              {alert.state}
            </p>
            <p className="text-xs text-muted-foreground font-medium">{alert.district}</p>
          </div>

          <div>
            <p className="text-[10px] uppercase font-bold text-muted-foreground">Population Exposure</p>
            <p className="text-sm font-extrabold text-foreground flex items-center gap-1 mt-0.5">
              <Users className="h-4 w-4 text-severity-high shrink-0" />
              {alert.affectedPopulation}
            </p>
            <p className="text-xs text-muted-foreground font-medium">Estimated in {alert.affectedRadiusKm}km radius</p>
          </div>

          <div>
            <p className="text-[10px] uppercase font-bold text-muted-foreground">GIS Coordinates</p>
            <p className="text-sm font-mono font-bold text-foreground flex items-center gap-1 mt-0.5">
              <Navigation className="h-4 w-4 text-primary shrink-0" />
              {alert.coordinates.lat}°N, {alert.coordinates.lng}°E
            </p>
            <p className="text-xs text-muted-foreground font-medium">Focal Center</p>
          </div>

          <div>
            <p className="text-[10px] uppercase font-bold text-muted-foreground">Last Updated</p>
            <p className="text-sm font-mono font-bold text-foreground flex items-center gap-1 mt-0.5">
              <Clock className="h-4 w-4 text-primary shrink-0" />
              {formatRelativeTime(alert.updatedAt)}
            </p>
            <p className="text-xs text-muted-foreground font-medium">Next update scheduled in 2h</p>
          </div>
        </div>

        {/* Summary text */}
        <div className="rounded-2xl border border-border/80 liquid-glass-subtle p-4 text-xs text-foreground leading-relaxed shadow-sm font-medium">
          <strong className="text-primary font-bold">Official Bulletin Summary:</strong> {alert.summary}
        </div>
      </div>

      {/* Grid Row: SECTION 2 (Affected Area Map) + SECTION 3 & 4 (Confidence & Breakdown) */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* SECTION 2: Affected Area Interactive GIS Map Preview */}
        <Card className="lg:col-span-2 liquid-glass rounded-3xl border border-border/80 shadow-xl overflow-hidden">
          <CardHeader className="border-b border-border/60 pb-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary/10 text-primary border border-primary/20">
                  <Navigation className="h-4.5 w-4.5" />
                </div>
                <CardTitle className="text-base sm:text-lg font-black tracking-tight">Affected Area & Hazard Radius</CardTitle>
              </div>
              <span className="font-mono text-xs text-muted-foreground font-bold">
                Radius: {alert.affectedRadiusKm} km
              </span>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {/* Embedded interactive GIS preview representation */}
            <div className="relative h-72 w-full bg-gradient-to-br from-[#FFF4E5] via-[#E8B478] to-[#D39858] flex flex-col items-center justify-center overflow-hidden border-b border-black/20">
              {/* Concentric affected radius circles */}
              <div className="absolute h-60 w-60 rounded-full border border-red-600/30 bg-red-600/10 animate-pulse" />
              <div className="absolute h-40 w-40 rounded-full border border-red-600/50 bg-red-600/15" />
              <div className="absolute h-20 w-20 rounded-full border-2 border-red-600 bg-red-600/25" />
              
              {/* Focal epicenter point */}
              <div className="relative z-10 flex flex-col items-center gap-1">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-red-600 text-white font-black text-xs ring-4 ring-red-600/40 shadow-lg">
                  !
                </span>
                <span className="rounded-full bg-black px-3 py-0.5 font-mono text-[10px] text-[#E8C89A] font-black border border-black shadow-md">
                  {alert.coordinates.lat}°N, {alert.coordinates.lng}°E
                </span>
              </div>

              {/* Location Badge */}
              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between rounded-2xl bg-black px-4 py-2 text-xs text-[#E8C89A] border border-black/40 shadow-xl">
                <span className="font-black text-white font-serif">{alert.district}, {alert.state}</span>
                <span className="text-emerald-400 flex items-center gap-1.5 font-mono font-black text-[10px]">
                  ● Live Coordinates Verified
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* SECTION 3 & 4: Confidence Score & 5-Part Breakdown */}
        <Card className="lg:col-span-1 liquid-glass rounded-3xl border border-border/80 shadow-xl overflow-hidden">
          <CardHeader className="border-b border-border/60 pb-3.5">
            <CardTitle className="text-base sm:text-lg font-black tracking-tight">Confidence Score & Breakdown</CardTitle>
            <CardDescription className="text-xs font-medium">
              Algorithmic verification across 5 independent data channels
            </CardDescription>
          </CardHeader>
          <CardContent className="p-4 sm:p-5 space-y-4">
            {/* Overall Score */}
            <div className="rounded-2xl border border-severity-low-border/60 bg-severity-low-bg/20 p-4 text-center shadow-sm">
              <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Overall Confidence</p>
              <p className="text-4xl font-black text-severity-low font-mono mt-1">{alert.confidenceScore}%</p>
              <p className="text-[10px] text-severity-low font-extrabold mt-0.5 tracking-wider">HIGH VERIFIED CONFIDENCE</p>
            </div>

            {/* 5-part breakdown */}
            <div className="space-y-3 pt-1">
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Channel Weighting Breakdown
              </p>

              <ProgressBar
                value={alert.confidenceBreakdown.weather}
                showLabel
                label="Weather Telemetry (IMD / WMO)"
                variant="primary"
                size="sm"
              />
              <ProgressBar
                value={alert.confidenceBreakdown.river}
                showLabel
                label="River Telemetry (CWC / Basins)"
                variant="info"
                size="sm"
              />
              <ProgressBar
                value={alert.confidenceBreakdown.satellite}
                showLabel
                label="Satellite Observations (NASA / ISRO)"
                variant="warning"
                size="sm"
              />
              <ProgressBar
                value={alert.confidenceBreakdown.sensors}
                showLabel
                label="Broadband Ground Sensors (NCS / USGS)"
                variant="danger"
                size="sm"
              />
              <ProgressBar
                value={alert.confidenceBreakdown.crowdsourcing}
                showLabel
                label="Field Crowdsourcing (Aapda Mitra)"
                variant="success"
                size="sm"
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Grid Row: SECTION 5 (Evidence Sources) & SECTION 6 (Evidence Timeline) */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* SECTION 5: Evidence Sources */}
        <Card className="liquid-glass rounded-3xl border border-border/80 shadow-xl overflow-hidden">
          <CardHeader className="border-b border-border/60 pb-3.5">
            <CardTitle className="text-base sm:text-lg font-black tracking-tight">Verified Evidence Sources</CardTitle>
            <CardDescription className="text-xs font-medium">
              Direct telemetry feeds contributing to this bulletin
            </CardDescription>
          </CardHeader>
          <CardContent className="p-4 sm:p-5 space-y-3">
            {alert.evidenceSources.map((evd) => (
              <div key={evd.id} className="rounded-2xl border border-border/70 liquid-glass-subtle p-4 space-y-2 shadow-sm">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-primary/15 px-2.5 py-0.5 text-[10px] font-extrabold text-primary border border-primary/30">
                      {evd.sourceType}
                    </span>
                    <span className="font-bold text-xs text-foreground">{evd.sourceName}</span>
                  </div>
                  <span className="font-mono text-[10px] text-muted-foreground font-semibold">{evd.timestamp}</span>
                </div>
                <p className="text-xs text-muted-foreground font-mono liquid-glass p-2.5 rounded-xl border border-border/50">
                  "{evd.snippet}"
                </p>
                <div className="flex items-center justify-between text-[10px]">
                  <span className="text-severity-low font-bold uppercase">Status: {evd.status}</span>
                  <span className="text-muted-foreground font-mono">
                    Weight Contribution: <strong className="text-foreground">+{evd.confidenceContribution}%</strong>
                  </span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* SECTION 6: Evidence Timeline */}
        <Card className="liquid-glass rounded-3xl border border-border/80 shadow-xl overflow-hidden">
          <CardHeader className="border-b border-border/60 pb-3.5">
            <CardTitle className="text-base sm:text-lg font-black tracking-tight">Signal Propagation Timeline</CardTitle>
            <CardDescription className="text-xs font-medium">
              Chronological log of multi-channel hazard detection
            </CardDescription>
          </CardHeader>
          <CardContent className="p-4 sm:p-5">
            <Timeline items={timelineItems} />
          </CardContent>
        </Card>
      </div>

      {/* Grid Row: SECTION 7 (Affected Population) & SECTION 8 (Affected Infrastructure) */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* SECTION 7: Affected Demographics */}
        <Card className="liquid-glass rounded-3xl border border-border/80 shadow-xl overflow-hidden">
          <CardHeader className="border-b border-border/60 pb-3.5">
            <CardTitle className="text-base sm:text-lg font-black tracking-tight">Affected Population Demographics</CardTitle>
            <CardDescription className="text-xs font-medium">
              High-risk vulnerability breakdown in the {alert.affectedRadiusKm}km alert envelope
            </CardDescription>
          </CardHeader>
          <CardContent className="p-4 sm:p-5 space-y-4">
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-2xl border border-border/70 liquid-glass-subtle p-3.5">
                <p className="text-[10px] uppercase font-bold text-muted-foreground">Elderly (&gt;60 yrs)</p>
                <p className="text-lg font-black text-foreground font-mono mt-1">{alert.vulnerablePopulation.elderly}</p>
              </div>
              <div className="rounded-2xl border border-border/70 liquid-glass-subtle p-3.5">
                <p className="text-[10px] uppercase font-bold text-muted-foreground">Children (&lt;12 yrs)</p>
                <p className="text-lg font-black text-foreground font-mono mt-1">{alert.vulnerablePopulation.children}</p>
              </div>
              <div className="rounded-2xl border border-border/70 liquid-glass-subtle p-3.5">
                <p className="text-[10px] uppercase font-bold text-muted-foreground">Livestock at Risk</p>
                <p className="text-lg font-black text-foreground font-mono mt-1">{alert.vulnerablePopulation.livestock}</p>
              </div>
            </div>

            <div className="rounded-2xl border border-severity-warning-border/40 bg-severity-warning-bg/20 p-3.5 text-xs text-muted-foreground leading-relaxed font-medium">
              <strong className="text-severity-warning font-bold">Priority Directive:</strong> Ensure targeted evacuation assistance for elderly and pediatric cohorts to multi-purpose shelters with medical support.
            </div>
          </CardContent>
        </Card>

        {/* SECTION 8: Affected Infrastructure */}
        <Card className="liquid-glass rounded-3xl border border-border/80 shadow-xl overflow-hidden">
          <CardHeader className="border-b border-border/60 pb-3.5">
            <CardTitle className="text-base sm:text-lg font-black tracking-tight">Exposed Critical Infrastructure</CardTitle>
            <CardDescription className="text-xs font-medium">
              Assets within immediate impact radius requiring protective action
            </CardDescription>
          </CardHeader>
          <CardContent className="p-4 sm:p-5 space-y-3">
            {alert.affectedInfrastructure.length === 0 ? (
              <div className="p-6 text-center text-xs text-muted-foreground">
                No immediate critical infrastructure damage reported in active focal radius.
              </div>
            ) : (
              alert.affectedInfrastructure.map((infra) => (
                <div key={infra.id} className="flex items-center justify-between rounded-2xl border border-border/70 liquid-glass-subtle p-3.5 text-xs shadow-sm">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary/10 border border-primary/20 text-primary font-bold">
                      <Building className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="font-bold text-foreground">{infra.name}</p>
                      <p className="text-[10px] text-muted-foreground">{infra.type} • Distance: {infra.distanceKm} km</p>
                    </div>
                  </div>
                  <span className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase shadow-sm ${
                    infra.status === "operational" ? "bg-severity-low-bg text-severity-low border border-severity-low-border/50" : "bg-severity-critical-bg text-severity-critical border border-severity-critical-border/50"
                  }`}>
                    {infra.status}
                  </span>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      {/* SECTION 9: Recommended Actions (4 Role Tabs) */}
      <Card className="liquid-glass rounded-3xl border border-border/80 shadow-xl overflow-hidden">
        <CardHeader className="border-b border-border/60 pb-3.5">
          <CardTitle className="text-base sm:text-lg font-black tracking-tight">Actionable Response Directives (Role-Based)</CardTitle>
          <CardDescription className="text-xs font-medium">
            Tailored emergency instructions for citizens, responders, healthcare, and authorities
          </CardDescription>
        </CardHeader>
        <CardContent className="p-4 sm:p-5">
          <Tabs defaultValue="citizen" className="w-full">
            <TabsList className="w-full justify-start border-b border-border/70 bg-transparent p-0">
              <TabsTrigger value="citizen" icon={<Users className="h-3.5 w-3.5" />}>
                Citizens
              </TabsTrigger>
              <TabsTrigger value="responder" icon={<UserCheck className="h-3.5 w-3.5" />}>
                Emergency Responders
              </TabsTrigger>
              <TabsTrigger value="hospital" icon={<HeartPulse className="h-3.5 w-3.5" />}>
                Hospitals & Medical
              </TabsTrigger>
              <TabsTrigger value="authority" icon={<Shield className="h-3.5 w-3.5" />}>
                District Authorities
              </TabsTrigger>
            </TabsList>

            <TabsContent value="citizen" className="mt-4 space-y-2.5">
              {alert.roleActions.citizen.map((action, idx) => (
                <div key={idx} className="flex items-start gap-3 rounded-2xl border border-border/70 liquid-glass-subtle p-3.5 text-xs leading-relaxed text-foreground shadow-sm font-medium">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/20 font-bold text-primary text-[10px]">
                    {idx + 1}
                  </span>
                  <span>{action}</span>
                </div>
              ))}
            </TabsContent>

            <TabsContent value="responder" className="mt-4 space-y-2.5">
              {alert.roleActions.responder.map((action, idx) => (
                <div key={idx} className="flex items-start gap-3 rounded-2xl border border-border/70 liquid-glass-subtle p-3.5 text-xs leading-relaxed text-foreground shadow-sm font-medium">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-severity-high/20 font-bold text-severity-high text-[10px]">
                    {idx + 1}
                  </span>
                  <span>{action}</span>
                </div>
              ))}
            </TabsContent>

            <TabsContent value="hospital" className="mt-4 space-y-2.5">
              {alert.roleActions.hospital.map((action, idx) => (
                <div key={idx} className="flex items-start gap-3 rounded-2xl border border-border/70 liquid-glass-subtle p-3.5 text-xs leading-relaxed text-foreground shadow-sm font-medium">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-severity-critical/20 font-bold text-severity-critical text-[10px]">
                    {idx + 1}
                  </span>
                  <span>{action}</span>
                </div>
              ))}
            </TabsContent>

            <TabsContent value="authority" className="mt-4 space-y-2.5">
              {alert.roleActions.authority.map((action, idx) => (
                <div key={idx} className="flex items-start gap-3 rounded-2xl border border-border/70 liquid-glass-subtle p-3.5 text-xs leading-relaxed text-foreground shadow-sm font-medium">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/20 font-bold text-primary text-[10px]">
                    {idx + 1}
                  </span>
                  <span>{action}</span>
                </div>
              ))}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* SECTION 10: Alert Audit History */}
      <Card className="liquid-glass rounded-3xl border border-border/80 shadow-xl overflow-hidden">
        <CardHeader className="border-b border-border/60 pb-3.5">
          <CardTitle className="text-base sm:text-lg font-black tracking-tight">Alert Status Audit History</CardTitle>
          <CardDescription className="text-xs font-medium">
            Complete revision log of status changes and administrative actions
          </CardDescription>
        </CardHeader>
        <CardContent className="p-4 sm:p-5 space-y-3">
          {alert.history.map((hist) => (
            <div key={hist.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border/70 liquid-glass-subtle p-3.5 text-xs shadow-sm">
              <div className="flex items-center gap-3">
                <span className="font-mono text-[10px] text-muted-foreground font-semibold">{hist.timestamp}</span>
                <div>
                  <p className="font-bold text-foreground">{hist.action}</p>
                  <p className="text-[10px] text-muted-foreground font-medium">Performed by: {hist.performedBy}</p>
                </div>
              </div>
              <span className="rounded-full bg-primary/15 px-2.5 py-0.5 font-mono text-[10px] font-extrabold text-primary uppercase border border-primary/20 shadow-sm">
                {hist.newStatus}
              </span>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

