"use client";

import Link from "next/link";
import { useId, useMemo, useState, type KeyboardEvent } from "react";
import type {
  WorldObjectVisual,
  WorldSpecies,
  WorldVisualEnvironment,
} from "@/types/world";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/primitives";
import { fieldNoteKey, speciesDiscoveryKey } from "@/lib/world/journal";
import { useWorldJournal } from "./use-world-journal";

const TILE_W = 62;
const TILE_H = 31;
const ORIGIN_X = 360;
const ORIGIN_Y = 92;
const DEPTH = 40;

function isoPoint(gx: number, gy: number) {
  return {
    x: ORIGIN_X + ((gx - gy) * TILE_W) / 2,
    y: ORIGIN_Y + ((gx + gy) * TILE_H) / 2,
  };
}

const HIT_HEIGHT: Partial<Record<WorldObjectVisual, number>> = {
  "emergent-tree": 122,
  tree: 88,
  canopy: 86,
  fern: 46,
  shrub: 38,
  flower: 34,
  moss: 26,
  log: 30,
  water: 30,
  dune: 72,
  rock: 64,
  ice: 50,
  glacier: 88,
  mountain: 138,
  cloud: 108,
  coral: 52,
  animal: 48,
  bird: 42,
  marine: 42,
  insect: 24,
  microbe: 34,
  soil: 34,
  oasis: 98,
};

type ScenePalette = WorldVisualEnvironment["palette"];

function Sprite({
  visual,
  palette,
  label,
  kind,
}: {
  visual: WorldObjectVisual;
  palette: ScenePalette;
  label: string;
  kind: string;
}) {
  const text = `${label} ${kind}`.toLowerCase();
  switch (visual) {
    case "emergent-tree":
      return (
        <g>
          <path d="M-4 0 C-3 -30 -5 -60 -3 -94 L3 -94 C5 -62 3 -30 4 0 Z" fill={palette.strata} />
          <path d="M0 -42 L-26 -60 M0 -54 L26 -70" stroke={palette.strata} strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="-24" cy="-78" rx="28" ry="20" fill={palette.terrainDark} />
          <ellipse cx="22" cy="-86" rx="32" ry="22" fill={palette.terrain} />
          <ellipse cx="-2" cy="-104" rx="35" ry="25" fill={palette.terrain} />
          <ellipse cx="-8" cy="-111" rx="19" ry="13" fill={palette.accent} opacity="0.35" />
        </g>
      );
    case "tree": {
      if (text.includes("joshua")) {
        return (
          <g>
            <path d="M-4 0 C-2 -22 -3 -40 -1 -58 L4 -58 C4 -38 5 -20 5 0 Z" fill={palette.strata} />
            <path d="M1 -44 C-8 -48 -14 -56 -18 -68 M2 -50 C10 -54 16 -62 20 -74 M1 -36 C-10 -34 -16 -36 -22 -42" stroke={palette.strata} strokeWidth="4" strokeLinecap="round" fill="none" />
            <g fill={palette.terrainDark}>
              <ellipse cx="-22" cy="-70" rx="11" ry="6" transform="rotate(-38 -22 -70)" />
              <ellipse cx="24" cy="-76" rx="11" ry="6" transform="rotate(38 24 -76)" />
              <ellipse cx="-25" cy="-44" rx="9" ry="5" transform="rotate(-18 -25 -44)" />
              <circle cx="2" cy="-64" r="8" />
            </g>
            <g stroke={palette.accent} strokeWidth="1.2" opacity="0.8">
              <path d="M-27 -74 l-5 -4 M-22 -76 l-2 -6 M28 -80 l5 -4 M24 -81 l2 -6" />
            </g>
          </g>
        );
      }
      if (text.includes("palm")) {
        return (
          <g>
            <path d="M-3 0 C-1 -24 -4 -48 -1 -64 L3 -64 C5 -46 2 -24 4 0 Z" fill={palette.strata} />
            <g fill="none" stroke={palette.terrainDark} strokeWidth="4" strokeLinecap="round">
              <path d="M0 -64 Q-24 -76 -40 -58" />
              <path d="M0 -64 Q-20 -88 -36 -82" />
              <path d="M0 -64 Q0 -92 6 -96" />
              <path d="M0 -64 Q22 -88 40 -78" />
              <path d="M0 -64 Q26 -72 42 -54" />
              <path d="M0 -64 Q8 -50 24 -42" />
            </g>
            <g fill={palette.terrain} opacity="0.7">
              <ellipse cx="-24" cy="-68" rx="13" ry="5" transform="rotate(18 -24 -68)" />
              <ellipse cx="24" cy="-68" rx="13" ry="5" transform="rotate(-18 24 -68)" />
              <ellipse cx="0" cy="-82" rx="5" ry="13" />
            </g>
          </g>
        );
      }
      if (text.includes("spruce") || text.includes("pine") || text.includes("cedar") || text.includes("fir") || text.includes("hemlock")) {
        return (
          <g>
            <rect x="-3" y="-30" width="6" height="30" fill={palette.strata} />
            <path d="M0 -90 L-26 -42 L-14 -44 L-32 -12 L-8 -16 L-22 2 L22 2 L8 -16 L32 -12 L14 -44 L26 -42 Z" fill={palette.terrainDark} />
            <path d="M0 -88 L-14 -52 L-2 -56 L-16 -24 L0 -30 L-10 0 L2 0 Z" fill={palette.terrain} opacity="0.75" />
            <path d="M0 -90 L-8 -72 L2 -76 L-5 -56 L4 -60 L-2 -34 L6 -38 L2 0" fill="none" stroke={palette.accent} strokeWidth="2" opacity="0.35" />
          </g>
        );
      }
      return (
        <g>
          <path d="M-4 0 C-3 -20 -4 -38 -2 -56 L3 -56 C4 -38 3 -20 4 0 Z" fill={palette.strata} />
          <path d="M0 -32 L-17 -46 M0 -40 L17 -52" stroke={palette.strata} strokeWidth="2.5" strokeLinecap="round" />
          <ellipse cx="-18" cy="-54" rx="24" ry="18" fill={palette.terrainDark} />
          <ellipse cx="17" cy="-60" rx="26" ry="19" fill={palette.terrain} />
          <ellipse cx="0" cy="-72" rx="24" ry="18" fill={palette.terrain} />
          <ellipse cx="-5" cy="-77" rx="12" ry="8" fill={palette.accent} opacity="0.32" />
        </g>
      );
    }
    case "canopy":
      return (
        <g>
          <rect x="-30" y="-26" width="5" height="28" fill={palette.strata} opacity="0.8" />
          <rect x="16" y="-24" width="5" height="26" fill={palette.strata} opacity="0.8" />
          <ellipse cx="-34" cy="-42" rx="28" ry="20" fill={palette.terrainDark} />
          <ellipse cx="0" cy="-56" rx="34" ry="24" fill={palette.terrain} />
          <ellipse cx="34" cy="-44" rx="28" ry="20" fill={palette.terrainDark} />
          <ellipse cx="10" cy="-62" rx="20" ry="14" fill={palette.accent} opacity="0.28" />
          <ellipse cx="-18" cy="-64" rx="16" ry="10" fill={palette.terrain} opacity="0.9" />
        </g>
      );
    case "fern":
      return (
        <g fill="none" strokeLinecap="round">
          <g stroke={palette.terrainDark} strokeWidth="3">
            <path d="M0 0 Q-10 -22 -38 -28" />
            <path d="M0 0 Q-8 -28 -28 -42" />
            <path d="M0 0 Q-2 -32 2 -48" />
            <path d="M0 0 Q10 -28 28 -42" />
            <path d="M0 0 Q14 -20 40 -26" />
            <path d="M0 0 Q-18 -12 -42 -12" />
            <path d="M0 0 Q20 -10 42 -8" />
          </g>
          <g stroke={palette.accent} strokeWidth="1.4" opacity="0.55">
            <path d="M-4 -8 Q-18 -24 -36 -27 M-3 -10 Q-11 -30 -27 -40 M0 -10 Q0 -32 2 -46 M4 -10 Q12 -32 27 -40 M6 -8 Q20 -20 38 -25" />
          </g>
        </g>
      );
    case "shrub":
      return (
        <g>
          <ellipse cx="-16" cy="-14" rx="18" ry="14" fill={palette.terrainDark} />
          <ellipse cx="14" cy="-13" rx="19" ry="14" fill={palette.terrainDark} />
          <ellipse cx="0" cy="-22" rx="18" ry="16" fill={palette.terrain} />
          <ellipse cx="-6" cy="-27" rx="8" ry="6" fill={palette.accent} opacity="0.35" />
          <g fill={palette.accent}>
            <circle cx="-19" cy="-18" r="2" />
            <circle cx="12" cy="-24" r="2" />
            <circle cx="21" cy="-13" r="1.8" />
          </g>
        </g>
      );
    case "flower":
      return (
        <g>
          <g stroke={palette.terrainDark} strokeWidth="2.4" strokeLinecap="round" fill="none">
            <path d="M-12 0 Q-14 -10 -10 -22" />
            <path d="M0 0 Q2 -14 0 -30" />
            <path d="M13 0 Q18 -10 14 -20" />
          </g>
          <g fill={palette.terrain}>
            <ellipse cx="-14" cy="-10" rx="7" ry="3.5" transform="rotate(-25 -14 -10)" />
            <ellipse cx="9" cy="-9" rx="7" ry="3.5" transform="rotate(28 9 -9)" />
            <ellipse cx="-8" cy="-15" rx="6" ry="3" transform="rotate(20 -8 -15)" />
          </g>
          {[
            { x: -10, y: -24, r: 6 },
            { x: 0, y: -32, r: 7 },
            { x: 14, y: -22, r: 5.5 },
          ].map((flower, index) => (
            <g key={index} transform={`translate(${flower.x} ${flower.y})`}>
              {[0, 60, 120, 180, 240, 300].map((angle) => (
                <ellipse key={angle} cx="0" cy={-flower.r * 0.65} rx={flower.r * 0.42} ry={flower.r * 0.7} fill={palette.accent} transform={`rotate(${angle})`} />
              ))}
              <circle r={flower.r * 0.32} fill={palette.strata} />
            </g>
          ))}
        </g>
      );
    case "moss":
      return (
        <g>
          <path d="M-42 4 Q-38 -12 -22 -10 Q-14 -24 0 -16 Q14 -27 24 -12 Q40 -14 43 4 Z" fill={palette.terrain} />
          <path d="M-30 2 Q-24 -10 -12 -8 Q-4 -16 6 -9 Q18 -15 26 -4" fill="none" stroke={palette.terrainDark} strokeWidth="4" opacity="0.65" strokeLinecap="round" />
          <g fill={palette.accent} opacity="0.55">
            <circle cx="-20" cy="-8" r="2" />
            <circle cx="-2" cy="-12" r="2.2" />
            <circle cx="17" cy="-8" r="2" />
            <circle cx="30" cy="-2" r="1.6" />
          </g>
        </g>
      );
    case "log":
      return (
        <g>
          <path d="M-38 0 C-36 -14 -10 -17 18 -15 C32 -14 40 -8 39 1 C20 8 -20 9 -38 0 Z" fill={palette.strata} />
          <ellipse cx="39" cy="-7" rx="7" ry="8" fill={palette.accent} opacity="0.45" />
          <path d="M-26 -9 Q-8 -16 12 -12 Q24 -10 31 -8" fill="none" stroke={palette.terrainDark} strokeWidth="3" opacity="0.7" strokeLinecap="round" />
          <path d="M-18 -10 Q-16 -20 -8 -22 M2 -12 Q4 -22 12 -22" fill="none" stroke={palette.terrain} strokeWidth="3" strokeLinecap="round" />
          <g fill={palette.terrain} opacity="0.8">
            <circle cx="-8" cy="-20" r="4" />
            <circle cx="12" cy="-21" r="4.5" />
          </g>
        </g>
      );
    case "water":
      return (
        <g>
          <path d="M-48 -4 C-36 -20 -12 -16 10 -18 C34 -20 54 -10 50 4 C42 18 12 18 -12 16 C-34 15 -52 10 -48 -4 Z" fill={palette.water ?? palette.terrainDark} />
          <path d="M-38 -4 C-24 -12 -4 -10 10 -12 C28 -14 42 -8 40 0 C32 9 10 9 -10 8 C-26 7 -40 4 -38 -4 Z" fill={palette.skyTop} opacity="0.28" />
          <g fill="none" stroke={palette.skyTop} strokeWidth="1.6" opacity="0.55" strokeLinecap="round">
            <path d="M-28 0 Q-18 -5 -8 0" />
            <path d="M2 4 Q12 -1 22 4" />
            <path d="M-12 -8 Q-2 -12 8 -8" />
          </g>
        </g>
      );
    case "dune":
      return (
        <g>
          <path d="M-56 8 Q-30 -6 4 -48 Q-8 -16 -2 8 Z" fill={palette.terrainDark} opacity="0.55" />
          <path d="M-52 8 Q-20 -8 8 -50 Q28 -26 58 8 Q8 17 -52 8 Z" fill={palette.terrain} />
          <path d="M8 -50 Q16 -26 30 -8 Q42 -1 58 8 Q30 4 14 -6 Q8 -24 8 -50 Z" fill={palette.accent} opacity="0.35" />
          <path d="M8 -50 Q-8 -22 -18 -3" fill="none" stroke={palette.skyTop} strokeWidth="1.8" opacity="0.5" />
        </g>
      );
    case "rock":
      return (
        <g>
          <path d="M-48 6 L-34 -28 L-10 -46 L18 -38 L44 -12 L50 6 Z" fill={palette.terrainDark} />
          <path d="M-34 -28 L-10 -46 L-2 -18 L-20 4 L-48 6 Z" fill={palette.terrain} opacity="0.85" />
          <path d="M-10 -46 L18 -38 L26 -16 L-2 -18 Z" fill={palette.strata} opacity="0.8" />
          <path d="M18 -38 L44 -12 L50 6 L26 -16 Z" fill={palette.terrainDark} opacity="0.9" />
          <path d="M-20 4 L-2 -18 L26 -16 L34 6 Z" fill={palette.accent} opacity="0.22" />
        </g>
      );
    case "ice":
      return (
        <g>
          <path d="M-48 6 L-34 -22 L-12 -32 L18 -24 L46 -4 L48 8 Z" fill={palette.terrain} />
          <path d="M-34 -22 L-12 -32 L-4 -8 L-24 6 L-48 6 Z" fill={palette.accent} opacity="0.95" />
          <path d="M-12 -32 L18 -24 L26 -4 L-4 -8 Z" fill={palette.skyTop} opacity="0.85" />
          <path d="M18 -24 L46 -4 L48 8 L26 -4 Z" fill={palette.terrainDark} opacity="0.55" />
          <path d="M-18 -16 L-10 -22 M6 -16 L14 -20 M22 -8 L32 -8" stroke={palette.water ?? palette.terrainDark} strokeWidth="1.5" opacity="0.55" />
        </g>
      );
    case "glacier":
      return (
        <g>
          <path d="M-56 8 L-30 -58 L-2 -72 L26 -44 L56 6 Q4 18 -56 8 Z" fill={palette.terrainDark} opacity="0.4" />
          <path d="M-52 4 Q-34 -28 -22 -52 L-4 -68 L22 -48 L50 4 Q4 14 -52 4 Z" fill={palette.accent} />
          <path d="M-22 -52 L-4 -68 L10 -42 L-8 -24 L-34 -18 Z" fill={palette.skyTop} opacity="0.72" />
          <g fill="none" stroke={palette.water ?? palette.terrainDark} strokeWidth="2" opacity="0.55" strokeLinecap="round">
            <path d="M-18 -44 Q0 -24 8 4" />
            <path d="M2 -46 Q16 -26 28 2" />
            <path d="M-34 -20 Q-16 -8 -8 6" />
          </g>
          <path d="M-52 4 Q4 14 50 4" fill="none" stroke={palette.skyTop} strokeWidth="2" opacity="0.7" />
        </g>
      );
    case "mountain":
      return (
        <g>
          <path d="M-62 8 L-14 -112 L10 -62 L26 -82 L66 8 Z" fill={palette.terrainDark} opacity="0.75" />
          <path d="M-62 8 L-14 -112 L6 -52 L-20 8 Z" fill={palette.strata} />
          <path d="M-14 -112 L-4 -88 L-14 -78 L-24 -92 Z" fill={palette.accent} opacity="0.95" />
          <path d="M26 -82 L36 -58 L26 -50 L16 -62 Z" fill={palette.accent} opacity="0.85" />
          <path d="M6 -52 L26 -82 L66 8 L20 8 Z" fill={palette.terrain} opacity="0.5" />
          <path d="M-42 -10 L-24 -54 M14 -24 L24 -10" stroke={palette.skyTop} strokeWidth="1.5" opacity="0.4" fill="none" />
        </g>
      );
    case "cloud":
      return (
        <g opacity="0.86">
          <ellipse cx="-38" cy="-58" rx="34" ry="20" fill="#ffffff" opacity="0.72" />
          <ellipse cx="0" cy="-72" rx="42" ry="25" fill="#ffffff" opacity="0.82" />
          <ellipse cx="40" cy="-56" rx="34" ry="20" fill="#ffffff" opacity="0.7" />
          <ellipse cx="-8" cy="-46" rx="32" ry="17" fill="#ffffff" opacity="0.62" />
          <g fill="none" stroke={palette.skyTop} strokeWidth="2" strokeLinecap="round" opacity="0.55">
            <path d="M-48 -24 Q-10 -30 34 -22" />
            <path d="M-30 -12 Q8 -18 46 -10" />
          </g>
        </g>
      );
    case "coral":
      return (
        <g>
          <ellipse cx="0" cy="2" rx="32" ry="9" fill={palette.terrainDark} opacity="0.55" />
          <g fill="none" strokeLinecap="round">
            <path d="M-16 0 Q-20 -24 -28 -34 M-20 -18 Q-8 -24 -4 -40 M-8 0 Q-4 -18 8 -24" stroke={palette.accent} strokeWidth="5" />
            <path d="M10 2 Q12 -16 24 -26 M16 -10 Q28 -12 34 -22 M22 -24 Q20 -34 28 -40" stroke={palette.terrain} strokeWidth="5" opacity="0.9" />
            <path d="M-4 0 Q2 -28 0 -44" stroke={palette.accent} strokeWidth="4" opacity="0.8" />
          </g>
          <g fill={palette.skyTop} opacity="0.8">
            <circle cx="-28" cy="-35" r="2.4" />
            <circle cx="-4" cy="-41" r="2.2" />
            <circle cx="8" cy="-25" r="2" />
            <circle cx="28" cy="-41" r="2.3" />
            <circle cx="35" cy="-23" r="2" />
          </g>
        </g>
      );
    case "animal": {
      if (text.includes("orang") || text.includes("gorilla") || text.includes("monkey")) {
        return (
          <g>
            <ellipse cx="0" cy="-10" rx="20" ry="17" fill={palette.strata} />
            <circle cx="4" cy="-34" r="12" fill={palette.strata} />
            <ellipse cx="4" cy="-30" rx="7" ry="8" fill={palette.terrain} opacity="0.65" />
            <path d="M-14 -2 Q-24 2 -24 10 M14 -2 Q24 2 24 10" stroke={palette.strata} strokeWidth="5" strokeLinecap="round" fill="none" />
            <circle cx="4" cy="-36" r="1.4" fill={palette.accent} />
          </g>
        );
      }
      return (
        <g>
          <path d="M-24 2 L-22 -18 L-18 -22" stroke={palette.strata} strokeWidth="5" strokeLinecap="round" fill="none" />
          <path d="M20 2 L18 -18 L14 -22" stroke={palette.strata} strokeWidth="5" strokeLinecap="round" fill="none" />
          <ellipse cx="-2" cy="-26" rx="28" ry="15" fill={palette.strata} />
          <rect x="-20" y="-18" width="7" height="22" rx="3" fill={palette.strata} />
          <rect x="8" y="-18" width="7" height="22" rx="3" fill={palette.strata} />
          <path d="M-28 -28 Q-40 -30 -42 -21" stroke={palette.strata} strokeWidth="4" strokeLinecap="round" fill="none" />
          <path d="M22 -30 Q28 -38 34 -42" stroke={palette.strata} strokeWidth="4" strokeLinecap="round" fill="none" />
          <ellipse cx="36" cy="-44" rx="12" ry="9" fill={palette.terrainDark} />
          <path d="M44 -46 L52 -42 L44 -40 Z" fill={palette.terrainDark} />
          <path d="M30 -52 L34 -60 L38 -52 Z" fill={palette.strata} />
          <circle cx="40" cy="-46" r="1.6" fill={palette.accent} />
          {text.includes("elk") || text.includes("deer") || text.includes("caribou") || text.includes("reindeer") ? (
            <g stroke={palette.accent} strokeWidth="2" strokeLinecap="round" fill="none">
              <path d="M32 -52 L26 -64 M28 -58 L22 -60 M30 -54 L36 -64 M34 -58 L40 -60" />
              <path d="M42 -52 L48 -64 M45 -58 L52 -60 M44 -54 L38 -66" />
            </g>
          ) : null}
          {text.includes("camel") ? (
            <path d="M-22 -36 Q-2 -62 18 -36 Z" fill={palette.terrainDark} />
          ) : null}
        </g>
      );
    }
    case "bird": {
      if (text.includes("penguin")) {
        return (
          <g>
            <ellipse cx="0" cy="-22" rx="13" ry="23" fill="#1d2a31" />
            <ellipse cx="2" cy="-18" rx="8" ry="17" fill="#f7faf7" />
            <circle cx="2" cy="-43" r="9" fill="#1d2a31" />
            <path d="M2 -43 Q-1 -39 2 -35 Q5 -39 2 -43 Z" fill="#f7faf7" />
            <path d="M10 -42 L19 -39 L10 -37 Z" fill={palette.accent} />
            <path d="M-11 -20 Q-22 -14 -13 -6" stroke="#1d2a31" strokeWidth="5" strokeLinecap="round" fill="none" />
            <path d="M4 0 L-3 -4 M8 0 L13 -4" stroke={palette.accent} strokeWidth="2.5" strokeLinecap="round" />
          </g>
        );
      }
      return (
        <g>
          <path d="M-8 0 L-5 -10 M4 0 L1 -10" stroke={palette.strata} strokeWidth="2" strokeLinecap="round" />
          <path d="M-26 -22 Q-42 -20 -42 -8 Q-26 -12 -14 -17 Z" fill={palette.terrainDark} />
          <ellipse cx="0" cy="-24" rx="20" ry="14" fill={palette.strata} />
          <circle cx="18" cy="-34" r="10" fill={palette.terrainDark} />
          <path d="M27 -34 L38 -31 L27 -29 Z" fill={palette.accent} />
          <circle cx="21" cy="-36" r="1.5" fill={palette.accent} />
          <path d="M-10 -24 Q4 -36 16 -26 Q6 -14 -10 -24 Z" fill={palette.terrain} opacity="0.75" />
          {text.includes("cassowary") ? <path d="M16 -44 Q20 -56 26 -44 Z" fill={palette.accent} /> : null}
        </g>
      );
    }
    case "marine": {
      if (text.includes("turtle")) {
        return (
          <g>
            <ellipse cx="0" cy="-16" rx="26" ry="15" fill={palette.terrainDark} />
            <ellipse cx="0" cy="-16" rx="17" ry="9" fill={palette.terrain} opacity="0.8" />
            <path d="M24 -18 Q34 -24 38 -18 Q32 -12 24 -14 Z" fill={palette.terrain} />
            <circle cx="36" cy="-19" r="1.3" fill={palette.accent} />
            <path d="M-18 -22 Q-32 -34 -22 -38 Q-12 -30 -12 -22 M-2 -26 Q6 -38 16 -34 Q12 -24 4 -22 M-16 -8 Q-30 -2 -22 4 Q-12 2 -8 -6 M6 -8 Q20 -2 12 4 Q2 2 -2 -6" fill={palette.terrainDark} />
          </g>
        );
      }
      if (text.includes("fish") || text.includes("wrasse") || text.includes("clown")) {
        return (
          <g>
            <path d="M-24 -18 L-40 -30 L-38 -8 Z" fill={palette.terrainDark} />
            <ellipse cx="0" cy="-18" rx="28" ry="14" fill={palette.accent} />
            <path d="M-10 -28 Q0 -36 12 -27 Q2 -20 -10 -28 Z" fill={palette.terrainDark} opacity="0.7" />
            <path d="M-16 -10 Q0 -2 18 -10 Q4 -6 -16 -10 Z" fill={palette.terrainDark} opacity="0.5" />
            <circle cx="18" cy="-21" r="2" fill="#102018" />
            <path d="M22 -16 L30 -18" stroke={palette.terrainDark} strokeWidth="1.4" strokeLinecap="round" />
          </g>
        );
      }
      return (
        <g>
          <path d="M-40 -16 Q-52 -22 -50 -10 Q-44 -6 -36 -10 Z" fill={palette.terrainDark} />
          <path d="M-34 -18 Q-10 -34 22 -24 Q38 -20 44 -14 Q30 -6 4 -6 Q-18 -8 -34 -18 Z" fill={palette.strata} />
          <path d="M-2 -10 Q8 -2 20 -8 Q10 -4 -2 -10 Z" fill={palette.terrainDark} />
          <circle cx="30" cy="-16" r="1.7" fill={palette.accent} />
          {text.includes("narwhal") ? <path d="M44 -14 L72 -22" stroke={palette.accent} strokeWidth="3" strokeLinecap="round" /> : null}
        </g>
      );
    }
    case "insect":
      return (
        <g>
          <g stroke={palette.strata} strokeWidth="1.5" strokeLinecap="round">
            <path d="M-12 -4 L-20 0 M-8 2 L-16 8 M8 -4 L18 0 M6 2 L14 8" />
            <path d="M-10 -10 Q-18 -18 -22 -16 M10 -10 Q18 -18 22 -16" fill="none" />
          </g>
          <ellipse cx="0" cy="-4" rx="14" ry="9" fill={palette.terrainDark} />
          <ellipse cx="0" cy="-5" rx="9" ry="5" fill={palette.accent} opacity="0.55" />
          <path d="M0 -13 L0 5" stroke={palette.strata} strokeWidth="1.2" />
        </g>
      );
    case "microbe":
      return (
        <g>
          <circle cx="0" cy="-12" r="26" fill="none" stroke={palette.terrainDark} strokeWidth="1.5" strokeDasharray="3 4" opacity="0.65" />
          {[
            [-12, -18, 6, palette.terrainDark],
            [2, -24, 4.5, palette.accent],
            [12, -12, 5.5, palette.terrain],
            [-4, -4, 4, palette.terrain],
            [8, -2, 3, palette.accent],
          ].map(([cx, cy, r, fill], index) => (
            <circle key={index} cx={cx as number} cy={cy as number} r={r as number} fill={fill as string} opacity="0.9" />
          ))}
          <path d="M-18 -8 Q-8 -14 2 -8 Q10 -14 18 -6" fill="none" stroke={palette.accent} strokeWidth="2.5" strokeLinecap="round" />
          <path d="M-8 -30 Q-4 -36 0 -30 Q4 -36 8 -30" fill="none" stroke={palette.terrainDark} strokeWidth="2" strokeLinecap="round" />
        </g>
      );
    case "soil":
      return (
        <g>
          <path d="M-48 4 L-38 -12 L0 -18 L38 -12 L48 4 L0 12 Z" fill={palette.strata} />
          <path d="M-38 -12 L0 -18 L38 -12 L0 -4 Z" fill={palette.terrainDark} opacity="0.85" />
          <g fill="none" stroke={palette.accent} strokeWidth="1.4" opacity="0.7">
            <path d="M0 -16 L0 4 M-20 -12 L-26 2 M20 -12 L26 2 M-10 -8 L-6 2 M10 -8 L6 2" />
          </g>
          <g fill={palette.terrain}>
            <path d="M-28 -12 l-2 -8 l4 -3 l-1 11 Z" />
            <path d="M-16 -14 l1 -7 l3 1 l-1 7 Z" />
            <path d="M12 -14 l2 -9 l4 2 l-3 7 Z" />
          </g>
        </g>
      );
    case "oasis":
      return (
        <g>
          <ellipse cx="0" cy="1" rx="46" ry="12" fill={palette.water ?? palette.terrainDark} opacity="0.9" />
          <ellipse cx="-4" cy="-1" rx="26" ry="5" fill={palette.skyTop} opacity="0.3" />
          <g>
            <path d="M-24 0 C-22 -24 -26 -46 -23 -64 L-19 -64 C-18 -44 -18 -22 -18 0 Z" fill={palette.strata} />
            <g fill="none" stroke={palette.terrainDark} strokeWidth="3.5" strokeLinecap="round">
              <path d="M-21 -64 Q-38 -76 -48 -62" />
              <path d="M-21 -64 Q-36 -88 -46 -82" />
              <path d="M-21 -64 Q-18 -90 -12 -94" />
              <path d="M-21 -64 Q-2 -84 10 -76" />
              <path d="M-21 -64 Q0 -66 12 -52" />
            </g>
          </g>
          <g transform="translate(22 0) scale(0.82)">
            <path d="M-8 0 C-6 -22 -10 -42 -7 -58 L-3 -58 C-2 -40 -2 -20 -2 0 Z" fill={palette.strata} />
            <g fill="none" stroke={palette.terrainDark} strokeWidth="3.5" strokeLinecap="round">
              <path d="M-5 -58 Q-22 -70 -32 -56" />
              <path d="M-5 -58 Q-20 -82 -30 -76" />
              <path d="M-5 -58 Q-2 -84 4 -88" />
              <path d="M-5 -58 Q14 -78 26 -70" />
              <path d="M-5 -58 Q16 -60 28 -46" />
            </g>
          </g>
        </g>
      );
    default:
      return <circle r="16" cy="-12" fill={palette.terrainDark} />;
  }
}

function SceneBackdrop({ scene, palette }: { scene: WorldVisualEnvironment["scene"]; palette: ScenePalette }) {
  const isCold = scene === "arctic" || scene === "antarctic";
  const isMisty = scene === "cloud-forest" || scene === "rainforest" || scene === "wetland" || scene === "mangrove";
  return (
    <g aria-hidden="true">
      <circle cx="596" cy="74" r="34" fill={palette.accent} opacity={isCold ? 0.28 : 0.38} />
      {scene === "reef" ? (
        <g fill="none" stroke={palette.water ?? palette.skyBottom} strokeWidth="2" opacity="0.28">
          <path d="M0 82 Q80 62 160 82 T320 82 T480 82 T640 82 T720 82" />
          <path d="M0 108 Q90 90 180 108 T360 108 T540 108 T720 108" />
        </g>
      ) : (
        <g fill={palette.terrainDark} opacity="0.16">
          <path d="M0 250 L70 196 L128 226 L196 172 L258 220 L330 190 L410 238 L480 204 L552 232 L624 188 L720 236 L720 360 L0 360 Z" />
        </g>
      )}
      {isCold ? (
        <g fill="#ffffff" opacity="0.75">
          {[
            [70, 60], [138, 104], [226, 48], [300, 78], [390, 40], [468, 94], [540, 52], [670, 110], [650, 44], [40, 130],
          ].map(([cx, cy], index) => (
            <circle key={index} cx={cx} cy={cy} r={index % 2 === 0 ? 2.2 : 1.6} />
          ))}
        </g>
      ) : null}
      {isMisty ? (
        <g fill="#ffffff" opacity="0.2">
          <ellipse cx="142" cy="144" rx="112" ry="18" />
          <ellipse cx="540" cy="122" rx="138" ry="20" />
          <ellipse cx="360" cy="64" rx="150" ry="16" />
        </g>
      ) : null}
    </g>
  );
}

export function RegionScene({
  regionSlug,
  regionName,
  environment,
  species,
}: {
  regionSlug: string;
  regionName: string;
  environment: WorldVisualEnvironment;
  species: WorldSpecies[];
}) {
  const rawId = useId();
  const safeId = rawId.replace(/[^a-zA-Z0-9_-]/g, "");
  const skyId = `world-sky-${safeId}`;
  const palette = environment.palette;
  const [selectedId, setSelectedId] = useState<string | null>(environment.objects[0]?.id ?? null);
  const journal = useWorldJournal();

  const sortedObjects = useMemo(
    () => [...environment.objects].sort((a, b) => a.grid.x + a.grid.y - (b.grid.x + b.grid.y)),
    [environment.objects],
  );
  const selectedObject = environment.objects.find((object) => object.id === selectedId) ?? environment.objects[0] ?? null;

  const speciesById = useMemo(() => new Map(species.map((entry) => [entry.id, entry])), [species]);
  const selectedSpecies = selectedObject?.speciesId ? speciesById.get(selectedObject.speciesId) : undefined;
  const selectedNoteKey = selectedObject ? fieldNoteKey(regionSlug, selectedObject.id) : null;
  const selectedSpeciesKey =
    selectedObject?.speciesId ? speciesDiscoveryKey(regionSlug, selectedObject.speciesId) : null;
  const selectedNoteCollected = selectedNoteKey ? journal.state.collectedNotes.includes(selectedNoteKey) : false;
  const selectedSpeciesDiscovered = selectedSpeciesKey
    ? journal.state.discoveredSpecies.includes(selectedSpeciesKey)
    : false;

  const selectObject = (objectId: string) => {
    setSelectedId(objectId);
    const object = environment.objects.find((item) => item.id === objectId);
    if (!object) return;
    journal.collectNote(fieldNoteKey(regionSlug, object.id));
    if (object.speciesId) journal.discoverSpecies(speciesDiscoveryKey(regionSlug, object.speciesId));
  };

  const onObjectKeyDown = (event: KeyboardEvent<SVGGElement>, objectId: string) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      selectObject(objectId);
    }
  };

  const cornerA = isoPoint(0, 0);
  const cornerB = isoPoint(8, 0);
  const cornerC = isoPoint(8, 8);
  const cornerD = isoPoint(0, 8);
  const topFill = environment.scene === "reef" ? palette.water ?? palette.terrain : palette.terrain;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] lg:items-start">
      <figure className="overflow-hidden rounded-xl border border-line bg-surface shadow-[var(--shadow-soft)]">
        <div className="relative bg-sunken">
          <svg
            viewBox="0 0 720 430"
            className="block h-auto w-full"
            role="group"
            aria-label={`Interactive isometric diorama of ${regionName}. Select a scene object to read its field note and record it in your journal.`}
          >
            <defs>
              <linearGradient id={skyId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={palette.skyTop} />
                <stop offset="100%" stopColor={palette.skyBottom} />
              </linearGradient>
            </defs>
            <rect width="720" height="430" fill={`url(#${skyId})`} />
            <SceneBackdrop scene={environment.scene} palette={palette} />

            <ellipse cx="360" cy="386" rx="282" ry="22" fill="#102018" opacity="0.14" />

            <g>
              <path
                d={`M${cornerD.x} ${cornerD.y} L${cornerC.x} ${cornerC.y} L${cornerC.x} ${cornerC.y + DEPTH} L${cornerD.x} ${cornerD.y + DEPTH} Z`}
                fill={palette.terrainDark}
              />
              <path
                d={`M${cornerC.x} ${cornerC.y} L${cornerB.x} ${cornerB.y} L${cornerB.x} ${cornerB.y + DEPTH} L${cornerC.x} ${cornerC.y + DEPTH} Z`}
                fill={palette.strata}
              />
              <path
                d={`M${cornerD.x} ${cornerD.y + 14} L${cornerC.x} ${cornerC.y + 14} L${cornerC.x} ${cornerC.y + 22} L${cornerD.x} ${cornerD.y + 22} Z`}
                fill={palette.water ?? palette.accent}
                opacity="0.28"
              />
              <path
                d={`M${cornerC.x} ${cornerC.y + 10} L${cornerB.x} ${cornerB.y + 10} L${cornerB.x} ${cornerB.y + 18} L${cornerC.x} ${cornerC.y + 18} Z`}
                fill={palette.water ?? palette.accent}
                opacity="0.2"
              />
              <path
                d={`M${cornerA.x} ${cornerA.y} L${cornerB.x} ${cornerB.y} L${cornerC.x} ${cornerC.y} L${cornerD.x} ${cornerD.y} Z`}
                fill={topFill}
              />
              <path
                d={`M${cornerA.x} ${cornerA.y} L${cornerD.x} ${cornerD.y} L${cornerC.x} ${cornerC.y} L${cornerC.x} ${cornerC.y + 1.5} L${cornerD.x} ${cornerD.y + 1.5} L${cornerA.x} ${cornerA.y + 1.5} Z`}
                fill={palette.terrainDark}
                opacity="0.35"
              />
            </g>

            <g stroke={palette.terrainDark} strokeWidth="1" opacity="0.28">
              {Array.from({ length: 9 }).map((_, index) => {
                const start = isoPoint(index, 0);
                const end = isoPoint(index, 8);
                const crossStart = isoPoint(0, index);
                const crossEnd = isoPoint(8, index);
                return (
                  <g key={index}>
                    <line x1={start.x} y1={start.y} x2={end.x} y2={end.y} />
                    <line x1={crossStart.x} y1={crossStart.y} x2={crossEnd.x} y2={crossEnd.y} />
                  </g>
                );
              })}
            </g>

            {sortedObjects.map((object) => {
              const point = isoPoint(object.grid.x, object.grid.y);
              const selected = object.id === selectedId;
              const scale = object.scale ?? 1;
              const hitHeight = HIT_HEIGHT[object.visual] ?? 60;
              const noteCollected = journal.state.collectedNotes.includes(fieldNoteKey(regionSlug, object.id));
              return (
                <g
                  key={object.id}
                  transform={`translate(${point.x} ${point.y})`}
                  className="cursor-pointer outline-none"
                  role="button"
                  tabIndex={0}
                  aria-label={`${object.label}, ${object.kind}${noteCollected ? ", field note collected" : ""}`}
                  aria-pressed={selected}
                  onClick={() => selectObject(object.id)}
                  onKeyDown={(event) => onObjectKeyDown(event, object.id)}
                >
                  <title>{`${object.label} — ${object.kind}`}</title>
                  <ellipse
                    cx="0"
                    cy="1"
                    rx={Math.max(22, 24 * scale)}
                    ry={Math.max(8, 9 * scale)}
                    fill={palette.terrainDark}
                    opacity={selected ? 0.35 : 0.18}
                  />
                  <ellipse
                    cx="0"
                    cy="3"
                    rx="34"
                    ry="14"
                    fill="none"
                    stroke={palette.accent}
                    strokeWidth="2.2"
                    strokeDasharray="5 4"
                    opacity={selected ? 1 : 0}
                    className="transition-opacity"
                  />
                  <rect
                    x="-34"
                    y={-hitHeight}
                    width="68"
                    height={hitHeight + 20}
                    fill="transparent"
                    className="outline-none focus-visible:stroke-[var(--ink)] focus-visible:stroke-2"
                  />
                  <g transform={`scale(${scale})`} className="transition-transform">
                    <Sprite visual={object.visual} palette={palette} label={object.label} kind={object.kind} />
                  </g>
                  {noteCollected ? (
                    <g transform={`translate(26 ${-hitHeight + 12})`} aria-hidden="true">
                      <circle r="6.5" fill={palette.accent} stroke={palette.terrainDark} strokeWidth="1.5" />
                      <path d="M-3 0 L-0.5 2.6 L3.5 -2.4" fill="none" stroke={palette.terrainDark} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                    </g>
                  ) : null}
                </g>
              );
            })}
          </svg>
        </div>
        <figcaption className="border-t border-line px-4 py-3 text-xs leading-relaxed text-muted sm:px-5">
          <span className="font-mono text-[0.625rem] uppercase tracking-[0.12em] text-ink">Isometric field sketch</span>
          <span className="mx-2 text-line">/</span>
          {environment.caption}
        </figcaption>
      </figure>

      <div className="space-y-4">
        <section className="card-lab p-5" aria-live="polite" aria-label="Selected scene object">
          {selectedObject ? (
            <>
              <div className="flex flex-wrap items-center gap-2">
                {selectedObject.layer ? <Badge tone="forest">{selectedObject.layer}</Badge> : null}
                <Badge tone="neutral">{selectedObject.kind}</Badge>
                {selectedNoteCollected ? <Badge tone="moss">Note saved</Badge> : null}
              </div>
              <h3 className="mt-3 text-2xl leading-tight">{selectedObject.label}</h3>
              <p className="mt-3 text-sm leading-relaxed text-ink/85">{selectedObject.detail}</p>

              {selectedSpecies ? (
                <div className="mt-4 rounded-lg border border-line bg-page px-3.5 py-3">
                  <p className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-muted">
                    Linked species {selectedSpeciesDiscovered ? "· discovered" : ""}
                  </p>
                  <p className="mt-1 text-sm font-medium text-ink">{selectedSpecies.commonName}</p>
                  <p className="font-display text-sm italic text-muted">{selectedSpecies.scientificName}</p>
                </div>
              ) : null}

              {!selectedNoteCollected ? (
                <p className="mt-4 text-xs leading-relaxed text-muted">
                  Select this object in the scene or list to save its field note in your journal.
                </p>
              ) : (
                <p className="mt-4 text-xs leading-relaxed text-muted">
                  Saved to this browser&apos;s journal. Species discoveries and notes appear on the{" "}
                  <Link href="/world/journal" prefetch={false} className="link-underline text-ink">
                    Explorer Journal
                  </Link>
                  .
                </p>
              )}
            </>
          ) : null}
        </section>

        <section className="rounded-xl border border-line bg-surface p-4" aria-label="Scene objects">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-display text-lg text-ink">Explore the layers</h3>
            <span className="font-mono text-[0.625rem] uppercase tracking-[0.1em] text-muted">
              {environment.objects.length} objects
            </span>
          </div>
          <ul className="mt-3 grid gap-1.5">
            {environment.objects.map((object) => {
              const selected = object.id === selectedId;
              const noteCollected = journal.state.collectedNotes.includes(fieldNoteKey(regionSlug, object.id));
              const speciesKey = object.speciesId ? speciesDiscoveryKey(regionSlug, object.speciesId) : null;
              const speciesFound = speciesKey ? journal.state.discoveredSpecies.includes(speciesKey) : false;
              return (
                <li key={object.id}>
                  <button
                    type="button"
                    onClick={() => selectObject(object.id)}
                    aria-pressed={selected}
                    className={cn(
                      "flex w-full items-center justify-between gap-3 rounded-lg border px-3 py-2.5 text-left transition-colors",
                      selected
                        ? "border-leaf/60 bg-sunken"
                        : "border-line bg-page/60 hover:border-leaf/40 hover:bg-sunken/60",
                    )}
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium text-ink">{object.label}</span>
                      <span className="mt-0.5 block truncate text-[0.6875rem] text-muted">
                        {object.kind}
                        {object.layer ? ` · ${object.layer}` : ""}
                      </span>
                    </span>
                    <span className="flex shrink-0 items-center gap-1.5" aria-hidden="true">
                      {object.speciesId ? (
                        <span
                          className={cn(
                            "h-2 w-2 rounded-full border",
                            speciesFound ? "border-leaf bg-leaf" : "border-line bg-transparent",
                          )}
                        />
                      ) : null}
                      <span
                        className={cn(
                          "flex h-4 w-4 items-center justify-center rounded-full border text-[0.5rem]",
                          noteCollected ? "border-leaf bg-leaf text-inverse" : "border-line text-transparent",
                        )}
                      >
                        ✓
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          <div className="mt-3 flex flex-wrap gap-1.5 border-t border-line pt-3">
            {environment.legend.map((item) => (
              <span key={item} className="rounded-full bg-sunken px-2.5 py-1 text-[0.6875rem] text-muted">
                {item}
              </span>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
