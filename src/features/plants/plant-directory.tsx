import Link from "next/link";
import { PlantCardItem } from "@/components/cards";
import { DirectoryFilters, type SelectFilter } from "@/components/filters/directory-filters";
import { Chip } from "@/components/ui/lab";
import { EmptyState } from "@/components/ui/primitives";
import { Pagination } from "@/components/ui/navigation";
import { plantsCountQuery, plantsListQuery, type PlantSort } from "@/sanity/lib/queries";
import { sanityFetch, tags } from "@/lib/sanity/fetch";
import type { PlantCard } from "@/types/content";
import { humanLevel } from "@/lib/utils";
import { siteUrl } from "@/sanity/env";
import {
  DIFFICULTY_OPTIONS,
  PLANT_GROUP_OPTIONS,
  difficultyQueryValues,
} from "@/lib/content/labels";

const PAGE_SIZE = 12;

const GROUPS = PLANT_GROUP_OPTIONS;

const DIFFICULTY = DIFFICULTY_OPTIONS;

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
  { value: "recommended", label: "Recommended" },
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
  const sort = (asString(searchParams.sort) ?? "recommended") as PlantSort;
  const q = asString(searchParams.q);
  const difficulty = asString(searchParams.difficulty);

  const params = {
    group: group ?? null,
    difficulty: difficulty ? difficultyQueryValues(difficulty) : null,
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
    difficulty
      ? DIFFICULTY.find((item) => item.value === difficulty)?.label
      : null,
    asString(searchParams.light) ? `${humanLevel(asString(searchParams.light))} light` : null,
    asString(searchParams.humidity) ? `${humanLevel(asString(searchParams.humidity))} humidity` : null,
  ].filter(Boolean);

  const quickFilters = [
    ...(lockedGroup ? [] : [
      { label: "Moss", href: "/moss", key: "group", value: "moss" },
      { label: "Ferns", href: "/ferns", key: "group", value: "fern" },
    ]),
    { label: "Low light", href: `${basePath}?light=low`, key: "light", value: "low" },
    { label: "Pet safe", href: `${basePath}?toxicity=non-toxic`, key: "toxicity", value: "non-toxic" },
    { label: "Easy", href: `${basePath}?difficulty=easy`, key: "difficulty", value: "easy" },
  ];
  const hasAnyFilter = Object.keys(flatParams).some((key) => key !== "sort" && key !== "page");
  const listSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    numberOfItems: plants.length,
    itemListElement: plants.map((plant, index) => ({
      "@type": "ListItem",
      position: (page - 1) * PAGE_SIZE + index + 1,
      url: `${siteUrl}/plants/${plant.slug.current}`,
      name: plant.title,
    })),
  };

  return (
    <div className="container-page py-10 md:py-14">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(listSchema) }} />
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-12">
        <aside aria-label="Filters" className="min-w-0">
          <div className="lg:sticky lg:top-24">
            <p className="mb-4 font-display text-lg text-ink">Filter the database</p>
            <DirectoryFilters basePath={basePath} values={flatParams} selects={selects} hideSearch={false} />
            <p className="mt-6 border-t border-line pt-4 text-[0.6875rem] leading-relaxed text-muted">
              &ldquo;Not yet verified&rdquo; means the field has no reliable source. It is not a claim that the plant is
              unsafe or unsuitable.
            </p>
          </div>
        </aside>

        <div className="min-w-0">
          <h2 className="sr-only">Plant records</h2>
          <div className="sticky top-[4.25rem] z-20 flex w-full min-w-0 gap-2 overflow-x-auto bg-page/95 py-2 backdrop-blur-sm scrollbar-none">
            <Chip href={basePath} active={!hasAnyFilter}>
              All
            </Chip>
            {quickFilters.map((filter) => (
              <Chip
                key={filter.label}
                href={filter.href}
                active={flatParams[filter.key] === filter.value}
              >
                {filter.label}
              </Chip>
            ))}
          </div>
          <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-line pb-4">
            <p className="text-sm text-muted">
              <span className="font-medium text-ink">{total}</span>{" "}
              {total === 1 ? "record" : "records"}
              {q ? (
                <>
                  {" "}
                  for <span className="italic text-ink">“{q}”</span>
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
                  <Link href={basePath} className="text-sm font-medium text-ink underline underline-offset-4">
                    Reset the directory
                  </Link>
                }
              />
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {plants.map((plant, index) => (
                <PlantCardItem key={plant._id} plant={plant} priority={index < 3} showCompare />
              ))}
            </div>
          )}

          <Pagination page={page} totalPages={totalPages} basePath={basePath} searchParams={flatParams} />
        </div>
      </div>
    </div>
  );
}
