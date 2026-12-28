import { describe, expect, it } from "vitest";
import {
  EMPTY_WORLD_JOURNAL,
  addJournalEntry,
  createEmptyWorldJournal,
  deriveWorldJournalView,
  fieldNoteKey,
  parseWorldJournal,
  removeJournalEntry,
  sanitizeWorldJournal,
  speciesDiscoveryKey,
  toggleJournalEntry,
  visitedRegionKey,
} from "@/lib/world/journal";
import { worldNoteIndex, worldRegionSummaries, worldSpeciesIndex } from "@/content/world/regions";
import { WORLD_BIOMES } from "@/content/world/taxonomy";

describe("World journal state helpers", () => {
  it("starts empty and computes zero progress", () => {
    const state = createEmptyWorldJournal();
    expect(state).toEqual({
      version: 1,
      visitedRegions: [],
      discoveredSpecies: [],
      collectedNotes: [],
      updatedAt: null,
    });
    const view = deriveWorldJournalView(state);
    expect(view.stats).toEqual({
      regionsVisited: 0,
      totalRegions: worldRegionSummaries.length,
      speciesDiscovered: 0,
      totalSpecies: worldSpeciesIndex.length,
      notesCollected: 0,
      totalNotes: worldNoteIndex.length,
      ecosystemsExplored: 0,
      totalEcosystems: WORLD_BIOMES.length,
      percentComplete: 0,
    });
    expect(view.visitedRegions).toEqual([]);
    expect(view.exploredBiomes).toEqual([]);
    expect(view.exploredEcosystemTypes).toEqual([]);
  });

  it("parses missing, corrupt and non-object payloads safely", () => {
    expect(parseWorldJournal(null)).toEqual(EMPTY_WORLD_JOURNAL);
    expect(parseWorldJournal("not json")).toEqual(EMPTY_WORLD_JOURNAL);
    expect(parseWorldJournal("42")).toEqual(EMPTY_WORLD_JOURNAL);
    expect(parseWorldJournal(JSON.stringify({ visitedRegions: "amazon-rainforest" }))).toEqual(EMPTY_WORLD_JOURNAL);
  });

  it("sanitizes unknown keys, duplicates and bad values", () => {
    const state = sanitizeWorldJournal({
      visitedRegions: ["amazon-rainforest", "amazon-rainforest", "atlantis", 42],
      discoveredSpecies: [speciesDiscoveryKey("amazon-rainforest", "jaguar"), "fake:species", null],
      collectedNotes: [fieldNoteKey("amazon-rainforest", "jaguar-riverbank"), "unknown:note"],
      updatedAt: "2026-12-28T00:00:00.000Z",
      extra: true,
    });
    expect(state.visitedRegions).toEqual(["amazon-rainforest"]);
    expect(state.discoveredSpecies).toEqual(["amazon-rainforest:jaguar"]);
    expect(state.collectedNotes).toEqual(["amazon-rainforest:jaguar-riverbank"]);
    expect(state.updatedAt).toBe("2026-12-28T00:00:00.000Z");
  });

  it("adds, removes and toggles entries immutably with valid keys", () => {
    const start = createEmptyWorldJournal();
    const visited = addJournalEntry(start, "visitedRegions", visitedRegionKey("svalbard"));
    expect(visited).not.toBe(start);
    expect(start.visitedRegions).toEqual([]);
    expect(visited.visitedRegions).toEqual(["svalbard"]);
    expect(visited.updatedAt).not.toBeNull();

    const duplicate = addJournalEntry(visited, "visitedRegions", "svalbard");
    expect(duplicate).toBe(visited);

    const addedSpecies = addJournalEntry(visited, "discoveredSpecies", "svalbard:polar-bear");
    expect(addedSpecies.discoveredSpecies).toEqual(["svalbard:polar-bear"]);
    expect(addedSpecies.visitedRegions).toEqual(["svalbard"]);

    const toggledOff = toggleJournalEntry(addedSpecies, "discoveredSpecies", "svalbard:polar-bear");
    expect(toggledOff.discoveredSpecies).toEqual([]);
    const toggledOn = toggleJournalEntry(toggledOff, "discoveredSpecies", "svalbard:polar-bear");
    expect(toggledOn.discoveredSpecies).toEqual(["svalbard:polar-bear"]);

    const removed = removeJournalEntry(toggledOn, "visitedRegions", "svalbard");
    expect(removed.visitedRegions).toEqual([]);
    expect(removeJournalEntry(removed, "visitedRegions", "svalbard")).toBe(removed);
  });

  it("derives visited regions, species, notes, biomes and ecosystem types", () => {
    let state = createEmptyWorldJournal();
    state = addJournalEntry(state, "visitedRegions", "amazon-rainforest");
    state = addJournalEntry(state, "visitedRegions", "svalbard");
    state = addJournalEntry(state, "discoveredSpecies", "amazon-rainforest:jaguar");
    state = addJournalEntry(state, "discoveredSpecies", "svalbard:polar-bear");
    state = addJournalEntry(state, "collectedNotes", "svalbard:polar-bear-ice");

    const view = deriveWorldJournalView(state);
    expect(view.stats.regionsVisited).toBe(2);
    expect(view.stats.speciesDiscovered).toBe(2);
    expect(view.stats.notesCollected).toBe(1);
    expect(view.stats.ecosystemsExplored).toBe(2);
    expect(view.stats.percentComplete).toBeGreaterThan(0);
    expect(view.stats.percentComplete).toBeLessThan(100);
    expect(view.visitedRegions.map((region) => region.slug)).toEqual(["svalbard", "amazon-rainforest"].sort((a, b) => {
      const order = worldRegionSummaries.map((region) => region.slug);
      return order.indexOf(a) - order.indexOf(b);
    }));
    expect(view.exploredBiomes.map((biome) => biome.id)).toEqual(["tropical-rainforest", "arctic-polar"]);
    expect(view.exploredBiomes.find((biome) => biome.id === "arctic-polar")?.regionSlugs).toEqual(["svalbard"]);
    expect(view.exploredEcosystemTypes).toEqual(
      expect.arrayContaining(["lowland-rainforest", "flooded-forest", "river-corridor", "arctic-tundra", "polar-desert", "alpine-glacier"]),
    );
    expect(view.discoveredSpecies.map((entry) => entry.key)).toEqual([
      expect.stringMatching(/jaguar|polar-bear/),
      expect.stringMatching(/jaguar|polar-bear/),
    ]);
    expect(view.collectedNotes[0]?.key).toBe("svalbard:polar-bear-ice");
  });

  it("reaches 100 percent when every region, species, note and biome is recorded", () => {
    const state = {
      version: 1 as const,
      visitedRegions: worldRegionSummaries.map((region) => region.slug),
      discoveredSpecies: worldSpeciesIndex.map((entry) => entry.key),
      collectedNotes: worldNoteIndex.map((entry) => entry.key),
      updatedAt: "2026-12-28T00:00:00.000Z",
    };
    const view = deriveWorldJournalView(state);
    expect(view.stats.regionsVisited).toBe(worldRegionSummaries.length);
    expect(view.stats.speciesDiscovered).toBe(worldSpeciesIndex.length);
    expect(view.stats.notesCollected).toBe(worldNoteIndex.length);
    expect(view.stats.ecosystemsExplored).toBe(WORLD_BIOMES.length);
    expect(view.stats.percentComplete).toBe(100);
    expect(view.exploredBiomes).toHaveLength(WORLD_BIOMES.length);
  });
});
