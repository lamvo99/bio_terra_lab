"use client";

import { useEffect } from "react";
import { useWorldJournal } from "./use-world-journal";

export function RegionVisitTracker({ regionSlug }: { regionSlug: string }) {
  const { ready, state, markRegionVisited } = useWorldJournal();
  const visited = state.visitedRegions.includes(regionSlug);

  useEffect(() => {
    if (ready && !visited) markRegionVisited(regionSlug);
  }, [ready, visited, markRegionVisited, regionSlug]);

  return (
    <span
      data-testid="region-journal-status"
      aria-live="polite"
      className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-surface/90 px-2.5 py-1 font-mono text-[0.625rem] uppercase tracking-[0.08em] text-ink shadow-[var(--shadow-soft)] backdrop-blur-sm"
    >
      <span
        aria-hidden="true"
        className={`h-1.5 w-1.5 rounded-full ${ready && visited ? "bg-leaf" : "bg-muted/50"}`}
      />
      {ready && visited ? "Saved in your journal" : ready ? "Adding to journal" : "Checking journal"}
    </span>
  );
}
