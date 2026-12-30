"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { HomePlantRow } from "@/types/content";
import { SanityImage } from "@/components/content/sanity-image";
import { humanLevel } from "@/lib/utils";

const LIGHT_OPTIONS = [
  { value: "low", label: "Low light" },
  { value: "low-medium", label: "Low to medium light" },
  { value: "medium", label: "Medium light" },
  { value: "medium-high", label: "Medium to high light" },
  { value: "high", label: "High light" },
  { value: "very-high", label: "Very high light" },
];

const SAFETY_OPTIONS = [
  { value: "non-toxic", label: "Generally non-toxic" },
  { value: "toxic", label: "Toxic if ingested" },
  { value: "irritant", label: "Irritant" },
  { value: "unknown", label: "Not yet verified" },
];

function safetyLabel(value?: HomePlantRow["toxicity"]): string {
  if (!value || value === "unknown") return "Pet safety unverified";
  return SAFETY_OPTIONS.find((option) => option.value === value)?.label ?? "Pet safety unverified";
}

function PlantThumb({ plant, priority }: { plant: HomePlantRow; priority?: boolean }) {
  if (plant.mainImage?.image?.asset?._ref) {
    return (
      <span className="block h-14 w-14 shrink-0 overflow-hidden border border-line bg-sunken">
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
    <span className="flex h-14 w-14 shrink-0 items-center justify-center border border-dashed border-line-strong bg-sunken/60 text-center font-sans text-[10px] leading-tight text-muted">
      No photo
    </span>
  );
}

export function PlantRegister({ plants }: { plants: HomePlantRow[] }) {
  const [light, setLight] = useState("all");
  const [safety, setSafety] = useState("all");
  const [showAll, setShowAll] = useState(false);

  const filtered = useMemo(
    () =>
      plants.filter((plant) => {
        if (light !== "all" && plant.lightLevel !== light) return false;
        if (safety !== "all") {
          const value = plant.toxicity ?? "unknown";
          if (safety === "unknown" ? value !== "unknown" : value !== safety) return false;
        }
        return true;
      }),
    [plants, light, safety],
  );

  const visible = showAll ? filtered : filtered.slice(0, 8);
  const filtersActive = light !== "all" || safety !== "all";

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-4">
        <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
          <label className="block">
            <span className="block font-sans text-[12px] font-medium text-muted">Light</span>
            <select
              value={light}
              onChange={(event) => setLight(event.target.value)}
              className="mt-1 h-10 min-w-[12rem] border border-line-strong bg-surface px-2.5 font-sans text-[14px] text-ink outline-none focus:border-moss"
            >
              <option value="all">Any light level</option>
              {LIGHT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="block font-sans text-[12px] font-medium text-muted">Pet safety</span>
            <select
              value={safety}
              onChange={(event) => setSafety(event.target.value)}
              className="mt-1 h-10 min-w-[13rem] border border-line-strong bg-surface px-2.5 font-sans text-[14px] text-ink outline-none focus:border-moss"
            >
              <option value="all">Any pet-safety status</option>
              {SAFETY_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          {filtersActive ? (
            <button
              type="button"
              onClick={() => {
                setLight("all");
                setSafety("all");
                setShowAll(false);
              }}
              className="h-10 border-b border-line-strong px-0 font-sans text-[13px] text-ink hover:border-moss hover:text-leaf"
            >
              Clear filters
            </button>
          ) : null}
        </div>
        <p className="font-sans text-[13px] tabular-nums text-muted" aria-live="polite">
          Showing {visible.length} of {filtered.length} {filtered.length === 1 ? "record" : "records"}
          {filtered.length !== plants.length ? ` (${plants.length} total)` : ""}
        </p>
      </div>

      {visible.length === 0 ? (
        <div className="border-b border-line py-10">
          <p className="font-sans text-[15px] font-semibold text-ink">No plants match these filters.</p>
          <p className="mt-1 max-w-[52ch] font-serif text-[15px] leading-relaxed text-muted">
            Widen the light level or pet-safety status, or browse the full database for every record.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-line border-b border-line">
          {visible.map((plant, index) => (
            <li key={plant._id}>
              <Link
                href={`/plants/${plant.slug.current}`}
                className="group grid grid-cols-[56px_minmax(0,1fr)] items-start gap-x-4 gap-y-2 py-3.5 sm:grid-cols-[56px_minmax(0,1fr)_10rem_12rem] sm:items-center"
              >
                <PlantThumb plant={plant} priority={index === 0} />
                <span className="min-w-0">
                  <span className="block font-sans text-[16px] font-semibold leading-snug text-ink group-hover:text-leaf">
                    {plant.title}
                  </span>
                  <span className="mt-0.5 block font-serif text-[14px] italic leading-snug text-muted">
                    {plant.scientificName}
                  </span>
                </span>
                <span className="col-start-2 font-sans text-[13px] leading-snug text-ink/85 sm:col-start-auto">
                  <span className="mr-1.5 text-muted">Light</span>
                  {lightLabel(plant.lightLevel)}
                </span>
                <span className="col-start-2 font-sans text-[13px] leading-snug text-ink/85 sm:col-start-auto">
                  <span className="mr-1.5 text-muted">Pets</span>
                  {safetyLabel(plant.toxicity)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4">
          {filtered.length > 8 ? (
            <button
              type="button"
              onClick={() => setShowAll((value) => !value)}
              className="border-b border-moss pb-0.5 font-sans text-[13px] font-medium text-ink hover:text-leaf"
            >
              {showAll ? "Show fewer records" : `Show all ${filtered.length} matching records`}
            </button>
          ) : null}
          <Link
            href="/plants"
            prefetch={false}
            className="border-b border-line-strong pb-0.5 font-sans text-[13px] text-ink hover:border-moss"
          >
            Open the full plant database ({plants.length} records)
          </Link>
        </div>
      </div>
    </div>
  );
}

function lightLabel(value: HomePlantRow["lightLevel"]): string {
  if (!value || value === "unknown") return "Light not verified";
  return LIGHT_OPTIONS.find((option) => option.value === value)?.label ?? humanLevel(value);
}
