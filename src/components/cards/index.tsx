import Link from "next/link";
import type { ReactNode } from "react";
import type {
  ArticleSummary,
  GlossarySummary,
  GuideSummary,
  IndoorSpaceCard,
  MaterialCard,
  PlantCard,
  ProblemSummary,
  ScapeCard,
  SubstrateCard,
  TerrariumTypeCard,
  ToolSummary,
} from "@/types/content";
import { slugOf } from "@/lib/content/routes";
import { formatDate, humanLevel } from "@/lib/utils";
import { SanityImage } from "@/components/content/sanity-image";
import { imageUrl } from "@/sanity/lib/image";
import { Badge } from "@/components/ui/primitives";
import { CompareButton } from "@/features/plants/compare-context";
import { BotanicalPlate, ClocheFrame, EcosystemDiagram, ParamGauge, RoomPlacementDiagram, StrataSection } from "@/components/ui/lab";
import {
  buildScapeLayers,
  difficultyLabel,
  difficultyLevel,
  levelGauge,
  plantGroupLabel,
} from "@/lib/content/labels";
import { cn } from "@/lib/utils";

export function CardGrid({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3", className)}>{children}</div>
  );
}

function hasImage(image?: { image?: { asset?: { _ref?: string } | null } | null } | null): boolean {
  return Boolean(image?.image?.asset?._ref);
}

function MetaRow({
  children,
  className,
  inverse,
}: {
  children: ReactNode;
  className?: string;
  inverse?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[0.6875rem]",
        inverse ? "text-inverse/60" : "text-muted",
        className,
      )}
    >
      {children}
    </div>
  );
}

function Dot() {
  return <span aria-hidden="true" className="text-line">/</span>;
}

function TitleLink({
  href,
  children,
  className,
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Link href={href} className={cn("transition-colors hover:text-ink/80", className)}>
      {children}
    </Link>
  );
}

/* ------------------------------- Plant ---------------------------------- */

export function PlantCardItem({
  plant,
  priority,
  showCompare,
}: {
  plant: PlantCard;
  priority?: boolean;
  showCompare?: boolean;
}) {
  return (
    <article className="card-lab card-accent-plant group relative flex h-full flex-col p-3">
      {showCompare ? (
        <CompareButton
          item={{
            id: plant._id,
            title: plant.title,
            slug: plant.slug.current,
            scientificName: plant.scientificName,
            image: imageUrl(plant.mainImage?.image, 80, 80),
          }}
        />
      ) : null}
      <Link href={`/plants/${slugOf(plant)}`} className="block" tabIndex={-1} aria-hidden="true">
        <ClocheFrame
          label={plantGroupLabel(plant.plantGroup)}
          innerClassName="aspect-[4/5] bg-sunken"
          className="transition-transform duration-500 ease-out group-hover:-translate-y-0.5"
        >
          <div className="relative h-full w-full">
            {hasImage(plant.mainImage) ? (
              <SanityImage
                image={plant.mainImage}
                fallbackSeed={slugOf(plant)}
                alt={plant.mainImage?.alt ?? `${plant.title} (${plant.scientificName})`}
                sizes="(max-width: 640px) 100vw, (max-width: 1200px) 50vw, 30vw"
                priority={priority}
              />
            ) : (
              <BotanicalPlate title={plant.title} scientificName={plant.scientificName} compact />
            )}
          </div>
        </ClocheFrame>
      </Link>

      <div className="flex flex-1 flex-col border-t border-line/80 px-1 pt-3">
        <div className="flex items-center gap-2.5">
          <span className="card-tile card-tile-sm" aria-hidden="true">
            PL
          </span>
          <p className="font-mono text-[0.625rem] italic leading-snug text-muted">{plant.scientificName}</p>
        </div>
        <h3 className="mt-2 font-display text-[1.35rem] leading-[1.12] text-ink">
          <TitleLink href={`/plants/${slugOf(plant)}`}>{plant.title}</TitleLink>
        </h3>

        <p className="mt-2 line-clamp-2 text-[0.8125rem] leading-relaxed text-muted">{plant.summary}</p>

        <div className="mt-3 grid grid-cols-3 gap-2.5">
          <ParamGauge
            compact
            label="Light"
            value={humanLevel(plant.lightLevel)}
            level={levelGauge(plant.lightLevel)}
            tone="light"
          />
          <ParamGauge
            compact
            label="Humidity"
            value={humanLevel(plant.humidity)}
            level={levelGauge(plant.humidity)}
            tone="humidity"
          />
          <ParamGauge
            compact
            label="Difficulty"
            value={difficultyLabel(plant.difficulty)}
            level={difficultyLevel(plant.difficulty)}
            tone="difficulty"
          />
        </div>

        <div className="mt-auto flex items-center justify-between border-t border-line pt-2.5 font-mono text-[0.625rem] text-muted">
          <span>{plant.toxicity === "unknown" || !plant.toxicity ? "Pet safety unverified" : humanLevel(plant.toxicity)}</span>
          <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">
            →
          </span>
        </div>
      </div>
    </article>
  );
}

/* ------------------------------ Material -------------------------------- */

export function MaterialCardItem({ material }: { material: MaterialCard }) {
  return (
    <article className="card-lab card-accent-material group flex overflow-hidden">
      <Link
        href={`/materials/${slugOf(material)}`}
        className="block w-[38%] min-w-[7.5rem] shrink-0 overflow-hidden bg-sunken sm:w-[34%]"
        tabIndex={-1}
        aria-hidden="true"
      >
        <div className="relative aspect-square h-full w-full">
          <SanityImage
            image={material.mainImage}
            fallbackSeed={slugOf(material)}
            alt={material.mainImage?.alt ?? material.title}
            sizes="(max-width: 768px) 35vw, 15vw"
          />
        </div>
      </Link>

      <div className="flex min-w-0 flex-1 flex-col border-l border-line/80 p-4">
        <div className="flex items-center gap-2.5">
          <span className="card-tile card-tile-sm" aria-hidden="true">
            MT
          </span>
          <p className="text-[0.5625rem] font-semibold uppercase tracking-[0.16em] text-warm">
            {humanLevel(material.materialType)}
          </p>
        </div>
        <h3 className="mt-2 font-display text-[1.2rem] leading-tight text-ink">
          <TitleLink href={`/materials/${slugOf(material)}`}>{material.title}</TitleLink>
        </h3>
        <p className="mt-2 line-clamp-3 text-[0.8125rem] leading-relaxed text-muted">{material.summary}</p>

        <dl className="mt-auto grid grid-cols-2 gap-2 border-t border-line pt-3 text-[0.6875rem]">
          <div>
            <dt className="uppercase tracking-[0.12em] text-muted">Retention</dt>
            <dd className="mt-0.5 text-ink">{humanLevel(material.waterRetention)}</dd>
          </div>
          <div>
            <dt className="uppercase tracking-[0.12em] text-muted">Drainage</dt>
            <dd className="mt-0.5 text-ink">{humanLevel(material.drainage)}</dd>
          </div>
        </dl>
      </div>
    </article>
  );
}

/* ----------------------------- Ecosystem -------------------------------- */

export function TerrariumTypeCardItem({
  ecosystem,
  priority,
  featured,
  className,
}: {
  ecosystem: TerrariumTypeCard;
  priority?: boolean;
  featured?: boolean;
  className?: string;
}) {
  return (
    <article className={cn("card-lab card-accent-ecosystem group relative overflow-hidden", className)}>
      <Link href={`/terrarium-types/${slugOf(ecosystem)}`} className={cn("relative block", featured && "sm:h-full")}>
        <span className="card-tile card-tile-overlay" aria-hidden="true">
          EC
        </span>
        <div
          className={cn(
            "relative bg-sunken",
            featured ? "aspect-[4/3] sm:aspect-auto sm:h-full sm:min-h-[24rem]" : "aspect-[3/4]",
          )}
        >
          <div className="absolute inset-0 transition-transform duration-[700ms] ease-out group-hover:scale-[1.03]">
            {hasImage(ecosystem.mainImage) ? (
              <SanityImage
                image={ecosystem.mainImage}
                fallbackSeed={slugOf(ecosystem)}
                alt={ecosystem.mainImage?.alt ?? ecosystem.title}
                sizes={featured ? "(max-width: 640px) 100vw, 66vw" : "(max-width: 640px) 100vw, (max-width: 1200px) 50vw, 30vw"}
                priority={priority}
              />
            ) : (
              <EcosystemDiagram title={ecosystem.title} enclosure={ecosystem.enclosureType} />
            )}
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-deep/90 via-deep/20 to-transparent" />
          <div className={cn("absolute inset-x-0 bottom-0 text-inverse", featured ? "p-6 lg:p-8" : "p-5")}>
            <p className="text-[0.5625rem] font-semibold uppercase tracking-[0.2em] text-inverse/75">
              {humanLevel(ecosystem.enclosureType)} ecosystem
            </p>
            <h3
              className={cn(
                "mt-2 font-display leading-[1.1] text-inverse",
                featured ? "text-[2rem] lg:text-[2.6rem]" : "text-[1.65rem]",
              )}
            >
              {ecosystem.title}
            </h3>
            <p className={cn("mt-2 text-[0.8125rem] leading-relaxed text-inverse/80", featured ? "max-w-xl" : "line-clamp-2")}>
              {ecosystem.summary}
            </p>
            <div className="mt-3 flex items-center justify-between border-t border-inverse/20 pt-2.5 text-[0.6875rem] text-inverse/70">
              <span>{difficultyLabel(ecosystem.difficulty)} build</span>
              <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">
                →
              </span>
            </div>
          </div>
        </div>
      </Link>
    </article>
  );
}

/* --------------------------------- Scape -------------------------------- */

export function ScapeCardItem({ scape, priority }: { scape: ScapeCard; priority?: boolean }) {
  const height = scape.dimensions?.height ?? 30;
  const layers = buildScapeLayers(scape.substrateRecipe, height, scape.layers);

  return (
    <article className="card-lab card-accent-scape group flex h-full flex-col p-3">
      <Link href={`/scapes/${slugOf(scape)}`} className="block" tabIndex={-1} aria-hidden="true">
        {hasImage(scape.mainImage) ? (
          <div className="relative aspect-[16/10] overflow-hidden rounded-lg border border-line bg-sunken">
            <div className="absolute inset-0 transition-transform duration-500 ease-out group-hover:scale-[1.02]">
              <SanityImage
                image={scape.mainImage}
                fallbackSeed={slugOf(scape)}
                alt={scape.mainImage?.alt ?? `${scape.title} design plan`}
                sizes="(max-width: 768px) 100vw, 50vw"
                priority={priority}
              />
            </div>
            <span className="absolute left-3 top-3 bg-deep/85 px-2.5 py-1 font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-inverse backdrop-blur-sm">
              {scape.ecosystemType?.title ?? "Scape"}
            </span>
            <span className="card-tile card-tile-overlay left-auto right-3" aria-hidden="true">
              SC
            </span>
          </div>
        ) : (
          <div className="overflow-hidden rounded-lg border border-line bg-surface">
            <StrataSection
              compact
              layers={layers}
              title="Substrate plan"
              caption={
                scape.substrateRecipe
                  ? scape.substrateRecipe.title
                  : "Derived from the container height; open the build for material notes."
              }
            />
          </div>
        )}
      </Link>

      <div className="mt-3 flex flex-1 flex-col border-t border-line/80 px-1 pt-3">
        <div className="flex items-start justify-between gap-4">
          <h3 className="font-display text-[1.4rem] leading-tight text-ink">
            <TitleLink href={`/scapes/${slugOf(scape)}`}>{scape.title}</TitleLink>
          </h3>
          <span className="shrink-0 pt-1 font-mono text-[0.625rem] text-muted">
            {scape.setupTimeHours ? `est. ${scape.setupTimeHours} h` : ""}
          </span>
        </div>
        <p className="mt-1 line-clamp-2 text-[0.8125rem] leading-relaxed text-muted">{scape.summary}</p>
        <MetaRow className="mt-auto pt-3">
          <span>Design plan · {difficultyLabel(scape.buildDifficulty)}</span>
          {scape.dimensions ? (
            <>
              <Dot />
              <span>
                {scape.dimensions.width} × {scape.dimensions.length} × {scape.dimensions.height}{" "}
                {scape.dimensions.unit}
              </span>
            </>
          ) : null}
        </MetaRow>
      </div>
    </article>
  );
}

/* --------------------------------- Guide -------------------------------- */

export function GuideCardItem({ guide }: { guide: GuideSummary }) {
  return (
    <article className="card-lab card-accent-guide group p-4">
      <div className="flex gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2.5">
            <span className="card-tile card-tile-sm" aria-hidden="true">
              GD
            </span>
            <p className="text-[0.5625rem] font-semibold uppercase tracking-[0.16em] text-ink/75">
              {guide.category?.title ?? "Guide"}
            </p>
          </div>
          <h3 className="mt-2 font-display text-[1.3rem] leading-[1.2] text-ink">
            <TitleLink href={`/guides/${slugOf(guide)}`}>{guide.title}</TitleLink>
          </h3>
          <p className="mt-2 line-clamp-2 text-[0.8125rem] leading-relaxed text-muted">{guide.summary}</p>
        </div>
        {hasImage(guide.mainImage) ? (
          <Link
            href={`/guides/${slugOf(guide)}`}
            tabIndex={-1}
            aria-hidden="true"
            className="relative h-[5.5rem] w-[5.5rem] shrink-0 overflow-hidden rounded-lg bg-sunken"
          >
            <SanityImage
              image={guide.mainImage}
              fallbackSeed={slugOf(guide)}
              alt={guide.mainImage?.alt ?? guide.title}
              sizes="88px"
            />
          </Link>
        ) : (
          <span aria-hidden="true" className="hidden w-4 shrink-0 border-t border-brand/30 pt-2 sm:block" />
        )}
      </div>
      <MetaRow className="mt-3">
        <span>{difficultyLabel(guide.difficulty)}</span>
        {guide.readingTime ? (
          <>
            <Dot />
            <span>{guide.readingTime} min read</span>
          </>
        ) : null}
        {guide.estimatedTimeMinutes ? (
          <>
            <Dot />
            <span>~{Math.round(guide.estimatedTimeMinutes / 60)} h project</span>
          </>
        ) : null}
      </MetaRow>
    </article>
  );
}

/* -------------------------------- Article ------------------------------- */

export function ArticleCardItem({
  article,
  featured,
}: {
  article: ArticleSummary;
  featured?: boolean;
}) {
  const image = hasImage(article.mainImage);

  if (!image && featured) {
    return (
      <article className="card-lab card-lab-inverse card-accent-article group bg-deep text-inverse">
        <Link
          href={`/blog/${slugOf(article)}`}
          className="grid gap-8 p-6 md:p-8 lg:grid-cols-[minmax(0,1fr)_15rem] lg:items-end lg:p-10"
        >
          <div>
            <MetaRow inverse>
              <span className="card-tile card-tile-sm" aria-hidden="true">
                AR
              </span>
              <span className="font-semibold uppercase tracking-[0.14em] text-chlorophyll">
                {article.category?.title ?? "Blog"}
              </span>
              {article.publishedAt ? (
                <>
                  <Dot />
                  <span>{formatDate(article.publishedAt, { day: "numeric", month: "short", year: "numeric" })}</span>
                </>
              ) : null}
            </MetaRow>
            <h3 className="mt-4 max-w-4xl font-display text-[2.1rem] leading-[1.03] text-inverse md:text-[3rem]">
              {article.title}
            </h3>
            <p className="mt-4 max-w-2xl text-[0.9375rem] leading-relaxed text-inverse/75">{article.summary}</p>
          </div>
          <div className="border-t border-inverse/20 pt-4 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
            <p className="text-[0.6875rem] leading-relaxed text-inverse/55">
              {article.author?.name ?? "BioTerraLab editorial team"}
              {article.readingTime ? ` · ${article.readingTime} min read` : ""}
            </p>
            <span className="mt-4 inline-flex items-center gap-2 text-[0.75rem] font-medium text-inverse">
              Read the essay
              <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">→</span>
            </span>
          </div>
        </Link>
      </article>
    );
  }

  if (!image) {
    return (
      <article className="card-lab card-accent-article group flex flex-col">
        <div className="flex flex-1 flex-col p-5">
          <MetaRow>
            <span className="card-tile card-tile-sm" aria-hidden="true">
              AR
            </span>
            <span className="font-semibold uppercase tracking-[0.14em] text-leaf">
              {article.category?.title ?? "Blog"}
            </span>
            {article.publishedAt ? (
              <>
                <Dot />
                <span>{formatDate(article.publishedAt, { day: "numeric", month: "short", year: "numeric" })}</span>
              </>
            ) : null}
          </MetaRow>
          <h3 className="mt-3 font-display text-[1.4rem] leading-[1.18] text-ink">
            <TitleLink href={`/blog/${slugOf(article)}`}>{article.title}</TitleLink>
          </h3>
          <p className="mt-2 line-clamp-3 text-[0.875rem] leading-relaxed text-muted">{article.summary}</p>
          <MetaRow className="mt-auto pt-4">
            {article.author?.name ? <span>{article.author.name}</span> : null}
            {article.readingTime ? (
              <>
                {article.author?.name ? <Dot /> : null}
                <span>{article.readingTime} min read</span>
              </>
            ) : null}
          </MetaRow>
        </div>
      </article>
    );
  }

  return (
    <article className="card-lab card-accent-article group flex flex-col overflow-hidden">
      <Link href={`/blog/${slugOf(article)}`} className="relative block overflow-hidden" tabIndex={-1} aria-hidden="true">
        <div className={cn("relative bg-sunken", featured ? "aspect-[16/9] lg:aspect-[21/9]" : "aspect-[16/9]")}>
          <div className="absolute inset-0 transition-transform duration-[650ms] ease-out group-hover:scale-[1.025]">
            <SanityImage
              image={article.mainImage}
              fallbackSeed={slugOf(article)}
              alt={article.mainImage?.alt ?? article.title}
              sizes={featured ? "(max-width: 1024px) 100vw, 84rem" : "(max-width: 768px) 100vw, 33vw"}
            />
          </div>
        </div>
        <span className="card-tile card-tile-overlay" aria-hidden="true">
          AR
        </span>
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <MetaRow>
          <span className="font-semibold uppercase tracking-[0.14em] text-leaf">
            {article.category?.title ?? "Blog"}
          </span>
          {article.publishedAt ? (
            <>
              <Dot />
              <span>{formatDate(article.publishedAt, { day: "numeric", month: "short", year: "numeric" })}</span>
            </>
          ) : null}
        </MetaRow>
        <h3 className={cn("mt-2 font-display leading-[1.18] text-ink", featured ? "text-[1.7rem] md:text-[2rem]" : "text-[1.4rem]")}>
          <TitleLink href={`/blog/${slugOf(article)}`}>{article.title}</TitleLink>
        </h3>
        <p className="mt-2 line-clamp-3 text-[0.875rem] leading-relaxed text-muted">{article.summary}</p>
        <MetaRow className="mt-auto pt-4">
          {article.author?.name ? <span>{article.author.name}</span> : null}
          {article.readingTime ? (
            <>
              <Dot />
              <span>{article.readingTime} min read</span>
            </>
          ) : null}
        </MetaRow>
      </div>
    </article>
  );
}

/* -------------------------------- Problem ------------------------------- */

const SEVERITY_COPY: Record<string, string> = {
  low: "Low severity",
  moderate: "Moderate severity",
  high: "High severity",
  critical: "Critical",
};

export function ProblemCardItem({ problem }: { problem: ProblemSummary }) {
  const severity = problem.severity ?? "moderate";
  const tone =
    severity === "critical" || severity === "high"
      ? "border-l-toxic"
      : severity === "moderate"
        ? "border-l-warm"
        : "border-l-leaf";

  return (
    <article className={cn("card-lab card-accent-problem group border-l-4 p-5", tone)}>
      <div className="flex items-center justify-between gap-3">
        <span className="flex items-center gap-2.5">
          <span className="card-tile card-tile-sm" aria-hidden="true">
            PR
          </span>
          <span className="text-[0.5625rem] font-semibold uppercase tracking-[0.16em] text-warm">
            Troubleshooting
          </span>
        </span>
        <span className="text-[0.625rem] uppercase tracking-[0.12em] text-muted">{SEVERITY_COPY[severity]}</span>
      </div>
      <h3 className="mt-2 font-display text-[1.3rem] leading-tight text-ink">
        <TitleLink href={`/problems/${slugOf(problem)}`}>{problem.title}</TitleLink>
      </h3>
      <p className="mt-2 line-clamp-3 text-[0.8125rem] leading-relaxed text-muted">{problem.summary}</p>
      <div className="mt-4 flex items-center justify-between border-t border-line pt-3">
        <span className="text-[0.6875rem] text-muted">Diagnose before treating</span>
        <span aria-hidden="true" className="text-muted transition-transform group-hover:translate-x-0.5">
          →
        </span>
      </div>
    </article>
  );
}

/* -------------------------------- Glossary ------------------------------ */

export function GlossaryCardItem({ term }: { term: GlossarySummary }) {
  return (
    <article className="group -mx-3 flex items-baseline justify-between gap-6 rounded-xl border-b border-line px-3 py-4 transition-colors hover:bg-surface">
      <div>
        <h3 className="font-display text-[1.35rem] text-ink">
          <TitleLink href={`/glossary/${slugOf(term)}`}>{term.term}</TitleLink>
        </h3>
        <p className="mt-1 line-clamp-2 max-w-2xl text-[0.8125rem] leading-relaxed text-muted">{term.summary}</p>
      </div>
      <span aria-hidden="true" className="shrink-0 text-muted transition-transform group-hover:translate-x-0.5">
        →
      </span>
    </article>
  );
}

/* ------------------------------ Indoor space ---------------------------- */

export function IndoorSpaceCardItem({ space }: { space: IndoorSpaceCard }) {
  if (!hasImage(space.mainImage)) {
    return (
      <article className="card-lab card-accent-indoor group flex h-full flex-col p-3">
        <Link href={`/indoor-green-spaces/${slugOf(space)}`} className="block" tabIndex={-1} aria-hidden="true">
          <RoomPlacementDiagram
            compact
            className="rounded-lg"
            title={space.title}
            roomContext={space.roomContext}
            lightConditions={space.lightConditions}
          />
        </Link>
        <div className="flex flex-1 flex-col border-t border-line/80 px-1 pt-3">
          <div className="flex items-center gap-2.5">
            <span className="card-tile card-tile-sm" aria-hidden="true">
              RM
            </span>
            <p className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-warm">Indoor green world</p>
          </div>
          <h3 className="mt-2 font-display text-[1.35rem] leading-tight text-ink">
            <TitleLink href={`/indoor-green-spaces/${slugOf(space)}`}>{space.title}</TitleLink>
          </h3>
          <p className="mt-2 line-clamp-3 text-[0.8125rem] leading-relaxed text-muted">{space.summary}</p>
          <div className="mt-auto flex items-center justify-between border-t border-line pt-3 font-mono text-[0.625rem] text-muted">
            <span>{humanLevel(space.maintenanceLevel)} upkeep</span>
            <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">
              →
            </span>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="card-lab card-accent-indoor group flex h-full flex-col p-3">
      <Link
        href={`/indoor-green-spaces/${slugOf(space)}`}
        className="block overflow-hidden rounded-lg border border-line"
        tabIndex={-1}
        aria-hidden="true"
      >
        <div className="relative aspect-[4/3] bg-sunken">
          <div className="absolute inset-0 transition-transform duration-500 ease-out group-hover:scale-[1.025]">
            <SanityImage
              image={space.mainImage}
              fallbackSeed={slugOf(space)}
              alt={space.mainImage?.alt ?? space.title}
              sizes="(max-width: 768px) 100vw, 33vw"
            />
          </div>
        </div>
      </Link>
      <div className="flex flex-1 flex-col border-t border-line/80 px-1 pt-3">
        <div className="flex items-center gap-2.5">
          <span className="card-tile card-tile-sm" aria-hidden="true">
            RM
          </span>
          <p className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-warm">Indoor green world</p>
        </div>
        <h3 className="mt-2 font-display text-[1.35rem] leading-tight text-ink">
          <TitleLink href={`/indoor-green-spaces/${slugOf(space)}`}>{space.title}</TitleLink>
        </h3>
        <p className="mt-2 line-clamp-3 text-[0.8125rem] leading-relaxed text-muted">{space.summary}</p>
        <div className="mt-auto flex items-center justify-between border-t border-line pt-3 font-mono text-[0.625rem] text-muted">
          <span>{humanLevel(space.maintenanceLevel)} upkeep</span>
          <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">
            →
          </span>
        </div>
      </div>
    </article>
  );
}

/* --------------------------------- Tool --------------------------------- */

export function ToolCardItem({ tool }: { tool: ToolSummary }) {
  const isCore = !["room-planner", "scape-builder"].includes(tool.toolKey);
  const displayNumber = String(Math.max(1, Math.round((tool.order ?? 10) / 10))).padStart(2, "0");
  const href =
    tool.toolKey === "room-planner"
      ? "/indoor-green-spaces/planner"
      : tool.toolKey === "scape-builder"
        ? "/scapes/planner"
        : `/tools/${tool.slug.current}`;

  return (
    <article className="card-lab card-accent-tool group flex flex-col p-5">
      <div className="flex items-center justify-between">
        <span className="card-tile card-tile-sm" aria-hidden="true">
          {displayNumber}
        </span>
        {!isCore ? <Badge tone="earth">Planner</Badge> : null}
      </div>
      <h3 className="mt-4 font-display text-[1.3rem] leading-tight text-ink">
        <TitleLink href={href}>{tool.title}</TitleLink>
      </h3>
      <p className="mt-2 text-[0.8125rem] leading-relaxed text-muted">{tool.summary}</p>
      <Link href={href} className="mt-4 inline-flex items-center gap-1.5 text-[0.75rem] font-medium text-ink">
        Open tool
        <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">
          →
        </span>
      </Link>
    </article>
  );
}

/* ------------------------------ Substrate ------------------------------- */

export function SubstrateCardItem({ recipe }: { recipe: SubstrateCard }) {
  const parts = recipe.components?.reduce((sum, component) => sum + (component.parts ?? 0), 0) ?? 0;
  const textures = (recipe.components ?? [])
    .map((component) => component.material)
    .filter((material): material is NonNullable<typeof material> => Boolean(material && hasImage(material.mainImage)))
    .slice(0, 3);

  return (
    <article className="card-lab card-accent-substrate group flex flex-col overflow-hidden">
      {textures.length > 0 ? (
        <Link href={`/substrates/${slugOf(recipe)}`} tabIndex={-1} aria-hidden="true" className="block">
          <div className="grid grid-cols-3 gap-px border-b border-line bg-line">
            {textures.map((material) => (
              <div key={material._id} className="relative aspect-square bg-sunken">
                <SanityImage
                  image={material.mainImage}
                  fallbackSeed={slugOf(material)}
                  alt={material.mainImage?.alt ?? material.title}
                  sizes="(max-width: 768px) 30vw, 12vw"
                  showPendingLabel={false}
                />
              </div>
            ))}
          </div>
        </Link>
      ) : null}
      <div className="flex items-start justify-between gap-4 border-b border-line p-5">
        <div className="flex items-start gap-2.5">
          <span className="card-tile card-tile-sm" aria-hidden="true">
            SB
          </span>
          <div>
            <p className="text-[0.5625rem] font-semibold uppercase tracking-[0.16em] text-warm">Substrate recipe</p>
            <h3 className="mt-1.5 font-display text-[1.25rem] leading-tight text-ink">
              <TitleLink href={`/substrates/${slugOf(recipe)}`}>{recipe.title}</TitleLink>
            </h3>
          </div>
        </div>
        <span className="shrink-0 font-display text-[2rem] leading-none text-leaf">{parts}</span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="line-clamp-3 text-[0.8125rem] leading-relaxed text-muted">{recipe.summary}</p>
        <div className="mt-auto flex items-center justify-between pt-4 text-[0.6875rem] text-muted">
          <span>{recipe.components?.length ?? 0} components</span>
          <span>{recipe.ecosystem?.title ?? "Any ecosystem"}</span>
        </div>
        {textures.length > 0 ? (
          <p className="mt-2 text-[0.5625rem] uppercase tracking-[0.12em] text-muted">
            Component textures: {textures.map((material) => material.title).join(" · ")}
          </p>
        ) : null}
      </div>
    </article>
  );
}
