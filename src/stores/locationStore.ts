import { create } from "zustand";
import { devtools, persist } from "zustand/middleware";
import { toast } from "@/stores/toastStore";
import { infrastructureService } from "@/services/infrastructureService";

export type LocationPermissionState = "prompt" | "granted" | "denied" | "unavailable";

export interface UserCoordinates {
  latitude: number;
  longitude: number;
}

export interface UserAreaInfo {
  locality: string;
  district: string;
  state: string;
  country: string;
  formattedAddress: string;
  isInIndia: boolean;
}

export interface LocationStoreState {
  coords: UserCoordinates | null;
  accuracy: number | null; // in meters (±X m)
  permissionStatus: LocationPermissionState;
  areaInfo: UserAreaInfo | null;
  isLoading: boolean;
  isWatching: boolean;
  lastUpdated: string | null; // ISO String
  error: string | null;
  source: string;

  // Actions
  requestLocation: (triggerToast?: boolean) => Promise<boolean>;
  startWatching: () => void;
  stopWatching: () => void;
  setCoords: (coords: UserCoordinates, accuracy?: number | null) => void;
  setPermissionStatus: (status: LocationPermissionState) => void;
  setError: (error: string | null) => void;
  resolveAreaInfo: (latitude: number, longitude: number) => Promise<UserAreaInfo | null>;
  resetLocation: () => void;
}

// Haversine geodesic distance in kilometers
export function calculateHaversineKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const r = 6371.0; // Earth's mean radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(Math.max(0, a)), Math.sqrt(Math.max(0, 1 - a)));
  return Math.round(r * c * 10) / 10;
}

// Compass bearing calculation (N, NE, E, SE, S, SW, W, NW)
export function calculateBearingDirection(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): string {
  const lat1R = (lat1 * Math.PI) / 180;
  const lon1R = (lon1 * Math.PI) / 180;
  const lat2R = (lat2 * Math.PI) / 180;
  const lon2R = (lon2 * Math.PI) / 180;
  const dLon = lon2R - lon1R;

  const y = Math.sin(dLon) * Math.cos(lat2R);
  const x =
    Math.cos(lat1R) * Math.sin(lat2R) -
    Math.sin(lat1R) * Math.cos(lat2R) * Math.cos(dLon);
  const bearing = ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;

  const cardinals = ["N", "NE", "E", "SE", "S", "SW", "W", "NW", "N"];
  const idx = Math.round(bearing / 45) % 8;
  return cardinals[idx];
}

// Fallback reverse geocoder using direct public client reverse geocoding
async function directClientReverseGeocode(lat: number, lng: number): Promise<UserAreaInfo | null> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4500);

    const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=14&addressdetails=1`;
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        "Accept": "application/json",
        "User-Agent": "RAKSAKH-X-Disaster-Intelligence",
      },
    });
    clearTimeout(timeoutId);

    if (res.ok) {
      const data = await res.json();
      if (data && data.address) {
        const addr = data.address;
        const locality =
          addr.suburb ||
          addr.neighbourhood ||
          addr.city ||
          addr.town ||
          addr.village ||
          addr.hamlet ||
          "Current Location";
        const district = addr.county || addr.state_district || addr.district || locality;
        const state = addr.state || addr.region || "Local State";
        const country = addr.country || "India";
        const isInIndia = country.toLowerCase() === "india";

        return {
          locality,
          district,
          state,
          country,
          formattedAddress: data.display_name || `${locality}, ${district}, ${state}`,
          isInIndia,
        };
      }
    }
  } catch (err) {
    console.warn("Direct reverse geocode secondary fallback:", err);
  }

  // Tertiary fallback: BigDataCloud
  try {
    const bdcRes = await fetch(
      `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=en`
    );
    if (bdcRes.ok) {
      const data = await bdcRes.json();
      if (data) {
        const locality = data.locality || data.city || "Current Location";
        const district = data.principalSubdivision || data.localityInfo?.administrative?.[2]?.name || locality;
        const state = data.principalSubdivision || "Local State";
        const country = data.countryName || "India";
        const isInIndia = (data.countryCode || "").toUpperCase() === "IN";

        return {
          locality,
          district,
          state,
          country,
          formattedAddress: `${locality}, ${state}, ${country}`,
          isInIndia,
        };
      }
    }
  } catch (e) {
    console.warn("Tertiary reverse geocode lookup error:", e);
  }

  return null;
}

let activeWatchId: number | null = null;

export const useLocationStore = create<LocationStoreState>()(
  devtools(
    persist(
      (set, get) => ({
        coords: null,
        accuracy: null,
        permissionStatus: "prompt",
        areaInfo: null,
        isLoading: false,
        isWatching: false,
        lastUpdated: null,
        error: null,
        source: "Device Geolocation API",

        setCoords: (coords, accuracy = null) =>
          set(
            {
              coords,
              accuracy,
              permissionStatus: "granted",
              lastUpdated: new Date().toISOString(),
              error: null,
              isLoading: false,
            },
            false,
            "setCoords"
          ),

        setPermissionStatus: (permissionStatus) =>
          set({ permissionStatus }, false, "setPermissionStatus"),

        setError: (error) =>
          set({ error, isLoading: false }, false, "setError"),

        resetLocation: () =>
          set(
            {
              coords: null,
              accuracy: null,
              permissionStatus: "prompt",
              areaInfo: null,
              isLoading: false,
              isWatching: false,
              lastUpdated: null,
              error: null,
            },
            false,
            "resetLocation"
          ),

        resolveAreaInfo: async (latitude: number, longitude: number): Promise<UserAreaInfo | null> => {
          // 1. First attempt: FastAPI infrastructure backend
          try {
            const apiRes = await infrastructureService.reverseGeocode(latitude, longitude);
            if (apiRes && apiRes.state) {
              const info: UserAreaInfo = {
                locality: apiRes.city_locality || "Current Location",
                district: apiRes.district || apiRes.city_locality || "Local District",
                state: apiRes.state,
                country: apiRes.country || "India",
                formattedAddress: apiRes.formatted_address || `${latitude.toFixed(4)}°N, ${longitude.toFixed(4)}°E`,
                isInIndia: apiRes.is_in_india,
              };
              set({ areaInfo: info }, false, "setAreaInfo");
              return info;
            }
          } catch (e) {
            console.warn("Backend reverse-geocode failed, using client reverse geocoding:", e);
          }

          // 2. Second attempt: Direct client reverse geocoding
          const clientRes = await directClientReverseGeocode(latitude, longitude);
          if (clientRes) {
            set({ areaInfo: clientRes }, false, "setAreaInfo");
            return clientRes;
          }

          // 3. Fallback coordinates label
          const fallbackInfo: UserAreaInfo = {
            locality: `${latitude.toFixed(4)}°N, ${longitude.toFixed(4)}°E`,
            district: "GPS Coordinates",
            state: "Device Location",
            country: "Global",
            formattedAddress: `Lat: ${latitude.toFixed(5)}°, Lng: ${longitude.toFixed(5)}°`,
            isInIndia: latitude >= 6.5 && latitude <= 37.5 && longitude >= 68.0 && longitude <= 97.5,
          };
          set({ areaInfo: fallbackInfo }, false, "setAreaInfoFallback");
          return fallbackInfo;
        },

        requestLocation: async (triggerToast = true): Promise<boolean> => {
          if (typeof navigator === "undefined" || !navigator.geolocation) {
            set({
              permissionStatus: "unavailable",
              error: "Geolocation is not supported by this browser or device.",
              isLoading: false,
            });
            if (triggerToast) {
              toast.error("Location Unavailable", {
                description: "Browser or device does not support geolocation.",
              });
            }
            return false;
          }

          set({ isLoading: true, error: null });

          return new Promise<boolean>((resolve) => {
            navigator.geolocation.getCurrentPosition(
              async (position) => {
                const latitude = position.coords.latitude;
                const longitude = position.coords.longitude;
                const accuracy = Math.round(position.coords.accuracy);
                const source =
                  position.coords.accuracy <= 35
                    ? "High-Accuracy Hardware GPS"
                    : `Network / Wi-Fi Geolocation (±${accuracy}m)`;

                set({
                  coords: { latitude, longitude },
                  accuracy,
                  permissionStatus: "granted",
                  lastUpdated: new Date().toISOString(),
                  isLoading: false,
                  error: null,
                  source,
                });

                // Resolve readable place details
                const area = await get().resolveAreaInfo(latitude, longitude);

                if (triggerToast) {
                  const placeName = area?.locality && area?.district ? `${area.locality}, ${area.district}` : `${latitude.toFixed(4)}°N, ${longitude.toFixed(4)}°E`;
                  toast.success("Location Verified", {
                    description: `${placeName} (Accuracy: ±${accuracy}m)`,
                  });
                }

                resolve(true);
              },
              (err: GeolocationPositionError) => {
                let status: LocationPermissionState = "denied";
                let msg = "Location permission was denied.";

                if (err.code === err.PERMISSION_DENIED) {
                  status = "denied";
                  msg = "Location permission denied. Please allow access in browser settings.";
                } else if (err.code === err.POSITION_UNAVAILABLE) {
                  status = "unavailable";
                  msg = "Location unavailable. Please check device GPS/Location services.";
                } else if (err.code === err.TIMEOUT) {
                  status = "unavailable";
                  msg = "Location request timed out. Please try again.";
                }

                set({
                  permissionStatus: status,
                  isLoading: false,
                  error: msg,
                });

                if (triggerToast) {
                  toast.error(status === "denied" ? "Location Permission Denied" : "Location Unavailable", {
                    description: msg,
                  });
                }

                resolve(false);
              },
              {
                enableHighAccuracy: true,
                timeout: 15000,
                maximumAge: 0,
              }
            );
          });
        },

        startWatching: () => {
          if (typeof navigator === "undefined" || !navigator.geolocation) return;
          if (activeWatchId !== null) return;

          set({ isWatching: true });

          activeWatchId = navigator.geolocation.watchPosition(
            async (position) => {
              const latitude = position.coords.latitude;
              const longitude = position.coords.longitude;
              const accuracy = Math.round(position.coords.accuracy);

              set({
                coords: { latitude, longitude },
                accuracy,
                permissionStatus: "granted",
                lastUpdated: new Date().toISOString(),
                error: null,
              });

              await get().resolveAreaInfo(latitude, longitude);
            },
            (err) => {
              console.warn("Location watch error:", err);
            },
            {
              enableHighAccuracy: true,
              timeout: 20000,
              maximumAge: 5000,
            }
          );
        },

        stopWatching: () => {
          if (activeWatchId !== null && typeof navigator !== "undefined") {
            navigator.geolocation.clearWatch(activeWatchId);
            activeWatchId = null;
          }
          set({ isWatching: false });
        },
      }),
      {
        name: "rakshak-user-location",
        partialize: (state) => ({
          coords: state.coords,
          accuracy: state.accuracy,
          areaInfo: state.areaInfo,
          lastUpdated: state.lastUpdated,
          permissionStatus: state.permissionStatus,
          source: state.source,
        }),
      }
    ),
    { name: "LocationStore" }
  )
);
