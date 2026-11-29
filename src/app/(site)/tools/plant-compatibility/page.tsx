import type { Metadata } from "next";
import { ToolPage, getToolRecord, toolMetadata } from "@/components/tools/tool-page";
import { CompatibilityChecker } from "@/features/tools/components/compatibility-checker";
import type { PlantTrait } from "@/features/tools/lib/compatibility";
import { sanityFetch, tags } from "@/lib/sanity/fetch";
import { plantOptionsQuery } from "@/sanity/lib/queries";
import { imageUrl } from "@/sanity/lib/image";
import type { Airflow, Level, Suitability, ImageWithAlt } from "@/types/content";

interface PlantOptionRow {
  _id: string;
  title: string;
  scientificName: string;
  plantGroup?: string | null;
  lightLevel?: Level | null;
  humidity?: Level | null;
  temperature?: { minC?: number | null; maxC?: number | null } | null;
  airflow?: Airflow | null;
  aquatic?: boolean | null;
  suitability?: { terrarium?: Suitability | null } | null;
  mainImage?: ImageWithAlt | null;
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
    image: imageUrl(row.mainImage?.image, 96, 96),
    plantGroup: row.plantGroup ?? null,
    lightLevel: row.lightLevel,
    humidity: row.humidity,
    temperature: row.temperature,
    airflow: row.airflow,
    aquatic: row.aquatic ?? false,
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
