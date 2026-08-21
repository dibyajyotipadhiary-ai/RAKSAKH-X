import { Link } from "react-router-dom";
import {
  ShieldAlert,
  Map,
  ArrowRight,
  Activity,
  Flame,
  Waves,
  Building2,
  Users,
  Radio,
  Navigation,
  Compass,
  CheckCircle2,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/ui/theme-toggle";

const coreCapabilities = [
  {
    icon: ShieldAlert,
    title: "Multi-Hazard Telemetry",
    desc: "Real-time monitoring of cyclones, floods, earthquakes, wildfires, landslides & heatwaves.",
  },
  {
    icon: Map,
    title: "State & District Risk Modeling",
    desc: "Data-driven geographic risk index (0–100) with dynamic administrative boundary heatmaps.",
  },
  {
    icon: Building2,
    title: "Critical Asset & Route Intelligence",
    desc: "Live spatial tracking of hospitals, shelters, and dams with automated OSRM emergency routing.",
  },
  {
    icon: Users,
    title: "Verified Field Crowdsourcing",
    desc: "Fast ground-truth reporting from Aapda Mitra volunteers and local emergency responders.",
  },
];

const liveFeeds = [
  { icon: Waves, label: "CWC River Gauges", color: "text-blue-400" },
  { icon: Flame, label: "NASA FIRMS Fire Hotspots", color: "text-amber-400" },
  { icon: Activity, label: "USGS Seismic Stream", color: "text-emerald-400" },
  { icon: Navigation, label: "OSRM Road Routing", color: "text-primary" },
];

export default function LandingPage() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-background text-foreground transition-colors duration-500">
      {/* Top Floating Glass Header */}
      <header className="absolute top-0 left-0 right-0 z-30 flex items-center justify-between p-4 sm:px-8">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl gradient-saffron shadow-md shadow-primary/20">
            <Zap className="h-4 w-4 text-white" />
          </div>
          <span className="text-base font-black tracking-tight text-foreground">RAKSHAK-X</span>
        </div>
        <div className="flex items-center gap-3">
          <ThemeToggle compact />
          <Button variant="outline" size="sm" asChild className="rounded-xl">
            <Link to="/dashboard">EOC Console</Link>
          </Button>
        </div>
      </header>

      {/* Ambient Background Lights */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 h-96 w-96 rounded-full bg-primary/15 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 h-80 w-80 rounded-full bg-blue-500/10 blur-[100px] pointer-events-none" />

      {/* Main Hero Container */}
      <div className="relative z-10 mx-auto max-w-5xl px-4 pt-24 pb-16 text-center sm:px-6 lg:px-8">
        {/* National Status Badge */}
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-4 py-1.5 text-xs font-bold text-primary liquid-glass shadow-sm">
          <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>NATIONAL DISASTER RESPONSE & DEFENSE GRID</span>
        </div>

        {/* Brand Logo & Title */}
        <div className="space-y-3">
          <h1 className="text-5xl font-black tracking-tight text-foreground sm:text-7xl">
            <span>RAKSHAK-</span>
            <span className="text-primary">X</span>
          </h1>
          <p className="text-xl font-bold tracking-tight text-primary sm:text-2xl">
            Real-Time Disaster Intelligence & Risk Management
          </p>
        </div>

        {/* Mission Summary */}
        <p className="mx-auto mt-6 max-w-2xl text-base text-muted-foreground sm:text-lg leading-relaxed font-medium">
          Monitor hazards, assess risk, track critical infrastructure, and make faster,
          data-driven decisions during emergencies across India.
        </p>

        {/* Action CTAs */}
        <div className="mt-10 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
          <Button size="lg" asChild className="gap-2 px-8 font-extrabold shadow-xl shadow-primary/25 rounded-2xl">
            <Link to="/dashboard">
              Open Command Dashboard
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
          <Button size="lg" variant="outline" asChild className="gap-2 rounded-2xl">
            <Link to="/alerts">
              <Compass className="h-4 w-4 text-primary" />
              National Live Alerts
            </Link>
          </Button>
        </div>

        {/* Live Integrations Ticker */}
        <div className="mt-12 flex flex-wrap items-center justify-center gap-2.5">
          {liveFeeds.map(({ icon: Icon, label, color }) => (
            <div
              key={label}
              className="flex items-center gap-2 rounded-full border border-border/80 liquid-glass-subtle px-4 py-1.5 text-xs font-bold text-muted-foreground shadow-sm"
            >
              <Icon className={`h-3.5 w-3.5 ${color}`} />
              <span>{label}</span>
            </div>
          ))}
        </div>

        {/* Capability Feature Grid */}
        <div className="mt-16 grid grid-cols-1 gap-4 text-left sm:grid-cols-2 lg:grid-cols-4">
          {coreCapabilities.map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="group relative rounded-3xl border border-border/80 liquid-glass p-5.5 shadow-xl transition-all duration-300 hover:border-primary/50 hover:-translate-y-1 hover:shadow-2xl"
            >
              <div className="mb-3.5 flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/10 border border-primary/20 text-primary shadow-sm transition-transform duration-200 group-hover:scale-110">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="text-sm font-bold text-foreground">{title}</h3>
              <p className="mt-1.5 text-xs text-muted-foreground leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>

        {/* Footer Tagline */}
        <div className="mt-16 border-t border-border/50 pt-6 text-xs text-muted-foreground font-medium">
          <p className="font-mono tracking-wider">
            DETECT EARLY • DECIDE SMART • STAY SAFE // RAKSHAK-X 2026
          </p>
        </div>
      </div>
    </div>
  );
}

