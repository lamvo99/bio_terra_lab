"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import type { WorldRegionSummary } from "@/types/world";
import { WORLD_MAP, projectWorldPoint } from "@/lib/world/geo";
import { layoutWorldMarkers, type WorldMarkerPlacement } from "@/lib/world/map-layout";
import { WORLD_MAP_MEDIA } from "@/content/world/media";
import { cn } from "@/lib/utils";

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
        role="group"
        aria-label="Interactive world map on a real satellite image. Choose a location marker to preview a region."
        className="relative aspect-[2/1] w-full min-w-[680px] overflow-hidden rounded-xl border border-line bg-[#0d2030] shadow-[var(--shadow-soft)]"
        data-testid="world-map"
      >
        <Image
          src={WORLD_MAP_MEDIA.src}
          alt={WORLD_MAP_MEDIA.alt}
          fill
          priority
          sizes="(max-width: 1024px) 680px, 780px"
          className="pointer-events-none select-none object-cover saturate-[1.05]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-black/25"
        />

        <svg viewBox={`0 0 ${WORLD_MAP.width} ${WORLD_MAP.height}`} className="absolute inset-0 h-full w-full" aria-hidden="true" focusable="false">
          <line
            x1="0"
            y1={projectWorldPoint(0, 0).y}
            x2={WORLD_MAP.width}
            y2={projectWorldPoint(0, 0).y}
            stroke="#ffffff"
            strokeWidth="0.8"
            strokeDasharray="5 6"
            opacity="0.3"
          />

          {regions.map((region) => {
            const { base, display, displaced } = placementFor(region);
            return (
              <g key={`leader-${region.slug}`}>
                {displaced ? (
                  <>
                    <line x1={base.x} y1={base.y} x2={display.x} y2={display.y} stroke="#ffffff" strokeWidth="1" opacity="0.7" />
                    <circle cx={base.x} cy={base.y} r="2.4" fill={region.biomeColor} stroke="#ffffff" strokeWidth="1" />
                  </>
                ) : null}
              </g>
            );
          })}

          {regions.map((region) => {
            const { display } = placementFor(region);
            const selected = region.slug === selectedSlug;
            const visited = visitedSet.has(region.slug);
            return (
              <g key={`target-${region.slug}`} transform={`translate(${display.x} ${display.y})`}>
                <circle r={selected ? 13 : 9.5} fill="#000000" opacity="0.3" />
                {selected ? <circle r="10.5" fill="none" stroke="#ffffff" strokeWidth="1.6" opacity="0.9" /> : null}
                <circle r={selected ? 6.8 : 5.2} fill={region.biomeColor} stroke="#ffffff" strokeWidth="1.8" />
                {visited ? (
                  <circle
                    r="2.2"
                    cx={selected ? 4.8 : 3.6}
                    cy={selected ? -4.8 : -3.6}
                    fill="#ffffff"
                    stroke={region.biomeColor}
                    strokeWidth="1"
                  />
                ) : null}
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
                  "group absolute flex h-6 w-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full transition-transform focus-visible:z-30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:h-7 sm:w-7",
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

        <a
          href={WORLD_MAP_MEDIA.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="absolute left-2 top-1.5 z-30 rounded bg-black/60 px-2 py-0.5 font-mono text-[0.5625rem] tracking-[0.02em] text-white/85 backdrop-blur-sm transition-colors hover:text-white"
          title={`${WORLD_MAP_MEDIA.credit} · ${WORLD_MAP_MEDIA.licenseName}`}
        >
          Base map: NASA Blue Marble
        </a>
      </div>
    </div>
  );
}
