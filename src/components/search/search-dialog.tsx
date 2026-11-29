"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import type { BaseCard } from "@/types/content";
import { SanityImage } from "@/components/content/sanity-image";
import { hrefForType, typeLabel } from "@/lib/content/routes";
import { cn } from "@/lib/utils";

interface SearchResult extends Pick<BaseCard, "_id" | "_type" | "title" | "summary" | "slug"> {
  kind?: string | null;
  mainImage?: BaseCard["mainImage"];
}

const RECENT_KEY = "bioterralab:recent-searches";

function readRecent(): string[] {
  try {
    const raw = window.localStorage.getItem(RECENT_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string").slice(0, 6) : [];
  } catch {
    return [];
  }
}

export function SearchDialog({
  label = "Search",
  variant = "full",
}: {
  label?: string;
  variant?: "full" | "icon";
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [active, setActive] = useState(0);
  const [recent, setRecent] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  const close = useCallback(() => {
    setOpen(false);
    setQuery("");
    setResults([]);
    setStatus("idle");
    setActive(0);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing =
        target?.tagName === "INPUT" || target?.tagName === "TEXTAREA" || target?.isContentEditable;
      if ((event.key === "k" && (event.metaKey || event.ctrlKey)) || (event.key === "/" && !typing)) {
        event.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    setRecent(readRecent());
    const timer = window.setTimeout(() => inputRef.current?.focus(), 30);
    return () => {
      document.body.style.overflow = previous;
      window.clearTimeout(timer);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
      }
      if (event.key === "ArrowDown") {
        event.preventDefault();
        setActive((index) => Math.min(index + 1, Math.max(results.length - 1, 0)));
      }
      if (event.key === "ArrowUp") {
        event.preventDefault();
        setActive((index) => Math.max(index - 1, 0));
      }
      if (event.key === "Enter") {
        event.preventDefault();
        const selected = results[active];
        if (selected) {
          const href = hrefForType(selected._type, selected.slug?.current);
          close();
          router.push(href);
        } else if (query.trim()) {
          commit(query);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
    // commit is intentionally excluded: it depends on recent searches, which
    // should not re-bind the key handler on every keystroke.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, results, active, close, query, router]);

  useEffect(() => {
    const term = query.trim();
    if (term.length < 2) {
      setResults([]);
      setStatus("idle");
      return;
    }
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setStatus("loading");
      try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(term)}`, {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("Search request failed");
        const data = (await response.json()) as { results?: SearchResult[] };
        setResults(Array.isArray(data.results) ? data.results : []);
        setActive(0);
        setStatus("idle");
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
        setStatus("error");
      }
    }, 250);
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [query]);

  function remember(term: string) {
    const next = [term, ...recent.filter((item) => item !== term)].slice(0, 6);
    setRecent(next);
    try {
      window.localStorage.setItem(RECENT_KEY, JSON.stringify(next));
    } catch {
      // Storage can be unavailable in private mode; search still works.
    }
  }

  function commit(term: string) {
    remember(term.trim());
    close();
    router.push(`/search?q=${encodeURIComponent(term.trim())}`);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        className={cn(
          variant === "full"
            ? "flex h-10 items-center gap-2 rounded-md border border-border bg-paper px-3 text-sm text-muted transition-colors hover:border-forest/35 hover:text-forest"
            : "inline-flex h-10 w-10 items-center justify-center rounded-md text-forest transition-colors hover:bg-cream",
        )}
      >
        <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" aria-hidden="true">
          <circle cx="9" cy="9" r="6" stroke="currentColor" strokeWidth="1.5" />
          <path d="M13.5 13.5 17 17" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
        {variant === "full" ? (
          <>
            <span>{label}</span>
            <kbd className="ml-2 hidden rounded border border-border bg-cream px-1.5 py-0.5 text-[0.625rem] text-muted sm:inline">
              /
            </kbd>
          </>
        ) : (
          <span className="sr-only">{label}</span>
        )}
      </button>

      {open ? (
        <div className="fixed inset-0 z-[70]">
          <button
            type="button"
            aria-label="Close search"
            className="absolute inset-0 bg-deep-forest/40 backdrop-blur-[2px]"
            onClick={close}
          />
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="search-title"
            onKeyDown={(event) => {
              if (event.key !== "Tab" || !dialogRef.current) return;
              const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
                'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
              );
              if (focusable.length === 0) return;
              const first = focusable[0];
              const last = focusable[focusable.length - 1];
              if (!first || !last) return;
              if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
              } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
              }
            }}
            className="relative mx-auto mt-[8vh] w-[calc(100%-2rem)] max-w-2xl overflow-hidden rounded-md border border-border bg-paper shadow-soft"
          >
            <h2 id="search-title" className="sr-only">
              Search BioTerraLab
            </h2>
            <form
              className="flex items-center gap-3 border-b border-border px-4"
              onSubmit={(event) => {
                event.preventDefault();
                if (query.trim()) commit(query);
              }}
            >
              <svg viewBox="0 0 20 20" className="h-5 w-5 shrink-0 text-muted" fill="none" aria-hidden="true">
                <circle cx="9" cy="9" r="6" stroke="currentColor" strokeWidth="1.5" />
                <path d="M13.5 13.5 17 17" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
              <input
                ref={inputRef}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search plants, moss, materials, guides…"
                aria-label="Search query"
                autoComplete="off"
                className="h-14 w-full bg-transparent text-[0.9375rem] text-charcoal outline-none placeholder:text-muted"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    inputRef.current?.focus();
                  }}
                  className="rounded px-2 py-1 text-xs text-muted hover:text-forest"
                >
                  Clear
                </button>
              ) : null}
              <button
                type="button"
                onClick={close}
                className="hidden rounded border border-border px-1.5 py-1 text-[0.625rem] text-muted sm:inline"
              >
                Esc
              </button>
            </form>

            <div className="max-h-[55vh] overflow-y-auto px-2 py-2">
              {status === "loading" ? (
                <p className="px-3 py-6 text-sm text-muted" role="status">
                  Searching…
                </p>
              ) : null}

              {status === "error" ? (
                <p className="px-3 py-6 text-sm text-[#8c3627]" role="alert">
                  Search is unavailable right now. Try again in a moment.
                </p>
              ) : null}

              {status !== "loading" && query.trim().length >= 2 && results.length === 0 ? (
                <div className="px-3 py-6">
                  <p className="text-sm text-charcoal">No matches for “{query.trim()}”.</p>
                  <p className="mt-1 text-sm text-muted">
                    Try a genus, a material, or a problem such as “mould” or “humidity”.
                  </p>
                </div>
              ) : null}

              {results.length > 0 ? (
                <ul role="listbox" aria-label="Search results" className="space-y-0.5">
                  {results.map((result, index) => {
                    const href = hrefForType(result._type, result.slug?.current);
                    return (
                      <li key={result._id} role="option" aria-selected={index === active}>
                        <Link
                          href={href}
                          onClick={() => {
                            remember(query.trim());
                            close();
                          }}
                          onMouseEnter={() => setActive(index)}
                          className={cn(
                            "flex items-start gap-3 rounded px-3 py-3",
                            index === active ? "bg-cream" : "hover:bg-cream/70",
                          )}
                        >
                          {result.mainImage?.image?.asset?._ref ? (
                            <span className="relative h-11 w-11 shrink-0 overflow-hidden border border-border bg-mist">
                              <SanityImage
                                image={result.mainImage}
                                alt={result.mainImage?.alt ?? result.title}
                                sizes="44px"
                                showPendingLabel={false}
                              />
                            </span>
                          ) : null}
                          <span className="mt-0.5 shrink-0 rounded border border-border bg-paper px-1.5 py-0.5 text-[0.625rem] uppercase tracking-wide text-muted">
                            {typeLabel(result._type)}
                          </span>
                          <span className="min-w-0">
                            <span className="block truncate text-sm font-medium text-charcoal">{result.title}</span>
                            {result.summary ? (
                              <span className="mt-0.5 line-clamp-2 block text-[0.8125rem] leading-relaxed text-muted">
                                {result.summary}
                              </span>
                            ) : null}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              ) : null}

              {!query.trim() && recent.length > 0 ? (
                <div className="px-3 py-3">
                  <p className="text-[0.6875rem] font-medium uppercase tracking-[0.12em] text-muted">Recent searches</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {recent.map((term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => setQuery(term)}
                        className="rounded-full border border-border bg-paper px-3 py-1 text-xs text-charcoal transition-colors hover:border-forest/30 hover:text-forest"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}

              {!query.trim() && recent.length === 0 ? (
                <div className="px-3 py-4 text-sm text-muted">
                  <p>Search across the plant database, materials, substrates, guides, articles, scapes and glossary.</p>
                  <p className="mt-2">Use ↑ ↓ to move, Enter to open.</p>
                </div>
              ) : null}
            </div>

            <div className="flex items-center justify-between border-t border-border bg-cream/60 px-4 py-2 text-[0.6875rem] text-muted">
              <span>Search covers published content only.</span>
              {query.trim() ? (
                <button type="button" onClick={() => commit(query)} className="text-forest hover:underline">
                  View all results
                </button>
              ) : (
                <span>Enter a term to search</span>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
