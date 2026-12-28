"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  EMPTY_WORLD_JOURNAL,
  WORLD_JOURNAL_EVENT,
  WORLD_JOURNAL_STORAGE_KEY,
  addJournalEntry,
  deriveWorldJournalView,
  persistWorldJournal,
  readWorldJournal,
  removeJournalEntry,
  toggleJournalEntry,
  type WorldJournalState,
} from "@/lib/world/journal";

interface JournalEventDetail {
  state?: WorldJournalState;
}

export function useWorldJournal() {
  const [state, setState] = useState<WorldJournalState>({ ...EMPTY_WORLD_JOURNAL });
  const [ready, setReady] = useState(false);
  const stateRef = useRef(state);

  const applyState = useCallback((next: WorldJournalState) => {
    stateRef.current = next;
    setState(next);
  }, []);

  useEffect(() => {
    const syncFromStorage = () => applyState(readWorldJournal());
    const onJournalEvent = (event: Event) => {
      const detail = (event as CustomEvent<JournalEventDetail>).detail;
      if (detail?.state) applyState(detail.state);
      else syncFromStorage();
    };
    const onStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === WORLD_JOURNAL_STORAGE_KEY) syncFromStorage();
    };

    syncFromStorage();
    setReady(true);
    window.addEventListener(WORLD_JOURNAL_EVENT, onJournalEvent);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(WORLD_JOURNAL_EVENT, onJournalEvent);
      window.removeEventListener("storage", onStorage);
    };
  }, [applyState]);

  const commit = useCallback(
    (next: WorldJournalState) => {
      applyState(next);
      persistWorldJournal(next);
      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent<JournalEventDetail>(WORLD_JOURNAL_EVENT, { detail: { state: next } }));
      }
    },
    [applyState],
  );

  const mutate = useCallback(
    (recipe: (current: WorldJournalState) => WorldJournalState) => {
      const next = recipe(stateRef.current);
      if (next === stateRef.current) return;
      commit(next);
    },
    [commit],
  );

  const markRegionVisited = useCallback(
    (slug: string) => mutate((current) => addJournalEntry(current, "visitedRegions", slug)),
    [mutate],
  );
  const unmarkRegionVisited = useCallback(
    (slug: string) => mutate((current) => removeJournalEntry(current, "visitedRegions", slug)),
    [mutate],
  );
  const discoverSpecies = useCallback(
    (key: string) => mutate((current) => addJournalEntry(current, "discoveredSpecies", key)),
    [mutate],
  );
  const collectNote = useCallback(
    (key: string) => mutate((current) => addJournalEntry(current, "collectedNotes", key)),
    [mutate],
  );
  const toggleNote = useCallback(
    (key: string) => mutate((current) => toggleJournalEntry(current, "collectedNotes", key)),
    [mutate],
  );
  const toggleSpecies = useCallback(
    (key: string) => mutate((current) => toggleJournalEntry(current, "discoveredSpecies", key)),
    [mutate],
  );
  const resetJournal = useCallback(() => {
    commit({
      version: 1,
      visitedRegions: [],
      discoveredSpecies: [],
      collectedNotes: [],
      updatedAt: new Date().toISOString(),
    });
  }, [commit]);

  const view = useMemo(() => deriveWorldJournalView(state), [state]);

  return {
    ready,
    state,
    view,
    markRegionVisited,
    unmarkRegionVisited,
    discoverSpecies,
    collectNote,
    toggleNote,
    toggleSpecies,
    resetJournal,
  };
}
