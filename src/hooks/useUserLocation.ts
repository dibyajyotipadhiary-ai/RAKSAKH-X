import * as React from "react";
import {
  useLocationStore,
  calculateHaversineKm,
  calculateBearingDirection,
  type UserCoordinates,
  type UserAreaInfo,
  type LocationPermissionState,
} from "@/stores/locationStore";

export { calculateHaversineKm, calculateBearingDirection };
export type { UserCoordinates, UserAreaInfo, LocationPermissionState };

export interface UserLocationHookState {
  coords: UserCoordinates | null;
  accuracy: number | null; // in meters (±X m)
  permissionStatus: LocationPermissionState;
  areaInfo: UserAreaInfo | null;
  isLoading: boolean;
  isWatching: boolean;
  lastUpdated: Date | null;
  error: string | null;
  source: string;
  requestLocation: (triggerToast?: boolean) => Promise<boolean>;
  toggleFollowMode: (enable?: boolean) => void;
  getDistanceFromUser: (targetLat?: number, targetLng?: number) => number | null;
  getDirectionFromUser: (targetLat?: number, targetLng?: number) => string | null;
}

export function useUserLocation(): UserLocationHookState {
  const store = useLocationStore();

  // Check initial browser permissions if Permissions API is supported
  React.useEffect(() => {
    if (typeof navigator !== "undefined" && navigator.permissions && navigator.permissions.query) {
      navigator.permissions
        .query({ name: "geolocation" as PermissionName })
        .then((permission) => {
          if (permission.state === "granted" && !store.coords && !store.isLoading) {
            // Already granted by user previously in browser — retrieve location silently
            store.requestLocation(false);
          } else if (permission.state === "denied") {
            store.setPermissionStatus("denied");
          }

          permission.onchange = () => {
            if (permission.state === "granted") {
              store.requestLocation(false);
            } else if (permission.state === "denied") {
              store.setPermissionStatus("denied");
            }
          };
        })
        .catch(() => {
          // Permissions query unsupported; normal flow
        });
    }
  }, []);

  const toggleFollowMode = React.useCallback(
    (enable?: boolean) => {
      const next = typeof enable === "boolean" ? enable : !store.isWatching;
      if (next) {
        store.startWatching();
      } else {
        store.stopWatching();
      }
    },
    [store.isWatching, store.startWatching, store.stopWatching]
  );

  // Distance calculation helper (in km)
  const getDistanceFromUser = React.useCallback(
    (targetLat?: number, targetLng?: number): number | null => {
      if (!store.coords || targetLat === undefined || targetLng === undefined) return null;
      return calculateHaversineKm(store.coords.latitude, store.coords.longitude, targetLat, targetLng);
    },
    [store.coords]
  );

  // Compass direction calculation (N, NE, E, SE, S, SW, W, NW)
  const getDirectionFromUser = React.useCallback(
    (targetLat?: number, targetLng?: number): string | null => {
      if (!store.coords || targetLat === undefined || targetLng === undefined) return null;
      return calculateBearingDirection(store.coords.latitude, store.coords.longitude, targetLat, targetLng);
    },
    [store.coords]
  );

  return {
    coords: store.coords,
    accuracy: store.accuracy,
    permissionStatus: store.permissionStatus,
    areaInfo: store.areaInfo,
    isLoading: store.isLoading,
    isWatching: store.isWatching,
    lastUpdated: store.lastUpdated ? new Date(store.lastUpdated) : null,
    error: store.error,
    source: store.source,
    requestLocation: store.requestLocation,
    toggleFollowMode,
    getDistanceFromUser,
    getDirectionFromUser,
  };
}
