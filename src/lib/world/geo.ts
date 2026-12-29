/**
 * Standard full-globe equirectangular projection matching the NASA Blue Marble
 * satellite base map (2:1, latitude -90° to +90°). Markers are plotted from
 * region-centre coordinates over the real satellite image.
 */
export const WORLD_MAP = {
  width: 1000,
  height: 500,
  minLat: -90,
  maxLat: 90,
  minLon: -180,
  maxLon: 180,
} as const;

export interface WorldPoint {
  x: number;
  y: number;
}

export function clampLatitude(latitude: number): number {
  return Math.max(WORLD_MAP.minLat, Math.min(WORLD_MAP.maxLat, latitude));
}

export function normalizeLongitude(longitude: number): number {
  if (longitude < WORLD_MAP.minLon) return longitude + 360;
  if (longitude > WORLD_MAP.maxLon) return longitude - 360;
  return longitude;
}

export function projectWorldPoint(latitude: number, longitude: number): WorldPoint {
  const lat = clampLatitude(latitude);
  const lon = normalizeLongitude(longitude);
  return {
    x: ((lon - WORLD_MAP.minLon) / (WORLD_MAP.maxLon - WORLD_MAP.minLon)) * WORLD_MAP.width,
    y: ((WORLD_MAP.maxLat - lat) / (WORLD_MAP.maxLat - WORLD_MAP.minLat)) * WORLD_MAP.height,
  };
}

export function formatLatitude(latitude: number): string {
  const hemisphere = latitude >= 0 ? "N" : "S";
  return `${Math.abs(latitude).toFixed(1)}°${hemisphere}`;
}

export function formatLongitude(longitude: number): string {
  const hemisphere = longitude >= 0 ? "E" : "W";
  return `${Math.abs(longitude).toFixed(1)}°${hemisphere}`;
}

export function formatCoordinates(latitude: number, longitude: number): string {
  return `${formatLatitude(latitude)}, ${formatLongitude(longitude)}`;
}
