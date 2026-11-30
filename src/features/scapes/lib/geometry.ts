import type { LayoutItem, LayoutPlan, LayoutSettings } from "@/features/scapes/types";

export interface AxisAlignedBounds {
  left: number;
  right: number;
  back: number;
  front: number;
  top: number;
  bottom: number;
}

export interface Point {
  x: number;
  z: number;
}

const EPSILON = 0.01;

export function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

export function rotatedExtents(item: Pick<LayoutItem, "widthCm" | "depthCm" | "rotation">): {
  width: number;
  depth: number;
} {
  const radians = toRadians(item.rotation);
  const cos = Math.abs(Math.cos(radians));
  const sin = Math.abs(Math.sin(radians));
  return {
    width: cos * item.widthCm + sin * item.depthCm,
    depth: sin * item.widthCm + cos * item.depthCm,
  };
}

export function itemBounds(item: LayoutItem, _settings: LayoutSettings): AxisAlignedBounds {
  const extents = rotatedExtents(item);
  return {
    left: item.xCm - extents.width / 2,
    right: item.xCm + extents.width / 2,
    back: item.zCm - extents.depth / 2,
    front: item.zCm + extents.depth / 2,
    top: item.yCm + item.heightCm,
    bottom: item.yCm,
  };
}

export function itemClearances(item: LayoutItem, settings: LayoutSettings): AxisAlignedBounds {
  const bounds = itemBounds(item, settings);
  return {
    left: bounds.left,
    right: settings.widthCm - bounds.right,
    back: bounds.back,
    front: settings.depthCm - bounds.front,
    top: settings.heightCm - bounds.top,
    bottom: bounds.bottom - settings.substrateCm,
  };
}

export function isOutsideTank(item: LayoutItem, settings: LayoutSettings): boolean {
  const bounds = itemBounds(item, settings);
  return (
    bounds.left < -EPSILON ||
    bounds.right > settings.widthCm + EPSILON ||
    bounds.back < -EPSILON ||
    bounds.front > settings.depthCm + EPSILON
  );
}

export function exceedsCeiling(item: LayoutItem, settings: LayoutSettings): boolean {
  return item.yCm + item.heightCm > settings.heightCm + EPSILON;
}

export function sitsInsideSubstrate(item: LayoutItem, settings: LayoutSettings): boolean {
  return item.yCm < settings.substrateCm - EPSILON;
}

export function clampItemPosition(item: LayoutItem, settings: LayoutSettings): LayoutItem {
  const extents = rotatedExtents(item);
  const halfWidth = Math.min(extents.width / 2, settings.widthCm / 2);
  const halfDepth = Math.min(extents.depth / 2, settings.depthCm / 2);
  const minX = halfWidth;
  const maxX = Math.max(halfWidth, settings.widthCm - halfWidth);
  const minZ = halfDepth;
  const maxZ = Math.max(halfDepth, settings.depthCm - halfDepth);
  const minY = 0;
  const maxY = Math.max(0, settings.heightCm - item.heightCm);
  const clampedY = maxY < settings.substrateCm ? settings.substrateCm : Math.max(minY, Math.min(maxY, item.yCm));
  return {
    ...item,
    xCm: round(Math.max(minX, Math.min(maxX, item.xCm))),
    zCm: round(Math.max(minZ, Math.min(maxZ, item.zCm))),
    yCm: round(clampedY),
  };
}

export function clampPlanItems(plan: LayoutPlan): LayoutPlan {
  return {
    ...plan,
    items: plan.items.map((item) => (item.locked ? item : clampItemPosition(item, plan.settings))),
  };
}

export function snapValue(value: number, step: number): number {
  if (!Number.isFinite(value)) return 0;
  if (step <= 0) return round(value, 1);
  return round(Math.round(value / step) * step);
}

export function round(value: number, decimals = 2): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

interface OrientedRect {
  cx: number;
  cz: number;
  halfWidth: number;
  halfDepth: number;
  angle: number;
}

function orientedRect(item: LayoutItem): OrientedRect {
  return {
    cx: item.xCm,
    cz: item.zCm,
    halfWidth: item.widthCm / 2,
    halfDepth: item.depthCm / 2,
    angle: toRadians(item.rotation),
  };
}

function rectCorners(rect: OrientedRect): Point[] {
  const cos = Math.cos(rect.angle);
  const sin = Math.sin(rect.angle);
  const halfWidth = rect.halfWidth;
  const halfDepth = rect.halfDepth;
  const local: Point[] = [
    { x: -halfWidth, z: -halfDepth },
    { x: halfWidth, z: -halfDepth },
    { x: halfWidth, z: halfDepth },
    { x: -halfWidth, z: halfDepth },
  ];
  return local.map((point) => ({
    x: rect.cx + point.x * cos - point.z * sin,
    z: rect.cz + point.x * sin + point.z * cos,
  }));
}

function project(points: Point[], axis: Point): { min: number; max: number } {
  let min = Infinity;
  let max = -Infinity;
  for (const point of points) {
    const value = point.x * axis.x + point.z * axis.z;
    if (value < min) min = value;
    if (value > max) max = value;
  }
  return { min, max };
}

function normalised(axis: Point): Point {
  const length = Math.hypot(axis.x, axis.z) || 1;
  return { x: axis.x / length, z: axis.z / length };
}

/**
 * Separating-axis test for two rotated rectangles on the floor plane.
 * Exact for rectangles; intentionally not a plant-canopy model.
 */
export function itemsOverlap(a: LayoutItem, b: LayoutItem): boolean {
  if (a.id === b.id) return false;
  if (a.yCm + a.heightCm <= b.yCm + EPSILON) return false;
  if (b.yCm + b.heightCm <= a.yCm + EPSILON) return false;

  const rectA = orientedRect(a);
  const rectB = orientedRect(b);
  const cornersA = rectCorners(rectA);
  const cornersB = rectCorners(rectB);
  const axes: Point[] = [
    { x: Math.cos(rectA.angle), z: Math.sin(rectA.angle) },
    { x: -Math.sin(rectA.angle), z: Math.cos(rectA.angle) },
    { x: Math.cos(rectB.angle), z: Math.sin(rectB.angle) },
    { x: -Math.sin(rectB.angle), z: Math.cos(rectB.angle) },
  ].map(normalised);

  for (const axis of axes) {
    const projectionA = project(cornersA, axis);
    const projectionB = project(cornersB, axis);
    if (projectionA.max <= projectionB.min + EPSILON || projectionB.max <= projectionA.min + EPSILON) {
      return false;
    }
  }
  return true;
}

export function pairKey(a: string, b: string): string {
  return [a, b].sort().join("::");
}

export function findFreeSpot(
  settings: LayoutSettings,
  existing: LayoutItem[],
  candidate: LayoutItem,
  step = 5,
): { xCm: number; zCm: number } {
  const safeStep = step > 0 ? step : 5;
  const halfWidth = Math.min(candidate.widthCm / 2, settings.widthCm / 2);
  const halfDepth = Math.min(candidate.depthCm / 2, settings.depthCm / 2);
  const startX = halfWidth;
  const startZ = halfDepth;
  const endX = Math.max(startX, settings.widthCm - halfWidth);
  const endZ = Math.max(startZ, settings.depthCm - halfDepth);
  const columns = Math.max(1, Math.floor((endX - startX) / safeStep) + 1);
  const rows = Math.max(1, Math.floor((endZ - startZ) / safeStep) + 1);
  const centreX = settings.widthCm / 2;
  const centreZ = settings.depthCm / 2;

  const positions: { xCm: number; zCm: number; distance: number }[] = [];
  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const xCm = startX + column * safeStep;
      const zCm = startZ + row * safeStep;
      positions.push({ xCm, zCm, distance: Math.hypot(xCm - centreX, zCm - centreZ) });
    }
  }
  positions.sort((a, b) => a.distance - b.distance);

  for (const position of positions) {
    const test = { ...candidate, xCm: position.xCm, zCm: position.zCm };
    if (existing.every((item) => !itemsOverlap(test, item))) {
      return { xCm: position.xCm, zCm: position.zCm };
    }
  }

  return {
    xCm: Math.max(halfWidth, Math.min(settings.widthCm - halfWidth, centreX)),
    zCm: Math.max(halfDepth, Math.min(settings.depthCm - halfDepth, centreZ)),
  };
}

export function plantCoverage(plan: LayoutPlan): number {
  const floorArea = plan.settings.widthCm * plan.settings.depthCm;
  if (floorArea <= 0) return 0;
  const footprint = plan.items
    .filter((item) => item.source === "plant")
    .reduce((sum, item) => sum + item.widthCm * item.depthCm, 0);
  return Math.min(1, footprint / floorArea);
}

export function formatMeasurement(value: number): string {
  if (!Number.isFinite(value)) return "0";
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}
