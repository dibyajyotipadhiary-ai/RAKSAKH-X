import * as React from "react";
import {
  Home,
  Building2,
  Users,
  MapPin,
  Utensils,
  Droplets,
  HeartPulse,
  ExternalLink,
  Shield,
  Search,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Filter,
} from "lucide-react";
import {
  GoldenGlassPanel,
  GoldenGlassCard,
  GoldenGlassButton,
  GoldenGlassBadge,
  GoldenGlassTable,
} from "@/components/ui/GoldenGlassComponents";
import { useNavigate } from "react-router-dom";

export interface AccommodationFacility {
  id: string;
  name: string;
  type: "SHELTER" | "HOSPITAL";
  location: string;
  district: string;
  lat: number;
  lng: number;
  totalCapacity: number;
  occupiedBeds: number;
  availableBeds: number;
  foodStock: "OPTIMAL" | "MODERATE" | "CRITICAL";
  waterStock: "OPTIMAL" | "MODERATE" | "CRITICAL";
  emergencyMedicalStatus: "FULL_ICU_ACTIVE" | "TRIAGE_OPEN" | "ON_CALL" | "NONE";
  currentStatus: "AVAILABLE" | "LIMITED_CAPACITY" | "NEAR_CAPACITY" | "FULL" | "EMERGENCY";
  incharge: string;
  contactPhone: string;
  lastUpdated: string;
  specialFacilities?: string;
}

const FACILITIES_DATA: AccommodationFacility[] = [
  {
    id: "FAC-SHL-01",
    name: "Multi-Purpose Cyclone Shelter, Astaranga",
    type: "SHELTER",
    location: "Astaranga Coastal High Ridge",
    district: "Puri",
    lat: 19.982,
    lng: 86.265,
    totalCapacity: 1200,
    occupiedBeds: 940,
    availableBeds: 260,
    foodStock: "OPTIMAL",
    waterStock: "OPTIMAL",
    emergencyMedicalStatus: "TRIAGE_OPEN",
    currentStatus: "LIMITED_CAPACITY",
    incharge: "Sub-Collector S. Patnaik",
    contactPhone: "+91 94370 12345",
    lastUpdated: "16:50 IST",
    specialFacilities: "Solar micro-grid, RO water filtration plant, maternal ward",
  },
  {
    id: "FAC-HSP-02",
    name: "SCB Medical College & District Trauma Hospital",
    type: "HOSPITAL",
    location: "Mangalabag, Cuttack",
    district: "Cuttack",
    lat: 20.462,
    lng: 85.882,
    totalCapacity: 1800,
    occupiedBeds: 1640,
    availableBeds: 160,
    foodStock: "OPTIMAL",
    waterStock: "OPTIMAL",
    emergencyMedicalStatus: "FULL_ICU_ACTIVE",
    currentStatus: "NEAR_CAPACITY",
    incharge: "Medical Superintendent Dr. B. K. Das",
    contactPhone: "+91 94370 88776",
    lastUpdated: "16:45 IST",
    specialFacilities: "36 ICU Beds, 4x Major Surgical Theaters, 48h Diesel Generator",
  },
  {
    id: "FAC-SHL-03",
    name: "Government High School Relief Camp, Kendrapara",
    type: "SHELTER",
    location: "Marshaghai High School Campus",
    district: "Kendrapara",
    lat: 20.485,
    lng: 86.442,
    totalCapacity: 800,
    occupiedBeds: 780,
    availableBeds: 20,
    foodStock: "MODERATE",
    waterStock: "OPTIMAL",
    emergencyMedicalStatus: "TRIAGE_OPEN",
    currentStatus: "NEAR_CAPACITY",
    incharge: "Tahasildar B. Das",
    contactPhone: "+91 94370 54321",
    lastUpdated: "16:40 IST",
    specialFacilities: "Emergency high plinth cattle pen, dry ration warehouse",
  },
  {
    id: "FAC-HSP-04",
    name: "AIIMS Bhubaneswar Emergency Disaster Trauma Hub",
    type: "HOSPITAL",
    location: "Sijua, Patrapada, Bhubaneswar",
    district: "Khordha",
    lat: 20.245,
    lng: 85.812,
    totalCapacity: 1000,
    occupiedBeds: 710,
    availableBeds: 290,
    foodStock: "OPTIMAL",
    waterStock: "OPTIMAL",
    emergencyMedicalStatus: "FULL_ICU_ACTIVE",
    currentStatus: "AVAILABLE",
    incharge: "Director AIIMS Emergency Services",
    contactPhone: "+91 94370 99887",
    lastUpdated: "16:52 IST",
    specialFacilities: "Level-1 Trauma Center, Helipad receiving deck, Blood bank reserve",
  },
  {
    id: "FAC-SHL-05",
    name: "Gosaba Sunderbans Disaster Relief Shelter 04",
    type: "SHELTER",
    location: "Gosaba Island Embankment Point",
    district: "South 24 Parganas",
    lat: 22.165,
    lng: 88.805,
    totalCapacity: 1500,
    occupiedBeds: 1500,
    availableBeds: 0,
    foodStock: "MODERATE",
    waterStock: "MODERATE",
    emergencyMedicalStatus: "ON_CALL",
    currentStatus: "FULL",
    incharge: "BDO Gosaba",
    contactPhone: "+91 98300 11223",
    lastUpdated: "16:30 IST",
    specialFacilities: "Cyclone wind-resistant reinforced concrete, boat dock access",
  },
  {
    id: "FAC-HSP-06",
    name: "Community Health Center (CHC) Jagatsinghpur",
    type: "HOSPITAL",
    location: "Jagatsinghpur Town Center",
    district: "Jagatsinghpur",
    lat: 20.268,
    lng: 86.168,
    totalCapacity: 250,
    occupiedBeds: 240,
    availableBeds: 10,
    foodStock: "CRITICAL",
    waterStock: "MODERATE",
    emergencyMedicalStatus: "TRIAGE_OPEN",
    currentStatus: "EMERGENCY",
    incharge: "Chief Medical Officer (CMO)",
    contactPhone: "+91 94370 33221",
    lastUpdated: "16:35 IST",
    specialFacilities: "Ground floor water ingress; 1st floor wards operational",
  },
  {
    id: "FAC-SHL-07",
    name: "Majuli High-Plinth Flood Shelter, Garamur",
    type: "SHELTER",
    location: "Garamur Central Complex",
    district: "Majuli",
    lat: 26.962,
    lng: 94.215,
    totalCapacity: 950,
    occupiedBeds: 420,
    availableBeds: 530,
    foodStock: "OPTIMAL",
    waterStock: "OPTIMAL",
    emergencyMedicalStatus: "ON_CALL",
    currentStatus: "AVAILABLE",
    incharge: "ADC Majuli Relief Wing",
    contactPhone: "+91 94350 33445",
    lastUpdated: "16:25 IST",
    specialFacilities: "Stilt architecture 3.5m above HFL, boat rescue mooring deck",
  },
];

export default function ShelterCapacityPage() {
  const navigate = useNavigate();
  const [filterType, setFilterType] = React.useState<string>("ALL");
  const [filterStatus, setFilterStatus] = React.useState<string>("ALL");
  const [searchQuery, setSearchQuery] = React.useState("");

  const filteredFacilities = React.useMemo(() => {
    return FACILITIES_DATA.filter((f) => {
      const matchType = filterType === "ALL" || f.type === filterType;
      const matchStatus = filterStatus === "ALL" || f.currentStatus === filterStatus;
      const matchSearch =
        !searchQuery ||
        f.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        f.district.toLowerCase().includes(searchQuery.toLowerCase()) ||
        f.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
        f.incharge.toLowerCase().includes(searchQuery.toLowerCase());
      return matchType && matchStatus && matchSearch;
    });
  }, [filterType, filterStatus, searchQuery]);

  const totalCap = FACILITIES_DATA.reduce((acc, f) => acc + f.totalCapacity, 0);
  const totalOccupied = FACILITIES_DATA.reduce((acc, f) => acc + f.occupiedBeds, 0);
  const totalAvailable = totalCap - totalOccupied;
  const globalOccPct = Math.round((totalOccupied / totalCap) * 100);

  // Hospital Specific
  const hospitals = FACILITIES_DATA.filter((f) => f.type === "HOSPITAL");
  const hospCap = hospitals.reduce((acc, h) => acc + h.totalCapacity, 0);
  const hospOccupied = hospitals.reduce((acc, h) => acc + h.occupiedBeds, 0);
  const hospAvailable = hospCap - hospOccupied;

  // Shelter Specific
  const shelters = FACILITIES_DATA.filter((f) => f.type === "SHELTER");
  const shelterCap = shelters.reduce((acc, s) => acc + s.totalCapacity, 0);
  const shelterOccupied = shelters.reduce((acc, s) => acc + s.occupiedBeds, 0);
  const shelterAvailable = shelterCap - shelterOccupied;

  const getStatusVariant = (st: AccommodationFacility["currentStatus"]) => {
    switch (st) {
      case "AVAILABLE":
        return "success";
      case "LIMITED_CAPACITY":
        return "live";
      case "NEAR_CAPACITY":
        return "warning";
      case "FULL":
      case "EMERGENCY":
        return "critical";
    }
  };

  return (
    <div
      className="p-3 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 select-none"
      style={{ fontFamily: "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif" }}
    >
      {/* ────────────────────────────────────────────────────────────────────────
          MAIN TOP PANEL — SHELTER & HOSPITAL CAPACITY MANAGEMENT
          ──────────────────────────────────────────────────────────────────────── */}
      <GoldenGlassPanel>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="flex h-2.5 w-2.5 rounded-full bg-black animate-pulse" />
              <GoldenGlassBadge variant="live">REAL-TIME ACCOMMODATION GRID</GoldenGlassBadge>
              <GoldenGlassBadge variant="verified">CIVIL DEFENSE & HEALTH AUDITED</GoldenGlassBadge>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-black flex items-center gap-2">
              <Home className="h-6 w-6 stroke-[2.5]" />
              SHELTER CAPACITY & EMERGENCY ACCOMMODATION MANAGEMENT
            </h1>
            <p className="text-xs sm:text-sm font-bold text-black/85 mt-0.5">
              Real-time monitoring of designated cyclone relief shelters, school camps, and emergency hospital trauma bed capacities with food, water, and ICU readiness.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <GoldenGlassButton
              variant="black"
              size="md"
              onClick={() => navigate("/live-map")}
            >
              <MapPin className="h-4 w-4 text-[#E8C89A]" />
              <span>MAP ALL SHELTERS & HOSPITALS</span>
            </GoldenGlassButton>
          </div>
        </div>
      </GoldenGlassPanel>

      {/* ────────────────────────────────────────────────────────────────────────
          CAPACITY OVERVIEW GAUGES (HOSPITALS + SHELTERS)
          ──────────────────────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Global Occupancy */}
        <GoldenGlassCard className="p-4 flex flex-col justify-between stagger-1">
          <div>
            <div className="flex items-center justify-between text-xs font-black uppercase text-black/75 border-b border-black/15 pb-1.5 mb-2">
              <span>Overall Sector Occupancy</span>
              <GoldenGlassBadge variant={globalOccPct > 80 ? "warning" : "success"}>
                {globalOccPct}% OCCUPIED
              </GoldenGlassBadge>
            </div>
            <div className="text-2xl sm:text-3xl font-mono font-black text-black">
              {totalOccupied.toLocaleString()} / {totalCap.toLocaleString()} Beds
            </div>
            <div className="text-xs font-bold text-black/80 mt-1">
              {totalAvailable.toLocaleString()} Total Available Beds across Sector
            </div>
          </div>
          <div className="mt-3">
            <div className="h-3 w-full rounded-full bg-black/15 overflow-hidden p-0.5 border border-black/20">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  globalOccPct > 85 ? "bg-[#7A1F10]" : globalOccPct > 65 ? "bg-[#8A5A00]" : "bg-[#1E4D2B]"
                }`}
                style={{ width: `${globalOccPct}%` }}
              />
            </div>
          </div>
        </GoldenGlassCard>

        {/* Hospital Beds Specifically */}
        <GoldenGlassCard className="p-4 flex flex-col justify-between stagger-2">
          <div>
            <div className="flex items-center justify-between text-xs font-black uppercase text-black/75 border-b border-black/15 pb-1.5 mb-2">
              <span className="flex items-center gap-1">
                <HeartPulse className="h-3.5 w-3.5" />
                Hospital & ICU Beds
              </span>
              <GoldenGlassBadge variant={hospAvailable < 200 ? "critical" : "verified"}>
                {hospAvailable} OPEN
              </GoldenGlassBadge>
            </div>
            <div className="text-2xl sm:text-3xl font-mono font-black text-black">
              {hospOccupied.toLocaleString()} / {hospCap.toLocaleString()} Beds
            </div>
            <div className="text-xs font-bold text-black/80 mt-1">
              Occupancy: {Math.round((hospOccupied / hospCap) * 100)}% (ICU Triage Online)
            </div>
          </div>
          <div className="mt-3">
            <div className="h-3 w-full rounded-full bg-black/15 overflow-hidden p-0.5 border border-black/20">
              <div
                className="h-full rounded-full bg-[#7A1F10]"
                style={{ width: `${Math.round((hospOccupied / hospCap) * 100)}%` }}
              />
            </div>
          </div>
        </GoldenGlassCard>

        {/* Shelter Beds Specifically */}
        <GoldenGlassCard className="p-4 flex flex-col justify-between stagger-3">
          <div>
            <div className="flex items-center justify-between text-xs font-black uppercase text-black/75 border-b border-black/15 pb-1.5 mb-2">
              <span className="flex items-center gap-1">
                <Home className="h-3.5 w-3.5" />
                Relief Camps & Shelters
              </span>
              <GoldenGlassBadge variant="success">
                {shelterAvailable} OPEN
              </GoldenGlassBadge>
            </div>
            <div className="text-2xl sm:text-3xl font-mono font-black text-black">
              {shelterOccupied.toLocaleString()} / {shelterCap.toLocaleString()} Beds
            </div>
            <div className="text-xs font-bold text-black/80 mt-1">
              Occupancy: {Math.round((shelterOccupied / shelterCap) * 100)}% (Rations & Water Active)
            </div>
          </div>
          <div className="mt-3">
            <div className="h-3 w-full rounded-full bg-black/15 overflow-hidden p-0.5 border border-black/20">
              <div
                className="h-full rounded-full bg-[#1E4D2B]"
                style={{ width: `${Math.round((shelterOccupied / shelterCap) * 100)}%` }}
              />
            </div>
          </div>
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
              placeholder="Search facility by name, district, incharge, or location..."
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-black/30 bg-black/10 text-xs font-bold text-black placeholder:text-black/50 outline-none focus:border-black"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {["ALL", "SHELTER", "HOSPITAL"].map((t) => (
              <button
                key={t}
                onClick={() => setFilterType(t)}
                className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                  filterType === t
                    ? "bg-black text-[#E8C89A] shadow-xs"
                    : "bg-black/10 text-black hover:bg-black/20"
                }`}
              >
                {t === "ALL" ? "All Facilities" : t === "SHELTER" ? "Relief Shelters" : "Hospitals"}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-black/15">
          <span className="text-[10px] font-black uppercase text-black/75 mr-1">Status Filter:</span>
          {["ALL", "AVAILABLE", "LIMITED_CAPACITY", "NEAR_CAPACITY", "FULL", "EMERGENCY"].map((st) => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={`px-2 py-1 rounded-lg text-[10px] font-black transition-all cursor-pointer ${
                filterStatus === st
                  ? "bg-black text-[#E8C89A]"
                  : "bg-black/8 text-black hover:bg-black/15"
              }`}
            >
              {st.replace("_", " ")}
            </button>
          ))}
        </div>
      </GoldenGlassCard>

      {/* ────────────────────────────────────────────────────────────────────────
          FACILITY CARDS GRID
          ──────────────────────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredFacilities.map((fac, idx) => {
          const occPercent = Math.round((fac.occupiedBeds / fac.totalCapacity) * 100);

          return (
            <GoldenGlassCard
              key={fac.id}
              hoverable
              onClick={() => navigate(`/live-map?lat=${fac.lat}&lng=${fac.lng}`)}
              className={`flex flex-col justify-between space-y-3 p-4 stagger-${Math.min((idx % 8) + 1, 8)}`}
            >
              <div>
                {/* Header: Name + Status */}
                <div className="flex items-start justify-between gap-2 border-b border-black/15 pb-2">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 rounded-xl bg-black text-[#E8C89A]">
                      {fac.type === "HOSPITAL" ? (
                        <HeartPulse className="h-4 w-4" />
                      ) : (
                        <Home className="h-4 w-4" />
                      )}
                    </div>
                    <div>
                      <span className="font-mono text-[9.5px] font-black text-black/75">
                        {fac.id} • {fac.type} • {fac.district}
                      </span>
                      <h4 className="text-sm font-black text-black leading-tight line-clamp-1">
                        {fac.name}
                      </h4>
                    </div>
                  </div>
                  <GoldenGlassBadge variant={getStatusVariant(fac.currentStatus)}>
                    {fac.currentStatus.replace("_", " ")}
                  </GoldenGlassBadge>
                </div>

                {/* Capacity breakdown box */}
                <div className="my-2.5 p-2.5 rounded-xl bg-black/10 text-xs font-bold space-y-1.5 shadow-inner">
                  <div className="flex justify-between items-center">
                    <span className="text-black/75">Bed Occupancy:</span>
                    <span className="font-mono font-black text-black">
                      {fac.occupiedBeds} / {fac.totalCapacity} ({occPercent}%)
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-black/15 overflow-hidden p-0.5 border border-black/20">
                    <div
                      className={`h-full rounded-full ${
                        occPercent > 90 ? "bg-[#7A1F10]" : occPercent > 70 ? "bg-[#8A5A00]" : "bg-[#1E4D2B]"
                      }`}
                      style={{ width: `${occPercent}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[11px] pt-1">
                    <span className="text-black/75">Available Capacity:</span>
                    <span
                      className={`font-mono font-black ${
                        fac.availableBeds < 30 ? "text-[#7A1F10]" : "text-[#1E4D2B]"
                      }`}
                    >
                      {fac.availableBeds} Available
                    </span>
                  </div>
                </div>

                {/* Logistics & Medical status indicators */}
                <div className="grid grid-cols-3 gap-1.5 text-center text-[10px] font-black my-2">
                  <div className="p-1.5 rounded-lg bg-black/10 flex flex-col items-center">
                    <Utensils className="h-3 w-3 mb-0.5 text-black/80" />
                    <span>Food: {fac.foodStock}</span>
                  </div>
                  <div className="p-1.5 rounded-lg bg-black/10 flex flex-col items-center">
                    <Droplets className="h-3 w-3 mb-0.5 text-black/80" />
                    <span>Water: {fac.waterStock}</span>
                  </div>
                  <div className="p-1.5 rounded-lg bg-black/10 flex flex-col items-center">
                    <HeartPulse className="h-3 w-3 mb-0.5 text-black/80" />
                    <span className="truncate">{fac.emergencyMedicalStatus.replace("_", " ")}</span>
                  </div>
                </div>

                <div className="text-[11px] font-bold text-black/85 mt-2">
                  <div className="flex items-center gap-1 text-black">
                    <MapPin className="h-3 w-3 shrink-0" />
                    <span className="truncate">{fac.location}</span>
                  </div>
                  <div className="text-[10px] text-black/75 mt-0.5">
                    Incharge: {fac.incharge} • {fac.contactPhone}
                  </div>
                </div>
              </div>

              {/* Map & Sync Footer */}
              <div className="pt-2 border-t border-black/15 flex items-center justify-between">
                <span className="text-[9.5px] font-mono text-black/75">Synced: {fac.lastUpdated}</span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(`/live-map?lat=${fac.lat}&lng=${fac.lng}`);
                  }}
                  className="text-xs font-black text-black hover:underline cursor-pointer inline-flex items-center gap-1"
                >
                  <span>View on Map</span>
                  <ExternalLink className="h-3 w-3" />
                </button>
              </div>
            </GoldenGlassCard>
          );
        })}
      </div>

      {/* ────────────────────────────────────────────────────────────────────────
          FULL AUDITED CAPACITY LEDGER TABLE
          ──────────────────────────────────────────────────────────────────────── */}
      <GoldenGlassCard className="p-0 overflow-hidden border-black/30">
        <div className="p-4 border-b border-black/20 flex items-center justify-between">
          <h3 className="text-xs sm:text-sm font-black uppercase tracking-wider text-black">
            FACILITY CAPACITY & EMERGENCY STOCK TELEMETRY ({filteredFacilities.length} SITES)
          </h3>
          <span className="text-xs font-mono font-black text-black">DISTRICT HEALTH DESK</span>
        </div>

        <GoldenGlassTable>
          <thead>
            <tr className="bg-black/15 text-[10.5px] font-black uppercase tracking-wider text-black border-b border-black/20">
              <th className="p-3">FACILITY & TYPE</th>
              <th className="p-3">DISTRICT / LOCATION</th>
              <th className="p-3">TOTAL CAP</th>
              <th className="p-3">OCCUPIED</th>
              <th className="p-3">AVAILABLE</th>
              <th className="p-3">FOOD / WATER</th>
              <th className="p-3">STATUS</th>
              <th className="p-3 text-right">INCHARGE / MAP</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-black/10">
            {filteredFacilities.map((f) => (
              <tr key={f.id} className="hover:bg-black/10 transition-colors">
                <td className="p-3">
                  <div className="font-black text-black text-xs">{f.name}</div>
                  <div className="text-[10px] font-mono text-black/75">
                    {f.id} • {f.type}
                  </div>
                </td>
                <td className="p-3 text-xs font-bold text-black">
                  <div>{f.district}</div>
                  <div className="text-[10px] text-black/75">{f.location}</div>
                </td>
                <td className="p-3 font-mono font-black text-xs">{f.totalCapacity} Beds</td>
                <td className="p-3 font-mono font-black text-xs">{f.occupiedBeds}</td>
                <td className="p-3 font-mono font-black text-xs">
                  <span className={f.availableBeds < 30 ? "text-[#7A1F10]" : "text-[#1E4D2B]"}>
                    {f.availableBeds} Available
                  </span>
                </td>
                <td className="p-3 text-xs font-bold text-black">
                  <div>Food: {f.foodStock}</div>
                  <div className="text-[10px] text-black/75">Water: {f.waterStock}</div>
                </td>
                <td className="p-3">
                  <GoldenGlassBadge variant={getStatusVariant(f.currentStatus)}>
                    {f.currentStatus.replace("_", " ")}
                  </GoldenGlassBadge>
                </td>
                <td className="p-3 text-right">
                  <div className="text-xs font-bold text-black">{f.incharge}</div>
                  <button
                    onClick={() => navigate(`/live-map?lat=${f.lat}&lng=${f.lng}`)}
                    className="text-xs font-black text-black hover:underline cursor-pointer inline-flex items-center gap-1 mt-0.5"
                  >
                    <span>View Map</span>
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
