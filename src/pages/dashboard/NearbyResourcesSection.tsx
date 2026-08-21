import * as React from "react";
import {
  Hospital,
  Shield,
  Flame,
  Home,
  Navigation,
  MapPin,
  RefreshCw,
  ExternalLink,
  Building2,
  Ambulance,
  Phone,
  AlertCircle,
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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

  const handleViewRoute = (facility: NearbyInfrastructureData) => {
    navigate("/infrastructure");
  };

  const keyResources = [
    {
      category: "Nearest Hospital",
      icon: Hospital,
      iconColor: "text-red-500",
      bgColor: "bg-red-500/10 border-red-500/20",
      data: nearestHospital,
      fallbackType: "hospital",
    },
    {
      category: "Nearest Police Station",
      icon: Shield,
      iconColor: "text-blue-500",
      bgColor: "bg-blue-500/10 border-blue-500/20",
      data: nearestPolice,
      fallbackType: "police_station",
    },
    {
      category: "Nearest Fire Station",
      icon: Flame,
      iconColor: "text-amber-500",
      bgColor: "bg-amber-500/10 border-amber-500/20",
      data: nearestFire,
      fallbackType: "fire_station",
    },
    {
      category: "Nearest Emergency Shelter",
      icon: Home,
      iconColor: "text-emerald-500",
      bgColor: "bg-emerald-500/10 border-emerald-500/20",
      data: nearestShelter,
      fallbackType: "emergency_shelter",
    },
  ];

  return (
    <Card className="rakshak-gold-alert-card rounded-3xl border border-[#85431E]/40 shadow-xl overflow-hidden">
      <CardHeader className="relative z-10 border-b border-[#85431E]/30 pb-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#2E120D] border border-[#85431E]/50 text-[#D39858] shadow-xs">
                <Navigation className="h-4 w-4" />
              </div>
              <CardTitle className="text-base sm:text-lg font-black tracking-tight text-[#111111]">
                {t.nearbyResources || "NEARBY EMERGENCY RESOURCES"}
              </CardTitle>
            </div>
            <CardDescription className="text-xs font-bold text-[#2E120D] mt-0.5">
              Geodesic spatial distance calculated directly from your real GPS coordinates
            </CardDescription>
          </div>

          {userCoords ? (
            <Button
              variant="outline"
              size="sm"
              disabled={isLoading}
              onClick={fetchNearby}
              className="h-8 gap-1.5 rounded-xl text-xs font-bold !bg-[#2E120D] !text-white hover:!bg-black !border-[#85431E]/50 shadow-xs self-start sm:self-auto"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? "animate-spin" : ""}`} />
              Refresh Radar
            </Button>
          ) : (
            <Button
              size="sm"
              onClick={onRequestLocation}
              className="h-8 gap-1.5 rounded-xl text-xs font-black !bg-[#2E120D] !text-white hover:!bg-black !border-[#85431E]/50 shadow-xs self-start sm:self-auto"
            >
              <MapPin className="h-3.5 w-3.5" />
              Locate Me
            </Button>
          )}
        </div>
      </CardHeader>

      <CardContent className="relative z-10 p-4 sm:p-5">
        {!userCoords ? (
          <div className="rounded-2xl border border-dashed border-[#85431E]/40 bg-[#BA7B3C]/15 p-6 text-center space-y-3">
            <MapPin className="h-8 w-8 text-[#85431E] mx-auto opacity-90 animate-bounce" />
            <p className="text-sm font-black text-[#111111]">Device Location Not Enabled</p>
            <p className="text-xs font-bold text-[#2E120D] max-w-md mx-auto">
              Enable your location to automatically discover the nearest hospitals, police stations, fire brigades and disaster shelters with exact geodesic distance.
            </p>
            <Button size="sm" onClick={onRequestLocation} className="gap-2 rounded-xl font-black !bg-[#2E120D] !text-white hover:!bg-black !border-[#85431E]/50 text-xs shadow-xs">
              <Navigation className="h-3.5 w-3.5" />
              Enable Live Location
            </Button>
          </div>
        ) : isLoading ? (
          <div className="py-8 text-center text-xs font-bold text-[#2E120D] flex items-center justify-center gap-2">
            <RefreshCw className="h-4 w-4 animate-spin text-[#85431E]" />
            Scanning OpenStreetMap & PostGIS emergency infrastructure...
          </div>
        ) : nearby.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#85431E]/40 bg-[#BA7B3C]/15 p-6 text-center text-xs font-bold text-[#2E120D]">
            No emergency facilities found within {radiusKm} km radius.
          </div>
        ) : (
          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            {keyResources.map(({ category, icon: Icon, iconColor, bgColor, data, fallbackType }) => {
              if (!data) {
                return (
                  <div
                    key={category}
                    className="flex flex-col justify-between rounded-2xl border border-[#85431E]/30 bg-[#BA7B3C]/20 p-4 space-y-3 transition-all hover:border-[#85431E]/60 shadow-xs"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-1">
                        <div className="flex items-center gap-2">
                          <div className={`flex h-8 w-8 items-center justify-center rounded-xl ${bgColor}`}>
                            <Icon className={`h-4 w-4 ${iconColor}`} />
                          </div>
                          <span className="text-[11px] font-black uppercase tracking-wider text-[#111111]">
                            {category}
                          </span>
                        </div>
                        <Badge variant="outline" className="text-[10px] font-mono font-black shrink-0 border-[#85431E]/50 bg-[#2E120D] text-white">
                          Directory
                        </Badge>
                      </div>

                      <div>
                        <h4 className="text-xs font-black text-[#111111] line-clamp-1 leading-snug">
                          Directory Lookup
                        </h4>
                        <p className="text-[10px] text-[#2E120D] font-bold line-clamp-1 mt-0.5">
                          None within {radiusKm} km • National Database
                        </p>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-[#85431E]/20 flex items-center justify-between">
                      <span className="text-[10px] font-mono font-bold text-[#2E120D]">
                        Search Directory
                      </span>
                      <Button
                        variant="outline"
                        size="xs"
                        onClick={() => navigate("/infrastructure")}
                        className="text-xs rounded-xl font-bold !bg-[#2E120D] !text-white hover:!bg-black !border-[#85431E]/40"
                      >
                        Search Directory
                      </Button>
                    </div>
                  </div>
                );
              }

              return (
                <div
                  key={category}
                  className="flex flex-col justify-between rounded-2xl border border-[#85431E]/30 bg-[#BA7B3C]/20 p-4 space-y-3 transition-all hover:border-[#85431E]/60 shadow-xs"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-1">
                      <div className="flex items-center gap-2">
                        <div className={`flex h-8 w-8 items-center justify-center rounded-xl ${bgColor}`}>
                          <Icon className={`h-4 w-4 ${iconColor}`} />
                        </div>
                        <span className="text-[11px] font-black uppercase tracking-wider text-[#111111]">
                          {category}
                        </span>
                      </div>
                      <Badge className="text-[10px] font-mono font-black shrink-0 bg-[#14532D] text-white border border-[#166534]">
                        {data.distance_km} km {data.direction && `• ${data.direction}`}
                      </Badge>
                    </div>

                    <div>
                      <h4 className="text-xs font-black text-[#111111] line-clamp-1 leading-snug">
                        {data.name}
                      </h4>
                      <p className="text-[10px] text-[#2E120D] font-bold line-clamp-1 mt-0.5">
                        {data.address || `${data.district}, ${data.state}`}
                      </p>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-[#85431E]/20 flex items-center justify-between">
                    <span className="text-[10px] font-mono font-bold text-[#2E120D]">
                      Approx. distance
                    </span>
                    <Button
                      size="xs"
                      onClick={() => handleViewRoute(data)}
                      className="gap-1 text-[11px] font-black rounded-lg !bg-[#111111] !text-white hover:!bg-black !border-black/40 h-7 px-2.5 shadow-xs"
                    >
                      <Navigation className="h-3 w-3" />
                      VIEW ROUTE
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
