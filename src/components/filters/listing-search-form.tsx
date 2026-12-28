"use client";

import { useEffect, useState } from "react";

/**
 * Native GET search form for static listing hubs. It submits through the
 * browser (so the static page is served from the CDN), then restores the
 * query term from the URL so the input stays in sync after navigation.
 */
export function ListingSearchForm({
  action,
  inputId,
  label,
  placeholder,
}: {
  action: string;
  inputId: string;
  label: string;
  placeholder: string;
}) {
  const [value, setValue] = useState("");

  useEffect(() => {
    const sync = () => setValue(new URLSearchParams(window.location.search).get("q") ?? "");
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);

  return (
    <form action={action} method="get" role="search" className="flex max-w-md gap-2">
      <label htmlFor={inputId} className="sr-only">
        {label}
      </label>
      <input
        id={inputId}
        name="q"
        type="search"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder={placeholder}
        className="h-11 w-full rounded-md border border-line bg-surface px-3 text-sm outline-none focus:border-brand"
      />
      <button type="submit" className="h-11 shrink-0 rounded-md bg-brand px-4 text-sm font-medium text-inverse">
        Search
      </button>
    </form>
  );
}
