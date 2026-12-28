"use client";

import { useMemo } from "react";
import Link from "next/link";
import { CardGrid, MaterialCardItem } from "@/components/cards";
import { DirectoryFilters } from "@/components/filters/directory-filters";
import { EmptyState } from "@/components/ui/primitives";
import type { MaterialCard } from "@/types/content";
import { matchesSearch, useListingQuery } from "@/lib/listing-query";

const TYPES = [
  { value: "substrate-component", label: "Substrate component" },
  { value: "drainage", label: "Drainage" },
  { value: "hardscape", label: "Hardscape" },
  { value: "decoration", label: "Decoration" },
  { value: "filter-media", label: "Filter media" },
  { value: "fixative", label: "Fixative / adhesive" },
  { value: "container", label: "Container" },
  { value: "growing-surface", label: "Growing surface" },
];

const ECOSYSTEMS = [
  { value: "closed-terrarium", label: "Closed terrarium" },
  { value: "open-terrarium", label: "Open terrarium" },
  { value: "semi-open-terrarium", label: "Semi-open terrarium" },
  { value: "paludarium", label: "Paludarium" },
  { value: "bioactive-vivarium", label: "Bioactive vivarium" },
  { value: "indoor-display", label: "Indoor display" },
];

export function MaterialsClient({ materials }: { materials: MaterialCard[] }) {
  const { values, update } = useListingQuery("/materials");
  const type = values.type ?? "";
  const ecosystem = values.ecosystem ?? "";
  const q = values.q ?? "";

  const filtered = useMemo(
    () =>
      materials.filter((material) => {
        if (type && material.materialType !== type) return false;
        if (ecosystem && !(material.suitableEcosystems ?? []).includes(ecosystem)) return false;
        if (q && !matchesSearch(q, material.title, material.summary, material.description)) return false;
        return true;
      }),
    [materials, type, ecosystem, q],
  );

  return (
    <div className="container-page py-10 md:py-14">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-12">
        <aside aria-label="Filters" className="min-w-0">
          <div className="lg:sticky lg:top-24">
            <DirectoryFilters
              basePath="/materials"
              values={values}
              searchLabel="Search materials"
              searchPlaceholder="Material, use or property"
              searchId="material-filter-search"
              selects={[
                { name: "type", label: "Material type", options: TYPES },
                { name: "ecosystem", label: "Suitable for", options: ECOSYSTEMS },
              ]}
              onChange={(next) => update(next)}
            />
          </div>
        </aside>
        <div className="min-w-0">
          <h2 className="sr-only">Material records</h2>
          <p className="border-b border-line pb-4 text-sm text-muted">
            <span className="font-medium text-ink">{filtered.length}</span>{" "}
            {filtered.length === 1 ? "material" : "materials"}
          </p>
          {filtered.length === 0 ? (
            <div className="mt-8">
              <EmptyState
                title="No materials match"
                description="Try a different type or ecosystem, or clear the filters to see the whole library."
                action={
                  <Link
                    href="/materials"
                    onClick={(event) => {
                      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
                      event.preventDefault();
                      update({});
                    }}
                    className="text-sm font-medium text-ink underline underline-offset-4"
                  >
                    Reset the library
                  </Link>
                }
              />
            </div>
          ) : (
            <div className="mt-6">
              <CardGrid className="lg:grid-cols-2">
                {filtered.map((material) => (
                  <MaterialCardItem key={material._id} material={material} />
                ))}
              </CardGrid>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
