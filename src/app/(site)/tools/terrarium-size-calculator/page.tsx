import type { Metadata } from "next";
import { ToolPage, getToolRecord, toolMetadata } from "@/components/tools/tool-page";
import { VolumeCalculator } from "@/features/tools/components/volume-calculator";

export async function generateMetadata(): Promise<Metadata> {
  const tool = await getToolRecord("terrarium-size-calculator");
  return toolMetadata(
    tool,
    "Terrarium Size Calculator",
    "Calculate the gross and usable volume of a rectangular or cylindrical terrarium in litres, gallons and cubic inches.",
  );
}

export default function Page() {
  return (
    <ToolPage
      toolKey="terrarium-size-calculator"
      fallbackTitle="Terrarium Size Calculator"
      fallbackDescription="Calculate the gross and usable volume of a rectangular or cylindrical terrarium in litres, gallons and cubic inches."
      slug="terrarium-size-calculator"
    >
      <VolumeCalculator />
    </ToolPage>
  );
}
