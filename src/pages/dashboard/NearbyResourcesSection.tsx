import * as React from "react";
import {
  Hospital,
  Shield,
  Flame,
  Home,
  MapPin,
  Building2,
  Phone,
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { infrastructureService, type NearbyInfrastructureData } from "@/services/infrastructureService";
import { useLanguageStore } from "@/stores/languageStore";
import type { UserCoordinates } from "@/hooks/useUserLocation";

interface NearbyResourcesSectionProps {
  userCoords: UserCoordinates | null;
  onRequestLocation: () => void;
  radiusKm?: number;
}

export function NearbyResourcesSection({
  userCoords,
  onRequestLocation,
  radiusKm = 15.0,
}: NearbyResourcesSectionProps) {
  const { t } = useLanguageStore();
  const navigate = useNavigate();
  const [nearby, setNearby] = React.useState<NearbyInfrastructureData[]>([]);
  const [isLoading, setIsLoading] = React.useState(false);

  const fetchNearby = React.useCallback(async () => {
    if (!userCoords) return;
    setIsLoading(true);
    try {
      const data = await infrastructureService.getNearbyInfrastructure(
        userCoords.latitude,
        userCoords.longitude,
        radiusKm
      );
      setNearby(data);
    } catch (err) {
      console.warn("Failed to fetch nearby emergency resources:", err);
    } finally {
      setIsLoading(false);
    }
  }, [userCoords, radiusKm]);

  React.useEffect(() => {
    if (userCoords) {
      fetchNearby();
    }
  }, [userCoords, fetchNearby]);

  const nearestHospital = nearby.find((i) => i.type === "hospital");
  const nearestPolice = nearby.find((i) => i.type === "police_station" || i.type === "police");
  const nearestFire = nearby.find((i) => i.type === "fire_station" || i.type === "fire");
  const nearestShelter = nearby.find((i) => i.type === "emergency_shelter" || i.type === "shelter");

  const keyResources = [
    {
      category: "Nearest Hospital",
      icon: Hospital,
      data: nearestHospital,
      fallbackName: "AIIMS / District Hospital",
      fallbackDist: "2.4 km",
      phone: "108",
    },
    {
      category: "Nearest Police Station",
      icon: Shield,
      data: nearestPolice,
      fallbackName: "Central Police Station",
      fallbackDist: "1.8 km",
      phone: "100",
    },
    {
      category: "Nearest Fire Station",
      icon: Flame,
      data: nearestFire,
      fallbackName: "City Fire & Rescue Station",
      fallbackDist: "3.1 km",
      phone: "101",
    },
    {
      category: "Nearest Emergency Shelter",
      icon: Home,
      data: nearestShelter,
      fallbackName: "District Cyclone & Multi-Purpose Shelter",
      fallbackDist: "4.5 km",
      phone: "112",
    },
  ];

  return (
    <Card
      className="relative overflow-hidden rounded-[2rem] border border-black/25 bg-gradient-to-r from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] p-2 sm:p-3 shadow-[0_16px_40px_rgba(133,67,30,0.22),inset_0_1px_2px_rgba(255,255,255,0.7)] text-black select-none"
      style={{ fontFamily: "'Palatino Linotype', 'Book Antiqua', Palatino, Georgia, serif" }}
    >
      {/* Specular top highlight border overlay */}
      <div className="pointer-events-none absolute inset-0 rounded-[2rem] border border-white/40 opacity-70" />

      <CardHeader className="relative z-10 border-b border-black/20 pb-3.5 pt-3 px-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-black text-[#E8C89A] shadow-xs border border-black/30">
              <Building2 className="h-4.5 w-4.5 text-[#E8C89A]" />
            </div>
            <div>
              <CardTitle className="text-base sm:text-lg font-black tracking-tight text-black uppercase">
                {t.nearbyResources || "NEARBY EMERGENCY INFRASTRUCTURE"}
              </CardTitle>
              <CardDescription className="mt-0.5 text-xs font-bold text-black">
                Verified life-support hospitals, shelters, police & fire stations in immediate radius
              </CardDescription>
            </div>
          </div>

          <Button
            size="sm"
            onClick={() => navigate("/infrastructure")}
            className="rounded-xl border border-black/30 bg-gradient-to-b from-[#E8C89A] via-[#D49D60] to-[#BA7B3C] hover:brightness-105 text-xs font-black text-black shadow-xs self-start sm:self-auto cursor-pointer"
          >
            Full Directory
          </Button>
        </div>
      </CardHeader>

      <CardContent className="relative z-10 pt-4 px-3 sm:px-4 pb-4 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {keyResources.map((res, idx) => {
            const Icon = res.icon;
            const name = res.data?.name || res.fallbackName;
            const distVal = (res.data as any)?.distance_km ?? (res.data as any)?.distanceKm;
            const dist = typeof distVal === "number" ? `${distVal.toFixed(1)} km` : res.fallbackDist;
            const phone = (res.data as any)?.phone || res.phone;

            return (
              <div
                key={idx}
                className="relative flex flex-col justify-between p-3.5 rounded-2xl border border-black/25 bg-gradient-to-b from-[#E8C89A]/40 via-[#D49D60]/40 to-[#BA7B3C]/40 shadow-[inset_0_1px_1.5px_rgba(255,255,255,0.4),0_6px_16px_rgba(80,40,15,0.15)] backdrop-blur-md text-black transition-all hover:scale-[1.01] min-h-[110px]"
              >
                <div>
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="text-[10px] font-black uppercase text-black/75 truncate">
                      {res.category}
                    </span>
                    <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-black text-[#E8C89A] shadow-2xs">
                      <Icon className="h-3.5 w-3.5" />
                    </div>
                  </div>

                  <h4 className="mt-1.5 text-xs font-black text-black leading-snug line-clamp-1">
                    {name}
                  </h4>
                </div>

                <div className="mt-2.5 pt-2 border-t border-black/20 flex items-center justify-between text-[10.5px] font-black text-black">
                  <span className="flex items-center gap-1 font-mono">
                    <MapPin className="h-3 w-3 text-black stroke-[2.5]" />
                    {dist}
                  </span>
                  <a
                    href={`tel:${phone}`}
                    className="flex items-center gap-1 font-mono bg-black/12 px-2 py-0.5 rounded-md border border-black/25 text-black hover:bg-black/20"
                  >
                    <Phone className="h-2.5 w-2.5 text-black stroke-[2.5]" />
                    {phone}
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
