import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/ui/navigation";
import { Badge } from "@/components/ui/primitives";
import { ScapeLayoutPlanner } from "@/features/scapes/components/scape-layout-planner";
import type { RecipeOption } from "@/features/tools/components/substrate-calculator";
import { imageUrl } from "@/sanity/lib/image";
import { sanityFetch, tags } from "@/lib/sanity/fetch";
import { plannerPlantsQuery, plantPresetQuery, scapeOptionsQuery, substratesListQuery } from "@/sanity/lib/queries";
import { buildMetadata } from "@/lib/seo/metadata";
import type { Level, PlantGroup, SubstrateCard, Toxicity } from "@/types/content";
import type { PlannerPlant, PlantPreset, ScapePreset } from "@/features/scapes/types";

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

interface PlannerPlantRow {
  _id: string;
  title: string;
  slug: { current: string };
  scientificName: string;
  plantGroup: PlantGroup;
  difficulty: string;
  lightLevel?: Level | null;
  humidity?: Level | null;
  temperature?: { minC?: number | null; maxC?: number | null; note?: string | null } | null;
  matureSize?: { heightCm?: number | null; spreadCm?: number | null; note?: string | null } | null;
  toxicity?: Toxicity | null;
  aquatic?: boolean | null;
  growthHabit?: string | null;
  summary: string;
  mainImage?: { image?: { asset?: { _ref?: string } | null } | null } | null;
}

export const metadata: Metadata = buildMetadata({
  title: "Scape layout planner",
  description:
    "Plan a terrarium in scale: set internal dimensions, place plants and hardscape, check clearances and plant compatibility, and export a measured layout.",
  path: "/scapes/planner",
});

export default async function ScapePlannerPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const raw = await searchParams;
  const plantSlug = typeof raw.plant === "string" ? raw.plant : undefined;
  const scapeSlug = typeof raw.scape === "string" ? raw.scape : undefined;

  const [plantRows, recipes, scapeRows, plantPresetRow] = await Promise.all([
    sanityFetch<PlannerPlantRow[]>(plannerPlantsQuery, {}, [tags.plant]),
    sanityFetch<SubstrateCard[]>(substratesListQuery, {}, [tags.substrate]),
    sanityFetch<ScapePresetRow[]>(scapeOptionsQuery, {}, [tags.scape]),
    plantSlug ? sanityFetch<PlantPresetRow | null>(plantPresetQuery, { slug: plantSlug }, [tags.plant]) : Promise.resolve(null),
  ]);

  const plants: PlannerPlant[] = plantRows.map((row) => ({
    id: row._id,
    slug: row.slug.current,
    title: row.title,
    scientificName: row.scientificName,
    group: row.plantGroup,
    summary: row.summary,
    difficulty: row.difficulty,
    lightLevel: row.lightLevel ?? null,
    humidity: row.humidity ?? null,
    toxicity: row.toxicity ?? null,
    aquatic: Boolean(row.aquatic),
    growthHabit: row.growthHabit ?? null,
    heightCm: row.matureSize?.heightCm ?? null,
    spreadCm: row.matureSize?.spreadCm ?? null,
    temperature: row.temperature
      ? {
          minC: row.temperature.minC ?? null,
          maxC: row.temperature.maxC ?? null,
          note: row.temperature.note ?? null,
        }
      : null,
    image: imageUrl(row.mainImage?.image, 120, 120),
  }));

  const recipeOptions: RecipeOption[] = recipes.map((recipe) => ({
    id: recipe.slug.current,
    title: recipe.title,
    components: (recipe.components ?? [])
      .filter((component) => component.material?.title)
      .map((component) => ({
        name: component.material?.title ?? "Ingredient",
        parts: component.parts,
      })),
  }));

  const presets: ScapePreset[] = scapeRows.map((row) => {
    const factor = row.dimensions?.unit === "in" ? 2.54 : 1;
    return {
      slug: row.slug.current,
      title: row.title,
      containerType: row.containerType,
      dimensions: row.dimensions
        ? {
            width: row.dimensions.width != null ? Math.round(row.dimensions.width * factor * 10) / 10 : null,
            length: row.dimensions.length != null ? Math.round(row.dimensions.length * factor * 10) / 10 : null,
            height: row.dimensions.height != null ? Math.round(row.dimensions.height * factor * 10) / 10 : null,
            unit: "cm" as const,
          }
        : null,
      ecosystem: row.ecosystem ?? null,
      recipe: row.recipe ?? null,
    };
  });

  const initialScape = scapeSlug ? presets.find((preset) => preset.slug === scapeSlug) ?? null : null;
  const plantPreset: PlantPreset | null =
    plantSlug && plantPresetRow
      ? { slug: plantSlug, title: plantPresetRow.title, plantGroup: plantPresetRow.plantGroup ?? null }
      : null;

  return (
    <>
      <div className="border-b border-line bg-sunken/50">
        <div className="container-page py-8 md:py-10">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "Inspiration", href: "/scapes" },
              { label: "Scape layout planner" },
            ]}
          />
          <div className="mt-6 flex flex-wrap gap-2">
            <Badge tone="forest">Measured layout</Badge>
            <Badge tone="neutral">No account needed</Badge>
            <Badge tone="neutral">Saved in this browser</Badge>
          </div>
          <h1 className="mt-3 max-w-4xl text-4xl leading-[1.05] md:text-5xl">Scape layout planner</h1>
          <p className="mt-4 max-w-2xl text-[0.9375rem] leading-relaxed text-muted">
            Set the internal dimensions, place plants and hardscape in scale, and check clearances before you buy
            materials. The plan also carries the substrate recipe, quantities, plant compatibility and a measured
            top/section export.
          </p>
        </div>
      </div>
      <ScapeLayoutPlanner
        plants={plants}
        recipes={recipeOptions}
        presets={presets}
        plantPreset={plantPreset}
        initialScape={initialScape}
      />
    </>
  );
}
