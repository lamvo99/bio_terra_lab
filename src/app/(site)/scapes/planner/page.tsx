import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/ui/navigation";
import { Badge } from "@/components/ui/primitives";
import { ScapeBuilder } from "@/features/tools/components/scape-builder";
import type { RecipeOption } from "@/features/tools/components/substrate-calculator";
import { sanityFetch, tags } from "@/lib/sanity/fetch";
import { plantPresetQuery, scapeOptionsQuery, substratesListQuery } from "@/sanity/lib/queries";
import { buildMetadata } from "@/lib/seo/metadata";
import type { SubstrateCard } from "@/types/content";

interface ScapePresetRow {
  slug: { current: string };
  title: string;
  containerType?: string | null;
  dimensions?: { width?: number | null; length?: number | null; height?: number | null; unit?: string | null } | null;
  ecosystem?: string | null;
  recipe?: string | null;
}

interface PlantPresetRow {
  title: string;
  plantGroup?: string | null;
}

export const metadata: Metadata = buildMetadata({
  title: "Scape Builder",
  description:
    "Plan a terrarium build step by step: container, dimensions, ecosystem, plant groups, substrate and lighting, with a printable checklist.",
  path: "/scapes/planner",
});

export default async function ScapePlannerPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const raw = await searchParams;
  const plantSlug = typeof raw.plant === "string" ? raw.plant : undefined;
  const [recipes, scapeRows, plantPreset] = await Promise.all([
    sanityFetch<SubstrateCard[]>(substratesListQuery, {}, [tags.substrate]),
    sanityFetch<ScapePresetRow[]>(scapeOptionsQuery, {}, [tags.scape]),
    plantSlug
      ? sanityFetch<PlantPresetRow | null>(plantPresetQuery, { slug: plantSlug }, [tags.plant])
      : Promise.resolve(null),
  ]);

  const options: RecipeOption[] = recipes.map((recipe) => ({
    id: recipe.slug.current,
    title: recipe.title,
    components: (recipe.components ?? [])
      .filter((component) => component.material?.title)
      .map((component) => ({
        name: component.material?.title ?? "Ingredient",
        parts: component.parts,
      })),
  }));

  const presets = scapeRows.map((row) => ({
    slug: row.slug.current,
    title: row.title,
    containerType: row.containerType,
    dimensions: row.dimensions,
    ecosystem: row.ecosystem ?? null,
    recipe: row.recipe ?? null,
  }));

  return (
    <>
      <div className="border-b border-line bg-sunken/50">
        <div className="container-page py-8 md:py-10">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "Inspiration", href: "/scapes" },
              { label: "Scape builder" },
            ]}
          />
          <div className="mt-6 flex flex-wrap gap-2">
            <Badge tone="forest">Planning tool</Badge>
            <Badge tone="neutral">No account needed</Badge>
          </div>
          <h1 className="mt-3 max-w-3xl text-4xl leading-[1.05] md:text-5xl">Scape builder</h1>
          <p className="mt-4 max-w-2xl text-[0.9375rem] leading-relaxed text-muted">
            Sketch a build with real numbers: container volume, substrate quantities and a checklist you can print or
            export. Everything runs locally in your browser.
          </p>
        </div>
      </div>
      <ScapeBuilder recipes={options} presets={presets} plantPreset={plantPreset} />
    </>
  );
}
