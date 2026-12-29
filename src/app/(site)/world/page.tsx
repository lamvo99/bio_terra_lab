import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/navigation";
import { ButtonLink } from "@/components/ui/primitives";
import { WORLD_BIOMES, WORLD_CONTINENTS } from "@/content/world/taxonomy";
import { worldCatalog, worldRegions } from "@/content/world/regions";
import { buildMetadata } from "@/lib/seo/metadata";
import { WorldActivities } from "@/features/world/world-activities";
import { WorldExplorer } from "@/features/world/world-explorer";

export const metadata: Metadata = buildMetadata({
  title: "BioTerra World — Explore real biomes, ecosystems and field guides",
  description:
    "Explore 25 real-world biomes and landscapes on an interactive world map, from Amazon rainforest and Sahara desert to Svalbard, the Sundarbans and the Great Barrier Reef.",
  path: "/world",
});

const PLACE_CONCEPTS = [
  {
    term: "Biome",
    definition:
      "A broad ecological zone defined by climate, vegetation and other shared conditions — for example tropical rainforest, desert or tundra. A biome spans continents and contains many different places.",
  },
  {
    term: "Ecosystem",
    definition:
      "A community of living organisms interacting with their physical environment in a particular place. One region can contain many ecosystems, such as flooded forest, river channel and terra firme rainforest within Amazonia.",
  },
  {
    term: "Geographic region",
    definition:
      "A named area defined by geography, such as a river basin, mountain range, desert, island or peninsula. Regions rarely match ecosystem boundaries or political borders.",
  },
  {
    term: "Protected area",
    definition:
      "A legally or traditionally recognised area managed for conservation, such as a national park, reserve or World Heritage property. A protected area may cover part of a region — it is not the same thing as the region or biome.",
  },
];

export default function WorldPage() {
  const speciesCount = worldCatalog.species.length;
  const noteCount = worldCatalog.notes.length;

  return (
    <>
      <PageHeader
        eyebrow="BioTerra World"
        title="Explore the living world, place by place"
        intro="An interactive field atlas of real biomes and landscapes. Start on a satellite world map, preview a location with real photography, then open a dedicated field guide with landscape photographs, climate context, species, adaptations, conservation and institutional sources."
      >
        <div className="flex flex-wrap items-center gap-3">
          <ButtonLink href="#world-map-panel" prefetch={false}>
            Open the world map
          </ButtonLink>
          <ButtonLink href="/world/journal" variant="secondary" prefetch={false}>
            Your Explorer Journal
          </ButtonLink>
          <ButtonLink href="#world-activities" variant="ghost" prefetch={false}>
            Field activities
          </ButtonLink>
        </div>
        <dl className="mt-8 grid max-w-3xl grid-cols-2 gap-x-6 gap-y-4 border-t border-line pt-6 sm:grid-cols-4">
          <div>
            <dt className="font-mono text-[0.625rem] uppercase tracking-[0.12em] text-muted">Locations</dt>
            <dd className="mt-1 font-display text-3xl leading-none text-ink">{worldRegions.length}</dd>
          </div>
          <div>
            <dt className="font-mono text-[0.625rem] uppercase tracking-[0.12em] text-muted">Continents</dt>
            <dd className="mt-1 font-display text-3xl leading-none text-ink">{WORLD_CONTINENTS.length}</dd>
          </div>
          <div>
            <dt className="font-mono text-[0.625rem] uppercase tracking-[0.12em] text-muted">Biomes</dt>
            <dd className="mt-1 font-display text-3xl leading-none text-ink">{WORLD_BIOMES.length}</dd>
          </div>
          <div>
            <dt className="font-mono text-[0.625rem] uppercase tracking-[0.12em] text-muted">Species & notes</dt>
            <dd className="mt-1 font-display text-3xl leading-none text-ink">
              {speciesCount}
              <span className="mx-1 font-sans text-base text-muted">/</span>
              {noteCount}
            </dd>
          </div>
        </dl>
      </PageHeader>

      <WorldExplorer catalog={worldCatalog} />

      <section aria-labelledby="place-concepts-heading" className="border-t border-line bg-surface">
        <div className="container-page py-12 md:py-16">
          <div className="max-w-3xl">
            <p className="eyebrow">How to read World places</p>
            <h2 id="place-concepts-heading" className="mt-3 text-3xl md:text-4xl">
              Biome, ecosystem, region or protected area?
            </h2>
            <p className="mt-3 text-[0.9375rem] leading-relaxed text-muted">
              These terms describe different things, and a single World location may be one or several of them. Each
              field guide states its geographic type and explains what is — and is not — included. A biome is never a
              protected area, and a park is never the whole biome.
            </p>
          </div>
          <dl className="mt-8 grid gap-4 sm:grid-cols-2">
            {PLACE_CONCEPTS.map((concept) => (
              <div key={concept.term} className="rounded-xl border border-line bg-page/60 p-5">
                <dt className="font-display text-xl text-ink">{concept.term}</dt>
                <dd className="mt-2 text-sm leading-relaxed text-ink/80">{concept.definition}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <WorldActivities catalog={worldCatalog} />
    </>
  );
}
