import * as React from "react";
import {
  LifeBuoy,
  Shield,
  Users,
  MapPin,
  Clock,
  Radio,
  Send,
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Search,
  ChevronRight,
  Flame,
  Waves,
} from "lucide-react";
import {
  GoldenGlassPanel,
  GoldenGlassCard,
  GoldenGlassButton,
  GoldenGlassBadge,
  GoldenGlassTable,
} from "@/components/ui/GoldenGlassComponents";
import { useNavigate } from "react-router-dom";

export interface RescueDispatchEntry {
  teamId: string;
  teamName: string;
  agency: "NDRF" | "SDRF" | "INDIAN_ARMY" | "COAST_GUARD" | "STATE_FIRE" | "CIVIL_DEFENSE";
  commander: string;
  crewSize: number;
  contactFreq: string;
  assignedIncidentId: string;
  assignedIncidentTitle: string;
  incidentLocation: string;
  incidentLat: number;
  incidentLng: number;
  currentTeamLocation: string;
  dispatchTime: string;
  eta: string;
  currentStatus: "DISPATCHED" | "EN ROUTE" | "ARRIVED" | "ACTIVE" | "STANDBY" | "COMPLETED";
  priority: "CRITICAL" | "HIGH" | "MODERATE" | "ROUTINE";
  tacticalGear: string;
}

const DISPATCH_DATA: RescueDispatchEntry[] = [
  {
    teamId: "TM-NDRF-101",
    teamName: "NDRF 10th Bn Alpha Urban Search & Rescue Platoon",
    agency: "NDRF",
    commander: "Cmdt. Vikram Rathore",
    crewSize: 45,
    contactFreq: "VHF 156.800 MHz",
    assignedIncidentId: "INC-2026-FL04",
    assignedIncidentTitle: "Mahanadi Riparian Basin Inundation & Embankment Breach",
    incidentLocation: "Kendrapara Sector Delta (Marshaghai Axis)",
    incidentLat: 20.501,
    incidentLng: 86.421,
    currentTeamLocation: "Kendrapara River Approach (0.4 km from breach)",
    dispatchTime: "14:45 IST",
    eta: "On Scene / Active",
    currentStatus: "ACTIVE",
    priority: "CRITICAL",
    tacticalGear: "Deep Divers, IR Search Cams, 8x Inflatable Rafts, Chainsaws",
  },
  {
    teamId: "TM-SDRF-04",
    teamName: "Odisha SDRF Swift Water Flood Rescue Unit 04",
    agency: "SDRF",
    commander: "Insp. Rajesh Panda",
    crewSize: 30,
    contactFreq: "VHF 156.450 MHz",
    assignedIncidentId: "INC-2026-FL04",
    assignedIncidentTitle: "Cuttack Low-Lying Ward Waterlogging & Slum Evacuation",
    incidentLocation: "Cuttack Ring Road Embankment Ward 8",
    incidentLat: 20.463,
    incidentLng: 85.879,
    currentTeamLocation: "Mahanadi Ring Road Bridge Toll Plaza",
    dispatchTime: "15:10 IST",
    eta: "6 mins (17:02 IST)",
    currentStatus: "EN ROUTE",
    priority: "HIGH",
    tacticalGear: "High-Discharge Dewatering Pumps, Kevlar Lifeboats, Lifejackets",
  },
  {
    teamId: "TM-ICG-AIR-02",
    teamName: "Coast Guard Air Squadron 842 Helo Winch Unit",
    agency: "COAST_GUARD",
    commander: "Wing Cmdr. A. K. Nair",
    crewSize: 6,
    contactFreq: "UHF 243.000 MHz",
    assignedIncidentId: "INC-2026-CY01",
    assignedIncidentTitle: "Offshore Fishing Trawler Distress & Squall Overturn",
    incidentLocation: "Paradip Deep Sea Sector (14nm East)",
    incidentLat: 20.274,
    incidentLng: 86.685,
    currentTeamLocation: "Paradip Coastal Air Station Helipad / Airborne",
    dispatchTime: "15:25 IST",
    eta: "On Scene / Hoisting",
    currentStatus: "ACTIVE",
    priority: "CRITICAL",
    tacticalGear: "ALH Dhruv Helicopter, Winch Rescue Harness, Life Rafts",
  },
  {
    teamId: "TM-FIRE-BHUB-12",
    teamName: "State Fire & Emergency Disaster Heavy Rescue Unit",
    agency: "STATE_FIRE",
    commander: "Div. Officer S. K. Biswal",
    crewSize: 22,
    contactFreq: "VHF 157.100 MHz",
    assignedIncidentId: "INC-2026-TH08",
    assignedIncidentTitle: "Structural Wall Collapse & Casuarina Tree Clearing",
    incidentLocation: "Bhubaneswar Old Town Heritage Sector",
    incidentLat: 20.245,
    incidentLng: 85.834,
    currentTeamLocation: "Lingaraj Station Road Junction",
    dispatchTime: "15:40 IST",
    eta: "Arrived at Site",
    currentStatus: "ARRIVED",
    priority: "HIGH",
    tacticalGear: "Hydraulic Cutters, Air Lifting Bags, Telescopic Floodlights",
  },
  {
    teamId: "TM-ARMY-ENGR-33",
    teamName: "Indian Army 33 Corps Composite Bridge Engineers",
    agency: "INDIAN_ARMY",
    commander: "Col. Pradeep Sen",
    crewSize: 60,
    contactFreq: "Mil-Sat Secure Grid",
    assignedIncidentId: "INC-2026-BR02",
    assignedIncidentTitle: "Highway Bailey Bypass Bridge Construction",
    incidentLocation: "Sukinda Valley Highway Axis (Km 18)",
    incidentLat: 20.954,
    incidentLng: 85.912,
    currentTeamLocation: "Sukinda Field Logistics Camp",
    dispatchTime: "14:00 IST",
    eta: "Immediate Deployment Ready",
    currentStatus: "STANDBY",
    priority: "MODERATE",
    tacticalGear: "Modular Steel Bailey Units, Heavy Pontoons, Bulldozers",
  },
  {
    teamId: "TM-CIVIL-PURI-08",
    teamName: "Puri District Civil Defense Volunteer Platoon 08",
    agency: "CIVIL_DEFENSE",
    commander: "Sub-Inspector M. K. Jena",
    crewSize: 35,
    contactFreq: "VHF 156.900 MHz",
    assignedIncidentId: "INC-2026-FL04",
    assignedIncidentTitle: "Astaranga Coastal Lowlands Population Escort",
    incidentLocation: "Astaranga High School Cyclone Shelter",
    incidentLat: 19.982,
    incidentLng: 86.265,
    currentTeamLocation: "Astaranga MPCS Camp #1",
    dispatchTime: "13:30 IST",
    eta: "Operation Completed (940 Safe)",
    currentStatus: "COMPLETED",
    priority: "ROUTINE",
    tacticalGear: "First Aid Kits, Megaphones, Rations, Emergency Water Cans",
  },
];

export default function RescueTeamDispatchPage() {
  const navigate = useNavigate();
  const [filterAgency, setFilterAgency] = React.useState<string>("ALL");
  const [filterStatus, setFilterStatus] = React.useState<string>("ALL");
  const [searchQuery, setSearchQuery] = React.useState("");

  const filteredEntries = React.useMemo(() => {
    return DISPATCH_DATA.filter((entry) => {
      const matchAgency = filterAgency === "ALL" || entry.agency === filterAgency;
      const matchStatus = filterStatus === "ALL" || entry.currentStatus === filterStatus;
      const matchSearch =
        !searchQuery ||
        entry.teamName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        entry.teamId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        entry.assignedIncidentTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
        entry.incidentLocation.toLowerCase().includes(searchQuery.toLowerCase()) ||
        entry.commander.toLowerCase().includes(searchQuery.toLowerCase());
      return matchAgency && matchStatus && matchSearch;
    });
  }, [filterAgency, filterStatus, searchQuery]);

  const activeUnits = DISPATCH_DATA.filter((d) => d.currentStatus === "ACTIVE" || d.currentStatus === "ARRIVED").length;
  const enRouteUnits = DISPATCH_DATA.filter((d) => d.currentStatus === "EN ROUTE" || d.currentStatus === "DISPATCHED").length;
  const standbyUnits = DISPATCH_DATA.filter((d) => d.currentStatus === "STANDBY").length;
  const totalOperatives = DISPATCH_DATA.reduce((acc, d) => acc + d.crewSize, 0);

  const getStatusVariant = (st: RescueDispatchEntry["currentStatus"]) => {
    switch (st) {
      case "ACTIVE":
        return "critical";
      case "ARRIVED":
      case "EN ROUTE":
      case "DISPATCHED":
        return "warning";
      case "STANDBY":
        return "neutral";
      case "COMPLETED":
        return "success";
    }
  };

  return (
    <div
      className="p-3 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 select-none"
      style={{ fontFamily: "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif" }}
    >
      {/* ────────────────────────────────────────────────────────────────────────
          TOP BANNER — RESCUE TEAM DISPATCH BOARD
          ──────────────────────────────────────────────────────────────────────── */}
      <GoldenGlassPanel>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="flex h-2.5 w-2.5 rounded-full bg-black animate-pulse" />
              <GoldenGlassBadge variant="live">MULTI-AGENCY TACTICAL COMMAND</GoldenGlassBadge>
              <GoldenGlassBadge variant="verified">ENCRYPTED DISPATCH LINK ACTIVE</GoldenGlassBadge>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-black flex items-center gap-2">
              <LifeBuoy className="h-6 w-6 stroke-[2.5]" />
              RESCUE TEAM DISPATCH BOARD
            </h1>
            <p className="text-xs sm:text-sm font-bold text-black/85 mt-0.5">
              Authoritative multi-agency command board detailing who is responding, where they are deployed, assigned incident codes, dispatch times, ETAs, and real-time mission status.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <GoldenGlassButton
              variant="black"
              size="md"
              onClick={() => navigate("/live-map")}
            >
              <MapPin className="h-4 w-4 text-[#E8C89A]" />
              <span>VIEW RESCUE TEAMS ON LIVE MAP</span>
            </GoldenGlassButton>
          </div>
        </div>
      </GoldenGlassPanel>

      {/* ────────────────────────────────────────────────────────────────────────
          SUMMARY COUNTERS
          ──────────────────────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <GoldenGlassCard className="p-3.5 border-[#7A1F10] stagger-1">
          <div className="text-[10px] font-black uppercase text-black/75">Active Response Units</div>
          <div className="text-2xl sm:text-3xl font-mono font-black text-[#7A1F10] mt-1">
            {activeUnits} Platoons
          </div>
          <div className="text-[10px] font-bold text-[#7A1F10] font-black mt-0.5">On Scene & Extricating</div>
        </GoldenGlassCard>

        <GoldenGlassCard className="p-3.5 stagger-2">
          <div className="text-[10px] font-black uppercase text-black/75">En Route / Dispatched</div>
          <div className="text-2xl sm:text-3xl font-mono font-black text-[#8A5A00] mt-1">
            {enRouteUnits} Units
          </div>
          <div className="text-[10px] font-bold text-black/80 mt-0.5">Under Police Green Corridor</div>
        </GoldenGlassCard>

        <GoldenGlassCard className="p-3.5 stagger-3">
          <div className="text-[10px] font-black uppercase text-black/75">Standby Tactical Reserve</div>
          <div className="text-2xl sm:text-3xl font-mono font-black text-[#1E4D2B] mt-1">
            {standbyUnits} Units
          </div>
          <div className="text-[10px] font-bold text-black/80 mt-0.5">Ready for Escalation</div>
        </GoldenGlassCard>

        <GoldenGlassCard className="p-3.5 border-black/30 stagger-4">
          <div className="text-[10px] font-black uppercase text-black/75">Total Deployed Operatives</div>
          <div className="text-2xl sm:text-3xl font-mono font-black text-black mt-1">
            {totalOperatives} Rescuers
          </div>
          <div className="text-[10px] font-bold text-black/80 mt-0.5">Across 6 Specialized Agencies</div>
        </GoldenGlassCard>
      </div>

      {/* ────────────────────────────────────────────────────────────────────────
          FILTER & SEARCH CONTROLS
          ──────────────────────────────────────────────────────────────────────── */}
      <GoldenGlassCard className="p-3.5 space-y-3">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-black/70" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by team name, team ID, commander, incident or location..."
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-black/30 bg-black/10 text-xs font-bold text-black placeholder:text-black/50 outline-none focus:border-black"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {["ALL", "NDRF", "SDRF", "COAST_GUARD", "STATE_FIRE", "INDIAN_ARMY"].map((ag) => (
              <button
                key={ag}
                onClick={() => setFilterAgency(ag)}
                className={`px-2.5 py-1.5 rounded-xl text-[11px] font-black transition-all cursor-pointer ${
                  filterAgency === ag
                    ? "bg-black text-[#E8C89A] shadow-xs"
                    : "bg-black/10 text-black hover:bg-black/20"
                }`}
              >
                {ag === "ALL" ? "All Agencies" : ag.replace("_", " ")}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-black/15">
          <span className="text-[10px] font-black uppercase text-black/75 mr-1">Status Filter:</span>
          {["ALL", "ACTIVE", "EN ROUTE", "ARRIVED", "STANDBY", "COMPLETED"].map((st) => (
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
          WHO / WHERE / WHAT / WHEN DISPATCH MISSION CARDS
          ──────────────────────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredEntries.map((d, idx) => (
          <GoldenGlassCard
            key={d.teamId}
            hoverable
            onClick={() => navigate(`/live-map?lat=${d.incidentLat}&lng=${d.incidentLng}`)}
            className={`flex flex-col justify-between space-y-3 p-4 stagger-${Math.min((idx % 8) + 1, 8)}`}
          >
            <div>
              {/* Header: WHO & Status */}
              <div className="flex items-start justify-between gap-2 border-b border-black/15 pb-2">
                <div>
                  <span className="font-mono text-[10px] font-black text-black/75">
                    {d.teamId} • {d.agency}
                  </span>
                  <h4 className="text-sm font-black text-black leading-tight mt-0.5">
                    {d.teamName}
                  </h4>
                </div>
                <GoldenGlassBadge variant={getStatusVariant(d.currentStatus)}>
                  {d.currentStatus}
                </GoldenGlassBadge>
              </div>

              {/* 4 Pillars: WHO, WHERE, WHAT, WHEN */}
              <div className="space-y-2 mt-2.5 text-xs font-bold text-black/90">
                {/* WHAT */}
                <div className="p-2 rounded-xl bg-black/10 space-y-0.5 shadow-inner">
                  <div className="text-[9.5px] font-black uppercase text-[#7A1F10] flex items-center gap-1">
                    <AlertTriangle className="h-3 w-3" />
                    <span>WHAT: {d.assignedIncidentId}</span>
                  </div>
                  <div className="text-black font-black leading-tight">
                    {d.assignedIncidentTitle}
                  </div>
                </div>

                {/* WHERE */}
                <div className="flex items-start gap-1.5">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-black/80 mt-0.5" />
                  <div>
                    <span className="text-black/70 text-[10px] block">WHERE (TARGET & CURRENT):</span>
                    <span className="font-black text-black">{d.incidentLocation}</span>
                    <div className="text-[10px] text-black/75 font-mono mt-0.5">Team At: {d.currentTeamLocation}</div>
                  </div>
                </div>

                {/* WHO */}
                <div className="flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5 shrink-0 text-black/80" />
                  <div>
                    <span className="text-black/70 text-[10px]">COMMANDER: </span>
                    <span className="font-black">{d.commander} ({d.crewSize} Rescuers)</span>
                  </div>
                </div>

                {/* WHEN */}
                <div className="flex items-center justify-between text-[11px] font-mono font-black pt-1 border-t border-black/10">
                  <span>Dispatched: {d.dispatchTime}</span>
                  <span className="text-[#1E4D2B]">ETA: {d.eta}</span>
                </div>
              </div>
            </div>

            {/* Tactical Gear & Map Link */}
            <div className="pt-2 border-t border-black/15 flex items-center justify-between">
              <span className="text-[10px] font-mono font-black text-black/75 truncate max-w-[170px]">
                {d.contactFreq}
              </span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  navigate(`/live-map?lat=${d.incidentLat}&lng=${d.incidentLng}`);
                }}
                className="text-xs font-black text-black hover:underline cursor-pointer inline-flex items-center gap-1"
              >
                <span>Track on Map</span>
                <ExternalLink className="h-3 w-3" />
              </button>
            </div>
          </GoldenGlassCard>
        ))}
      </div>

      {/* ────────────────────────────────────────────────────────────────────────
          DISPATCH ROSTER TABLE
          ──────────────────────────────────────────────────────────────────────── */}
      <GoldenGlassCard className="p-0 overflow-hidden border-black/30">
        <div className="p-4 border-b border-black/20 flex items-center justify-between">
          <h3 className="text-xs sm:text-sm font-black uppercase tracking-wider text-black">
            MISSION DISPATCH TELEMETRY & TACTICAL ASSIGNMENT ROSTER
          </h3>
          <span className="text-xs font-mono font-black text-black">VHF RADIO SYNCHRONIZED</span>
        </div>

        <GoldenGlassTable>
          <thead>
            <tr className="bg-black/15 text-[10.5px] font-black uppercase tracking-wider text-black border-b border-black/20">
              <th className="p-3">TEAM (WHO)</th>
              <th className="p-3">ASSIGNED INCIDENT (WHAT)</th>
              <th className="p-3">INCIDENT TARGET (WHERE)</th>
              <th className="p-3">CREW SIZE</th>
              <th className="p-3">STATUS</th>
              <th className="p-3">DISPATCH / ETA (WHEN)</th>
              <th className="p-3 text-right">COMMS / MAP</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-black/10">
            {filteredEntries.map((d) => (
              <tr key={d.teamId} className="hover:bg-black/10 transition-colors">
                <td className="p-3">
                  <div className="font-black text-black text-xs">{d.teamName}</div>
                  <div className="text-[10px] font-mono text-black/75">
                    {d.teamId} • {d.agency} • {d.commander}
                  </div>
                </td>
                <td className="p-3">
                  <div className="font-black text-xs text-black">{d.assignedIncidentId}</div>
                  <div className="text-[11px] font-bold text-black/85 max-w-xs truncate">
                    {d.assignedIncidentTitle}
                  </div>
                </td>
                <td className="p-3 text-xs font-bold text-black">
                  <div>{d.incidentLocation}</div>
                  <div className="text-[10px] text-black/75 font-mono">{d.currentTeamLocation}</div>
                </td>
                <td className="p-3 font-mono font-black text-xs">{d.crewSize} SpecOps</td>
                <td className="p-3">
                  <GoldenGlassBadge variant={getStatusVariant(d.currentStatus)}>
                    {d.currentStatus}
                  </GoldenGlassBadge>
                </td>
                <td className="p-3 font-mono text-xs text-black">
                  <div>Sent: {d.dispatchTime}</div>
                  <div className="text-[10px] font-black text-[#1E4D2B]">ETA: {d.eta}</div>
                </td>
                <td className="p-3 text-right">
                  <div className="font-mono text-[10px] font-black text-black">{d.contactFreq}</div>
                  <button
                    onClick={() => navigate(`/live-map?lat=${d.incidentLat}&lng=${d.incidentLng}`)}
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
