import Link from "next/link";
import type { ReactNode } from "react";
import { SanityImage } from "@/components/content/sanity-image";
import { ConfidenceBadge } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";

export type ArtVariant = "tropical" | "fern" | "moss" | "stone" | "water" | "desert" | "carnivorous" | "default";

export function ContentCard({
  href,
  title,
  eyebrow,
  summary,
  image,
  imageSeed,
  imageVariant,
  aspect = "landscape",
  topBadge,
  meta,
  confidence,
  className,
  priority,
}: {
  href: string;
  title: string;
  eyebrow?: ReactNode;
  summary?: string;
  image?: Parameters<typeof SanityImage>[0]["image"];
  imageSeed: string;
  imageVariant?: ArtVariant;
  aspect?: "landscape" | "portrait" | "square" | "wide";
  topBadge?: ReactNode;
  meta?: ReactNode;
  confidence?: string | null;
  className?: string;
  priority?: boolean;
}) {
  const aspectClass = {
    landscape: "aspect-[4/3]",
    portrait: "aspect-[3/4]",
    square: "aspect-square",
    wide: "aspect-[16/9]",
  }[aspect];

  return (
    <article
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-md border border-border bg-paper transition-colors hover:border-forest/25",
        className,
      )}
    >
      <Link href={href} className="block focus-visible:outline-offset-[-3px]" tabIndex={-1} aria-hidden="true">
        <div className={cn("relative overflow-hidden", aspectClass)}>
          <div className="absolute inset-0 transition-transform duration-500 ease-out group-hover:scale-[1.025]">
            <SanityImage
              image={image}
              fallbackSeed={imageSeed}
              fallbackVariant={imageVariant}
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              priority={priority}
            />
          </div>
          {topBadge ? <div className="absolute left-3 top-3 z-10">{topBadge}</div> : null}
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-3">
          {eyebrow ? (
            <p className="text-[0.6875rem] font-medium uppercase tracking-[0.12em] text-muted">{eyebrow}</p>
          ) : (
            <span />
          )}
          <ConfidenceBadge value={confidence} />
        </div>

        <h3 className="mt-2 font-display text-[1.3rem] leading-[1.2] text-deep-forest">
          <Link href={href} className="transition-colors hover:text-forest">
            {title}
          </Link>
        </h3>

        {summary ? (
          <p className="mt-2 line-clamp-3 text-[0.875rem] leading-relaxed text-muted">{summary}</p>
        ) : null}

        {meta ? <div className="mt-auto pt-4 text-[0.75rem] text-muted">{meta}</div> : null}
      </div>
    </article>
  );
}

export function CardGrid({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:gap-6", className)}>{children}</div>
  );
}
