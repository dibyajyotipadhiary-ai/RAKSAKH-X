import * as React from "react";
import {
  Calendar,
  Clock,
  Droplets,
  Wind,
  X,
  Thermometer,
  CloudRain,
  ShieldAlert,
} from "lucide-react";
import { ModalRoot, ModalContent } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { WeatherDynamicIcon } from "./WeatherIcons";
import type { HourlyForecastItem } from "@/services/weatherService";

interface Weather48HourModalProps {
  isOpen: boolean;
  onClose: () => void;
  hourly: HourlyForecastItem[];
  locationName: string;
}

export function Weather48HourModal({
  isOpen,
  onClose,
  hourly = [],
  locationName,
}: Weather48HourModalProps) {
  const [activeTab, setActiveTab] = React.useState<"24h" | "48h">("48h");

  const filteredHours = React.useMemo(() => {
    if (activeTab === "24h") return hourly.slice(0, 24);
    return hourly.slice(0, 48);
  }, [hourly, activeTab]);

  return (
    <ModalRoot open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <ModalContent size="xl" className="p-0 border-[#D39858]/30 bg-[#1C0B08]/98 backdrop-blur-2xl text-white shadow-2xl">
        <div className="flex flex-col max-h-[85vh] overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-[#D39858]/20 p-4 sm:p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400 border border-amber-500/25 shadow-sm">
                <Calendar className="h-5 w-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-extrabold tracking-tight text-white sm:text-xl">
                    48-Hour Precision Meteorological Timeline
                  </h2>
                  <span className="rounded-full bg-amber-500/10 px-2 py-0.5 text-[10px] font-bold text-amber-300 border border-amber-500/20">
                    OPEN-METEO / IMD
                  </span>
                </div>
                <p className="text-xs text-[#BFA896] mt-0.5">
                  Hourly telemetry breakdown for <span className="font-bold text-white">{locationName}</span>
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              aria-label="Close modal"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-[#34150F]/70 text-[#BFA896] hover:bg-[#34150F] hover:text-white transition-all"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Tab Controls */}
          <div className="flex items-center justify-between border-b border-[#D39858]/20 px-5 py-2.5 bg-[#2A100B]/50">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setActiveTab("24h")}
                className={`rounded-lg px-3 py-1 text-xs font-bold transition-all ${
                  activeTab === "24h"
                    ? "bg-[#D39858] text-black shadow-md font-extrabold"
                    : "text-[#BFA896] hover:text-white hover:bg-[#34150F]"
                }`}
              >
                Next 24 Hours ({Math.min(24, hourly.length)} pts)
              </button>
              <button
                onClick={() => setActiveTab("48h")}
                className={`rounded-lg px-3 py-1 text-xs font-bold transition-all ${
                  activeTab === "48h"
                    ? "bg-[#D39858] text-black shadow-md font-extrabold"
                    : "text-[#BFA896] hover:text-white hover:bg-[#34150F]"
                }`}
              >
                Full 48 Hours ({hourly.length} pts)
              </button>
            </div>

            <span className="text-[11px] text-[#BFA896]">
              Values updated in real-time
            </span>
          </div>

          {/* Scrollable Hourly Table */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5">
            <div className="overflow-x-auto rounded-xl border border-[#D39858]/20 bg-black/40">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#D39858]/20 bg-[#2A100B]/80 text-[11px] font-bold uppercase tracking-wider text-[#BFA896]">
                  <tr>
                    <th className="py-3 px-4">Time</th>
                    <th className="py-3 px-4">Condition</th>
                    <th className="py-3 px-4 text-center">Temp / Feels</th>
                    <th className="py-3 px-4 text-center">Precipitation</th>
                    <th className="py-3 px-4 text-center">Wind</th>
                    <th className="py-3 px-4 text-center">Humidity</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filteredHours.map((h, idx) => (
                    <tr
                      key={`tbl-${idx}`}
                      className={`transition-colors hover:bg-white/5 ${
                        idx === 0 ? "bg-amber-500/10 font-bold" : ""
                      }`}
                    >
                      {/* Time */}
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <Clock className="h-3.5 w-3.5 text-[#D39858]" />
                          <span className="font-extrabold text-white">
                            {idx === 0 ? `Now (${h.time})` : h.time}
                          </span>
                        </div>
                        <span className="text-[10px] text-[#BFA896] pl-5.5">
                          {h.fullDate.split("T")[0]}
                        </span>
                      </td>

                      {/* Condition */}
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-2.5">
                          <WeatherDynamicIcon condition={h.condition} isDay={h.isDay} size={20} />
                          <span className="font-semibold text-[#F5E6D3]">{h.condition}</span>
                        </div>
                      </td>

                      {/* Temp / Feels */}
                      <td className="py-3 px-4 text-center whitespace-nowrap">
                        <span className="text-sm font-extrabold text-white">{h.tempC}°C</span>
                        <span className="text-[10px] text-[#BFA896] ml-1.5 font-medium">
                          (Feels {h.feelsLikeC}°C)
                        </span>
                      </td>

                      {/* Precipitation */}
                      <td className="py-3 px-4 text-center whitespace-nowrap">
                        <div className="inline-flex items-center gap-1 rounded-full bg-sky-500/15 border border-sky-500/30 px-2 py-0.5 text-[11px] font-extrabold text-sky-300">
                          <Droplets className="h-3 w-3 text-sky-400" />
                          <span>{h.rainProbPct}%</span>
                          {h.precipitationMm > 0 && (
                            <span className="text-[10px] text-sky-200">({h.precipitationMm}mm)</span>
                          )}
                        </div>
                      </td>

                      {/* Wind */}
                      <td className="py-3 px-4 text-center whitespace-nowrap font-medium text-white">
                        <div className="inline-flex items-center gap-1 text-emerald-300">
                          <Wind className="h-3 w-3 text-emerald-400" />
                          <span>{h.windKmph} km/h</span>
                        </div>
                      </td>

                      {/* Humidity */}
                      <td className="py-3 px-4 text-center whitespace-nowrap text-[#BFA896] font-semibold">
                        {h.humidityPct}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between border-t border-[#D39858]/20 p-4 bg-[#2A100B]/60">
            <p className="text-[11px] text-[#BFA896]">
              Data sourced from authorized Open-Meteo & IMD observational grid.
            </p>
            <Button size="sm" variant="outline" onClick={onClose} className="border-[#D39858]/30 text-white hover:bg-[#34150F]">
              Close Forecast
            </Button>
          </div>
        </div>
      </ModalContent>
    </ModalRoot>
  );
}
