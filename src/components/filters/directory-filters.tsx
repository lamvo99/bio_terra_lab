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
  searchLabel = "Search plants",
  searchPlaceholder = "Common or scientific name",
  searchId = "plant-filter-search",
  onChange,
}: {
  basePath: string;
  values: Record<string, string | undefined>;
  selects: SelectFilter[];
  hideSearch?: boolean;
  searchLabel?: string;
  searchPlaceholder?: string;
  searchId?: string;
  onChange?: (next: Record<string, string>) => void;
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
    const merged = { ...values, ...next };
    const clean: Record<string, string> = {};
    for (const [key, value] of Object.entries(merged)) {
      if (value && key !== "page") clean[key] = value;
    }
    if (onChange) {
      onChange(clean);
      return;
    }
    const params = new URLSearchParams(clean);
    const search = params.toString();
    startTransition(() => {
      router.push(search ? `${basePath}?${search}` : basePath, { scroll: false });
    });
  }

  function clear() {
    setQuery("");
    if (onChange) {
      onChange({});
      return;
    }
    startTransition(() => router.push(basePath, { scroll: false }));
  }

  const hasFilters = Boolean(
    values.q || values.group || values.difficulty || values.light || values.humidity || values.toxicity || values.sort,
  );

  return (
    <div className={cn("min-w-0 transition-opacity", pending && "opacity-60")} aria-busy={pending}>
      <button
        type="button"
        onClick={() => setFiltersOpen((value) => !value)}
        aria-expanded={filtersOpen}
        aria-controls="directory-filters"
        className="mb-3 flex w-full items-center justify-between border border-line bg-surface px-4 py-3 text-left lg:hidden"
      >
        <span className="text-[0.8125rem] font-medium text-ink">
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
            <label htmlFor={searchId} className="text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-muted">
              {searchLabel}
            </label>
            <div className="mt-1.5 flex gap-1.5">
              <input
                id={searchId}
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={searchPlaceholder}
                className="h-10 w-full min-w-0 rounded-md border border-line bg-surface px-3 text-sm outline-none focus:border-brand"
              />
              <button
                type="submit"
                className="h-10 shrink-0 rounded-md bg-brand px-3 text-sm font-medium text-inverse hover:bg-deep"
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
                className="mt-1.5 h-10 w-full min-w-0 appearance-none rounded-md border border-line bg-surface px-2.5 text-[0.8125rem] text-ink outline-none focus:border-brand"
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
            onClick={clear}
            className="mt-5 text-[0.75rem] font-medium text-ink underline decoration-line underline-offset-4 hover:decoration-leaf"
          >
            Clear filters
          </button>
        ) : null}
      </div>
    </div>
  );
}
