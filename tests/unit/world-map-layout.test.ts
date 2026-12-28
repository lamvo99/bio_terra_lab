import { describe, expect, it } from "vitest";
import { worldRegions } from "@/content/world/regions";
import { projectWorldPoint } from "@/lib/world/geo";
import { layoutWorldMarkers } from "@/lib/world/map-layout";

function displayPixels(
  placements: ReturnType<typeof layoutWorldMarkers>,
  width: number,
  height: number,
) {
  return Object.values(placements).map((placement) => ({
    slug: placement.slug,
    x: (placement.display.x / 1000) * width,
    y: (placement.display.y / 500) * height,
  }));
}

describe("World map marker layout", () => {
  it("preserves exact projected base coordinates for every marker", () => {
    const placements = layoutWorldMarkers(worldRegions, 744, 372);
    expect(Object.keys(placements)).toHaveLength(worldRegions.length);
    for (const region of worldRegions) {
      const expected = projectWorldPoint(region.latitude, region.longitude);
      expect(placements[region.slug]?.base).toEqual(expected);
    }
  });

  it("resolves marker overlap so touch targets keep spacing at mobile and desktop map sizes", () => {
    for (const width of [680, 744, 1200]) {
      const height = width / 2;
      const placements = layoutWorldMarkers(worldRegions, width, height);
      const pixels = displayPixels(placements, width, height);
      for (let first = 0; first < pixels.length; first += 1) {
        for (let second = first + 1; second < pixels.length; second += 1) {
          const a = pixels[first]!;
          const b = pixels[second]!;
          const distance = Math.hypot(a.x - b.x, a.y - b.y);
          expect(distance, `${width}px: ${a.slug} vs ${b.slug}`).toBeGreaterThanOrEqual(39.5);
        }
      }
    }
  });

  it("keeps displaced markers inside the padded map bounds and flags them for leader lines", () => {
    const width = 680;
    const height = 340;
    const padding = 15;
    const placements = layoutWorldMarkers(worldRegions, width, height, { padding });
    const displaced = Object.values(placements).filter((placement) => placement.displaced);
    expect(displaced.length).toBeGreaterThan(0);
    for (const placement of Object.values(placements)) {
      const x = (placement.display.x / 1000) * width;
      const y = (placement.display.y / 500) * height;
      expect(x).toBeGreaterThanOrEqual(padding - 0.01);
      expect(x).toBeLessThanOrEqual(width - padding + 0.01);
      expect(y).toBeGreaterThanOrEqual(padding - 0.01);
      expect(y).toBeLessThanOrEqual(height - padding + 0.01);
    }
  });

  it("is deterministic and leaves an isolated region exactly at its true centre", () => {
    const first = layoutWorldMarkers(worldRegions, 744, 372);
    const second = layoutWorldMarkers(worldRegions, 744, 372);
    expect(first).toEqual(second);

    const amazon = worldRegions.find((region) => region.slug === "amazon-rainforest")!;
    const single = layoutWorldMarkers([amazon], 744, 372);
    expect(single[amazon.slug]?.displaced).toBe(false);
    expect(single[amazon.slug]?.display).toEqual(single[amazon.slug]?.base);

    // A marker close to the top edge is nudged by a fraction of a pixel to stay inside the frame.
    const svalbard = worldRegions.find((region) => region.slug === "svalbard")!;
    const edge = layoutWorldMarkers([svalbard], 744, 372);
    expect(edge.svalbard?.displaced).toBe(false);
    expect(Math.abs((edge.svalbard?.display.y ?? 0) - (edge.svalbard?.base.y ?? 0))).toBeLessThan(1);
  });

  it("falls back to exact base positions before dimensions are measured", () => {
    const placements = layoutWorldMarkers(worldRegions, 0, 0);
    for (const region of worldRegions) {
      expect(placements[region.slug]?.display).toEqual(placements[region.slug]?.base);
      expect(placements[region.slug]?.displaced).toBe(false);
    }
  });
});
