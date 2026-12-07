import type { Metadata } from "next";
import { ToolPage, getToolRecord, toolMetadata } from "@/components/tools/tool-page";
import { SymptomChecker } from "@/features/tools/components/symptom-checker";

export async function generateMetadata(): Promise<Metadata> {
  const tool = await getToolRecord("symptom-checker");
  return toolMetadata(
    tool,
    "Terrarium Symptom Checker",
    "Match what you see — mould, yellow leaves, brown moss, tiny flies or cloudy water — to the likely cause and the first three things to check.",
  );
}

export default function Page() {
  return (
    <ToolPage
      toolKey="symptom-checker"
      fallbackTitle="Terrarium Symptom Checker"
      fallbackDescription="Match what you see — mould, yellow leaves, brown moss, tiny flies or cloudy water — to the likely cause and the first three things to check."
      slug="symptom-checker"
    >
      <SymptomChecker />
    </ToolPage>
  );
}
