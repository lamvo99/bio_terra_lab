import type { Metadata } from "next";
import { ToolPage, getToolRecord, toolMetadata } from "@/components/tools/tool-page";
import { CompatibilityChecker } from "@/features/tools/components/compatibility-checker";
import type { PlantTrait } from "@/features/tools/lib/compatibility";
import { sanityFetch, tags } from "@/lib/sanity/fetch";
import { plantOptionsQuery } from "@/sanity/lib/queries";
import type { Airflow, Level, Suitability } from "@/types/content";

interface PlantOptionRow {
  _id: string;
  title: string;
  scientificName: string;
  lightLevel?: Level | null;
  humidity?: Level | null;
  temperature?: { minC?: number | null; maxC?: number | null } | null;
  airflow?: Airflow | null;
  suitability?: { terrarium?: Suitability | null } | null;
}

export async function generateMetadata(): Promise<Metadata> {
  const tool = await getToolRecord("plant-compatibility");
  return toolMetadata(
    tool,
    "Plant Compatibility Checker",
    "Compare the light, humidity, temperature and airflow needs of the plants you want to combine before you plant them.",
  );
}

export default async function Page() {
  const rows = await sanityFetch<PlantOptionRow[]>(plantOptionsQuery, {}, [tags.plant]);

  const plants: PlantTrait[] = rows.map((row) => ({
    id: row._id,
    title: `${row.title} (${row.scientificName})`,
    lightLevel: row.lightLevel,
    humidity: row.humidity,
    temperature: row.temperature,
    airflow: row.airflow,
    suitability: row.suitability?.terrarium ?? null,
  }));

  return (
    <ToolPage
      toolKey="plant-compatibility"
      fallbackTitle="Plant Compatibility Checker"
      fallbackDescription="Compare the light, humidity, temperature and airflow needs of the plants you want to combine before you plant them."
      slug="plant-compatibility"
    >
      <CompatibilityChecker plants={plants} />
    </ToolPage>
  );
}
