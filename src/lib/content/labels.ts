import type { EditorialConfidence, SourceRef, SubstrateCard } from "@/types/content";

export const PLANT_GROUP_LABELS: Record<string, string> = {
  tropical: "Tropical foliage",
  aroid: "Aroids",
  fern: "Ferns",
  moss: "Moss",
  orchid: "Orchids",
  carnivorous: "Carnivorous",
  groundcover: "Groundcover",
  "aquatic-marginal": "Aquatic / marginal",
  "succulent-arid": "Succulents",
  bromeliad: "Bromeliads",
};

export const PLANT_GROUP_OPTIONS = Object.entries(PLANT_GROUP_LABELS).map(([value, label]) => ({ value, label }));

export function plantGroupLabel(value?: string | null): string {
  if (!value) return "Plant";
  return PLANT_GROUP_LABELS[value] ?? value.replace(/[-_]/g, " ");
}

export const DIFFICULTY_RANK: Record<string, number> = {
  easy: 1,
  beginner: 1,
  moderate: 2,
  advanced: 3,
  expert: 4,
};

export const DIFFICULTY_LABELS: Record<string, string> = {
  easy: "Easy",
  beginner: "Easy",
  moderate: "Moderate",
  advanced: "Advanced",
  expert: "Expert",
};

export const DIFFICULTY_OPTIONS = [
  { value: "easy", label: "Easy" },
  { value: "moderate", label: "Moderate" },
  { value: "advanced", label: "Advanced" },
  { value: "expert", label: "Expert" },
];

export function normalizeDifficulty(value?: string | null): "easy" | "moderate" | "advanced" | "expert" {
  if (value === "moderate" || value === "advanced" || value === "expert") return value;
  return "easy";
}

export function difficultyLabel(value?: string | null): string {
  return DIFFICULTY_LABELS[value ?? ""] ?? "Not rated";
}

export function difficultyLevel(value?: string | null): number {
  return DIFFICULTY_RANK[value ?? ""] ?? 0;
}

export function difficultyQueryValues(value: string): string[] {
  return value === "easy" ? ["easy", "beginner"] : [value];
}

export const LEVEL_RANK: Record<string, number> = {
  low: 1,
  "low-medium": 2,
  medium: 3,
  "medium-high": 4,
  high: 5,
  "very-high": 6,
};

export function levelGauge(value?: string | null): number {
  return LEVEL_RANK[value ?? ""] ?? 0;
}

export const ECOSYSTEM_LABELS: Record<string, string> = {
  closed: "Closed",
  "semi-open": "Semi-open",
  open: "Open",
  bog: "Bog",
  "temperate-open": "Temperate open",
};

export function ecosystemLabel(value?: string | null): string {
  if (!value) return "Ecosystem";
  return ECOSYSTEM_LABELS[value] ?? value.replace(/[-_]/g, " ");
}

export function sourceUrlIsSpecific(url?: string | null): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    if (!/^https?:$/.test(parsed.protocol)) return false;
    const path = parsed.pathname.replace(/\/+$/, "");
    if (!path || path === "/") return false;
    if (/(^|\/)(search|index|home)(\/|$)/i.test(path)) return false;
    // Common institutional landing, listing and search-tool pages. These are
    // useful background but do not identify the record that supports a claim.
    if (/plantfindersearch/i.test(path)) return false;
    if (/^\/pet-care\/animal-poison-control\/toxic-and-non-toxic-plants$/i.test(path)) return false;
    if (/^\/plants$/i.test(path)) return false;
    return true;
  } catch {
    return false;
  }
}

export const CONFIDENCE_LABELS: Record<EditorialConfidence, string> = {
  verified: "Verified",
  "well-supported": "Well supported",
  "community-observation": "Grower observation",
  "needs-review": "Needs review",
};

export interface EffectiveConfidence {
  value: EditorialConfidence;
  originalValue: EditorialConfidence;
  label: string;
  title: string;
  downgraded: boolean;
  specificSourceCount: number;
}

/**
 * Shown confidence must never exceed the evidence attached to the record.
 * "Verified" needs at least one claim-specific source; "well-supported" needs
 * at least two. Records that only cite institutional home/overview pages are
 * displayed as "Needs review" until better references are attached.
 */
export function effectiveEditorialConfidence(
  value?: EditorialConfidence | string | null,
  sources?: Pick<SourceRef, "url">[] | null,
  extraUrls: (string | null | undefined)[] = [],
): EffectiveConfidence | null {
  if (!value) return null;
  const original = value as EditorialConfidence;
  const urls = new Set<string>();
  for (const source of sources ?? []) {
    if (sourceUrlIsSpecific(source.url)) urls.add(String(source.url));
  }
  for (const url of extraUrls) {
    if (sourceUrlIsSpecific(url)) urls.add(String(url));
  }
  const specificSourceCount = urls.size;
  let downgraded = false;
  if (original === "verified" && specificSourceCount < 1) downgraded = true;
  if (original === "well-supported" && specificSourceCount < 2) downgraded = true;
  const effective: EditorialConfidence = downgraded ? "needs-review" : original;
  return {
    value: effective,
    originalValue: original,
    label: CONFIDENCE_LABELS[effective],
    title: downgraded
      ? "Shown conservatively as Needs review: the attached references are general institutional pages or do not identify a claim-specific source."
      : original === "verified"
        ? "Checked against at least one claim-specific institutional or primary source."
        : original === "well-supported"
          ? "Consistent across at least two claim-specific reputable sources."
          : original === "community-observation"
            ? "Based on documented grower experience, not controlled study."
            : "Incomplete or uncertain - treat with caution.",
    downgraded,
    specificSourceCount,
  };
}

export function imageAltFor(title: string, scientificName?: string | null, context?: string | null): string {
  const subject = scientificName ? `${title} (${scientificName})` : title;
  return context ? `${subject} — ${context}` : subject;
}

export interface ScapeLayer {
  label: string;
  depthCm: number;
  color?: string;
  note?: string;
}

export function buildScapeLayers(
  recipe: Pick<SubstrateCard, "components"> | null | undefined,
  containerHeightCm: number,
  explicit?: { label: string; depthCm?: number | null; colorToken?: string | null; notes?: string | null }[] | null,
): ScapeLayer[] {
  const height = containerHeightCm > 0 ? containerHeightCm : 30;
  const substrateFraction = 0.32;
  const totalDepth = Math.max(4, Math.round(height * substrateFraction));

  const explicitLayers = (explicit ?? []).filter((layer) => (layer.depthCm ?? 0) > 0);
  if (explicitLayers.length > 0) {
    return explicitLayers.map((layer) => ({
      label: layer.label,
      depthCm: Number(layer.depthCm),
      color: layer.colorToken ?? undefined,
      note: layer.notes ?? undefined,
    }));
  }

  const components = recipe?.components?.filter((component) => (component.parts ?? 0) > 0) ?? [];

  if (components.length === 0) {
    return [
      { label: "Drainage", depthCm: Math.max(1, Math.round(totalDepth * 0.22)), color: "var(--data-cool)" },
      { label: "Substrate", depthCm: Math.max(2, Math.round(totalDepth * 0.62)), color: "var(--warm)" },
      { label: "Planting surface", depthCm: Math.max(1, Math.round(totalDepth * 0.16)), color: "var(--leaf)" },
    ];
  }

  const partsTotal = components.reduce((sum, component) => sum + (component.parts ?? 0), 0) || 1;
  let remaining = totalDepth;
  return components.map((component, index) => {
    const depth = index === components.length - 1 ? remaining : Math.max(1, Math.round((component.parts / partsTotal) * totalDepth));
    remaining -= depth;
    const type = component.material?.materialType;
    return {
      label: component.material?.title ?? `Layer ${index + 1}`,
      depthCm: depth,
      color:
        type === "drainage"
          ? "var(--data-cool)"
          : type === "growing-surface"
            ? "var(--leaf)"
            : index % 2 === 0
              ? "var(--warm)"
              : "var(--data-light)",
      note: component.notes ?? undefined,
    };
  });
}
