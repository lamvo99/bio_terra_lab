import type { Metadata } from "next";
import { ToolPage, getToolRecord, toolMetadata } from "@/components/tools/tool-page";
import { HumidityPlanner } from "@/features/tools/components/humidity-planner";

export async function generateMetadata(): Promise<Metadata> {
  const tool = await getToolRecord("humidity-planner");
  return toolMetadata(
    tool,
    "Humidity Planner",
    "Estimate the humidity an enclosure can hold, the target range for your plants, and the ventilation needed to keep it healthy.",
  );
}

export default function Page() {
  return (
    <ToolPage
      toolKey="humidity-planner"
      fallbackTitle="Humidity Planner"
      fallbackDescription="Estimate the humidity an enclosure can hold, the target range for your plants, and the ventilation needed to keep it healthy."
      slug="humidity-planner"
    >
      <HumidityPlanner />
    </ToolPage>
  );
}
