import type { Metadata } from "next";
import { ToolPage, getToolRecord, toolMetadata } from "@/components/tools/tool-page";
import { MaintenancePlanner } from "@/features/tools/components/maintenance-planner";

export async function generateMetadata(): Promise<Metadata> {
  const tool = await getToolRecord("maintenance-planner");
  return toolMetadata(
    tool,
    "Maintenance Planner",
    "Build an observation schedule for your terrarium, paludarium or mossarium based on the ecosystem and the time you can offer.",
  );
}

export default function Page() {
  return (
    <ToolPage
      toolKey="maintenance-planner"
      fallbackTitle="Maintenance Planner"
      fallbackDescription="Build an observation schedule for your terrarium, paludarium or mossarium based on the ecosystem and the time you can offer."
      slug="maintenance-planner"
    >
      <MaintenancePlanner />
    </ToolPage>
  );
}
