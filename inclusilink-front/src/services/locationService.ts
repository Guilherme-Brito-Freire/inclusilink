import type { LatLng } from "../types";

// Posição padrão caso o GPS do navegador esteja desativado (Av. Paulista, São Paulo - SP)
export const DEFAULT_USER_LOCATION: LatLng = {
  lat: -23.5614,
  lng: -46.6559,
};

let cachedUserLocation: LatLng | null = null;
const geocodedAddressCache = new Map<string, LatLng>();

export async function getUserLocation(forceRefresh = false): Promise<LatLng> {
  if (cachedUserLocation && !forceRefresh) {
    return cachedUserLocation;
  }

  if (typeof navigator !== "undefined" && "geolocation" in navigator) {
    try {
      const pos = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 5000,
          maximumAge: 60000,
        });
      });
      cachedUserLocation = {
        lat: pos.coords.latitude,
        lng: pos.coords.longitude,
      };
      return cachedUserLocation;
    } catch {
      // Fallback para a localização padrão
    }
  }

  return cachedUserLocation ?? DEFAULT_USER_LOCATION;
}

export async function geocodeAddress(address: string, fallbackCoords?: LatLng): Promise<LatLng> {
  if (geocodedAddressCache.has(address)) {
    return geocodedAddressCache.get(address)!;
  }

  if (fallbackCoords) {
    geocodedAddressCache.set(address, fallbackCoords);
    return fallbackCoords;
  }

  try {
    const params = new URLSearchParams({
      q: address,
      format: "json",
      limit: "1",
    });
    const response = await fetch(`https://nominatim.openstreetmap.org/search?${params.toString()}`);
    if (response.ok) {
      const list = (await response.json()) as Array<{ lat: string; lon: string }>;
      if (list.length > 0) {
        const coords: LatLng = {
          lat: parseFloat(list[0].lat),
          lng: parseFloat(list[0].lon),
        };
        geocodedAddressCache.set(address, coords);
        return coords;
      }
    }
  } catch {
    // Continua para o fallback determinístico
  }

  let hash = 0;
  for (let i = 0; i < address.length; i++) {
    hash = (hash * 31 + address.charCodeAt(i)) | 0;
  }
  const absHash = Math.abs(hash);
  const latOffset = ((absHash % 90) - 45) * 0.0012;
  const lngOffset = ((Math.floor(absHash / 90) % 90) - 45) * 0.0012;
  const fallback: LatLng = {
    lat: DEFAULT_USER_LOCATION.lat + latOffset,
    lng: DEFAULT_USER_LOCATION.lng + lngOffset,
  };
  geocodedAddressCache.set(address, fallback);
  return fallback;
}

export function calculateDistanceKm(from: LatLng, to: LatLng): number {
  const R = 6371; // Raio da Terra em km
  const dLat = ((to.lat - from.lat) * Math.PI) / 180;
  const dLng = ((to.lng - from.lng) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((from.lat * Math.PI) / 180) *
      Math.cos((to.lat * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function formatDistance(distanceKm: number): string {
  if (distanceKm < 1.0) {
    const meters = Math.round(distanceKm * 1000);
    return `${meters} m de você`;
  }
  const formatted = distanceKm.toFixed(1).replace(".", ",");
  return `${formatted} km de você`;
}

export async function fetchOsrmRoute(
  start: LatLng,
  end: LatLng,
): Promise<{ points: LatLng[]; distanceKm: number | null }> {
  try {
    const url = `https://router.project-osrm.org/route/v1/driving/${start.lng},${start.lat};${end.lng},${end.lat}?overview=full&geometries=geojson`;
    const response = await fetch(url);
    if (response.ok) {
      const data = (await response.json()) as {
        routes?: Array<{
          distance?: number;
          geometry?: { coordinates?: Array<[number, number]> };
        }>;
      };
      const firstRoute = data.routes?.[0];
      const coords = firstRoute?.geometry?.coordinates;
      if (coords && coords.length > 0) {
        const points = coords.map(([lng, lat]) => ({ lat, lng }));
        const distanceKm =
          typeof firstRoute?.distance === "number" && firstRoute.distance > 0
            ? firstRoute.distance / 1000
            : null;
        return { points, distanceKm };
      }
    }
  } catch {
    // Fallback para linha direta entre usuário e empresa
  }

  return {
    points: [start, end],
    distanceKm: null,
  };
}
