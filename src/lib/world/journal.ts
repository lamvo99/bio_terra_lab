import type {
  WorldBiomeId,
  WorldNoteIndexEntry,
  WorldRegionSummary,
  WorldSpeciesIndexEntry,
} from "@/types/world";
import { worldNoteIndex, worldRegionSummaries, worldSpeciesIndex } from "@/content/world/regions";
import { WORLD_BIOMES } from "@/content/world/taxonomy";

export const WORLD_JOURNAL_STORAGE_KEY = "bioterralab:world-journal:v1";
export const WORLD_JOURNAL_EVENT = "bioterralab:world-journal-change";

export type WorldJournalField = "visitedRegions" | "discoveredSpecies" | "collectedNotes";

export interface WorldJournalState {
  version: 1;
  visitedRegions: string[];
  discoveredSpecies: string[];
  collectedNotes: string[];
  updatedAt: string | null;
}

export interface WorldExploredBiome {
  id: WorldBiomeId;
  label: string;
  color: string;
  regionSlugs: string[];
}

export interface WorldJournalStats {
  regionsVisited: number;
  totalRegions: number;
  speciesDiscovered: number;
  totalSpecies: number;
  notesCollected: number;
  totalNotes: number;
  ecosystemsExplored: number;
  totalEcosystems: number;
  percentComplete: number;
}

export interface WorldJournalView {
  visitedRegions: WorldRegionSummary[];
  discoveredSpecies: WorldSpeciesIndexEntry[];
  collectedNotes: WorldNoteIndexEntry[];
  exploredBiomes: WorldExploredBiome[];
  exploredEcosystemTypes: string[];
  stats: WorldJournalStats;
}

export function createEmptyWorldJournal(): WorldJournalState {
  return {
    version: 1,
    visitedRegions: [],
    discoveredSpecies: [],
    collectedNotes: [],
    updatedAt: null,
  };
}

export const EMPTY_WORLD_JOURNAL: Readonly<WorldJournalState> = Object.freeze(createEmptyWorldJournal());

const KNOWN_REGION_SLUGS = new Set(worldRegionSummaries.map((region) => region.slug));
const KNOWN_SPECIES_KEYS = new Set(worldSpeciesIndex.map((species) => species.key));
const KNOWN_NOTE_KEYS = new Set(worldNoteIndex.map((note) => note.key));

function uniqueStrings(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of value) {
    if (typeof item !== "string" || seen.has(item)) continue;
    seen.add(item);
    result.push(item);
  }
  return result;
}

/**
 * Accepts older or partially corrupted localStorage payloads and keeps only
 * recognized World keys. Unknown values are dropped rather than crashing UI.
 */
export function sanitizeWorldJournal(value: unknown): WorldJournalState {
  const base = createEmptyWorldJournal();
  if (!value || typeof value !== "object") return base;
  const record = value as Record<string, unknown>;
  return {
    version: 1,
    visitedRegions: uniqueStrings(record.visitedRegions).filter((slug) => KNOWN_REGION_SLUGS.has(slug)),
    discoveredSpecies: uniqueStrings(record.discoveredSpecies).filter((key) => KNOWN_SPECIES_KEYS.has(key)),
    collectedNotes: uniqueStrings(record.collectedNotes).filter((key) => KNOWN_NOTE_KEYS.has(key)),
    updatedAt: typeof record.updatedAt === "string" ? record.updatedAt : null,
  };
}

export function parseWorldJournal(raw: string | null | undefined): WorldJournalState {
  if (!raw) return createEmptyWorldJournal();
  try {
    return sanitizeWorldJournal(JSON.parse(raw));
  } catch {
    return createEmptyWorldJournal();
  }
}

export function readWorldJournal(): WorldJournalState {
  if (typeof window === "undefined") return createEmptyWorldJournal();
  try {
    return parseWorldJournal(window.localStorage.getItem(WORLD_JOURNAL_STORAGE_KEY));
  } catch {
    return createEmptyWorldJournal();
  }
}

export function persistWorldJournal(state: WorldJournalState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(WORLD_JOURNAL_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage can be unavailable (private mode, quota). In-memory state still works for this tab.
  }
}

export function addJournalEntry(
  state: WorldJournalState,
  field: WorldJournalField,
  key: string,
): WorldJournalState {
  if (state[field].includes(key)) return state;
  return {
    ...state,
    [field]: [...state[field], key],
    updatedAt: new Date().toISOString(),
  };
}

export function removeJournalEntry(
  state: WorldJournalState,
  field: WorldJournalField,
  key: string,
): WorldJournalState {
  if (!state[field].includes(key)) return state;
  return {
    ...state,
    [field]: state[field].filter((item) => item !== key),
    updatedAt: new Date().toISOString(),
  };
}

export function toggleJournalEntry(
  state: WorldJournalState,
  field: WorldJournalField,
  key: string,
): WorldJournalState {
  return state[field].includes(key)
    ? removeJournalEntry(state, field, key)
    : addJournalEntry(state, field, key);
}

export function visitedRegionKey(slug: string): string {
  return slug;
}

export function speciesDiscoveryKey(regionSlug: string, speciesId: string): string {
  return `${regionSlug}:${speciesId}`;
}

export function fieldNoteKey(regionSlug: string, objectId: string): string {
  return `${regionSlug}:${objectId}`;
}

const ALL_ECOSYSTEM_TYPES = new Set(worldRegionSummaries.flatMap((region) => region.ecosystemTypes));

export function deriveWorldJournalView(state: WorldJournalState): WorldJournalView {
  const visitedSet = new Set(state.visitedRegions);
  const speciesSet = new Set(state.discoveredSpecies);
  const notesSet = new Set(state.collectedNotes);

  const visitedRegions = worldRegionSummaries.filter((region) => visitedSet.has(region.slug));
  const discoveredSpecies = worldSpeciesIndex.filter((species) => speciesSet.has(species.key));
  const collectedNotes = worldNoteIndex.filter((note) => notesSet.has(note.key));

  const exploredBiomes: WorldExploredBiome[] = WORLD_BIOMES.flatMap((biome) => {
    const regions = visitedRegions.filter((region) => region.biome === biome.id);
    if (regions.length === 0) return [];
    return [
      {
        id: biome.id,
        label: biome.label,
        color: biome.color,
        regionSlugs: regions.map((region) => region.slug),
      },
    ];
  });

  const exploredEcosystemTypes = [...new Set(visitedRegions.flatMap((region) => region.ecosystemTypes))];

  const totalRegions = worldRegionSummaries.length;
  const totalSpecies = worldSpeciesIndex.length;
  const totalNotes = worldNoteIndex.length;
  const totalEcosystems = WORLD_BIOMES.length;

  const ratios = [
    totalRegions > 0 ? visitedRegions.length / totalRegions : 0,
    totalSpecies > 0 ? discoveredSpecies.length / totalSpecies : 0,
    totalNotes > 0 ? collectedNotes.length / totalNotes : 0,
    totalEcosystems > 0 ? exploredBiomes.length / totalEcosystems : 0,
  ];
  const percentComplete = Math.round((ratios.reduce((sum, value) => sum + value, 0) / ratios.length) * 100);

  return {
    visitedRegions,
    discoveredSpecies,
    collectedNotes,
    exploredBiomes,
    exploredEcosystemTypes,
    stats: {
      regionsVisited: visitedRegions.length,
      totalRegions,
      speciesDiscovered: discoveredSpecies.length,
      totalSpecies,
      notesCollected: collectedNotes.length,
      totalNotes,
      ecosystemsExplored: exploredBiomes.length,
      totalEcosystems,
      percentComplete,
    },
  };
}

export { ALL_ECOSYSTEM_TYPES };
