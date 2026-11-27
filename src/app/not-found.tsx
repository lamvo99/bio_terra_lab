import Link from "next/link";
import type { Metadata } from "next";
import { SanityImage } from "@/components/content/sanity-image";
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
      <div className="relative aspect-[4/3] overflow-hidden rounded-md border border-border">
        <SanityImage image={null} fallbackSeed="not-found" fallbackVariant="moss" alt="" sizes="(max-width: 768px) 100vw, 50vw" />
      </div>
    </div>
  );
}
