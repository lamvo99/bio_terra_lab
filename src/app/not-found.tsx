import Link from "next/link";
import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <div className="container-page grid items-center gap-10 py-20 md:grid-cols-2 md:py-28">
      <div>
        <p className="eyebrow">404 — Off the map</p>
        <h1 className="mt-4 text-5xl leading-[1.02] md:text-6xl">This path has grown over.</h1>
        <p className="mt-5 max-w-md text-[1.0625rem] leading-relaxed text-muted">
          The page you asked for does not exist, or it has moved. Try the plant database, the tools, or search the site.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink href="/plants">Browse plants</ButtonLink>
          <ButtonLink href="/tools" variant="secondary">
            Open the tools
          </ButtonLink>
        </div>
        <p className="mt-6 text-sm text-muted">
          Or return to the{" "}
          <Link href="/" className="link-underline text-forest">
            homepage
          </Link>
          .
        </p>
      </div>
      <div className="relative flex aspect-[4/3] flex-col justify-between overflow-hidden border border-border bg-deep-forest p-6 text-cream md:p-8">
        <div className="flex items-center justify-between gap-4 text-[0.5625rem] font-semibold uppercase tracking-[0.18em] text-cream/55">
          <span>Field note</span>
          <span>404 / Not in archive</span>
        </div>
        <div className="flex flex-col items-center text-center">
          <p aria-hidden="true" className="font-display text-[5.5rem] leading-none text-cream/[0.08] md:text-[7rem]">
            404
          </p>
          <svg viewBox="0 0 40 24" className="mt-2 h-10 w-20 text-cream/25" fill="none" aria-hidden="true">
            <path d="M2 20h36M7 20V9m0 3c0-3 2.2-5 5.5-5 0 3-2.2 5-5.5 5Zm0 4c0-2.5-1.8-4-4.5-4 0 2.5 1.9 4 4.5 4Zm22 4V6m0 3c0-3 2.2-5 5.5-5 0 3-2.2 5-5.5 5Zm0 4c0-2.5-1.8-4-4.5-4 0 2.5 1.9 4 4.5 4Z" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
          </svg>
        </div>
        <p className="border-t border-cream/15 pt-3 text-[0.6875rem] leading-relaxed text-cream/60">
          No species, build or essay lives at this address. The archive is still here.
        </p>
      </div>
    </div>
  );
}
