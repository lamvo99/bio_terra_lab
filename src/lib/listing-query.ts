"use client";

import { useCallback, useEffect, useState } from "react";

export type ListingValues = Record<string, string | undefined>;
export type ListingFilters = Record<string, string>;

/** Case-insensitive substring match used by client-side listing filters. */
export function matchesSearch(
  query: string | undefined,
  ...fields: Array<string | string[] | null | undefined>
): boolean {
  const needle = (query ?? "").trim().toLowerCase();
  if (!needle) return true;
  return fields.some((field) => {
    if (!field) return false;
    const values = Array.isArray(field) ? field : [field];
    return values.some((value) => typeof value === "string" && value.toLowerCase().includes(needle));
  });
}

export function cleanListingValues(values: ListingValues): ListingFilters {
  const clean: ListingFilters = {};
  for (const [key, value] of Object.entries(values)) {
    if (typeof value === "string" && value.trim()) clean[key] = value.trim();
  }
  return clean;
}

export function readLocationValues(): ListingFilters {
  if (typeof window === "undefined") return {};
  const params = new URLSearchParams(window.location.search);
  const values: ListingFilters = {};
  params.forEach((value, key) => {
    if (value.trim()) values[key] = value.trim();
  });
  return values;
}

export function withoutPage(values: ListingFilters): ListingFilters {
  const next = { ...values };
  delete next.page;
  return next;
}

/**
 * Static listing pages keep URL filters in the browser. Filter state is read
 * after mount so the server-rendered HTML stays the canonical, unfiltered view
 * (no hydration mismatch), and changes use the History API instead of calling
 * the server function again.
 */
export function useListingQuery(basePath: string) {
  const [values, setValues] = useState<ListingFilters>({});

  useEffect(() => {
    const sync = () => setValues(readLocationValues());
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);

  const update = useCallback(
    (next: ListingValues, options?: { replace?: boolean; scroll?: boolean }) => {
      const clean = cleanListingValues(next);
      const search = new URLSearchParams(clean).toString();
      const url = search ? `${basePath}?${search}` : basePath;
      if (options?.replace) {
        window.history.replaceState(window.history.state, "", url);
      } else {
        window.history.pushState(window.history.state, "", url);
      }
      if (options?.scroll) window.scrollTo({ top: 0, behavior: "smooth" });
      setValues(clean);
    },
    [basePath],
  );

  return { values, update };
}
