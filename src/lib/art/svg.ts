/**
 * Server-side botanical artwork generator.
 *
 * Produces deterministic, self-contained SVG markup from a seed and a palette
 * variant. Served from `/api/art` with immutable caching so page HTML stays
 * small and illustrations are reused across pages.
 */

export type ArtVariant =
  | "tropical"
  | "fern"
  | "moss"
  | "stone"
  | "water"
  | "desert"
  | "carnivorous"
  | "default";

interface Palette {
  bgTop: string;
  bgBottom: string;
  deep: string;
  mid: string;
  accent: string;
  line: string;
  glow: string;
}

const PALETTES: Record<ArtVariant, Palette> = {
  tropical: { bgTop: "#eef2e4", bgBottom: "#fcfbf7", deep: "#173326", mid: "#3d6b4d", accent: "#8fa97c", line: "#234a36", glow: "#c9d6b7" },
  fern: { bgTop: "#e9efe0", bgBottom: "#fbfaf5", deep: "#173326", mid: "#2f5c42", accent: "#7f9a6a", line: "#234a36", glow: "#c3d3b2" },
  moss: { bgTop: "#eef1e1", bgBottom: "#fcfbf7", deep: "#2b4430", mid: "#71865a", accent: "#a8b89a", line: "#4d6440", glow: "#d3ddc2" },
  stone: { bgTop: "#efece2", bgBottom: "#fcfbf8", deep: "#2b332c", mid: "#6f7a6c", accent: "#a8b89a", line: "#4b554b", glow: "#d9ddcf" },
  water: { bgTop: "#e7efea", bgBottom: "#fbfcfa", deep: "#173326", mid: "#3f6f63", accent: "#8fb0a2", line: "#234a36", glow: "#c2d8cd" },
  desert: { bgTop: "#f4ede0", bgBottom: "#fcfaf4", deep: "#5b4632", mid: "#8a6a4f", accent: "#c2ab8a", line: "#6f563f", glow: "#e4d3b6" },
  carnivorous: { bgTop: "#f0ede0", bgBottom: "#fcfbf7", deep: "#3d4a2c", mid: "#7d8a4e", accent: "#b7a96a", line: "#55603a", glow: "#ded6b2" },
  default: { bgTop: "#eef1e5", bgBottom: "#fcfbf7", deep: "#173326", mid: "#4a6b52", accent: "#93a881", line: "#234a36", glow: "#cdd8bf" },
};

const BROAD_LEAF = "M0 0C35 -46 100 -58 142 0C100 58 35 46 0 0Z";
const PINNA = "M0 0C9 -7 22 -6 31 0C22 6 9 7 0 0Z";
const SUCCULENT_LEAF = "M0 0C-7 -22 -3 -58 0 -72C3 -58 7 -22 0 0Z";

const r = (value: number): number => Math.round(value * 10) / 10;

function hashString(value: string): number {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function mulberry32(seed: number) {
  let state = seed;
  return () => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function fern(options: {
  baseX: number;
  height: number;
  lean: number;
  scale: number;
  color: string;
  opacity: number;
  pairs: number;
}): string {
  const { baseX, height, lean, scale, color, opacity, pairs } = options;
  const baseY = 610;
  const tipX = baseX + lean;
  const tipY = baseY - height;
  const controlX = baseX + lean * 0.35;
  const controlY = baseY - height * 0.55;

  const pinnae: string[] = [];
  for (let index = 0; index < pairs; index += 1) {
    const t = 0.16 + (index / (pairs - 1)) * 0.8;
    const x = (1 - t) ** 2 * baseX + 2 * (1 - t) * t * controlX + t ** 2 * tipX;
    const y = (1 - t) ** 2 * baseY + 2 * (1 - t) * t * controlY + t ** 2 * tipY;
    const dx = 2 * (1 - t) * (controlX - baseX) + 2 * t * (tipX - controlX);
    const dy = 2 * (1 - t) * (controlY - baseY) + 2 * t * (tipY - controlY);
    const tangent = (Math.atan2(dy, dx) * 180) / Math.PI;
    const side = index % 2 === 0 ? 1 : -1;
    const angle = tangent + side * (50 - t * 12);
    const size = (0.95 - t * 0.5) * scale;
    pinnae.push(
      `<path d="${PINNA}" fill="${color}" transform="translate(${r(x)} ${r(y)}) rotate(${r(angle)}) scale(${r(size * side * 10) / 10} ${r(size * 10) / 10})" opacity="${r((0.9 - t * 0.2) * 10) / 10}"/>`,
    );
  }

  return `<g opacity="${opacity}"><path d="M${baseX} ${baseY}Q${r(controlX)} ${r(controlY)} ${r(tipX)} ${r(tipY)}" stroke="${color}" stroke-width="${r(scale * 1.4 * 10) / 10}" fill="none" stroke-linecap="round"/>${pinnae.join("")}</g>`;
}

function broadLeaf(options: {
  x: number;
  y: number;
  angle: number;
  size: number;
  color: string;
  vein: string;
  opacity: number;
}): string {
  const { x, y, angle, size, color, vein, opacity } = options;
  const veins = [30, 62, 96]
    .map(
      (veinX, index) =>
        `<path d="M${veinX} 0L${veinX + 20} ${index % 2 === 0 ? -18 : 18}" stroke="${vein}" stroke-width="0.8" opacity="0.35"/>`,
    )
    .join("");
  return `<g transform="translate(${x} ${y}) rotate(${r(angle)}) scale(${r(size * 100) / 100})" opacity="${opacity}"><path d="${BROAD_LEAF}" fill="${color}"/><path d="M6 0H136" stroke="${vein}" stroke-width="1.2" opacity="0.45"/>${veins}</g>`;
}

function lushComposition(random: () => number, palette: Palette, uid: string): string {
  const parts: string[] = [];

  const broad = [
    { x: 66, y: 476, angle: -28, size: 1.3, color: palette.accent },
    { x: 724, y: 506, angle: 208, size: 1.05, color: palette.mid },
    { x: 248, y: 548, angle: -20, size: 0.82, color: palette.mid },
  ];
  broad.forEach((leaf, index) => {
    parts.push(broadLeaf({ ...leaf, vein: palette.line, opacity: 0.38 + index * 0.08 }));
  });

  const ferns = [
    { baseX: 150, height: 310, lean: 100, scale: 1.18, pairs: 11 },
    { baseX: 640, height: 290, lean: -120, scale: 1.1, pairs: 10 },
    { baseX: 400, height: 230, lean: 40, scale: 0.86, pairs: 8 },
  ];
  ferns.forEach((item, index) => {
    parts.push(
      fern({
        baseX: item.baseX + random() * 40,
        height: item.height + random() * 40,
        lean: item.lean,
        scale: item.scale,
        pairs: item.pairs,
        color: index % 2 === 0 ? palette.mid : palette.line,
        opacity: 0.72 - index * 0.08,
      }),
    );
  });

  for (let index = 0; index < 5; index += 1) {
    const x = 140 + index * 130 + random() * 40;
    const height = 130 + random() * 130;
    const lean = (random() - 0.5) * 60;
    const leaves = 3 + Math.floor(random() * 3);
    const scale = 0.34 + random() * 0.18;
    const leavesMarkup = Array.from({ length: leaves })
      .map((_, leafIndex) => {
        const t = 0.3 + (leafIndex / leaves) * 0.6;
        const lx = x + lean * t;
        const ly = 610 - height * t;
        const angle = (leafIndex % 2 === 0 ? -1 : 1) * (38 + random() * 20);
        return `<path d="${PINNA}" fill="${leafIndex % 2 === 0 ? palette.accent : palette.mid}" opacity="0.85" transform="translate(${r(lx)} ${r(ly)}) rotate(${r(angle)}) scale(${r(scale * 10) / 10} ${r(scale * 10) / 10})"/>`;
      })
      .join("");
    parts.push(
      `<g opacity="0.72"><path d="M${r(x)} 610Q${r(x + lean * 0.4)} ${r(610 - height * 0.55)} ${r(x + lean)} ${r(610 - height)}" stroke="${palette.line}" stroke-width="1.2" fill="none"/>${leavesMarkup}</g>`,
    );
  }

  parts.push(
    `<path d="M-30 560C110 540 260 590 410 558C560 526 690 580 830 550V640H-30Z" fill="${palette.deep}" opacity="0.9"/>`,
    `<path d="M-30 604C150 586 360 616 560 598C690 586 770 606 830 596V640H-30Z" fill="${palette.line}"/>`,
  );

  const grass = Array.from({ length: 18 })
    .map((_, index) => {
      const x = 24 + index * 44 + random() * 16;
      const height = 18 + random() * 44;
      return `<path d="M${r(x)} 632Q${r(x + (random() - 0.5) * 20)} ${r(632 - height * 0.6)} ${r(x + (random() - 0.5) * 36)} ${r(632 - height)}" stroke="${palette.accent}" stroke-width="1.1" fill="none" opacity="${r((0.25 + random() * 0.25) * 10) / 10}"/>`;
    })
    .join("");
  parts.push(grass);

  return parts.join("") + `<!-- ${uid} -->`;
}

function aridComposition(random: () => number, palette: Palette): string {
  const parts: string[] = [
    `<path d="M-20 520C120 478 300 548 460 508C620 478 740 532 820 512V640H-20Z" fill="${palette.accent}" opacity="0.32"/>`,
  ];

  const stones = [
    { x: 130, y: 590, rx: 70, ry: 38, tone: palette.mid },
    { x: 690, y: 602, rx: 88, ry: 42, tone: palette.line },
    { x: 580, y: 618, rx: 54, ry: 26, tone: palette.accent },
  ];
  stones.forEach((stone, index) => {
    parts.push(`<ellipse cx="${stone.x}" cy="${stone.y}" rx="${stone.rx}" ry="${stone.ry}" fill="${stone.tone}" opacity="${0.55 - index * 0.08}"/>`);
  });

  [
    { x: 255, y: 505, scale: 1.5 },
    { x: 530, y: 525, scale: 1.15 },
    { x: 405, y: 580, scale: 0.8 },
  ].forEach((rosette) => {
    const leaves = Array.from({ length: 12 })
      .map((_, leafIndex) => {
        const angle = (leafIndex / 12) * 360 + random() * 8;
        return `<path d="${SUCCULENT_LEAF}" fill="${leafIndex % 3 === 0 ? palette.accent : palette.mid}" opacity="${r((0.55 + random() * 0.25) * 10) / 10}" transform="rotate(${r(angle)})"/>`;
      })
      .join("");
    parts.push(
      `<g transform="translate(${rosette.x} ${rosette.y}) scale(${rosette.scale})">${leaves}<circle cx="0" cy="-6" r="7" fill="${palette.bgBottom}" opacity="0.4"/></g>`,
    );
  });

  parts.push(`<path d="M-20 608C160 590 360 620 820 600V640H-20Z" fill="${palette.line}" opacity="0.85"/>`);

  const sand = Array.from({ length: 26 })
    .map(() => `<circle cx="${r(20 + random() * 760)}" cy="${r(560 + random() * 70)}" r="${r(0.8 + random() * 1.4)}" fill="${palette.accent}" opacity="0.35"/>`)
    .join("");
  parts.push(sand);

  return parts.join("");
}

function carnivorousComposition(random: () => number, palette: Palette): string {
  const parts: string[] = [
    `<path d="M-20 545C140 508 320 574 490 536C640 504 740 558 820 534V640H-20Z" fill="${palette.mid}" opacity="0.3"/>`,
  ];

  for (let plantIndex = 0; plantIndex < 7; plantIndex += 1) {
    const baseX = 150 + plantIndex * 84 + random() * 20;
    const height = 140 + random() * 140;
    const tentacles = Array.from({ length: 6 })
      .map((_, tentacleIndex) => {
        const spread = (tentacleIndex - 2.5) * 10;
        const length = height * (0.55 + random() * 0.4);
        const tipX = baseX + spread + (random() - 0.5) * 20;
        const tipY = 600 - length;
        return `<path d="M${r(baseX)} 600Q${r(baseX + spread * 0.4)} ${r(600 - length * 0.5)} ${r(tipX)} ${r(tipY)}" stroke="${palette.line}" stroke-width="1" fill="none" opacity="0.7"/><circle cx="${r(tipX)}" cy="${r(tipY)}" r="2.2" fill="${palette.deep}" opacity="0.55"/>`;
      })
      .join("");
    parts.push(tentacles);
  }

  parts.push(`<path d="M-20 608C170 588 380 620 560 600C690 588 770 610 820 598V640H-20Z" fill="${palette.line}"/>`);

  const moss = Array.from({ length: 44 })
    .map(() => `<circle cx="${r(20 + random() * 760)}" cy="${r(540 + random() * 90)}" r="${r(1.5 + random() * 2.6)}" fill="${palette.accent}" opacity="0.32"/>`)
    .join("");
  parts.push(moss);

  return parts.join("");
}

export function renderBotanicalSvg(seedInput: string, variantInput: string = "default"): string {
  const variant = (PALETTES[variantInput as ArtVariant] ? variantInput : "default") as ArtVariant;
  const palette = PALETTES[variant];
  const seed = seedInput || "bioterralab";
  const hash = hashString(seed);
  const random = mulberry32(hash);
  const uid = hash.toString(36);

  const kind = variant === "desert" ? "arid" : variant === "carnivorous" ? "carnivorous" : "lush";
  const composition =
    kind === "arid"
      ? aridComposition(random, palette)
      : kind === "carnivorous"
        ? carnivorousComposition(random, palette)
        : lushComposition(random, palette, uid);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="620" viewBox="0 0 800 620" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="bg${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${palette.bgTop}"/><stop offset="100%" stop-color="${palette.bgBottom}"/></linearGradient><radialGradient id="glow${uid}" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="${palette.glow}" stop-opacity="0.9"/><stop offset="100%" stop-color="${palette.glow}" stop-opacity="0"/></radialGradient><linearGradient id="vig${uid}" x1="0" y1="0" x2="0" y2="1"><stop offset="60%" stop-color="#173326" stop-opacity="0"/><stop offset="100%" stop-color="#173326" stop-opacity="0.16"/></linearGradient><filter id="grain${uid}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="3" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="linear" slope="0.05"/></feComponentTransfer></filter><clipPath id="clip${uid}"><rect width="800" height="620"/></clipPath></defs><g clip-path="url(#clip${uid})"><rect width="800" height="620" fill="url(#bg${uid})"/><circle cx="${r(540 + random() * 110)}" cy="${r(170 + random() * 50)}" r="${r(220 + random() * 60)}" fill="url(#glow${uid})"/><circle cx="${r(540 + random() * 110)}" cy="${r(170 + random() * 50)}" r="${r(112 + random() * 30)}" fill="${palette.accent}" opacity="0.34"/><path d="M-20 470C120 440 320 496 480 458C640 428 740 476 820 452V640H-20Z" fill="${palette.mid}" opacity="0.12"/>${composition}<rect width="800" height="620" fill="url(#vig${uid})"/></g><rect width="800" height="620" filter="url(#grain${uid})" opacity="0.6"/></svg>`;
}
