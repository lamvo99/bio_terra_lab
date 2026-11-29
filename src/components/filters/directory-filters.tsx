"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { cn } from "@/lib/utils";

export interface SelectFilter {
  name: string;
  label: string;
  options: { value: string; label: string }[];
}

export function DirectoryFilters({
  basePath,
  values,
  selects,
  hideSearch,
}: {
  basePath: string;
  values: Record<string, string | undefined>;
  selects: SelectFilter[];
  hideSearch?: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [query, setQuery] = useState(values.q ?? "");
  const activeCount = ["q", "group", "difficulty", "light", "humidity", "toxicity"].filter(
    (key) => Boolean(values[key]),
  ).length;
  const [filtersOpen, setFiltersOpen] = useState(activeCount > 0);

  useEffect(() => {
    setQuery(values.q ?? "");
  }, [values.q]);

  useEffect(() => {
    if (activeCount > 0) setFiltersOpen(true);
  }, [activeCount]);

  function push(next: Record<string, string | undefined>) {
    const params = new URLSearchParams();
    const merged = { ...values, ...next };
    for (const [key, value] of Object.entries(merged)) {
      if (value && key !== "page") params.set(key, value);
    }
    const search = params.toString();
    startTransition(() => {
      router.push(search ? `${basePath}?${search}` : basePath, { scroll: false });
    });
  }

  const hasFilters = Boolean(
    values.q || values.group || values.difficulty || values.light || values.humidity || values.toxicity || values.sort,
  );

  return (
    <div className={cn("transition-opacity", pending && "opacity-60")} aria-busy={pending}>
      <button
        type="button"
        onClick={() => setFiltersOpen((value) => !value)}
        aria-expanded={filtersOpen}
        aria-controls="directory-filters"
        className="mb-3 flex w-full items-center justify-between border border-border bg-paper px-4 py-3 text-left lg:hidden"
      >
        <span className="text-[0.8125rem] font-medium text-forest">
          Filters{activeCount > 0 ? ` (${activeCount})` : ""}
        </span>
        <span aria-hidden="true" className="text-lg leading-none text-muted">
          {filtersOpen ? "−" : "+"}
        </span>
      </button>

      <div id="directory-filters" className={cn(filtersOpen ? "block" : "hidden", "lg:block")}>
        {!hideSearch ? (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              push({ q: query.trim() || undefined });
            }}
            className="mb-5"
          >
            <label htmlFor="plant-filter-search" className="text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-muted">
              Search plants
            </label>
            <div className="mt-1.5 flex gap-1.5">
              <input
                id="plant-filter-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Common or scientific name"
                className="h-10 w-full rounded-md border border-border bg-paper px-3 text-sm outline-none focus:border-forest"
              />
              <button
                type="submit"
                className="h-10 shrink-0 rounded-md bg-forest px-3 text-sm font-medium text-white hover:bg-deep-forest"
              >
                Go
              </button>
            </div>
          </form>
        ) : null}

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-1 lg:gap-4">
          {selects.map((select) => (
            <div key={select.name}>
              <label
                htmlFor={`filter-${select.name}`}
                className="text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-muted"
              >
                {select.label}
              </label>
              <select
                id={`filter-${select.name}`}
                value={values[select.name] ?? ""}
                onChange={(event) => push({ [select.name]: event.target.value || undefined })}
                className="mt-1.5 h-10 w-full appearance-none rounded-md border border-border bg-paper px-2.5 text-[0.8125rem] text-charcoal outline-none focus:border-forest"
              >
                <option value="">All</option>
                {select.options.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>

        {hasFilters ? (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              startTransition(() => router.push(basePath, { scroll: false }));
            }}
            className="mt-5 text-[0.75rem] font-medium text-forest underline decoration-border underline-offset-4 hover:decoration-forest"
          >
            Clear filters
          </button>
        ) : null}
      </div>
    </div>
  );
}
