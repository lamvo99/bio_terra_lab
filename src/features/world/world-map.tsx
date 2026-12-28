"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { WorldRegionSummary } from "@/types/world";
import { WORLD_MAP, projectWorldPoint, type WorldPoint } from "@/lib/world/geo";
import { layoutWorldMarkers, type WorldMarkerPlacement } from "@/lib/world/map-layout";
import { cn } from "@/lib/utils";

type LonLat = readonly [number, number];

const LANDMASSES: LonLat[][] = [
  // North America
  [
    [-168, 65], [-160, 71], [-140, 70], [-125, 70], [-110, 68], [-95, 72], [-85, 70], [-78, 62],
    [-64, 60], [-55, 52], [-66, 44], [-70, 42], [-75, 35], [-81, 25], [-84, 30], [-90, 29],
    [-97, 26], [-105, 20], [-110, 23], [-115, 30], [-124, 40], [-124, 48], [-132, 55], [-140, 60],
    [-150, 60], [-160, 58], [-165, 60],
  ],
  // Central America
  [
    [-105, 20], [-92, 15], [-84, 10], [-78, 8], [-77, 9], [-83, 14], [-90, 19], [-98, 21],
  ],
  // Greenland
  [
    [-73, 78], [-55, 82], [-30, 83], [-18, 76], [-22, 70], [-38, 65], [-45, 60], [-55, 65],
    [-60, 72], [-68, 76],
  ],
  // Canadian Arctic islands
  [
    [-120, 74], [-100, 78], [-80, 80], [-70, 76], [-85, 72], [-105, 71],
  ],
  [
    [-100, 72], [-82, 74], [-65, 70], [-75, 66], [-92, 67],
  ],
  // South America
  [
    [-81, 12], [-70, 11], [-60, 10], [-50, 4], [-35, -6], [-38, -15], [-48, -25], [-53, -34],
    [-62, -40], [-65, -55], [-68, -55], [-72, -45], [-70, -30], [-75, -15], [-81, -5], [-79, 2],
  ],
  // Africa
  [
    [-17, 15], [-16, 28], [-10, 35], [0, 37], [10, 37], [20, 32], [32, 31], [35, 24], [43, 12],
    [51, 11], [43, 2], [41, -10], [35, -22], [27, -34], [20, -35], [15, -27], [12, -15], [9, 4],
    [0, 5], [-8, 4], [-13, 9],
  ],
  // Madagascar
  [[48, -13], [50, -18], [47, -25], [44, -24], [44, -17]],
  // Europe
  [
    [-10, 36], [-9, 43], [-2, 48], [2, 51], [5, 58], [10, 62], [16, 69], [28, 71], [40, 68],
    [45, 60], [40, 50], [30, 45], [28, 41], [23, 39], [16, 40], [12, 44], [12, 42], [8, 44],
    [4, 43], [0, 40], [-5, 36],
  ],
  // British Isles
  [[-5, 50], [-2, 53], [-4, 58], [-7, 56], [-6, 52]],
  [[-10, 52], [-6, 52], [-6, 55], [-9, 55]],
  // Iceland
  [[-24, 65], [-18, 66], [-14, 64], [-20, 63]],
  // Asia
  [
    [28, 41], [40, 42], [48, 40], [55, 38], [60, 30], [68, 24], [72, 20], [77, 8], [80, 15],
    [88, 22], [95, 15], [100, 13], [105, 10], [107, 2], [116, 7], [120, 15], [122, 25], [121, 35],
    [128, 39], [135, 45], [143, 50], [155, 58], [165, 62], [172, 67], [178, 68], [170, 70],
    [150, 72], [130, 72], [110, 75], [90, 74], [70, 70], [55, 68], [45, 60], [40, 50], [30, 45],
  ],
  // Arabia
  [[44, 29], [52, 26], [59, 22], [52, 14], [43, 12], [38, 20], [35, 24]],
  // Japan
  [[130, 32], [135, 34], [140, 38], [143, 43], [141, 45], [138, 40], [133, 35], [129, 33]],
  [[141, 42], [145, 44], [144, 47], [140, 46]],
  // Sakhalin / Taiwan / Sri Lanka
  [[142, 46], [144, 51], [142, 54], [140, 50]],
  [[120, 22], [122, 24], [121, 26], [119, 24]],
  [[80, 6], [82, 7], [81, 10], [79, 9]],
  // Philippines
  [[120, 6], [126, 8], [125, 13], [121, 18], [119, 14], [118, 9]],
  // Sumatra
  [[95, 5], [100, 0], [106, -6], [103, -7], [98, -2], [94, 2]],
  // Borneo
  [[109, 0], [114, 5], [118, 5], [119, 0], [116, -4], [111, -3]],
  // Java
  [[105, -6], [112, -7], [116, -8], [113, -9], [106, -8]],
  // Sulawesi
  [[119, 1], [124, 1], [125, -3], [121, -5], [119, -3]],
  // New Guinea
  [[131, -1], [138, -2], [144, -4], [150, -8], [148, -10], [141, -8], [135, -6], [131, -4]],
  // Australia
  [
    [114, -22], [113, -30], [116, -35], [123, -34], [131, -31], [138, -35], [145, -38], [151, -33],
    [153, -28], [149, -20], [145, -15], [141, -12], [136, -12], [130, -12], [125, -14], [122, -18],
  ],
  // Tasmania
  [[145, -41], [148, -41], [148, -44], [145, -43]],
  // New Zealand
  [[172, -34], [176, -36], [178, -39], [175, -41], [173, -38], [171, -36]],
  [[173, -41], [178, -42], [176, -45], [169, -47], [166, -46], [170, -43]],
  // Antarctica
  [
    [-180, -85], [-180, -73], [-160, -77], [-140, -75], [-120, -73], [-100, -72], [-80, -73],
    [-66, -73], [-61, -64], [-64, -62], [-67, -70], [-75, -75], [-60, -80], [-30, -80], [0, -79],
    [30, -70], [60, -67], [90, -66], [120, -66], [150, -69], [165, -74], [180, -78], [180, -85],
  ],
];

function projectLonLat([lon, lat]: LonLat): WorldPoint {
  return projectWorldPoint(lat, lon);
}

function landmassPath(points: LonLat[]): string {
  return `${points
    .map((point, index) => {
      const projected = projectLonLat(point);
      return `${index === 0 ? "M" : "L"}${projected.x.toFixed(1)} ${projected.y.toFixed(1)}`;
    })
    .join(" ")} Z`;
}

const LANDMASS_PATHS = LANDMASSES.map(landmassPath);

export function WorldMap({
  regions,
  selectedSlug,
  visitedSlugs,
  onSelect,
  className,
}: {
  regions: WorldRegionSummary[];
  selectedSlug: string | null;
  visitedSlugs: Set<string>;
  onSelect: (slug: string) => void;
  className?: string;
}) {
  const rawId = useId();
  const oceanId = `world-ocean-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const visitedSet = visitedSlugs;
  const containerRef = useRef<HTMLDivElement>(null);
  const [mapSize, setMapSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;
    const measure = () => {
      const width = element.clientWidth;
      const height = element.clientHeight;
      setMapSize((current) => (current.width === width && current.height === height ? current : { width, height }));
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const placements = useMemo(
    () => layoutWorldMarkers(regions, mapSize.width, mapSize.height),
    [regions, mapSize.width, mapSize.height],
  );
  const placementFor = (region: WorldRegionSummary): WorldMarkerPlacement => {
    const existing = placements[region.slug];
    if (existing) return existing;
    const base = projectWorldPoint(region.latitude, region.longitude);
    return { slug: region.slug, base, display: base, displaced: false };
  };

  return (
    <div className={cn("scrollbar-none w-full max-w-full overflow-x-auto", className)}>
      <div
        ref={containerRef}
        className="relative aspect-[2/1] w-full min-w-[680px] overflow-hidden rounded-xl border border-line bg-surface shadow-[var(--shadow-soft)]"
        data-testid="world-map"
      >
        <svg
        viewBox={`0 0 ${WORLD_MAP.width} ${WORLD_MAP.height}`}
        className="absolute inset-0 h-full w-full"
        role="img"
        aria-label="Equirectangular world map showing BioTerra World locations. Use the location buttons to preview each region."
      >
        <defs>
          <linearGradient id={oceanId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--sunken)" stopOpacity="0.5" />
            <stop offset="100%" stopColor="var(--surface)" stopOpacity="1" />
          </linearGradient>
        </defs>
        <rect width={WORLD_MAP.width} height={WORLD_MAP.height} fill={`url(#${oceanId})`} />

        <g stroke="var(--line)" strokeWidth="0.7" opacity="0.55" fill="none">
          {[-60, -30, 0, 30, 60].map((latitude) => {
            const y = projectWorldPoint(latitude, 0).y;
            return <line key={`lat-${latitude}`} x1="0" y1={y} x2={WORLD_MAP.width} y2={y} />;
          })}
          {[-150, -120, -90, -60, -30, 0, 30, 60, 90, 120, 150].map((longitude) => {
            const x = projectWorldPoint(0, longitude).x;
            return <line key={`lon-${longitude}`} x1={x} y1="0" x2={x} y2={WORLD_MAP.height} />;
          })}
        </g>

        <g fill="var(--sunken)" stroke="var(--line)" strokeWidth="1" strokeLinejoin="round">
          {LANDMASS_PATHS.map((path, index) => (
            <path key={index} d={path} />
          ))}
        </g>

        <line
          x1="0"
          y1={projectWorldPoint(0, 0).y}
          x2={WORLD_MAP.width}
          y2={projectWorldPoint(0, 0).y}
          stroke="var(--leaf)"
          strokeWidth="0.8"
          strokeDasharray="5 6"
          opacity="0.35"
        />

        <g fontFamily="IBM Plex Mono, monospace" fontSize="9" fill="var(--muted)" opacity="0.75">
          <text x="12" y="20">N</text>
          <text x="12" y="31">↑</text>
          <text x="20" y={projectWorldPoint(0, 0).y - 5}>Equator</text>
          <text x="12" y={WORLD_MAP.height - 10}>85°S</text>
        </g>

        {regions.map((region) => {
          const { base, display, displaced } = placementFor(region);
          return (
            <g key={`leader-${region.slug}`}>
              {displaced ? (
                <>
                  <line
                    x1={base.x}
                    y1={base.y}
                    x2={display.x}
                    y2={display.y}
                    stroke="var(--ink)"
                    strokeWidth="0.9"
                    opacity="0.45"
                  />
                  <circle cx={base.x} cy={base.y} r="2.3" fill={region.biomeColor} stroke="var(--surface)" strokeWidth="0.8" />
                </>
              ) : null}
            </g>
          );
        })}

        {regions.map((region) => {
          const { display } = placementFor(region);
          const selected = region.slug === selectedSlug;
          const visited = visitedSet.has(region.slug);
          const label = `${region.name}${visited ? ", visited" : ""}`;
          return (
            <g key={`target-${region.slug}`} transform={`translate(${display.x} ${display.y})`}>
              <circle
                r={selected ? 12 : 8.5}
                fill={region.biomeColor}
                opacity={selected ? 0.24 : 0.14}
                className="transition-all"
              />
              <circle
                r={selected ? 6.4 : 4.8}
                fill={region.biomeColor}
                stroke="var(--surface)"
                strokeWidth="1.5"
              />
              {visited ? (
                <circle r="2.1" cx={selected ? 4.5 : 3.4} cy={selected ? -4.5 : -3.4} fill="var(--surface)" stroke={region.biomeColor} strokeWidth="1" />
              ) : null}
              <title>{label}</title>
            </g>
          );
        })}
      </svg>

      <div className="absolute inset-0">
          {regions.map((region) => {
            const { display } = placementFor(region);
            const selected = region.slug === selectedSlug;
            const visited = visitedSet.has(region.slug);
            const labelBelow = display.y < 44;
            const labelAlign =
              display.x > WORLD_MAP.width - 95
                ? "right-0"
                : display.x < 95
                  ? "left-0"
                  : "left-1/2 -translate-x-1/2";
            return (
              <button
                key={region.slug}
                type="button"
                onClick={() => onSelect(region.slug)}
                aria-pressed={selected}
                aria-label={`${region.name}${visited ? ", visited" : ""}`}
                title={`${region.name} · ${region.biomeLabel}`}
                className={cn(
                  "group absolute flex h-6 w-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full transition-transform focus-visible:z-30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leaf sm:h-7 sm:w-7",
                  selected ? "z-20 scale-110" : "z-10 hover:z-20 hover:scale-110",
                )}
                style={{ left: `${(display.x / WORLD_MAP.width) * 100}%`, top: `${(display.y / WORLD_MAP.height) * 100}%` }}
              >
                <span className="sr-only">{region.name}</span>
                <span
                  aria-hidden="true"
                  className={cn(
                    "pointer-events-none absolute whitespace-nowrap rounded-md border border-line bg-surface px-2 py-0.5 text-[0.6875rem] font-medium text-ink shadow-[var(--shadow-soft)]",
                    labelBelow ? "top-full mt-1" : "-top-8",
                    labelAlign,
                    selected ? "block" : "hidden group-hover:block group-focus-visible:block",
                  )}
                >
                  {region.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
