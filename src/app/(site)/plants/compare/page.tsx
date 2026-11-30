import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/ui/navigation";
import { ButtonLink, EmptyState } from "@/components/ui/primitives";
import { ParamGauge } from "@/components/ui/lab";
import { CompareClearButton } from "@/features/plants/compare-clear";
import { sanityFetch, tags } from "@/lib/sanity/fetch";
import { plantsByIdsQuery } from "@/sanity/lib/queries";
import { buildMetadata } from "@/lib/seo/metadata";
import {
  difficultyLabel,
  difficultyLevel,
  levelGauge,
  plantGroupLabel,
} from "@/lib/content/labels";
import { humanLevel } from "@/lib/utils";
import type { PlantCompare } from "@/types/content";

export const metadata: Metadata = buildMetadata({
  title: "Compare plants",
  description: "Compare up to four terrarium plants by light, humidity, temperature, difficulty, size and pet safety.",
  path: "/plants/compare",
  noIndex: true,
});

function toxicityLabel(value?: string | null): string {
  if (!value || value === "unknown") return "Not yet verified";
  if (value === "non-toxic") return "Generally non-toxic";
  if (value === "toxic") return "Toxic if ingested";
  if (value === "irritant") return "Irritant (sap/contact)";
  return humanLevel(value);
}

export default async function ComparePlantsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const raw = await searchParams;
  const ids = (typeof raw.ids === "string" ? raw.ids : "")
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean)
    .slice(0, 4);

  const rows = ids.length
    ? await sanityFetch<PlantCompare[]>(plantsByIdsQuery, { ids }, [tags.plant])
    : [];
  const plants = ids
    .map((id) => rows.find((plant) => plant._id === id))
    .filter((plant): plant is PlantCompare => Boolean(plant));
  const compatibilityHref = `/tools/plant-compatibility?plants=${plants
    .map((plant) => encodeURIComponent(plant._id))
    .join(",")}`;

  return (
    <div className="container-page py-8 md:py-12">
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Plant database", href: "/plants" },
          { label: "Compare" },
        ]}
      />

      <header className="mt-7 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <p className="font-mono text-[0.625rem] uppercase tracking-[0.18em] text-warm">Specimen comparison</p>
          <h1 className="mt-3 font-display text-[2.4rem] leading-[1.02] text-ink md:text-[3.4rem]">
            Compare plants side by side.
          </h1>
          <p className="mt-3 text-[0.9375rem] leading-relaxed text-muted">
            Up to four records, using the same fields shown on the specimen cards. Values marked “not yet verified” are
            not guesses.
          </p>
        </div>
        {plants.length > 0 ? (
          <div className="flex flex-wrap gap-3">
            <ButtonLink href={compatibilityHref}>Check compatibility</ButtonLink>
            <CompareClearButton />
          </div>
        ) : null}
      </header>

      {plants.length === 0 ? (
        <div className="mt-10">
          <EmptyState
            title="No plants selected"
            description="Add plants from the database using the + button, then return here to compare them."
            action={<ButtonLink href="/plants">Open the plant database</ButtonLink>}
          />
        </div>
      ) : (
        <div className="mt-8">
          <p className="mb-2 text-[0.6875rem] text-muted md:hidden">Swipe horizontally to see every plant column.</p>
          <div className="overflow-x-auto border border-line bg-surface">
          <table className="w-full min-w-[48rem] text-left text-[0.8125rem]">
            <caption className="sr-only">Comparison of selected plant records</caption>
            <thead>
              <tr className="border-b border-line">
                <th scope="col" className="w-36 px-4 py-4 font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-muted">
                  Record
                </th>
                {plants.map((plant) => (
                  <th key={plant._id} scope="col" className="min-w-[12rem] border-l border-line px-4 py-4 align-top">
                    <Link href={`/plants/${plant.slug.current}`} className="font-display text-lg leading-tight text-ink hover:text-leaf">
                      {plant.title}
                    </Link>
                    <span className="mt-1 block font-mono text-[0.625rem] italic text-muted">{plant.scientificName}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-line">
                <th scope="row" className="px-4 py-3 font-mono text-[0.5625rem] uppercase tracking-[0.12em] text-muted">Group</th>
                {plants.map((plant) => (
                  <td key={plant._id} className="border-l border-line px-4 py-3 text-ink">
                    {plantGroupLabel(plant.plantGroup)}
                  </td>
                ))}
              </tr>
              <tr className="border-b border-line">
                <th scope="row" className="px-4 py-3 font-mono text-[0.5625rem] uppercase tracking-[0.12em] text-muted">Difficulty</th>
                {plants.map((plant) => (
                  <td key={plant._id} className="border-l border-line px-4 py-3">
                    <ParamGauge compact label="Level" value={difficultyLabel(plant.difficulty)} level={difficultyLevel(plant.difficulty)} tone="difficulty" />
                  </td>
                ))}
              </tr>
              <tr className="border-b border-line">
                <th scope="row" className="px-4 py-3 font-mono text-[0.5625rem] uppercase tracking-[0.12em] text-muted">Light</th>
                {plants.map((plant) => (
                  <td key={plant._id} className="border-l border-line px-4 py-3">
                    <ParamGauge compact label="Light" value={humanLevel(plant.lightLevel)} level={levelGauge(plant.lightLevel)} tone="light" />
                  </td>
                ))}
              </tr>
              <tr className="border-b border-line">
                <th scope="row" className="px-4 py-3 font-mono text-[0.5625rem] uppercase tracking-[0.12em] text-muted">Humidity</th>
                {plants.map((plant) => (
                  <td key={plant._id} className="border-l border-line px-4 py-3">
                    <ParamGauge compact label="Humidity" value={humanLevel(plant.humidity)} level={levelGauge(plant.humidity)} tone="humidity" />
                  </td>
                ))}
              </tr>
              <tr className="border-b border-line">
                <th scope="row" className="px-4 py-3 font-mono text-[0.5625rem] uppercase tracking-[0.12em] text-muted">Temperature</th>
                {plants.map((plant) => (
                  <td key={plant._id} className="border-l border-line px-4 py-3 text-ink">
                    {plant.temperature?.minC != null && plant.temperature?.maxC != null
                      ? `${plant.temperature.minC}–${plant.temperature.maxC} °C`
                      : "Not yet verified"}
                  </td>
                ))}
              </tr>
              <tr className="border-b border-line">
                <th scope="row" className="px-4 py-3 font-mono text-[0.5625rem] uppercase tracking-[0.12em] text-muted">Mature size</th>
                {plants.map((plant) => (
                  <td key={plant._id} className="border-l border-line px-4 py-3 text-ink">
                    {plant.matureSize?.heightCm || plant.matureSize?.spreadCm
                      ? `${plant.matureSize?.heightCm ?? "?"} × ${plant.matureSize?.spreadCm ?? "?"} cm`
                      : "Not recorded"}
                  </td>
                ))}
              </tr>
              <tr className="border-b border-line">
                <th scope="row" className="px-4 py-3 font-mono text-[0.5625rem] uppercase tracking-[0.12em] text-muted">Pet safety</th>
                {plants.map((plant) => (
                  <td key={plant._id} className="border-l border-line px-4 py-3 text-ink">
                    {toxicityLabel(plant.toxicity)}
                  </td>
                ))}
              </tr>
              <tr>
                <th scope="row" className="px-4 py-3 font-mono text-[0.5625rem] uppercase tracking-[0.12em] text-muted">Origin</th>
                {plants.map((plant) => (
                  <td key={plant._id} className="border-l border-line px-4 py-3 text-ink">
                    {plant.origin ?? "Not recorded"}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
          </div>
        </div>
      )}
    </div>
  );
}
