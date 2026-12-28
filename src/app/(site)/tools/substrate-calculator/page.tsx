import type { Metadata } from "next";
import { ToolPage, getToolRecord, toolMetadata } from "@/components/tools/tool-page";
import { SubstrateCalculator, type RecipeOption } from "@/features/tools/components/substrate-calculator";
import { sanityFetch, tags } from "@/lib/sanity/fetch";
import { substratesListQuery } from "@/sanity/lib/queries";
import type { SubstrateCard } from "@/types/content";

export async function generateMetadata(): Promise<Metadata> {
  const tool = await getToolRecord("substrate-calculator");
  return toolMetadata(
    tool,
    "Substrate Calculator",
    "Turn a substrate recipe written in parts into exact volumes for your container, including a waste allowance and shopping list.",
  );
}

// The ?volume= handoff is read client-side by SubstrateCalculator so this page
// stays statically generated/ISR instead of dynamically rendering per query.
export const revalidate = 3600;

export default async function Page() {
  const recipes = await sanityFetch<SubstrateCard[]>(substratesListQuery, {}, [tags.substrate]);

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

  return (
    <ToolPage
      toolKey="substrate-calculator"
      fallbackTitle="Substrate Calculator"
      fallbackDescription="Turn a substrate recipe written in parts into exact volumes for your container, including a waste allowance and shopping list."
      slug="substrate-calculator"
    >
      <SubstrateCalculator recipes={options} />
    </ToolPage>
  );
}
