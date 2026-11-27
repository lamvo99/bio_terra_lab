"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Keep client-side logging free of secrets and personal data.
    console.error("Page error", error.digest ?? error.message);
  }, [error]);

  return (
    <div className="container-page py-24">
      <p className="eyebrow">Something went wrong</p>
      <h1 className="mt-4 max-w-2xl text-4xl md:text-5xl">This page could not load its content.</h1>
      <p className="mt-4 max-w-xl text-[1.0625rem] leading-relaxed text-muted">
        The content service may be temporarily unavailable. Nothing has been changed on your side. You can retry, or
        keep browsing the static parts of the site.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={reset}
          className="inline-flex h-11 items-center rounded-md bg-forest px-5 text-sm font-medium text-white hover:bg-deep-forest"
        >
          Try again
        </button>
        <Link
          href="/"
          className="inline-flex h-11 items-center rounded-md border border-forest/25 px-5 text-sm font-medium text-forest hover:bg-cream"
        >
          Back to the homepage
        </Link>
      </div>
      {error.digest ? <p className="mt-6 text-[0.6875rem] text-muted">Reference: {error.digest}</p> : null}
    </div>
  );
}
