import Link from "next/link";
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
import { humanLevel } from "@/lib/utils";
import { Badge } from "@/components/ui/primitives";
import { ContentCard, type ArtVariant } from "./content-card";

export function plantArtVariant(group?: string): ArtVariant {
  switch (group) {
    case "fern":
      return "fern";
    case "moss":
      return "moss";
    case "succulent-arid":
      return "desert";
    case "carnivorous":
      return "carnivorous";
    case "aquatic-marginal":
      return "water";
    default:
      return "tropical";
  }
}

export function ecosystemArtVariant(enclosure?: string | null): ArtVariant {
  switch (enclosure) {
    case "open":
      return "desert";
    case "semi-open":
      return "stone";
    default:
      return "water";
  }
}

export function PlantCardItem({ plant, priority }: { plant: PlantCard; priority?: boolean }) {
  return (
    <ContentCard
      href={`/plants/${slugOf(plant)}`}
      title={plant.title}
      eyebrow={<span className="italic normal-case tracking-normal">{plant.scientificName}</span>}
      summary={plant.summary}
      image={plant.mainImage}
      imageSeed={slugOf(plant)}
      imageVariant={plantArtVariant(plant.plantGroup)}
      confidence={plant.editorialConfidence}
      priority={priority}
      topBadge={<Badge tone="forest">{humanLevel(plant.difficulty)}</Badge>}
      meta={
        <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span>{humanLevel(plant.lightLevel)} light</span>
          <span aria-hidden="true">·</span>
          <span>{humanLevel(plant.humidity)} humidity</span>
        </span>
      }
    />
  );
}

export function ScapeCardItem({ scape, priority }: { scape: ScapeCard; priority?: boolean }) {
  return (
    <ContentCard
      href={`/scapes/${slugOf(scape)}`}
      title={scape.title}
      eyebrow={scape.ecosystemType?.title ?? "Scape"}
      summary={scape.summary}
      image={scape.mainImage}
      imageSeed={slugOf(scape)}
      imageVariant={
        scape.ecosystemType?.title?.toLowerCase().includes("paludarium")
          ? "water"
          : ecosystemArtVariant(scape.ecosystemType?.enclosureType)
      }
      confidence={scape.editorialConfidence}
      priority={priority}
      topBadge={scape.buildDifficulty ? <Badge tone="forest">{humanLevel(scape.buildDifficulty)} build</Badge> : undefined}
      meta={
        <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
          {scape.setupTimeHours ? <span>~{scape.setupTimeHours} h build</span> : null}
          {scape.dimensions ? (
            <>
              <span aria-hidden="true">·</span>
              <span>
                {scape.dimensions.width} × {scape.dimensions.length} × {scape.dimensions.height}{" "}
                {scape.dimensions.unit}
              </span>
            </>
          ) : null}
        </span>
      }
    />
  );
}

export function GuideCardItem({ guide }: { guide: GuideSummary }) {
  return (
    <ContentCard
      href={`/guides/${slugOf(guide)}`}
      title={guide.title}
      eyebrow={guide.category?.title ?? "Guide"}
      summary={guide.summary}
      image={guide.mainImage}
      imageSeed={slugOf(guide)}
      imageVariant="fern"
      confidence={guide.editorialConfidence}
      topBadge={<Badge tone="moss">{humanLevel(guide.difficulty)}</Badge>}
      meta={
        <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
          {guide.readingTime ? <span>{guide.readingTime} min read</span> : null}
          {guide.publishedAt ? <span aria-hidden="true">·</span> : null}
          {guide.publishedAt ? <span>{new Date(guide.publishedAt).getFullYear()}</span> : null}
        </span>
      }
    />
  );
}

export function ArticleCardItem({ article }: { article: ArticleSummary }) {
  return (
    <ContentCard
      href={`/blog/${slugOf(article)}`}
      title={article.title}
      eyebrow={article.category?.title ?? "Journal"}
      summary={article.summary}
      image={article.mainImage}
      imageSeed={`article-${slugOf(article)}`}
      imageVariant="tropical"
      confidence={article.editorialConfidence}
      aspect="wide"
      meta={
        <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
          {article.readingTime ? <span>{article.readingTime} min read</span> : null}
          {article.author?.name ? (
            <>
              <span aria-hidden="true">·</span>
              <span>{article.author.name}</span>
            </>
          ) : null}
        </span>
      }
    />
  );
}

export function MaterialCardItem({ material }: { material: MaterialCard }) {
  return (
    <ContentCard
      href={`/materials/${slugOf(material)}`}
      title={material.title}
      eyebrow={humanLevel(material.materialType)}
      summary={material.summary}
      image={material.mainImage}
      imageSeed={`material-${slugOf(material)}`}
      imageVariant="stone"
      confidence={material.editorialConfidence}
      meta={
        <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span>{humanLevel(material.waterRetention)} retention</span>
          <span aria-hidden="true">·</span>
          <span>{humanLevel(material.drainage)} drainage</span>
        </span>
      }
    />
  );
}

export function SubstrateCardItem({ recipe }: { recipe: SubstrateCard }) {
  return (
    <ContentCard
      href={`/substrates/${slugOf(recipe)}`}
      title={recipe.title}
      eyebrow={recipe.ecosystem?.title ?? "Substrate recipe"}
      summary={recipe.summary}
      image={recipe.mainImage}
      imageSeed={`substrate-${slugOf(recipe)}`}
      imageVariant="stone"
      confidence={recipe.editorialConfidence}
      meta={
        recipe.components?.length ? (
          <span>
            {recipe.components.length} components ·{" "}
            {recipe.components.reduce((sum, component) => sum + (component.parts ?? 0), 0)} parts total
          </span>
        ) : undefined
      }
    />
  );
}

export function TerrariumTypeCardItem({ ecosystem }: { ecosystem: TerrariumTypeCard }) {
  return (
    <ContentCard
      href={`/terrarium-types/${slugOf(ecosystem)}`}
      title={ecosystem.title}
      eyebrow={`${humanLevel(ecosystem.enclosureType)} system`}
      summary={ecosystem.summary}
      image={ecosystem.mainImage}
      imageSeed={slugOf(ecosystem)}
      imageVariant={ecosystemArtVariant(ecosystem.enclosureType)}
      confidence={ecosystem.editorialConfidence}
      topBadge={<Badge tone="forest">{humanLevel(ecosystem.enclosureType)}</Badge>}
      meta={ecosystem.difficulty ? <span>{humanLevel(ecosystem.difficulty)} difficulty</span> : undefined}
    />
  );
}

export function ProblemCardItem({ problem }: { problem: ProblemSummary }) {
  const tone =
    problem.severity === "critical" || problem.severity === "high"
      ? "danger"
      : problem.severity === "moderate"
        ? "warning"
        : "neutral";
  return (
    <ContentCard
      href={`/problems/${slugOf(problem)}`}
      title={problem.title}
      eyebrow="Troubleshooting"
      summary={problem.summary}
      image={problem.mainImage}
      imageSeed={`problem-${slugOf(problem)}`}
      imageVariant="stone"
      confidence={problem.editorialConfidence}
      topBadge={<Badge tone={tone}>{humanLevel(problem.severity)} severity</Badge>}
    />
  );
}

export function GlossaryCardItem({ term }: { term: GlossarySummary }) {
  return (
    <ContentCard
      href={`/glossary/${slugOf(term)}`}
      title={term.term}
      eyebrow="Glossary"
      summary={term.summary}
      image={term.mainImage}
      imageSeed={`glossary-${slugOf(term)}`}
      imageVariant="moss"
      aspect="landscape"
    />
  );
}

export function IndoorSpaceCardItem({ space }: { space: IndoorSpaceCard }) {
  return (
    <ContentCard
      href={`/indoor-green-spaces/${slugOf(space)}`}
      title={space.title}
      eyebrow="Indoor green space"
      summary={space.summary}
      image={space.mainImage}
      imageSeed={`indoor-${slugOf(space)}`}
      imageVariant="stone"
      topBadge={space.maintenanceLevel ? <Badge tone="moss">{humanLevel(space.maintenanceLevel)} upkeep</Badge> : undefined}
    />
  );
}

export function ToolCardItem({ tool }: { tool: ToolSummary }) {
  const isCore = tool.slug.current.startsWith("terrarium-") || ["substrate-calculator", "plant-compatibility", "humidity-planner", "lighting-planner", "maintenance-planner"].includes(tool.slug.current);
  const href =
    tool.toolKey === "room-planner"
      ? "/indoor-green-spaces/planner"
      : tool.toolKey === "scape-builder"
        ? "/scapes/planner"
        : `/tools/${tool.slug.current}`;
  return (
    <article className="group flex flex-col rounded-md border border-border bg-paper p-6 transition-colors hover:border-forest/25">
      <div className="flex items-center justify-between">
        <span className="flex h-9 w-9 items-center justify-center rounded-full border border-border text-[0.7rem] text-muted">
          {String(tool.order ?? 0).padStart(2, "0")}
        </span>
        {!isCore ? <Badge tone="earth">Planner</Badge> : null}
      </div>
      <h3 className="mt-5 font-display text-[1.4rem] leading-tight text-deep-forest">
        <Link href={href} className="transition-colors hover:text-forest">
          {tool.title}
        </Link>
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-muted">{tool.summary}</p>
      <Link href={href} className="mt-5 inline-flex items-center gap-1.5 text-[0.8125rem] font-medium text-forest">
        Open tool
        <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">
          →
        </span>
      </Link>
    </article>
  );
}

export { CardGrid } from "./content-card";
