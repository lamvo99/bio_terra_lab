import Link from "next/link";
import { PlantCardItem } from "@/components/cards";
import { DirectoryFilters, type SelectFilter } from "@/components/filters/directory-filters";
import { EmptyState } from "@/components/ui/primitives";
import { Pagination } from "@/components/ui/navigation";
import { plantsCountQuery, plantsListQuery, type PlantSort } from "@/sanity/lib/queries";
import { sanityFetch, tags } from "@/lib/sanity/fetch";
import type { PlantCard } from "@/types/content";
import { humanLevel } from "@/lib/utils";

const PAGE_SIZE = 12;

const GROUPS = [
  { value: "tropical", label: "Tropical foliage" },
  { value: "aroid", label: "Aroids" },
  { value: "fern", label: "Ferns" },
  { value: "moss", label: "Moss" },
  { value: "orchid", label: "Orchids" },
  { value: "carnivorous", label: "Carnivorous" },
  { value: "groundcover", label: "Groundcover" },
  { value: "aquatic-marginal", label: "Aquatic / marginal" },
  { value: "succulent-arid", label: "Succulents" },
  { value: "bromeliad", label: "Bromeliads" },
];

const DIFFICULTY = [
  { value: "beginner", label: "Beginner" },
  { value: "easy", label: "Easy" },
  { value: "moderate", label: "Moderate" },
  { value: "advanced", label: "Advanced" },
  { value: "expert", label: "Expert" },
];

const LEVELS = [
  { value: "low", label: "Low" },
  { value: "low-medium", label: "Low–medium" },
  { value: "medium", label: "Medium" },
  { value: "medium-high", label: "Medium–high" },
  { value: "high", label: "High" },
  { value: "very-high", label: "Very high" },
];

const TOXICITY = [
  { value: "non-toxic", label: "Generally non-toxic" },
  { value: "toxic", label: "Toxic if ingested" },
  { value: "irritant", label: "Irritant" },
  { value: "unknown", label: "Not yet verified" },
];

const SORTS = [
  { value: "name-asc", label: "Name A–Z" },
  { value: "name-desc", label: "Name Z–A" },
  { value: "reviewed", label: "Recently reviewed" },
  { value: "difficulty", label: "Easiest first" },
];

function asString(value: string | string[] | undefined): string | undefined {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

export async function PlantDirectory({
  searchParams,
  lockedGroup,
  basePath = "/plants",
}: {
  searchParams: Record<string, string | string[] | undefined>;
  lockedGroup?: string;
  basePath?: string;
}) {
  const page = Math.max(1, Number(asString(searchParams.page) ?? 1) || 1);
  const group = lockedGroup ?? asString(searchParams.group);
  const sort = (asString(searchParams.sort) ?? (lockedGroup ? "name-asc" : "name-asc")) as PlantSort;
  const q = asString(searchParams.q);

  const params = {
    group: group ?? null,
    difficulty: asString(searchParams.difficulty) ?? null,
    light: asString(searchParams.light) ?? null,
    humidity: asString(searchParams.humidity) ?? null,
    toxicity: asString(searchParams.toxicity) ?? null,
    q: q ? `*${q}*` : null,
    start: (page - 1) * PAGE_SIZE,
    end: page * PAGE_SIZE,
  };

  const [plants, total] = await Promise.all([
    sanityFetch<PlantCard[]>(plantsListQuery(sort), params, [tags.plant]),
    sanityFetch<number>(plantsCountQuery, params, [tags.plant]),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const flatParams: Record<string, string> = {};
  for (const [key, value] of Object.entries(searchParams)) {
    const single = Array.isArray(value) ? value[0] : value;
    if (single) flatParams[key] = single;
  }
  const selects: SelectFilter[] = [];
  if (!lockedGroup) selects.push({ name: "group", label: "Plant group", options: GROUPS });
  selects.push(
    { name: "difficulty", label: "Difficulty", options: DIFFICULTY },
    { name: "light", label: "Light", options: LEVELS },
    { name: "humidity", label: "Humidity", options: LEVELS },
    { name: "toxicity", label: "Pet safety", options: TOXICITY },
    { name: "sort", label: "Sort by", options: SORTS },
  );

  const activeLabels = [
    group ? GROUPS.find((item) => item.value === group)?.label : null,
    asString(searchParams.difficulty)
      ? DIFFICULTY.find((item) => item.value === asString(searchParams.difficulty))?.label
      : null,
    asString(searchParams.light) ? `${humanLevel(asString(searchParams.light))} light` : null,
    asString(searchParams.humidity) ? `${humanLevel(asString(searchParams.humidity))} humidity` : null,
  ].filter(Boolean);

  return (
    <div className="container-page py-10 md:py-14">
      <div className="grid gap-10 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-12">
        <aside aria-label="Filters">
          <div className="lg:sticky lg:top-24">
            <p className="mb-4 font-display text-lg text-deep-forest">Filter the database</p>
            <DirectoryFilters basePath={basePath} values={flatParams} selects={selects} hideSearch={false} />
            <p className="mt-6 border-t border-border pt-4 text-[0.6875rem] leading-relaxed text-muted">
              &ldquo;Not yet verified&rdquo; means the field has no reliable source. It is not a claim that the plant is
              unsafe or unsuitable.
            </p>
          </div>
        </aside>

        <div>
          <h2 className="sr-only">Plant records</h2>
          <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-border pb-4">
            <p className="text-sm text-muted">
              <span className="font-medium text-charcoal">{total}</span>{" "}
              {total === 1 ? "record" : "records"}
              {q ? (
                <>
                  {" "}
                  for <span className="italic text-charcoal">“{q}”</span>
                </>
              ) : null}
            </p>
            {activeLabels.length > 0 ? (
              <p className="text-[0.75rem] text-muted">{activeLabels.join(" · ")}</p>
            ) : null}
          </div>

          {plants.length === 0 ? (
            <div className="mt-8">
              <EmptyState
                title="No plants match these filters"
                description="Try removing a filter, or search for a genus such as Ficus, or a group such as moss."
                action={
                  <Link href={basePath} className="text-sm font-medium text-forest underline underline-offset-4">
                    Reset the directory
                  </Link>
                }
              />
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {plants.map((plant, index) => (
                <PlantCardItem key={plant._id} plant={plant} priority={index < 3} />
              ))}
            </div>
          )}

          <Pagination page={page} totalPages={totalPages} basePath={basePath} searchParams={flatParams} />
        </div>
      </div>
    </div>
  );
}
