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
import { Badge } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";

export function CardGrid({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("grid grid-cols-1 gap-x-5 gap-y-9 sm:grid-cols-2 lg:grid-cols-3", className)}>{children}</div>
  );
}

function MetaRow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[0.6875rem] text-muted", className)}>
      {children}
    </div>
  );
}

function Dot() {
  return <span aria-hidden="true" className="text-border">/</span>;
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
    <Link href={href} className={cn("transition-colors hover:text-forest/80", className)}>
      {children}
    </Link>
  );
}

/* ------------------------------- Plant ---------------------------------- */

export function PlantCardItem({ plant, priority }: { plant: PlantCard; priority?: boolean }) {
  return (
    <article className="group relative flex flex-col border border-border bg-paper transition-colors hover:border-moss/45">
      <Link href={`/plants/${slugOf(plant)}`} className="block overflow-hidden" tabIndex={-1} aria-hidden="true">
        <div className="relative aspect-[4/5] bg-mist">
          <div className="absolute inset-0 transition-transform duration-[600ms] ease-out group-hover:scale-[1.025]">
            <SanityImage
              image={plant.mainImage}
              fallbackSeed={slugOf(plant)}
              alt={plant.mainImage?.alt ?? plant.title}
              sizes="(max-width: 640px) 100vw, (max-width: 1200px) 50vw, 30vw"
              priority={priority}
            />
          </div>
          <span className="absolute left-0 top-0 bg-paper/95 px-2.5 py-1 text-[0.5625rem] font-semibold uppercase tracking-[0.18em] text-forest/75">
            {humanLevel(plant.plantGroup)}
          </span>
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <p className="font-display text-[0.9375rem] italic leading-snug text-forest/80">{plant.scientificName}</p>
        <h3 className="mt-1 font-display text-[1.35rem] leading-[1.15] text-forest">
          <TitleLink href={`/plants/${slugOf(plant)}`}>{plant.title}</TitleLink>
        </h3>

        <MetaRow className="mt-2">
          <span>{humanLevel(plant.plantGroup)}</span>
          <Dot />
          <span>{humanLevel(plant.difficulty)}</span>
        </MetaRow>

        <p className="mt-3 line-clamp-2 text-[0.8125rem] leading-relaxed text-muted">{plant.summary}</p>

        <div className="mt-auto grid grid-cols-2 gap-3 border-t border-border pt-3 text-[0.6875rem]">
          <div>
            <span className="block uppercase tracking-[0.14em] text-muted/80">Light</span>
            <span className="mt-0.5 block text-charcoal">{humanLevel(plant.lightLevel)}</span>
          </div>
          <div>
            <span className="block uppercase tracking-[0.14em] text-muted/80">Humidity</span>
            <span className="mt-0.5 block text-charcoal">{humanLevel(plant.humidity)}</span>
          </div>
        </div>
      </div>
    </article>
  );
}

/* ------------------------------ Material -------------------------------- */

export function MaterialCardItem({ material }: { material: MaterialCard }) {
  return (
    <article className="group flex border border-border bg-paper transition-colors hover:border-earth/45">
      <Link
        href={`/materials/${slugOf(material)}`}
        className="block w-[38%] min-w-[7.5rem] shrink-0 overflow-hidden bg-mist sm:w-[34%]"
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

      <div className="flex min-w-0 flex-1 flex-col border-l border-border p-4">
        <p className="text-[0.5625rem] font-semibold uppercase tracking-[0.16em] text-earth">
          {humanLevel(material.materialType)}
        </p>
        <h3 className="mt-1.5 font-display text-[1.2rem] leading-tight text-forest">
          <TitleLink href={`/materials/${slugOf(material)}`}>{material.title}</TitleLink>
        </h3>
        <p className="mt-2 line-clamp-3 text-[0.8125rem] leading-relaxed text-muted">{material.summary}</p>

        <dl className="mt-auto grid grid-cols-2 gap-2 border-t border-border pt-3 text-[0.6875rem]">
          <div>
            <dt className="uppercase tracking-[0.12em] text-muted/80">Retention</dt>
            <dd className="mt-0.5 text-charcoal">{humanLevel(material.waterRetention)}</dd>
          </div>
          <div>
            <dt className="uppercase tracking-[0.12em] text-muted/80">Drainage</dt>
            <dd className="mt-0.5 text-charcoal">{humanLevel(material.drainage)}</dd>
          </div>
        </dl>
      </div>
    </article>
  );
}

/* ----------------------------- Ecosystem -------------------------------- */

export function TerrariumTypeCardItem({ ecosystem, priority }: { ecosystem: TerrariumTypeCard; priority?: boolean }) {
  return (
    <article className="group relative overflow-hidden border border-border bg-paper">
      <Link href={`/terrarium-types/${slugOf(ecosystem)}`} className="block">
        <div className="relative aspect-[3/4] bg-mist">
          <div className="absolute inset-0 transition-transform duration-[700ms] ease-out group-hover:scale-[1.03]">
            <SanityImage
              image={ecosystem.mainImage}
              fallbackSeed={slugOf(ecosystem)}
              alt={ecosystem.mainImage?.alt ?? ecosystem.title}
              sizes="(max-width: 640px) 100vw, (max-width: 1200px) 50vw, 30vw"
              priority={priority}
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-deep-forest/85 via-deep-forest/20 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-5 text-cream">
            <p className="text-[0.5625rem] font-semibold uppercase tracking-[0.2em] text-cream/75">
              {humanLevel(ecosystem.enclosureType)} ecosystem
            </p>
            <h3 className="mt-2 font-display text-[1.65rem] leading-[1.1] text-white">{ecosystem.title}</h3>
            <p className="mt-2 line-clamp-2 text-[0.8125rem] leading-relaxed text-cream/80">{ecosystem.summary}</p>
            <div className="mt-3 flex items-center justify-between border-t border-cream/20 pt-2.5 text-[0.6875rem] text-cream/70">
              <span>{humanLevel(ecosystem.difficulty)} build</span>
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
  return (
    <article className="group">
      <Link href={`/scapes/${slugOf(scape)}`} className="block overflow-hidden border border-border bg-paper">
        <div className="relative aspect-[16/10] bg-mist">
          <div className="absolute inset-0 transition-transform duration-[650ms] ease-out group-hover:scale-[1.02]">
            <SanityImage
              image={scape.mainImage}
              fallbackSeed={slugOf(scape)}
              alt={scape.mainImage?.alt ?? scape.title}
              sizes="(max-width: 768px) 100vw, 50vw"
              priority={priority}
            />
          </div>
          <span className="absolute left-3 top-3 bg-deep-forest/80 px-2.5 py-1 text-[0.5625rem] font-semibold uppercase tracking-[0.16em] text-cream backdrop-blur-sm">
            {scape.ecosystemType?.title ?? "Scape"}
          </span>
        </div>
      </Link>
      <div className="mt-3 flex items-start justify-between gap-4">
        <div>
          <h3 className="font-display text-[1.45rem] leading-tight text-forest">
            <TitleLink href={`/scapes/${slugOf(scape)}`}>{scape.title}</TitleLink>
          </h3>
          <p className="mt-1 line-clamp-2 max-w-lg text-[0.875rem] leading-relaxed text-muted">{scape.summary}</p>
        </div>
        <span className="shrink-0 pt-1 text-[0.6875rem] text-muted">
          {scape.setupTimeHours ? `${scape.setupTimeHours} h` : ""}
        </span>
      </div>
      <MetaRow className="mt-2">
        <span>{humanLevel(scape.buildDifficulty)} build</span>
        {scape.dimensions ? (
          <>
            <Dot />
            <span>
              {scape.dimensions.width} × {scape.dimensions.length} × {scape.dimensions.height} {scape.dimensions.unit}
            </span>
          </>
        ) : null}
      </MetaRow>
    </article>
  );
}

/* --------------------------------- Guide -------------------------------- */

export function GuideCardItem({ guide }: { guide: GuideSummary }) {
  return (
    <article className="group border-t border-border pt-4">
      <div className="flex gap-4">
        <div className="min-w-0 flex-1">
          <p className="text-[0.5625rem] font-semibold uppercase tracking-[0.16em] text-forest/75">
            {guide.category?.title ?? "Guide"}
          </p>
          <h3 className="mt-1.5 font-display text-[1.3rem] leading-[1.2] text-forest">
            <TitleLink href={`/guides/${slugOf(guide)}`}>{guide.title}</TitleLink>
          </h3>
          <p className="mt-2 line-clamp-2 text-[0.8125rem] leading-relaxed text-muted">{guide.summary}</p>
        </div>
        <Link
          href={`/guides/${slugOf(guide)}`}
          tabIndex={-1}
          aria-hidden="true"
          className="relative h-[5.5rem] w-[5.5rem] shrink-0 overflow-hidden bg-mist"
        >
          <SanityImage
            image={guide.mainImage}
            fallbackSeed={slugOf(guide)}
            alt={guide.mainImage?.alt ?? guide.title}
            sizes="88px"
          />
        </Link>
      </div>
      <MetaRow className="mt-3">
        <span>{humanLevel(guide.difficulty)}</span>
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

export function ArticleCardItem({ article }: { article: ArticleSummary }) {
  return (
    <article className="group flex flex-col border border-border bg-paper">
      <Link href={`/blog/${slugOf(article)}`} className="block overflow-hidden" tabIndex={-1} aria-hidden="true">
        <div className="relative aspect-[16/9] bg-mist">
          <div className="absolute inset-0 transition-transform duration-[650ms] ease-out group-hover:scale-[1.025]">
            <SanityImage
              image={article.mainImage}
              fallbackSeed={slugOf(article)}
              alt={article.mainImage?.alt ?? article.title}
              sizes="(max-width: 768px) 100vw, 33vw"
            />
          </div>
        </div>
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <MetaRow>
          <span className="font-semibold uppercase tracking-[0.14em] text-moss">
            {article.category?.title ?? "Journal"}
          </span>
          {article.publishedAt ? (
            <>
              <Dot />
              <span>{formatDate(article.publishedAt, { day: "numeric", month: "short", year: "numeric" })}</span>
            </>
          ) : null}
        </MetaRow>
        <h3 className="mt-2 font-display text-[1.4rem] leading-[1.18] text-forest">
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
      ? "border-l-clay"
      : severity === "moderate"
        ? "border-l-earth"
        : "border-l-sage";

  return (
    <article className={cn("group border border-l-2 border-border bg-paper p-5 transition-colors hover:border-moss/40", tone)}>
      <div className="flex items-center justify-between gap-3">
        <span className="text-[0.5625rem] font-semibold uppercase tracking-[0.16em] text-earth">
          Troubleshooting
        </span>
        <span className="text-[0.625rem] uppercase tracking-[0.12em] text-muted">{SEVERITY_COPY[severity]}</span>
      </div>
      <h3 className="mt-2 font-display text-[1.3rem] leading-tight text-forest">
        <TitleLink href={`/problems/${slugOf(problem)}`}>{problem.title}</TitleLink>
      </h3>
      <p className="mt-2 line-clamp-3 text-[0.8125rem] leading-relaxed text-muted">{problem.summary}</p>
      <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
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
    <article className="group flex items-baseline justify-between gap-6 border-b border-border py-4">
      <div>
        <h3 className="font-display text-[1.35rem] text-forest">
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
  return (
    <article className="group flex flex-col border border-border bg-paper">
      <Link href={`/indoor-green-spaces/${slugOf(space)}`} className="block overflow-hidden" tabIndex={-1} aria-hidden="true">
        <div className="relative aspect-[4/3] bg-mist">
          <div className="absolute inset-0 transition-transform duration-[650ms] ease-out group-hover:scale-[1.025]">
            <SanityImage
              image={space.mainImage}
              fallbackSeed={slugOf(space)}
              alt={space.mainImage?.alt ?? space.title}
              sizes="(max-width: 768px) 100vw, 33vw"
            />
          </div>
        </div>
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-[0.5625rem] font-semibold uppercase tracking-[0.16em] text-forest/75">Indoor green world</p>
        <h3 className="mt-1.5 font-display text-[1.35rem] leading-tight text-forest">
          <TitleLink href={`/indoor-green-spaces/${slugOf(space)}`}>{space.title}</TitleLink>
        </h3>
        <p className="mt-2 line-clamp-3 text-[0.8125rem] leading-relaxed text-muted">{space.summary}</p>
        <div className="mt-auto flex items-center justify-between border-t border-border pt-3 text-[0.6875rem] text-muted">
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
  const href =
    tool.toolKey === "room-planner"
      ? "/indoor-green-spaces/planner"
      : tool.toolKey === "scape-builder"
        ? "/scapes/planner"
        : `/tools/${tool.slug.current}`;

  return (
    <article className="group flex flex-col border border-border bg-paper p-5 transition-colors hover:border-moss/45">
      <div className="flex items-center justify-between">
        <span className="font-display text-[0.8125rem] text-muted">{String(tool.order ?? 0).padStart(2, "0")}</span>
        {!isCore ? <Badge tone="earth">Planner</Badge> : null}
      </div>
      <h3 className="mt-4 font-display text-[1.3rem] leading-tight text-forest">
        <TitleLink href={href}>{tool.title}</TitleLink>
      </h3>
      <p className="mt-2 text-[0.8125rem] leading-relaxed text-muted">{tool.summary}</p>
      <Link href={href} className="mt-4 inline-flex items-center gap-1.5 text-[0.75rem] font-medium text-forest">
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
  return (
    <article className="group flex flex-col border border-border bg-paper transition-colors hover:border-earth/45">
      <div className="flex items-start justify-between gap-4 border-b border-border p-5">
        <div>
          <p className="text-[0.5625rem] font-semibold uppercase tracking-[0.16em] text-earth">Substrate recipe</p>
          <h3 className="mt-1.5 font-display text-[1.25rem] leading-tight text-forest">
            <TitleLink href={`/substrates/${slugOf(recipe)}`}>{recipe.title}</TitleLink>
          </h3>
        </div>
        <span className="shrink-0 font-display text-[2rem] leading-none text-sage">{parts}</span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="line-clamp-3 text-[0.8125rem] leading-relaxed text-muted">{recipe.summary}</p>
        <div className="mt-auto flex items-center justify-between pt-4 text-[0.6875rem] text-muted">
          <span>{recipe.components?.length ?? 0} components</span>
          <span>{recipe.ecosystem?.title ?? "Any ecosystem"}</span>
        </div>
      </div>
    </article>
  );
}
