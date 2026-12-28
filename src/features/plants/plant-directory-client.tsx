"use client";

import { useMemo } from "react";
import Link from "next/link";
import { PlantCardItem } from "@/components/cards";
import { DirectoryFilters, type SelectFilter } from "@/components/filters/directory-filters";
import { Chip } from "@/components/ui/lab";
import { EmptyState } from "@/components/ui/primitives";
import { Pagination } from "@/components/ui/navigation";
import type { PlantSort } from "@/sanity/lib/queries";
import type { PlantDirectoryItem } from "@/types/content";
import { humanLevel } from "@/lib/utils";
import { matchesSearch, useListingQuery, withoutPage } from "@/lib/listing-query";
import { DIFFICULTY_OPTIONS, PLANT_GROUP_OPTIONS, difficultyQueryValues } from "@/lib/content/labels";

const PLANT_PAGE_SIZE = 12;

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

const SORTS: { value: PlantSort; label: string }[] = [
  { value: "recommended", label: "Recommended" },
  { value: "name-asc", label: "Name A–Z" },
  { value: "name-desc", label: "Name Z–A" },
  { value: "reviewed", label: "Recently reviewed" },
  { value: "difficulty", label: "Easiest first" },
];

function isPlantSort(value: string | undefined): value is PlantSort {
  return SORTS.some((sort) => sort.value === value);
}

function sortPlants(plants: PlantDirectoryItem[], sort: PlantSort): PlantDirectoryItem[] {
  const copy = [...plants];
  if (sort === "name-desc") {
    copy.sort((a, b) => b.title.localeCompare(a.title));
  } else if (sort === "reviewed") {
    copy.sort((a, b) => {
      const aTime = a.lastReviewedAt ? Date.parse(a.lastReviewedAt) : 0;
      const bTime = b.lastReviewedAt ? Date.parse(b.lastReviewedAt) : 0;
      return bTime - aTime || a.title.localeCompare(b.title);
    });
  } else if (sort === "difficulty") {
    copy.sort((a, b) => a.difficulty.localeCompare(b.difficulty) || a.title.localeCompare(b.title));
  } else if (sort === "name-asc") {
    copy.sort((a, b) => a.title.localeCompare(b.title));
  } else {
    copy.sort(
      (a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)) || a.title.localeCompare(b.title),
    );
  }
  return copy;
}

export function PlantDirectoryClient({
  plants,
  lockedGroup,
  basePath = "/plants",
}: {
  plants: PlantDirectoryItem[];
  lockedGroup?: string;
  basePath?: string;
}) {
  const { values, update } = useListingQuery(basePath);
  const page = Math.max(1, Number(values.page) || 1);
  const group = lockedGroup ?? values.group;
  const sort: PlantSort = isPlantSort(values.sort) ? values.sort : "recommended";
  const q = values.q;
  const difficulty = values.difficulty;
  const light = values.light;
  const humidity = values.humidity;
  const toxicity = values.toxicity;

  const filtered = useMemo(() => {
    const difficultyValues = difficulty ? difficultyQueryValues(difficulty) : null;
    return plants.filter((plant) => {
      if (group && plant.plantGroup !== group) return false;
      if (difficultyValues && !difficultyValues.includes(plant.difficulty)) return false;
      if (light && plant.lightLevel !== light) return false;
      if (humidity && plant.humidity !== humidity) return false;
      if (toxicity && plant.toxicity !== toxicity) return false;
      if (
        q &&
        !matchesSearch(
          q,
          plant.title,
          plant.scientificName,
          plant.summary,
          plant.commonNames,
          plant.synonyms,
          (plant.tags ?? []).map((tag) => tag.title),
        )
      ) {
        return false;
      }
      return true;
    });
  }, [plants, group, difficulty, light, humidity, toxicity, q]);

  const sorted = useMemo(() => sortPlants(filtered, sort), [filtered, sort]);
  const total = sorted.length;
  const totalPages = Math.max(1, Math.ceil(total / PLANT_PAGE_SIZE));
  const pagePlants = sorted.slice((page - 1) * PLANT_PAGE_SIZE, page * PLANT_PAGE_SIZE);

  const flatParams = withoutPage(values);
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
    difficulty ? DIFFICULTY.find((item) => item.value === difficulty)?.label : null,
    light ? `${humanLevel(light)} light` : null,
    humidity ? `${humanLevel(humidity)} humidity` : null,
  ].filter(Boolean);

  const quickFilters = [
    ...(lockedGroup
      ? []
      : [
          { label: "Moss", href: "/moss", key: "group", value: "moss" },
          { label: "Ferns", href: "/ferns", key: "group", value: "fern" },
        ]),
    { label: "Low light", key: "light", value: "low" },
    { label: "Pet safe", key: "toxicity", value: "non-toxic" },
    { label: "Easy", key: "difficulty", value: "easy" },
  ];
  const hasAnyFilter = Object.keys(flatParams).some((key) => key !== "sort");

  return (
    <div className="container-page py-10 md:py-14">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-12">
        <aside aria-label="Filters" className="min-w-0">
          <div className="lg:sticky lg:top-24">
            <p className="mb-4 font-display text-lg text-ink">Filter the database</p>
            <DirectoryFilters
              basePath={basePath}
              values={flatParams}
              selects={selects}
              hideSearch={false}
              onChange={(next) => update(next)}
            />
            <p className="mt-6 border-t border-line pt-4 text-[0.6875rem] leading-relaxed text-muted">
              &ldquo;Not yet verified&rdquo; means the field has no reliable source. It is not a claim that the plant is
              unsafe or unsuitable.
            </p>
          </div>
        </aside>

        <div className="min-w-0">
          <h2 className="sr-only">Plant records</h2>
          <div className="sticky top-[4.25rem] z-20 flex w-full min-w-0 gap-2 overflow-x-auto bg-page/95 py-2 backdrop-blur-sm scrollbar-none">
            <Chip active={!hasAnyFilter} onClick={() => update({})}>
              All
            </Chip>
            {quickFilters.map((filter) =>
              "href" in filter && filter.href ? (
                <Chip key={filter.label} href={filter.href} active={flatParams[filter.key] === filter.value}>
                  {filter.label}
                </Chip>
              ) : (
                <Chip
                  key={filter.label}
                  active={flatParams[filter.key] === filter.value}
                  onClick={() => update({ [filter.key]: filter.value })}
                >
                  {filter.label}
                </Chip>
              ),
            )}
          </div>
          <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-line pb-4">
            <p className="text-sm text-muted">
              <span className="font-medium text-ink">{total}</span> {total === 1 ? "record" : "records"}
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

          {pagePlants.length === 0 ? (
            <div className="mt-8">
              <EmptyState
                title="No plants match these filters"
                description="Try removing a filter, or search for a genus such as Ficus, or a group such as moss."
                action={
                  <Link
                    href={basePath}
                    onClick={(event) => {
                      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
                      event.preventDefault();
                      update({});
                    }}
                    className="text-sm font-medium text-ink underline underline-offset-4"
                  >
                    Reset the directory
                  </Link>
                }
              />
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {pagePlants.map((plant, index) => (
                <PlantCardItem key={plant._id} plant={plant} priority={index < 3} showCompare />
              ))}
            </div>
          )}

          <Pagination
            page={page}
            totalPages={totalPages}
            basePath={basePath}
            searchParams={flatParams}
            onPageChange={(target) =>
              update({ ...flatParams, page: target > 1 ? String(target) : undefined })
            }
          />
        </div>
      </div>
    </div>
  );
}
