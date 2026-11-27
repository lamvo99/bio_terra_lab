import type { Metadata } from "next";
import { ToolPage, getToolRecord, toolMetadata } from "@/components/tools/tool-page";
import { LightingPlanner } from "@/features/tools/components/lighting-planner";

export async function generateMetadata(): Promise<Metadata> {
  const tool = await getToolRecord("lighting-planner");
  return toolMetadata(
    tool,
    "Lighting Planner",
    "Get a practical photoperiod, distance and adjustment plan for your plant group and light source — without invented PPFD numbers.",
  );
}

export default function Page() {
  return (
    <ToolPage
      toolKey="lighting-planner"
      fallbackTitle="Lighting Planner"
      fallbackDescription="Get a practical photoperiod, distance and adjustment plan for your plant group and light source — without invented PPFD numbers."
      slug="lighting-planner"
    >
      <LightingPlanner />
    </ToolPage>
  );
}
