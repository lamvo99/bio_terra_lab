import { describe, expect, it } from "vitest";
import {
  WORLD_MAP,
  clampLatitude,
  formatCoordinates,
  formatLatitude,
  formatLongitude,
  normalizeLongitude,
  projectWorldPoint,
} from "@/lib/world/geo";
import { worldRegions } from "@/content/world/regions";

describe("World map projection", () => {
  it("projects the equator and prime meridian to the map centre", () => {
    expect(projectWorldPoint(0, 0)).toEqual({ x: 500, y: 250 });
  });

  it("maps projection bounds to the viewBox edges", () => {
    expect(projectWorldPoint(WORLD_MAP.maxLat, WORLD_MAP.minLon)).toEqual({ x: 0, y: 0 });
    expect(projectWorldPoint(WORLD_MAP.minLat, WORLD_MAP.maxLon)).toEqual({
      x: WORLD_MAP.width,
      y: WORLD_MAP.height,
    });
  });

  it("handles northern and southern latitudes symmetrically around the equator", () => {
    const north = projectWorldPoint(45, -60);
    const south = projectWorldPoint(-45, -60);
    expect(north.x).toBeCloseTo(south.x, 5);
    expect(north.y + south.y).toBeCloseTo(WORLD_MAP.height, 5);
    expect(north.y).toBeLessThan(250);
    expect(south.y).toBeGreaterThan(250);
  });

  it("clamps latitude and wraps longitude at the antimeridian", () => {
    expect(clampLatitude(120)).toBe(85);
    expect(clampLatitude(-120)).toBe(-85);
    expect(normalizeLongitude(-200)).toBe(160);
    expect(normalizeLongitude(200)).toBe(-160);
    expect(projectWorldPoint(100, -200)).toEqual(projectWorldPoint(85, 160));
  });

  it("keeps every World region inside the map viewBox", () => {
    for (const region of worldRegions) {
      const point = projectWorldPoint(region.latitude, region.longitude);
      expect(point.x, `${region.slug} x`).toBeGreaterThanOrEqual(0);
      expect(point.x, `${region.slug} x`).toBeLessThanOrEqual(WORLD_MAP.width);
      expect(point.y, `${region.slug} y`).toBeGreaterThanOrEqual(0);
      expect(point.y, `${region.slug} y`).toBeLessThanOrEqual(WORLD_MAP.height);
    }
  });

  it("formats coordinates with hemispheres and one decimal place", () => {
    expect(formatLatitude(23.4)).toBe("23.4°N");
    expect(formatLatitude(-16.17)).toBe("16.2°S");
    expect(formatLongitude(-60)).toBe("60.0°W");
    expect(formatLongitude(147.7)).toBe("147.7°E");
    expect(formatCoordinates(-3, -60)).toBe("3.0°S, 60.0°W");
  });
});
