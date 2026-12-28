import { projectWorldPoint, WORLD_MAP, type WorldPoint } from "./geo";

export interface WorldMarkerSource {
  slug: string;
  latitude: number;
  longitude: number;
}

export interface WorldMarkerPlacement {
  slug: string;
  /** Exact projected position in SVG viewBox units. */
  base: WorldPoint;
  /** Display position after collision avoidance, in SVG viewBox units. */
  display: WorldPoint;
  /** True when display differs from the exact projected centre. */
  displaced: boolean;
}

export interface MarkerLayoutOptions {
  /** Minimum centre-to-centre spacing in CSS pixels. */
  minDistance?: number;
  /** Keep markers this far from the map edge in CSS pixels. */
  padding?: number;
}

function hashAngle(slug: string): number {
  let hash = 0;
  for (let index = 0; index < slug.length; index += 1) hash = (hash * 31 + slug.charCodeAt(index)) % 360;
  return (hash * Math.PI) / 180;
}

/**
 * Places markers at their exact projected coordinates, then gently displaces
 * markers that would otherwise overlap (for example Daintree, New Guinea and
 * the Great Barrier Reef on a narrow mobile map). Displaced markers keep a
 * leader line back to the exact base point in the map component.
 *
 * The layout is deterministic and pure so it can be unit-tested and never
 * changes between server and client renders for the same dimensions.
 */
export function layoutWorldMarkers(
  regions: readonly WorldMarkerSource[],
  width: number,
  height: number,
  options: MarkerLayoutOptions = {},
): Record<string, WorldMarkerPlacement> {
  const baseBySlug: Record<string, WorldPoint> = {};
  for (const region of regions) {
    baseBySlug[region.slug] = projectWorldPoint(region.latitude, region.longitude);
  }

  if (!(width > 0) || !(height > 0) || regions.length === 0) {
    return Object.fromEntries(
      regions.map((region) => [
        region.slug,
        { slug: region.slug, base: baseBySlug[region.slug]!, display: baseBySlug[region.slug]!, displaced: false },
      ]),
    );
  }

  const minDistance = options.minDistance ?? 40;
  const padding = options.padding ?? 15;
  const maxX = Math.max(padding, width - padding);
  const maxY = Math.max(padding, height - padding);

  const nodes = regions.map((region, index) => {
    const base = baseBySlug[region.slug]!;
    const px = (base.x / WORLD_MAP.width) * width;
    const py = (base.y / WORLD_MAP.height) * height;
    return {
      slug: region.slug,
      base,
      index,
      originX: Math.min(maxX, Math.max(padding, px)),
      originY: Math.min(maxY, Math.max(padding, py)),
      x: Math.min(maxX, Math.max(padding, px)),
      y: Math.min(maxY, Math.max(padding, py)),
    };
  });

  const clampNode = (node: (typeof nodes)[number]) => {
    node.x = Math.min(maxX, Math.max(padding, node.x));
    node.y = Math.min(maxY, Math.max(padding, node.y));
  };

  const repel = (strength: number) => {
    for (let a = 0; a < nodes.length; a += 1) {
      for (let b = a + 1; b < nodes.length; b += 1) {
        const first = nodes[a]!;
        const second = nodes[b]!;
        let dx = second.x - first.x;
        let dy = second.y - first.y;
        let distance = Math.hypot(dx, dy);
        if (distance >= minDistance) continue;
        if (distance < 0.001) {
          const angle = hashAngle(`${first.slug}:${second.slug}`);
          dx = Math.cos(angle);
          dy = Math.sin(angle);
          distance = 1;
        }
        const overlap = ((minDistance - distance) * strength) / 2;
        const ux = dx / distance;
        const uy = dy / distance;
        first.x -= ux * overlap;
        first.y -= uy * overlap;
        second.x += ux * overlap;
        second.y += uy * overlap;
      }
    }
    for (const node of nodes) clampNode(node);
  };

  // Springs pull markers back toward their true positions while repulsion
  // resolves overlaps between close neighbours.
  for (let iteration = 0; iteration < 180; iteration += 1) {
    for (const node of nodes) {
      node.x += (node.originX - node.x) * 0.012;
      node.y += (node.originY - node.y) * 0.012;
    }
    repel(0.7);
  }
  // Final separation pass makes sure the spacing target is met even where
  // several markers had to be clamped against the map edge.
  for (let iteration = 0; iteration < 80; iteration += 1) {
    repel(0.9);
  }

  const placements: Record<string, WorldMarkerPlacement> = {};
  for (const node of nodes) {
    const display = {
      x: (node.x / width) * WORLD_MAP.width,
      y: (node.y / height) * WORLD_MAP.height,
    };
    const displaced = Math.hypot(display.x - node.base.x, display.y - node.base.y) > 5;
    placements[node.slug] = { slug: node.slug, base: node.base, display, displaced };
  }
  return placements;
}
