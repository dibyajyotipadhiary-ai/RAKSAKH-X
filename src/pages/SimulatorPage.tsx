import * as React from "react";
import {
  SlidersHorizontal,
  Play,
  RotateCcw,
  Waves,
  Flame,
  Activity,
  Wind,
  MapPin,
  Clock,
  Layers,
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface ScenarioPreset {
  id: string;
  name: string;
  hazard: "Flood" | "Cyclone" | "Earthquake" | "Fire";
  severity: "CRITICAL" | "HIGH" | "MODERATE";
  region: string;
  description: string;
  defaultParams: {
    intensity: number;
    affectedRadiusKm: number;
    populationDensity: number;
    evacuationPreparedness: number;
  };
}

const PRESET_SCENARIOS: ScenarioPreset[] = [
  {
    id: "sc-1",
    name: "Mahanadi Super Flood & Delta Inundation",
    hazard: "Flood",
    severity: "CRITICAL",
    region: "Cuttack-Puri Delta, Odisha",
    description: "Simulates a 12-lakh cusecs reservoir discharge upstream coupled with continuous high tides.",
    defaultParams: { intensity: 85, affectedRadiusKm: 65, populationDensity: 650, evacuationPreparedness: 70 },
  },
  {
    id: "sc-2",
    name: "Bay of Bengal Super Cyclone (Cat 5)",
    hazard: "Cyclone",
    severity: "CRITICAL",
    region: "Coastal Odisha & Andhra",
    description: "Simulates sustained 220 km/h wind gusts with a 4.5m storm surge across low-lying estuaries.",
    defaultParams: { intensity: 92, affectedRadiusKm: 140, populationDensity: 480, evacuationPreparedness: 82 },
  },
  {
    id: "sc-3",
    name: "Himalayan Faultline M7.4 Seismic Event",
    hazard: "Earthquake",
    severity: "CRITICAL",
    region: "Uttarakhand / HP Fault",
    description: "Deep tectonic rupture triggering structural tremors, slope failures, and road blockages.",
    defaultParams: { intensity: 78, affectedRadiusKm: 110, populationDensity: 320, evacuationPreparedness: 45 },
  },
  {
    id: "sc-4",
    name: "Similipal Tiger Reserve Forest Fire Surge",
    hazard: "Fire",
    severity: "HIGH",
    region: "Mayurbhanj, Odisha",
    description: "Multi-cluster canopy fire driven by 45°C heatwave and 35 km/h seasonal wind currents.",
    defaultParams: { intensity: 65, affectedRadiusKm: 35, populationDensity: 110, evacuationPreparedness: 88 },
  },
];

export default function SimulatorPage() {
  const [selectedScenario, setSelectedScenario] = React.useState<ScenarioPreset>(PRESET_SCENARIOS[0]);
  const [intensity, setIntensity] = React.useState(selectedScenario.defaultParams.intensity);
  const [radiusKm, setRadiusKm] = React.useState(selectedScenario.defaultParams.affectedRadiusKm);
  const [prepLevel, setPrepLevel] = React.useState(selectedScenario.defaultParams.evacuationPreparedness);
  const [isRunning, setIsRunning] = React.useState(false);
  const [simStep, setSimStep] = React.useState(0);

  const handleSelectScenario = (sc: ScenarioPreset) => {
    setSelectedScenario(sc);
    setIntensity(sc.defaultParams.intensity);
    setRadiusKm(sc.defaultParams.affectedRadiusKm);
    setPrepLevel(sc.defaultParams.evacuationPreparedness);
    setSimStep(0);
    setIsRunning(false);
  };

  React.useEffect(() => {
    let interval: any;
    if (isRunning) {
      interval = setInterval(() => {
        setSimStep((prev) => {
          if (prev >= 100) {
            setIsRunning(false);
            return 100;
          }
          return prev + 5;
        });
      }, 150);
    }
    return () => clearInterval(interval);
  }, [isRunning]);

  const estPopulationAtRisk = Math.round((Math.PI * Math.pow(radiusKm, 2) * (selectedScenario.defaultParams.populationDensity / 100)) * (intensity / 100));
  const estEvacuated = Math.round(estPopulationAtRisk * (prepLevel / 100) * (Math.min(simStep, 100) / 100));
  const reliefCampsNeeded = Math.ceil(estEvacuated / 1200);
  const estimatedDamageCrores = Math.round((intensity * radiusKm * 1.8) * (1 - prepLevel / 250));

  return (
    <div
      className="rakshak-page3-container space-y-6 pb-12 select-none"
      style={{ fontFamily: "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif" }}
    >
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-3xl border border-black/25 bg-gradient-to-r from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] p-5 sm:p-6 shadow-xl text-black">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-black text-[#E8C89A] border border-black/30 shadow-md">
              <SlidersHorizontal className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black tracking-tight text-black font-serif">
                Disaster Simulation & Impact Modeling Engine
              </h1>
              <p className="text-xs sm:text-sm font-extrabold text-black/85 mt-0.5">
                Predictive AI Disaster Scenario Testing • Casualty Mitigation & Resource Forecasting
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setSimStep(0);
              setIsRunning(false);
            }}
            className="border-black/30 bg-gradient-to-r from-[#FFF5E6] via-[#FFE8CC] to-[#F5D2A0] text-black font-black hover:border-black/50 shadow-sm"
          >
            <RotateCcw className="h-3.5 w-3.5 mr-1.5" />
            Reset
          </Button>
          <Button
            size="sm"
            onClick={() => {
              if (simStep >= 100) setSimStep(0);
              setIsRunning(!isRunning);
            }}
            className={isRunning ? "bg-red-700 hover:bg-red-800 text-white font-black rounded-xl shadow-md cursor-pointer" : "bg-black hover:bg-black/90 text-[#E8C89A] font-black rounded-xl shadow-md cursor-pointer border border-black/40"}
          >
            <Play className={`h-3.5 w-3.5 mr-1.5 ${isRunning ? "animate-pulse" : ""}`} />
            {isRunning ? "Pause Model" : simStep >= 100 ? "Re-Run Model" : "Execute Simulation"}
          </Button>
        </div>
      </div>

      {/* Scenario Presets Section */}
      <div>
        <h2 className="text-xs font-black uppercase tracking-widest text-black/80 mb-3">
          Select Disaster Scenario Preset
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          {PRESET_SCENARIOS.map((sc) => {
            const isSelected = selectedScenario.id === sc.id;
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => handleSelectScenario(sc)}
                className={`flex flex-col text-left p-4 rounded-3xl border transition-all cursor-pointer ${
                  isSelected
                    ? "border-black bg-gradient-to-br from-[#FFF5E6] via-[#FFE8CC] to-[#F5D2A0] shadow-xl scale-[1.02] ring-2 ring-black"
                    : "liquid-glass border-black/20 hover:scale-[1.01] hover:border-black/40 shadow-md"
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-[10px] font-black uppercase tracking-wider text-black flex items-center gap-1">
                    {sc.hazard === "Flood" && <Waves className="h-3.5 w-3.5 text-blue-700" />}
                    {sc.hazard === "Cyclone" && <Wind className="h-3.5 w-3.5 text-teal-700" />}
                    {sc.hazard === "Earthquake" && <Activity className="h-3.5 w-3.5 text-amber-800" />}
                    {sc.hazard === "Fire" && <Flame className="h-3.5 w-3.5 text-red-700" />}
                    {sc.hazard}
                  </span>
                  <span className={`text-[9px] py-0.5 px-2 rounded-full font-black uppercase ${sc.severity === "CRITICAL" ? "bg-red-700 text-white" : "bg-amber-700 text-white"}`}>
                    {sc.severity}
                  </span>
                </div>
                <p className="text-xs font-black text-black line-clamp-1 font-serif">{sc.name}</p>
                <p className="text-[11px] text-black/80 mt-1 line-clamp-2 font-medium">{sc.description}</p>
                <p className="text-[10px] text-black/70 font-bold mt-2 flex items-center gap-1">
                  <MapPin className="h-3 w-3" />
                  {sc.region}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Scenario Parameters & Variables */}
        <div className="liquid-glass rounded-3xl p-5 border border-black/20 shadow-xl">
          <div className="pb-3 border-b border-black/20">
            <h3 className="text-sm font-black text-black flex items-center gap-2 font-serif">
              <SlidersHorizontal className="h-4 w-4 text-black" />
              Scenario Parameters & Variables
            </h3>
          </div>
          <div className="pt-4 space-y-5 text-xs">
            <div className="space-y-2">
              <div className="flex justify-between font-black">
                <span className="text-black">Hazard Surge Intensity</span>
                <span className="text-red-700 font-mono font-black">{intensity}%</span>
              </div>
              <input
                type="range"
                min="10"
                max="100"
                value={intensity}
                onChange={(e) => setIntensity(Number(e.target.value))}
                className="w-full accent-black cursor-pointer"
              />
              <p className="text-[10px] font-bold text-black/70">Affects water inflow, peak gust velocity, or ground acceleration.</p>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between font-black">
                <span className="text-black">Affected Geographic Radius</span>
                <span className="text-black font-mono font-black">{radiusKm} km</span>
              </div>
              <input
                type="range"
                min="10"
                max="250"
                value={radiusKm}
                onChange={(e) => setRadiusKm(Number(e.target.value))}
                className="w-full accent-black cursor-pointer"
              />
              <p className="text-[10px] font-bold text-black/70">Estimated geospatial radial footprint across surrounding districts.</p>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between font-black">
                <span className="text-black">Pre-Emptive Evacuation Rate</span>
                <span className="text-emerald-800 font-mono font-black">{prepLevel}%</span>
              </div>
              <input
                type="range"
                min="10"
                max="100"
                value={prepLevel}
                onChange={(e) => setPrepLevel(Number(e.target.value))}
                className="w-full accent-emerald-800 cursor-pointer"
              />
              <p className="text-[10px] font-bold text-black/70">Percentage of vulnerable community evacuated before peak disruption.</p>
            </div>

            <div className="pt-3 border-t border-black/20 space-y-1.5">
              <div className="flex justify-between text-[11px] font-bold">
                <span className="text-black flex items-center gap-1 font-black">
                  <Clock className="h-3.5 w-3.5 text-black" />
                  Simulation Timeline (T+0 to T+48h)
                </span>
                <span className="text-black font-black font-mono">{simStep}%</span>
              </div>
              <div className="h-2 w-full bg-black/15 rounded-full overflow-hidden border border-black/20">
                <div
                  className="h-full bg-gradient-to-r from-black via-amber-700 to-emerald-700 transition-all duration-150"
                  style={{ width: `${simStep}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-4">
          {/* Estimated Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="liquid-glass rounded-2xl p-3.5 text-center border border-black/20 shadow-md">
              <p className="text-[10px] uppercase font-black tracking-wider text-black/70">Est. Population at Risk</p>
              <p className="text-lg font-black text-black mt-1 font-mono">{(estPopulationAtRisk / 1000).toFixed(1)}k</p>
              <p className="text-[9px] font-bold text-black/60 mt-0.5">In footprint zone</p>
            </div>

            <div className="liquid-glass rounded-2xl p-3.5 text-center border border-black/20 shadow-md">
              <p className="text-[10px] uppercase font-black tracking-wider text-black/70">Safely Evacuated</p>
              <p className="text-lg font-black text-emerald-800 mt-1 font-mono">{(estEvacuated / 1000).toFixed(1)}k</p>
              <p className="text-[9px] font-bold text-emerald-900 mt-0.5">{prepLevel}% coverage</p>
            </div>

            <div className="liquid-glass rounded-2xl p-3.5 text-center border border-black/20 shadow-md">
              <p className="text-[10px] uppercase font-black tracking-wider text-black/70">Relief Camps Required</p>
              <p className="text-lg font-black text-amber-800 mt-1 font-mono">{reliefCampsNeeded}</p>
              <p className="text-[9px] font-bold text-black/60 mt-0.5">1,200 cap each</p>
            </div>

            <div className="liquid-glass rounded-2xl p-3.5 text-center border border-black/20 shadow-md">
              <p className="text-[10px] uppercase font-black tracking-wider text-black/70">Est. Economic Risk</p>
              <p className="text-lg font-black text-red-700 mt-1 font-mono">Rs {estimatedDamageCrores} Cr</p>
              <p className="text-[9px] font-bold text-red-800 mt-0.5">Infrastructure loss</p>
            </div>
          </div>

          {/* Sequential Cascade Failure Prediction Card */}
          <div className="liquid-glass rounded-3xl p-5 border border-black/20 shadow-xl space-y-3">
            <div className="pb-3 border-b border-black/20 flex items-center justify-between">
              <h3 className="text-sm font-black text-black flex items-center gap-2 font-serif">
                <Layers className="h-4 w-4 text-black" />
                Sequential Cascade Failure Prediction
              </h3>
              <span className="rounded-full bg-black/10 border border-black/20 px-2.5 py-0.5 text-[10px] font-black text-black">
                AI Dynamic Model
              </span>
            </div>
            <div className="pt-2 space-y-3">
              <div className="flex items-start gap-3 p-3 rounded-2xl bg-gradient-to-r from-[#FFF5E6] via-[#FFE8CC] to-[#F5D2A0] border border-black/20 shadow-sm">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-red-700 text-white font-black text-[10px] shadow-sm">
                  T+4h
                </span>
                <div>
                  <p className="text-xs font-black text-black">Critical Embankment Inundation & Bridge Cutoff</p>
                  <p className="text-[11px] font-semibold text-black/80 mt-0.5">
                    Secondary feeder roads become impassable. Evacuation routes must pivot to higher NH highways.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-2xl bg-gradient-to-r from-[#FFF5E6] via-[#FFE8CC] to-[#F5D2A0] border border-black/20 shadow-sm">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-amber-700 text-white font-black text-[10px] shadow-sm">
                  T+12h
                </span>
                <div>
                  <p className="text-xs font-black text-black">Telecom Grid Disruption & Backup Power Activation</p>
                  <p className="text-[11px] font-semibold text-black/80 mt-0.5">
                    Cell towers switch to emergency genset fuel. Satellite dispatch channels (HAM & VHF) deployed.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3 rounded-2xl bg-gradient-to-r from-[#FFF5E6] via-[#FFE8CC] to-[#F5D2A0] border border-black/20 shadow-sm">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-emerald-800 text-white font-black text-[10px] shadow-sm">
                  T+24h
                </span>
                <div>
                  <p className="text-xs font-black text-black">NDRF Infiltration & Air Drop Logistics Stream</p>
                  <p className="text-[11px] font-semibold text-black/80 mt-0.5">
                    Supply drops initialized for marooned pockets. Water purification plants established at relief nodal points.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
