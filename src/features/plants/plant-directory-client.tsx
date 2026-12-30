"use client";

import { useMemo } from "react";
import Link from "next/link";
import { SanityImage } from "@/components/content/sanity-image";
import { CompareButton } from "@/features/plants/compare-context";
import { DirectoryFilters, type SelectFilter } from "@/components/filters/directory-filters";
import { Chip } from "@/components/ui/lab";
import { EmptyState } from "@/components/ui/primitives";
import { Pagination } from "@/components/ui/navigation";
import type { PlantSort } from "@/sanity/lib/queries";
import type { PlantDirectoryItem } from "@/types/content";
import { humanLevel } from "@/lib/utils";
import { matchesSearch, useListingQuery, withoutPage } from "@/lib/listing-query";
import {
  DIFFICULTY_OPTIONS,
  PLANT_GROUP_OPTIONS,
  difficultyLabel,
  difficultyQueryValues,
} from "@/lib/content/labels";
import { imageUrl } from "@/sanity/lib/image";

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

const PET_LABELS: Record<string, string> = {
  "non-toxic": "Generally non-toxic",
  toxic: "Toxic if ingested",
  irritant: "Irritant",
  unknown: "Pet safety unverified",
};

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

function PlantThumb({ plant, priority }: { plant: PlantDirectoryItem; priority?: boolean }) {
  if (plant.mainImage?.image?.asset?._ref) {
    return (
      <span className="block h-14 w-14 overflow-hidden border border-line bg-sunken">
        <SanityImage
          image={plant.mainImage}
          alt={plant.mainImage.alt ?? `${plant.title} (${plant.scientificName})`}
          sizes="56px"
          priority={priority}
        />
      </span>
    );
  }
  return (
    <span className="flex h-14 w-14 items-center justify-center border border-dashed border-line-strong bg-sunken/60 px-1 text-center font-sans text-[10px] leading-tight text-muted">
      No photo
    </span>
  );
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
    <div className="container-page py-8 md:py-10">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-10">
        <aside aria-label="Filters" className="min-w-0">
          <div className="lg:sticky lg:top-20">
            <p className="mb-4 font-sans text-[16px] font-semibold text-ink">Filter the database</p>
            <DirectoryFilters
              basePath={basePath}
              values={flatParams}
              selects={selects}
              hideSearch={false}
              onChange={(next) => update(next)}
            />
            <p className="mt-6 border-t border-line pt-4 font-serif text-[13px] leading-relaxed text-muted">
              &ldquo;Not yet verified&rdquo; means the field has no reliable source. It is not a claim that the plant is
              unsafe or unsuitable.
            </p>
          </div>
        </aside>

        <div className="min-w-0">
          <h2 className="sr-only">Plant records</h2>
          <div className="flex flex-wrap items-center gap-2 border-b border-line pb-4">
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

          <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-line py-3">
            <p className="font-sans text-[13px] text-muted">
              <span className="font-medium text-ink">{total}</span> {total === 1 ? "record" : "records"}
              {q ? (
                <>
                  {" "}
                  for <span className="italic text-ink">“{q}”</span>
                </>
              ) : null}
            </p>
            {activeLabels.length > 0 ? (
              <p className="font-sans text-[12px] text-muted">{activeLabels.join(", ")}</p>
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
                    className="font-sans text-sm font-medium text-ink underline underline-offset-4"
                  >
                    Reset the directory
                  </Link>
                }
              />
            </div>
          ) : (
            <ul className="divide-y divide-line border-b border-line">
              {pagePlants.map((plant, index) => (
                <li key={plant._id} className="relative">
                  <div className="grid grid-cols-[56px_minmax(0,1fr)] items-start gap-x-4 gap-y-2 py-4 pr-10 lg:grid-cols-[56px_minmax(0,1fr)_7rem_7rem_6rem_10rem] lg:items-center lg:pr-12">
                    <PlantThumb plant={plant} priority={index < 3} />
                    <div className="min-w-0">
                      <h3 className="font-sans text-[16px] font-semibold leading-snug text-ink">
                        <Link href={`/plants/${plant.slug.current}`} className="hover:text-leaf">
                          {plant.title}
                        </Link>
                      </h3>
                      <p className="mt-0.5 font-serif text-[14px] italic leading-snug text-muted">
                        {plant.scientificName}
                      </p>
                      <p className="mt-1 line-clamp-2 font-serif text-[13px] leading-snug text-ink/70 lg:hidden">
                        {plant.summary}
                      </p>
                    </div>
                    <p className="col-start-2 font-sans text-[13px] text-ink/85 lg:col-start-auto">
                      <span className="text-muted">Light </span>
                      {plant.lightLevel && plant.lightLevel !== "unknown" ? humanLevel(plant.lightLevel) : "Unverified"}
                    </p>
                    <p className="col-start-2 font-sans text-[13px] text-ink/85 lg:col-start-auto">
                      <span className="text-muted">Humidity </span>
                      {plant.humidity && plant.humidity !== "unknown" ? humanLevel(plant.humidity) : "Unverified"}
                    </p>
                    <p className="col-start-2 font-sans text-[13px] text-ink/85 lg:col-start-auto">
                      <span className="text-muted">Difficulty </span>
                      {difficultyLabel(plant.difficulty)}
                    </p>
                    <p className="col-start-2 font-sans text-[13px] text-ink/85 lg:col-start-auto">
                      <span className="text-muted">Pets </span>
                      {PET_LABELS[plant.toxicity ?? "unknown"] ?? PET_LABELS.unknown}
                    </p>
                  </div>
                  <div className="absolute right-0 top-4">
                    <CompareButton
                      item={{
                        id: plant._id,
                        title: plant.title,
                        slug: plant.slug.current,
                        scientificName: plant.scientificName,
                        image: imageUrl(plant.mainImage?.image, 80, 80),
                      }}
                    />
                  </div>
                </li>
              ))}
            </ul>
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
