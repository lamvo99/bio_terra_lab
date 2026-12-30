import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs, PageHeader } from "@/components/ui/navigation";
import { ButtonLink, SectionHeading } from "@/components/ui/primitives";
import { BiomeGuideCards } from "@/features/world/biome-guide-cards";
import { BIOME_SEO, WORLD_TERRARIUM_GUIDES_PATH, biomeGuidePath } from "@/content/world/seo";
import { WORLD_BIOMES } from "@/content/world/taxonomy";
import { buildMetadata } from "@/lib/seo/metadata";
import { siteUrl } from "@/sanity/env";

const HUB_TITLE = "Terrarium guides by biome";
const HUB_DESCRIPTION =
  "Terrarium guides by biome: build a tropical rainforest terrarium, desert terrarium, cloud forest terrarium, mossarium and more, with plants and real ecology.";

export const metadata: Metadata = buildMetadata({
  title: "Biome Terrarium Guides: Rainforest to Desert",
  description: HUB_DESCRIPTION,
  keywords: [
    "terrarium guides by biome",
    "tropical rainforest terrarium",
    "desert terrarium",
    "cloud forest terrarium",
    "temperate forest terrarium",
    "alpine terrarium",
  ],
  path: WORLD_TERRARIUM_GUIDES_PATH,
});

export default function TerrariumGuidesHubPage() {
  const listSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: HUB_TITLE,
    description: HUB_DESCRIPTION,
    numberOfItems: WORLD_BIOMES.length,
    itemListElement: WORLD_BIOMES.map((biome, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: `${siteUrl}${biomeGuidePath(biome.id)}`,
      name: BIOME_SEO[biome.id].h1,
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(listSchema) }} />

      <div className="border-b border-line bg-sunken/40">
        <div className="container-page py-7">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "World", href: "/world" },
              { label: "Terrarium guides" },
            ]}
          />
        </div>
      </div>

      <PageHeader
        eyebrow="BioTerra World"
        title={HUB_TITLE}
        intro="Every biome has a different container, substrate, light and watering rhythm. These nine guides turn the real ecology of rainforests, deserts, cloud forests, wetlands and mountains into terrarium builds you can make at home — with honest limits for ecosystems that do not belong in glass."
      >
        <div className="flex flex-wrap items-center gap-3">
          <ButtonLink href="#biome-guides" prefetch={false}>
            Browse the nine guides
          </ButtonLink>
          <ButtonLink href="/world" variant="secondary" prefetch={false}>
            Explore the world map
          </ButtonLink>
          <ButtonLink href="/world/journal" variant="ghost" prefetch={false}>
            Explorer Journal
          </ButtonLink>
        </div>
      </PageHeader>

      <section
        id="biome-guides"
        className="container-page scroll-mt-24 pt-10 md:pt-14"
        aria-labelledby="biome-guides-heading"
      >
        <SectionHeading
          id="biome-guides-heading"
          eyebrow="Choose a biome"
          title="Build a terrarium that echoes a real ecosystem"
          intro="Each guide includes conditions to aim for, a step-by-step build, a cultivated plant palette, common mistakes, common questions and links to the real places that inspired it."
        />
        <BiomeGuideCards className="mt-6" />
      </section>

      <section className="container-page pt-12 md:pt-16" aria-labelledby="how-guides-work-heading">
        <SectionHeading
          id="how-guides-work-heading"
          eyebrow="How these guides work"
          title="Real ecology first, then the glass box"
          intro="The terrarium is an approximation of a biome, never a replacement for the wild habitat. Every build here starts with a real field guide and links back to existing BioTerraLab records."
        />
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <div className="rounded-[2px] border border-line bg-surface p-5">
            <h3 className="font-display text-xl text-ink">Start with a real place</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink/80">
              Each biome guide links to the World field guides for real regions — the Amazon, Sahara, Svalbard,
              Monteverde, the Sundarbans and more — so you understand the climate, species and conservation behind the
              build.
            </p>
            <Link href="/world" prefetch={false} className="link-underline mt-3 inline-block text-sm font-medium text-ink">
              Open the World atlas
            </Link>
          </div>
          <div className="rounded-[2px] border border-line bg-surface p-5">
            <h3 className="font-display text-xl text-ink">Choose a format that fits</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink/80">
              A rainforest build belongs in a closed terrarium, a desert build in an open one, and a wetland build in
              a watertight paludarium. Compare the formats before buying a container.
            </p>
            <Link
              href="/terrarium-types"
              prefetch={false}
              className="link-underline mt-3 inline-block text-sm font-medium text-ink"
            >
              Compare terrarium types
            </Link>
          </div>
          <div className="rounded-[2px] border border-line bg-surface p-5">
            <h3 className="font-display text-xl text-ink">Use records you can check</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink/80">
              Plant picks point to existing plant profiles, substrate recipes and step-by-step guides. They are
              cultivated terrarium analogues, not wild-collected species from the places you are learning about.
            </p>
            <Link href="/plants" prefetch={false} className="link-underline mt-3 inline-block text-sm font-medium text-ink">
              Browse the plant database
            </Link>
          </div>
        </div>
      </section>

      <section className="container-page pt-12 md:pt-16">
        <div className="rounded-[2px] border border-leaf/30 bg-sunken/55 p-6 md:flex md:items-center md:justify-between md:gap-8">
          <div className="max-w-2xl">
            <p className="eyebrow">Keep learning</p>
            <h2 className="mt-3 text-2xl md:text-3xl">Every terrarium starts with understanding the ecosystem</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Explore 25 real-world regions with licensed landscape photography, species notes, climate context and
              conservation, then bring the lessons home in a build that stays honest about its limits.
            </p>
          </div>
          <div className="mt-5 flex flex-wrap gap-3 md:mt-0 md:shrink-0">
            <ButtonLink href="/world" prefetch={false}>
              Explore BioTerra World
            </ButtonLink>
            <ButtonLink href="/guides" variant="secondary" prefetch={false}>
              All build guides
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}
