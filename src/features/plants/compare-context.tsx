"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

export interface CompareItem {
  id: string;
  title: string;
  slug: string;
  scientificName: string;
  image?: string | null;
}

interface CompareContextValue {
  items: CompareItem[];
  isFull: boolean;
  has: (id: string) => boolean;
  toggle: (item: CompareItem) => void;
  remove: (id: string) => void;
  clear: () => void;
}

const STORAGE_KEY = "bioterralab:compare";
const MAX = 4;
const CompareContext = createContext<CompareContextValue | null>(null);

function safeRead(): CompareItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is CompareItem => Boolean(item && typeof item === "object" && "id" in item && "title" in item))
      .slice(0, MAX);
  } catch {
    return [];
  }
}

export function CompareProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CompareItem[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setItems(safeRead());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Storage can be unavailable in private mode; selection still works for this page view.
    }
  }, [items, ready]);

  const toggle = useCallback((item: CompareItem) => {
    setItems((current) => {
      if (current.some((existing) => existing.id === item.id)) {
        return current.filter((existing) => existing.id !== item.id);
      }
      if (current.length >= MAX) return current;
      return [...current, item];
    });
  }, []);

  const remove = useCallback((id: string) => setItems((current) => current.filter((item) => item.id !== id)), []);
  const clear = useCallback(() => setItems([]), []);
  const value = useMemo<CompareContextValue>(
    () => ({
      items,
      isFull: items.length >= MAX,
      has: (id) => items.some((item) => item.id === id),
      toggle,
      remove,
      clear,
    }),
    [items, toggle, remove, clear],
  );

  return <CompareContext.Provider value={value}>{children}</CompareContext.Provider>;
}

export function useCompare(): CompareContextValue {
  const value = useContext(CompareContext);
  if (!value) throw new Error("useCompare must be used inside CompareProvider");
  return value;
}

export function CompareButton({ item }: { item: CompareItem }) {
  const { has, isFull, toggle } = useCompare();
  const selected = has(item.id);
  const disabled = !selected && isFull;
  return (
    <button
      type="button"
      onClick={() => toggle(item)}
      aria-pressed={selected}
      aria-label={selected ? `Remove ${item.title} from comparison` : `Add ${item.title} to comparison`}
      title={selected ? "Remove from comparison" : disabled ? "Comparison is full (4 plants)" : "Add to comparison"}
      disabled={disabled}
      className={cn(
        "absolute right-2 top-2 z-20 inline-flex h-8 w-8 items-center justify-center border font-mono text-[0.875rem] backdrop-blur-sm transition-colors",
        selected
          ? "border-leaf bg-leaf text-accent-contrast"
          : "border-line bg-surface/90 text-ink hover:border-leaf hover:bg-sunken",
        disabled && "cursor-not-allowed opacity-40",
      )}
    >
      <span aria-hidden="true">{selected ? "✓" : "+"}</span>
    </button>
  );
}

export function CompareTray() {
  const { items, remove, clear } = useCompare();
  const pathname = usePathname();
  if (items.length === 0 || pathname === "/plants/compare") return null;

  return (
    <aside
      aria-label="Plant comparison tray"
      className="fixed inset-x-3 bottom-3 z-40 border border-line bg-surface/98 p-2 shadow-lift backdrop-blur-md sm:left-auto sm:right-5 sm:w-[min(34rem,calc(100vw-2.5rem))]"
    >
      <div className="flex items-center justify-between gap-4 border-b border-line px-1 pb-2">
        <p className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-warm" aria-live="polite">
          Comparison · {items.length}/4
        </p>
        <button
          type="button"
          onClick={clear}
          className="font-mono text-[0.5625rem] uppercase tracking-[0.1em] text-muted underline underline-offset-2 hover:text-ink"
        >
          Clear
        </button>
      </div>
      <ul className="flex items-center gap-2 overflow-x-auto py-2 scrollbar-none">
        {items.map((item) => (
          <li key={item.id} className="flex shrink-0 items-center gap-2 border border-line bg-sunken/40 p-1 pr-2">
            {item.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={item.image} alt="" className="h-8 w-8 object-cover" />
            ) : (
              <span aria-hidden="true" className="flex h-8 w-8 items-center justify-center bg-surface font-mono text-[0.5rem] text-muted">
                {item.title.slice(0, 2).toUpperCase()}
              </span>
            )}
            <span className="max-w-[8rem] truncate text-[0.6875rem] text-ink">{item.title}</span>
            <button
              type="button"
              onClick={() => remove(item.id)}
              aria-label={`Remove ${item.title} from comparison`}
              className="text-muted hover:text-ink"
            >
              ×
            </button>
          </li>
        ))}
      </ul>
      <div className="flex items-center justify-between gap-3 border-t border-line pt-2">
        <span className="px-1 text-[0.625rem] leading-snug text-muted">Up to four plants.</span>
        <Link
          href={`/plants/compare?ids=${items.map((item) => encodeURIComponent(item.id)).join(",")}`}
          className="inline-flex h-9 items-center bg-brand px-3 text-[0.75rem] font-medium text-inverse hover:bg-deep"
        >
          Compare {items.length} {items.length === 1 ? "plant" : "plants"} →
        </Link>
      </div>
    </aside>
  );
}
