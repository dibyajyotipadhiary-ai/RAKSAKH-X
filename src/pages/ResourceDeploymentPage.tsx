import * as React from "react";
import {
  Truck,
  Shield,
  LifeBuoy,
  Home,
  Wrench,
  HeartPulse,
  MapPin,
  Clock,
  Radio,
  Filter,
  Search,
  ExternalLink,
  ChevronRight,
} from "lucide-react";
import {
  GoldenGlassPanel,
  GoldenGlassCard,
  GoldenGlassButton,
  GoldenGlassBadge,
  GoldenGlassTable,
} from "@/components/ui/GoldenGlassComponents";
import { useNavigate } from "react-router-dom";

export interface EmergencyResource {
  id: string;
  name: string;
  type: "AMBULANCE" | "RESCUE_BOAT" | "RESCUE_TEAM" | "MOBILE_ICU" | "HEAVY_EQUIPMENT" | "SHELTER_KIT";
  location: string;
  lat: number;
  lng: number;
  assignedIncident: string;
  assignedZone: string;
  status: "AVAILABLE" | "DEPLOYED" | "EN ROUTE" | "ON SCENE" | "RETURNING" | "UNAVAILABLE";
  operator: string;
  crewCount: number;
  lastUpdated: string;
  telemetrySource: string;
}

const RESOURCES_DATA: EmergencyResource[] = [
  {
    id: "RES-AMB-01",
    name: "Advanced Life Support Ambulance #12",
    type: "AMBULANCE",
    location: "Kendrapara Sector-4 Base",
    lat: 20.498,
    lng: 86.425,
    assignedIncident: "INC-2026-FL04 (Mahanadi River Inundation)",
    assignedZone: "Marshaghai High Plinth Axis",
    status: "ON SCENE",
    operator: "State 108 Emergency Medical Grid",
    crewCount: 3,
    lastUpdated: "Just now (16:54 IST)",
    telemetrySource: "GPS Active / Vehicle Telemetry",
  },
  {
    id: "RES-BOT-04",
    name: "NDRF Swift Water Inflatable Motorboat #08",
    type: "RESCUE_BOAT",
    location: "Astaranga Coastal Delta",
    lat: 19.982,
    lng: 86.265,
    assignedIncident: "INC-2026-FL04 (Mahanadi River Inundation)",
    assignedZone: "Astaranga Lowlands Sector 1",
    status: "ON SCENE",
    operator: "NDRF 10th Battalion (Alpha Platoon)",
    crewCount: 6,
    lastUpdated: "2 mins ago",
    telemetrySource: "AIS VHF Marine Transceiver",
  },
  {
    id: "RES-SQR-02",
    name: "Odisha SDRF Urban Search & Rescue Squad 02",
    type: "RESCUE_TEAM",
    location: "Cuttack Ring Road Embankment",
    lat: 20.463,
    lng: 85.879,
    assignedIncident: "INC-2026-FL04 (Kathajodi Spillover)",
    assignedZone: "Kathajodi Embankment Ward 8",
    status: "EN ROUTE",
    operator: "State Disaster Management Cell",
    crewCount: 24,
    lastUpdated: "5 mins ago",
    telemetrySource: "Encrypted Radio Sat-Link",
  },
  {
    id: "RES-ICU-01",
    name: "Mobile Trauma & Surgical Resuscitation Unit (MTSU)",
    type: "MOBILE_ICU",
    location: "AIIMS Bhubaneswar Logistics Hub",
    lat: 20.245,
    lng: 85.812,
    assignedIncident: "INC-2026-TH08 (Severe Squall / Tree Falls)",
    assignedZone: "Bhubaneswar South Corridor",
    status: "DEPLOYED",
    operator: "AIIMS Disaster Critical Care Wing",
    crewCount: 8,
    lastUpdated: "8 mins ago",
    telemetrySource: "Hospital Dispatch Network",
  },
  {
    id: "RES-HVY-09",
    name: "Hydraulic De-Silting Crane & High-Capacity Pump",
    type: "HEAVY_EQUIPMENT",
    location: "Choudwar 220kV Grid Access Axis",
    lat: 20.528,
    lng: 85.914,
    assignedIncident: "INC-2026-RD09 (Highway Substation Protection)",
    assignedZone: "NH-16 Express Bypass Km 244",
    status: "ON SCENE",
    operator: "PWD Works & Heavy Engineering",
    crewCount: 4,
    lastUpdated: "12 mins ago",
    telemetrySource: "Fleet GPS / PWD Control",
  },
  {
    id: "RES-SHL-03",
    name: "Prefabricated Modular Emergency Relief Shelter Kit",
    type: "SHELTER_KIT",
    location: "Puri District Central Reserve Depot",
    lat: 19.813,
    lng: 85.831,
    assignedIncident: "Standby / Pre-Positioning",
    assignedZone: "Coastal Evacuation Sector 3",
    status: "AVAILABLE",
    operator: "District Civil Defense Stores",
    crewCount: 0,
    lastUpdated: "20 mins ago",
    telemetrySource: "Depot Inventory Telemetry",
  },
  {
    id: "RES-AMB-06",
    name: "Basic Life Support Patient Transport #06",
    type: "AMBULANCE",
    location: "Jagatsinghpur CHC Depot",
    lat: 20.268,
    lng: 86.168,
    assignedIncident: "INC-2026-FL04 (Mahanadi River Inundation)",
    assignedZone: "Jagatsinghpur Relief Axis",
    status: "RETURNING",
    operator: "State 108 Emergency Medical Grid",
    crewCount: 2,
    lastUpdated: "15 mins ago",
    telemetrySource: "GPS Active",
  },
  {
    id: "RES-BOT-11",
    name: "Coast Guard Fast Interceptor Rescue Boat #11",
    type: "RESCUE_BOAT",
    location: "Paradip Deep Water Base",
    lat: 20.274,
    lng: 86.685,
    assignedIncident: "Offshore Storm Surveillance",
    assignedZone: "Bay of Bengal Coastal Sector",
    status: "AVAILABLE",
    operator: "Indian Coast Guard District HQ 7",
    crewCount: 8,
    lastUpdated: "4 mins ago",
    telemetrySource: "NavTex Satellite Relay",
  },
];

export default function ResourceDeploymentPage() {
  const navigate = useNavigate();
  const [filterType, setFilterType] = React.useState<string>("ALL");
  const [filterStatus, setFilterStatus] = React.useState<string>("ALL");
  const [searchQuery, setSearchQuery] = React.useState("");

  const filteredResources = React.useMemo(() => {
    return RESOURCES_DATA.filter((res) => {
      const matchType = filterType === "ALL" || res.type === filterType;
      const matchStatus = filterStatus === "ALL" || res.status === filterStatus;
      const matchQuery =
        !searchQuery ||
        res.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        res.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        res.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
        res.assignedZone.toLowerCase().includes(searchQuery.toLowerCase());
      return matchType && matchStatus && matchQuery;
    });
  }, [filterType, filterStatus, searchQuery]);

  const totalCount = RESOURCES_DATA.length;
  const onSceneCount = RESOURCES_DATA.filter((r) => r.status === "ON SCENE").length;
  const deployedCount = RESOURCES_DATA.filter((r) => r.status === "DEPLOYED" || r.status === "EN ROUTE").length;
  const availableCount = RESOURCES_DATA.filter((r) => r.status === "AVAILABLE").length;

  const getTypeIcon = (type: EmergencyResource["type"]) => {
    switch (type) {
      case "AMBULANCE":
      case "MOBILE_ICU":
        return <HeartPulse className="h-4 w-4 text-black" />;
      case "RESCUE_BOAT":
        return <LifeBuoy className="h-4 w-4 text-black" />;
      case "RESCUE_TEAM":
        return <Shield className="h-4 w-4 text-black" />;
      case "HEAVY_EQUIPMENT":
        return <Wrench className="h-4 w-4 text-black" />;
      case "SHELTER_KIT":
        return <Home className="h-4 w-4 text-black" />;
    }
  };

  const getStatusBadgeVariant = (status: EmergencyResource["status"]) => {
    switch (status) {
      case "ON SCENE":
        return "critical";
      case "DEPLOYED":
      case "EN ROUTE":
        return "warning";
      case "AVAILABLE":
        return "success";
      case "RETURNING":
        return "live";
      case "UNAVAILABLE":
      default:
        return "neutral";
    }
  };

  return (
    <div
      className="p-3 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 select-none"
      style={{ fontFamily: "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif" }}
    >
      {/* ────────────────────────────────────────────────────────────────────────
          MAIN TOP PANEL — RESOURCE DEPLOYMENT TRACKER
          ──────────────────────────────────────────────────────────────────────── */}
      <GoldenGlassPanel>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="flex h-2.5 w-2.5 rounded-full bg-black animate-pulse" />
              <GoldenGlassBadge variant="live">REAL-TIME FLEET TELEMETRY</GoldenGlassBadge>
              <GoldenGlassBadge variant="verified">EMERGENCY OPERATIONS ACTIVE</GoldenGlassBadge>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-black flex items-center gap-2">
              <Truck className="h-6 w-6 stroke-[2.5]" />
              RESOURCE DEPLOYMENT TRACKER
            </h1>
            <p className="text-xs sm:text-sm font-bold text-black/85 mt-0.5">
              Live geospatial tracking and operational status ledger of ambulances, swift water rescue boats, search platoons, mobile surgical units, and heavy equipment.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <GoldenGlassButton
              variant="black"
              size="md"
              onClick={() => navigate("/live-map")}
            >
              <MapPin className="h-4 w-4 text-[#E8C89A]" />
              <span>MAP ALL DEPLOYED ASSETS</span>
            </GoldenGlassButton>
          </div>
        </div>
      </GoldenGlassPanel>

      {/* ────────────────────────────────────────────────────────────────────────
          SUMMARY KPI CARDS
          ──────────────────────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <GoldenGlassCard className="p-3.5 stagger-1">
          <div className="text-[10px] font-black uppercase text-black/75">Total Tracked Fleet</div>
          <div className="text-2xl sm:text-3xl font-mono font-black text-black mt-1">
            {totalCount} Units
          </div>
          <div className="text-[10px] font-bold text-black/80 mt-0.5">GPS / Sat-Link Active</div>
        </GoldenGlassCard>

        <GoldenGlassCard className="p-3.5 border-[#7A1F10] stagger-2">
          <div className="text-[10px] font-black uppercase text-black/75">On Scene (Active Ops)</div>
          <div className="text-2xl sm:text-3xl font-mono font-black text-[#7A1F10] mt-1">
            {onSceneCount} Units
          </div>
          <div className="text-[10px] font-bold text-[#7A1F10] font-black mt-0.5">Direct Incident Relief</div>
        </GoldenGlassCard>

        <GoldenGlassCard className="p-3.5 stagger-3">
          <div className="text-[10px] font-black uppercase text-black/75">En Route / Deployed</div>
          <div className="text-2xl sm:text-3xl font-mono font-black text-[#8A5A00] mt-1">
            {deployedCount} Units
          </div>
          <div className="text-[10px] font-bold text-black/80 mt-0.5">In Transit under Escort</div>
        </GoldenGlassCard>

        <GoldenGlassCard className="p-3.5 border-[#1E4D2B] stagger-4">
          <div className="text-[10px] font-black uppercase text-black/75">Available / Standby</div>
          <div className="text-2xl sm:text-3xl font-mono font-black text-[#1E4D2B] mt-1">
            {availableCount} Units
          </div>
          <div className="text-[10px] font-bold text-[#1E4D2B] font-black mt-0.5">Immediate Dispatch Ready</div>
        </GoldenGlassCard>
      </div>

      {/* ────────────────────────────────────────────────────────────────────────
          FILTER & SEARCH CONTROL ROW
          ──────────────────────────────────────────────────────────────────────── */}
      <GoldenGlassCard className="p-3.5 space-y-3">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-black/70" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search resource by ID, name, location, or assigned zone..."
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-black/30 bg-black/10 text-xs font-bold text-black placeholder:text-black/50 outline-none focus:border-black"
            />
          </div>

          {/* Type Filter Buttons */}
          <div className="flex flex-wrap items-center gap-1.5">
            {["ALL", "AMBULANCE", "RESCUE_BOAT", "RESCUE_TEAM", "MOBILE_ICU", "HEAVY_EQUIPMENT"].map((t) => (
              <button
                key={t}
                onClick={() => setFilterType(t)}
                className={`px-2.5 py-1.5 rounded-xl text-[11px] font-black transition-all cursor-pointer ${
                  filterType === t
                    ? "bg-black text-[#E8C89A] shadow-xs"
                    : "bg-black/10 text-black hover:bg-black/20"
                }`}
              >
                {t === "ALL" ? "All Types" : t.replace("_", " ")}
              </button>
            ))}
          </div>
        </div>

        {/* Status Filter Row */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-black/15">
          <span className="text-[10px] font-black uppercase text-black/75 mr-1">Status Filter:</span>
          {["ALL", "AVAILABLE", "DEPLOYED", "EN ROUTE", "ON SCENE", "RETURNING"].map((st) => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={`px-2 py-1 rounded-lg text-[10px] font-black transition-all cursor-pointer ${
                filterStatus === st
                  ? "bg-black text-[#E8C89A]"
                  : "bg-black/8 text-black hover:bg-black/15"
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </GoldenGlassCard>

      {/* ────────────────────────────────────────────────────────────────────────
          RESOURCE CARDS GRID
          ──────────────────────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {filteredResources.map((res, idx) => (
          <GoldenGlassCard
            key={res.id}
            hoverable
            onClick={() => navigate(`/live-map?lat=${res.lat}&lng=${res.lng}`)}
            className={`flex flex-col justify-between space-y-2.5 p-4 stagger-${Math.min((idx % 8) + 1, 8)}`}
          >
            <div>
              <div className="flex items-start justify-between gap-1.5 border-b border-black/15 pb-2">
                <div className="flex items-center gap-1.5">
                  <div className="p-1 rounded-lg bg-black text-[#E8C89A]">
                    {getTypeIcon(res.type)}
                  </div>
                  <div>
                    <span className="font-mono text-[9.5px] font-black text-black/75">{res.id}</span>
                    <h4 className="text-xs font-black text-black leading-tight line-clamp-1">{res.name}</h4>
                  </div>
                </div>
                <GoldenGlassBadge variant={getStatusBadgeVariant(res.status)}>
                  {res.status}
                </GoldenGlassBadge>
              </div>

              <div className="space-y-1.5 text-[11px] font-bold text-black/90 mt-2">
                <div className="flex items-center gap-1">
                  <MapPin className="h-3 w-3 shrink-0 text-black/75" />
                  <span className="truncate">{res.location}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Shield className="h-3 w-3 shrink-0 text-black/75" />
                  <span className="truncate">{res.assignedZone}</span>
                </div>
                <div className="text-[10px] text-black/80 font-mono">
                  Crew: {res.crewCount} Operatives • {res.operator}
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-black/15 flex items-center justify-between">
              <span className="text-[9.5px] font-mono text-black/75">{res.lastUpdated}</span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  navigate(`/live-map?lat=${res.lat}&lng=${res.lng}`);
                }}
                className="text-[11px] font-black text-black hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <span>Live Map</span>
                <ExternalLink className="h-3 w-3" />
              </button>
            </div>
          </GoldenGlassCard>
        ))}
      </div>

      {/* ────────────────────────────────────────────────────────────────────────
          FULL LEDGER TABLE
          ──────────────────────────────────────────────────────────────────────── */}
      <GoldenGlassCard className="p-0 overflow-hidden border-black/30">
        <div className="p-4 border-b border-black/20 flex items-center justify-between">
          <h3 className="text-xs sm:text-sm font-black uppercase tracking-wider text-black flex items-center gap-2">
            <Radio className="h-4 w-4 animate-pulse" />
            OPERATIONAL RESOURCE DISPATCH LEDGER ({filteredResources.length} ASSETS)
          </h3>
          <span className="text-xs font-mono font-black text-black">ENCRYPTED TELEMETRY SYNC</span>
        </div>

        <GoldenGlassTable>
          <thead>
            <tr className="bg-black/15 text-[10.5px] font-black uppercase tracking-wider text-black border-b border-black/20">
              <th className="p-3">RESOURCE ID & NAME</th>
              <th className="p-3">TYPE</th>
              <th className="p-3">CURRENT LOCATION</th>
              <th className="p-3">ASSIGNED INCIDENT / ZONE</th>
              <th className="p-3">STATUS</th>
              <th className="p-3">CREW / OPERATOR</th>
              <th className="p-3 text-right">TELEMETRY & MAP</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-black/10">
            {filteredResources.map((res) => (
              <tr key={res.id} className="hover:bg-black/10 transition-colors">
                <td className="p-3">
                  <div className="font-black text-black text-xs">{res.name}</div>
                  <div className="text-[10px] font-mono text-black/75">{res.id}</div>
                </td>
                <td className="p-3 text-xs font-bold text-black">{res.type.replace("_", " ")}</td>
                <td className="p-3 text-xs font-bold text-black">{res.location}</td>
                <td className="p-3 text-xs font-bold text-black/90">
                  <div>{res.assignedZone}</div>
                  <div className="text-[10px] text-black/75">{res.assignedIncident}</div>
                </td>
                <td className="p-3">
                  <GoldenGlassBadge variant={getStatusBadgeVariant(res.status)}>
                    {res.status}
                  </GoldenGlassBadge>
                </td>
                <td className="p-3 text-xs font-bold text-black">
                  <div>{res.operator}</div>
                  <div className="text-[10px] font-mono text-black/75">{res.crewCount} Crew Members</div>
                </td>
                <td className="p-3 text-right">
                  <div className="text-[10px] font-mono text-black/75">{res.lastUpdated}</div>
                  <button
                    onClick={() => navigate(`/live-map?lat=${res.lat}&lng=${res.lng}`)}
                    className="text-xs font-black text-black hover:underline cursor-pointer inline-flex items-center gap-1 mt-0.5"
                  >
                    <span>Track Map</span>
                    <ExternalLink className="h-3 w-3" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </GoldenGlassTable>
      </GoldenGlassCard>
    </div>
  );
}
