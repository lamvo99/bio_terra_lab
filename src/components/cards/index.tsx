import Link from "next/link";
import type { ReactNode } from "react";
import type {
  ArticleSummary,
  BaseCard,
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
import {
  buildScapeLayers,
  difficultyLabel,
  ecosystemLabel,
  plantGroupLabel,
} from "@/lib/content/labels";
import { cn } from "@/lib/utils";

export function CardGrid({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("divide-y divide-line border-y border-line", className)}>{children}</div>;
}

function hasImage(image?: BaseCard["mainImage"] | null): boolean {
  return Boolean(image?.image?.asset?._ref);
}

function RecordThumb({
  image,
  alt,
  sizes,
  priority,
  className,
  square = true,
}: {
  image?: BaseCard["mainImage"] | null;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
  square?: boolean;
}) {
  const box = cn(
    "relative block shrink-0 overflow-hidden border border-line bg-sunken",
    square ? "h-16 w-16" : "h-16 w-24",
    className,
  );
  if (hasImage(image)) {
    return (
      <span className={box}>
        <SanityImage image={image} alt={alt} sizes={sizes} priority={priority} />
      </span>
    );
  }
  return (
    <span
      className={cn(
        box,
        "flex items-center justify-center border-dashed border-line-strong bg-sunken/50 p-1 text-center font-sans text-[10px] leading-tight text-muted",
      )}
    >
      No photo
    </span>
  );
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
    <Link href={href} className={cn("transition-colors hover:text-leaf", className)}>
      {children}
    </Link>
  );
}

function Meta({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cn("flex flex-wrap items-center gap-x-4 gap-y-1 font-sans text-[12px] text-muted", className)}>
      {children}
    </p>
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
    <article className="flex gap-4 py-4">
      <RecordThumb
        image={plant.mainImage}
        alt={plant.mainImage?.alt ?? `${plant.title} (${plant.scientificName})`}
        sizes="64px"
        priority={priority}
      />
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="font-serif text-[13px] italic leading-snug text-muted">{plant.scientificName}</p>
            <h3 className="mt-0.5 font-sans text-[16px] font-semibold leading-snug text-ink">
              <TitleLink href={`/plants/${slugOf(plant)}`}>{plant.title}</TitleLink>
            </h3>
          </div>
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
        </div>
        <p className="mt-1 line-clamp-2 font-serif text-[14px] leading-snug text-ink/80">{plant.summary}</p>
        <Meta className="mt-2">
          <span>
            <span className="text-muted">Light </span>
            {humanLevel(plant.lightLevel)}
          </span>
          <span>
            <span className="text-muted">Humidity </span>
            {humanLevel(plant.humidity)}
          </span>
          <span>
            <span className="text-muted">Difficulty </span>
            {difficultyLabel(plant.difficulty)}
          </span>
          <span>
            <span className="text-muted">Pets </span>
            {plant.toxicity === "unknown" || !plant.toxicity ? "Unverified" : humanLevel(plant.toxicity)}
          </span>
        </Meta>
        <p className="mt-2 font-sans text-[12px] text-muted">{plantGroupLabel(plant.plantGroup)}</p>
      </div>
    </article>
  );
}

/* ------------------------------ Material -------------------------------- */

export function MaterialCardItem({ material, priority }: { material: MaterialCard; priority?: boolean }) {
  return (
    <article className="flex gap-4 py-4">
      <RecordThumb
        image={material.mainImage}
        alt={material.mainImage?.alt ?? material.title}
        sizes="96px"
        priority={priority}
        square={false}
      />
      <div className="min-w-0 flex-1">
        <p className="font-sans text-[12px] text-muted">{humanLevel(material.materialType)}</p>
        <h3 className="mt-0.5 font-sans text-[16px] font-semibold leading-snug text-ink">
          <TitleLink href={`/materials/${slugOf(material)}`}>{material.title}</TitleLink>
        </h3>
        <p className="mt-1 line-clamp-2 font-serif text-[14px] leading-snug text-ink/80">{material.summary}</p>
        <Meta className="mt-2">
          <span>
            <span className="text-muted">Retention </span>
            {humanLevel(material.waterRetention)}
          </span>
          <span>
            <span className="text-muted">Drainage </span>
            {humanLevel(material.drainage)}
          </span>
        </Meta>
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
    <article className={cn("flex gap-4 py-4", className)}>
      <RecordThumb
        image={ecosystem.mainImage}
        alt={ecosystem.mainImage?.alt ?? ecosystem.title}
        sizes="96px"
        priority={priority ?? featured}
        square={false}
      />
      <div className="min-w-0 flex-1">
        <p className="font-sans text-[12px] text-muted">{ecosystemLabel(ecosystem.enclosureType)}</p>
        <h3 className="mt-0.5 font-sans text-[16px] font-semibold leading-snug text-ink">
          <TitleLink href={`/terrarium-types/${slugOf(ecosystem)}`}>{ecosystem.title}</TitleLink>
        </h3>
        <p className="mt-1 line-clamp-2 font-serif text-[14px] leading-snug text-ink/80">{ecosystem.summary}</p>
        <Meta className="mt-2">
          <span>
            <span className="text-muted">Difficulty </span>
            {difficultyLabel(ecosystem.difficulty)}
          </span>
        </Meta>
      </div>
    </article>
  );
}

/* --------------------------------- Scape -------------------------------- */

export function ScapeCardItem({ scape, priority }: { scape: ScapeCard; priority?: boolean }) {
  const height = scape.dimensions?.height ?? 30;
  const layers = buildScapeLayers(scape.substrateRecipe, height, scape.layers).filter((layer) => layer.depthCm > 0);
  const total = layers.reduce((sum, layer) => sum + layer.depthCm, 0) || 1;
  return (
    <article className="flex gap-4 py-4">
      {hasImage(scape.mainImage) ? (
        <Link href={`/scapes/${slugOf(scape)}`} tabIndex={-1} aria-hidden="true" className="shrink-0">
          <span className="block h-16 w-24 overflow-hidden border border-line bg-sunken">
            <SanityImage
              image={scape.mainImage}
              alt={scape.mainImage?.alt ?? scape.title}
              sizes="96px"
              priority={priority}
            />
          </span>
        </Link>
      ) : (
        <span
          aria-hidden="true"
          className="flex h-16 w-24 shrink-0 flex-col justify-end overflow-hidden border border-line bg-surface"
        >
          {[...layers].reverse().map((layer, index) => (
            <span
              key={`${layer.label}-${index}`}
              style={{ height: `${(layer.depthCm / total) * 100}%`, backgroundColor: layer.color ?? "var(--line)" }}
            />
          ))}
        </span>
      )}
      <div className="min-w-0 flex-1">
        <h3 className="font-sans text-[16px] font-semibold leading-snug text-ink">
          <TitleLink href={`/scapes/${slugOf(scape)}`}>{scape.title}</TitleLink>
        </h3>
        <p className="mt-1 line-clamp-2 font-serif text-[14px] leading-snug text-ink/80">{scape.summary}</p>
        <Meta className="mt-2">
          <span>
            <span className="text-muted">Plan </span>
            {difficultyLabel(scape.buildDifficulty)}
          </span>
          {scape.dimensions ? (
            <span className="tabular-nums">
              {scape.dimensions.width} × {scape.dimensions.length} × {scape.dimensions.height}{" "}
              {scape.dimensions.unit}
            </span>
          ) : null}
          {scape.setupTimeHours ? <span>About {scape.setupTimeHours} h</span> : null}
        </Meta>
      </div>
    </article>
  );
}

/* --------------------------------- Guide -------------------------------- */

export function GuideCardItem({ guide }: { guide: GuideSummary }) {
  return (
    <article className="flex gap-4 py-4">
      <div className="min-w-0 flex-1">
        <p className="font-sans text-[12px] text-muted">{guide.category?.title ?? "Guide"}</p>
        <h3 className="mt-0.5 font-sans text-[16px] font-semibold leading-snug text-ink">
          <TitleLink href={`/guides/${slugOf(guide)}`}>{guide.title}</TitleLink>
        </h3>
        <p className="mt-1 line-clamp-2 font-serif text-[14px] leading-snug text-ink/80">{guide.summary}</p>
        <Meta className="mt-2">
          <span>{difficultyLabel(guide.difficulty)}</span>
          {guide.readingTime ? <span>{guide.readingTime} min read</span> : null}
          {guide.estimatedTimeMinutes ? <span>About {Math.round(guide.estimatedTimeMinutes / 60)} h project</span> : null}
        </Meta>
      </div>
      {hasImage(guide.mainImage) ? (
        <Link href={`/guides/${slugOf(guide)}`} tabIndex={-1} aria-hidden="true" className="shrink-0">
          <span className="block h-16 w-24 overflow-hidden border border-line bg-sunken">
            <SanityImage
              image={guide.mainImage}
              alt={guide.mainImage?.alt ?? guide.title}
              sizes="96px"
            />
          </span>
        </Link>
      ) : null}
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
  if (featured) {
    return (
      <article className="grid gap-6 border-y border-line py-6 md:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] md:items-center">
        {hasImage(article.mainImage) ? (
          <Link href={`/blog/${slugOf(article)}`} tabIndex={-1} aria-hidden="true" className="block">
            <span className="relative block aspect-[16/10] overflow-hidden border border-line bg-sunken">
              <SanityImage
                image={article.mainImage}
                alt={article.mainImage?.alt ?? article.title}
                sizes="(max-width: 768px) 100vw, 55vw"
                priority
              />
            </span>
          </Link>
        ) : (
          <div className="flex aspect-[16/10] items-center justify-center border border-dashed border-line-strong bg-sunken/50 p-6 text-center">
            <span className="font-sans text-[12px] text-muted">No photograph yet</span>
          </div>
        )}
        <div>
          <p className="font-sans text-[12px] text-muted">{article.category?.title ?? "Blog"}</p>
          <h3 className="mt-2 font-sans text-[1.9rem] font-semibold leading-[1.08] tracking-[-0.025em] text-ink md:text-[2.3rem]">
            <TitleLink href={`/blog/${slugOf(article)}`}>{article.title}</TitleLink>
          </h3>
          <p className="mt-3 font-serif text-[16px] leading-relaxed text-ink/85">{article.summary}</p>
          <Meta className="mt-4">
            {article.author?.name ? <span>{article.author.name}</span> : null}
            {article.publishedAt ? <span>{formatDate(article.publishedAt)}</span> : null}
            {article.readingTime ? <span>{article.readingTime} min read</span> : null}
          </Meta>
        </div>
      </article>
    );
  }

  return (
    <article className="flex gap-4 py-4">
      <div className="min-w-0 flex-1">
        <p className="font-sans text-[12px] text-muted">{article.category?.title ?? "Blog"}</p>
        <h3 className="mt-0.5 font-sans text-[16px] font-semibold leading-snug text-ink">
          <TitleLink href={`/blog/${slugOf(article)}`}>{article.title}</TitleLink>
        </h3>
        <p className="mt-1 line-clamp-2 font-serif text-[14px] leading-snug text-ink/80">{article.summary}</p>
        <Meta className="mt-2">
          {article.publishedAt ? <span>{formatDate(article.publishedAt)}</span> : null}
          {article.readingTime ? <span>{article.readingTime} min read</span> : null}
        </Meta>
      </div>
      {hasImage(article.mainImage) ? (
        <Link href={`/blog/${slugOf(article)}`} tabIndex={-1} aria-hidden="true" className="shrink-0">
          <span className="block h-16 w-24 overflow-hidden border border-line bg-sunken">
            <SanityImage image={article.mainImage} alt={article.mainImage?.alt ?? article.title} sizes="96px" />
          </span>
        </Link>
      ) : null}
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
    <article className={cn("border-l-2 py-4 pl-4", tone)}>
      <p className="font-sans text-[12px] text-muted">{SEVERITY_COPY[severity]}</p>
      <h3 className="mt-0.5 font-sans text-[16px] font-semibold leading-snug text-ink">
        <TitleLink href={`/problems/${slugOf(problem)}`}>{problem.title}</TitleLink>
      </h3>
      <p className="mt-1 line-clamp-2 font-serif text-[14px] leading-snug text-ink/80">{problem.summary}</p>
      <p className="mt-2 font-sans text-[12px] text-muted">Diagnose before treating</p>
    </article>
  );
}

/* -------------------------------- Glossary ------------------------------ */

export function GlossaryCardItem({ term }: { term: GlossarySummary }) {
  return (
    <article className="py-4">
      <h3 className="font-sans text-[16px] font-semibold leading-snug text-ink">
        <TitleLink href={`/glossary/${slugOf(term)}`}>{term.term}</TitleLink>
      </h3>
      <p className="mt-1 line-clamp-2 max-w-[68ch] font-serif text-[14px] leading-snug text-ink/80">{term.summary}</p>
    </article>
  );
}

/* ------------------------------ Indoor space ---------------------------- */

export function IndoorSpaceCardItem({ space, priority }: { space: IndoorSpaceCard; priority?: boolean }) {
  return (
    <article className="flex gap-4 py-4">
      <RecordThumb
        image={space.mainImage}
        alt={space.mainImage?.alt ?? space.title}
        sizes="96px"
        priority={priority}
        square={false}
      />
      <div className="min-w-0 flex-1">
        <p className="font-sans text-[12px] text-muted">Indoor green world</p>
        <h3 className="mt-0.5 font-sans text-[16px] font-semibold leading-snug text-ink">
          <TitleLink href={`/indoor-green-spaces/${slugOf(space)}`}>{space.title}</TitleLink>
        </h3>
        <p className="mt-1 line-clamp-2 font-serif text-[14px] leading-snug text-ink/80">{space.summary}</p>
        <Meta className="mt-2">
          <span>
            <span className="text-muted">Upkeep </span>
            {humanLevel(space.maintenanceLevel)}
          </span>
        </Meta>
      </div>
    </article>
  );
}

/* --------------------------------- Tool --------------------------------- */

export function ToolCardItem({ tool }: { tool: ToolSummary }) {
  const href =
    tool.toolKey === "room-planner"
      ? "/indoor-green-spaces/planner"
      : tool.toolKey === "scape-builder"
        ? "/scapes/planner"
        : `/tools/${tool.slug.current}`;
  return (
    <article className="flex flex-col gap-2 py-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-sans text-[16px] font-semibold leading-snug text-ink">
            <TitleLink href={href}>{tool.title}</TitleLink>
          </h3>
          {!["room-planner", "scape-builder"].includes(tool.toolKey) ? null : <Badge tone="earth">Planner</Badge>}
        </div>
        <p className="mt-1 max-w-[62ch] font-serif text-[14px] leading-snug text-ink/80">{tool.summary}</p>
      </div>
      <Link href={href} className="shrink-0 font-sans text-[13px] font-medium text-ink underline decoration-line-strong underline-offset-4 hover:text-leaf">
        Open tool
      </Link>
    </article>
  );
}

/* ------------------------------ Substrate ------------------------------- */

export function SubstrateCardItem({ recipe, priority }: { recipe: SubstrateCard; priority?: boolean }) {
  const parts = recipe.components?.reduce((sum, component) => sum + (component.parts ?? 0), 0) ?? 0;
  const firstTexture = (recipe.components ?? [])
    .map((component) => component.material)
    .find((material): material is NonNullable<typeof material> => Boolean(material && hasImage(material.mainImage)));
  return (
    <article className="flex gap-4 py-4">
      <RecordThumb
        image={firstTexture?.mainImage ?? recipe.mainImage}
        alt={firstTexture?.mainImage?.alt ?? firstTexture?.title ?? recipe.title}
        sizes="96px"
        priority={priority}
        square={false}
      />
      <div className="min-w-0 flex-1">
        <p className="font-sans text-[12px] text-muted">Substrate recipe</p>
        <h3 className="mt-0.5 font-sans text-[16px] font-semibold leading-snug text-ink">
          <TitleLink href={`/substrates/${slugOf(recipe)}`}>{recipe.title}</TitleLink>
        </h3>
        <p className="mt-1 line-clamp-2 font-serif text-[14px] leading-snug text-ink/80">{recipe.summary}</p>
        <Meta className="mt-2">
          <span>{parts} parts</span>
          <span>{recipe.components?.length ?? 0} components</span>
          <span>{recipe.ecosystem?.title ?? "Any ecosystem"}</span>
        </Meta>
      </div>
    </article>
  );
}
