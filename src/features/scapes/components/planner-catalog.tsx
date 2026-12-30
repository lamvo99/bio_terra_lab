"use client";

import { useMemo, useState } from "react";
import { PlannerIcon, type IconName } from "@/features/scapes/components/icons";
import { HARDSCAPE_CATALOG, PLANT_GROUP_FILTERS } from "@/features/scapes/lib/options";
import { formatMeasurement } from "@/features/scapes/lib/geometry";
import { plantGroupText } from "@/features/scapes/lib/plan";
import { humanLevel } from "@/lib/utils";
import type { HardscapeOption, PlannerCatalogTab, PlannerPlant } from "@/features/scapes/types";
import { MAX_ITEMS } from "@/features/scapes/types";
import { cn } from "@/lib/utils";

function hardscapeIcon(item: HardscapeOption): IconName {
  if (item.shape === "branch" || item.shape === "wood") return "wood";
  if (item.shape === "tube") return "tube";
  if (item.shape === "hide") return "hide";
  if (item.shape === "bowl") return "bowl";
  if (item.shape === "bamboo") return "bamboo";
  return "rock";
}

export function PlannerCatalog({
  plants,
  onAddPlant,
  onAddHardscape,
  itemCount,
  presetGroup,
}: {
  plants: PlannerPlant[];
  onAddPlant: (plant: PlannerPlant) => void;
  onAddHardscape: (assetId: string) => void;
  itemCount: number;
  presetGroup?: string | null;
}) {
  const [tab, setTab] = useState<PlannerCatalogTab>("plants");
  const [search, setSearch] = useState("");
  const [group, setGroup] = useState(presetGroup && presetGroup !== "all" ? presetGroup : "all");
  const [light, setLight] = useState("all");
  const [petSafe, setPetSafe] = useState(false);
  const full = itemCount >= MAX_ITEMS;

  const filtered = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return plants.filter((plant) => {
      if (group !== "all" && plant.group !== group) return false;
      if (light !== "all" && plant.lightLevel !== light) return false;
      if (petSafe && plant.toxicity !== "non-toxic") return false;
      if (!needle) return true;
      return (
        plant.title.toLowerCase().includes(needle) ||
        plant.scientificName.toLowerCase().includes(needle) ||
        plantGroupText(plant).toLowerCase().includes(needle)
      );
    });
  }, [group, light, petSafe, plants, search]);

  return (
    <div className="flex min-h-0 flex-col">
      <div className="border-b border-line pb-3">
        <div className="flex gap-1 rounded-[2px] bg-sunken p-1" role="tablist" aria-label="Catalog type">
          <button
            type="button"
            role="tab"
            aria-selected={tab === "plants"}
            onClick={() => setTab("plants")}
            className={cn(
              "flex flex-1 items-center justify-center gap-1.5 rounded-[2px] px-2 py-1.5 text-[0.75rem] font-medium transition-colors",
              tab === "plants" ? "bg-surface text-ink shadow-sm" : "text-muted hover:text-ink",
            )}
          >
            <PlannerIcon name="leaf" size={14} /> Plants
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "hardscape"}
            onClick={() => setTab("hardscape")}
            className={cn(
              "flex flex-1 items-center justify-center gap-1.5 rounded-[2px] px-2 py-1.5 text-[0.75rem] font-medium transition-colors",
              tab === "hardscape" ? "bg-surface text-ink shadow-sm" : "text-muted hover:text-ink",
            )}
          >
            <PlannerIcon name="rock" size={14} /> Hardscape
          </button>
        </div>

        <div className="relative mt-3">
          <PlannerIcon name="search" size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={tab === "plants" ? "Search plants or groups…" : "Search hardscape…"}
            aria-label="Search the planning catalog"
            className="h-10 w-full rounded-[2px] border border-line bg-surface pl-9 pr-3 text-[0.8125rem] text-ink outline-none focus:border-brand"
          />
        </div>

        {tab === "plants" ? (
          <div className="mt-2 grid grid-cols-2 gap-2">
            <label className="block">
              <span className="sr-only">Plant group</span>
              <select
                value={group}
                onChange={(event) => setGroup(event.target.value)}
                className="h-9 w-full rounded-[2px] border border-line bg-surface px-2 text-[0.75rem] text-ink outline-none focus:border-brand"
              >
                {PLANT_GROUP_FILTERS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="sr-only">Light level</span>
              <select
                value={light}
                onChange={(event) => setLight(event.target.value)}
                className="h-9 w-full rounded-[2px] border border-line bg-surface px-2 text-[0.75rem] text-ink outline-none focus:border-brand"
              >
                <option value="all">Any light</option>
                <option value="low">Low light</option>
                <option value="low-medium">Low–medium</option>
                <option value="medium">Medium light</option>
                <option value="medium-high">Medium–high</option>
                <option value="high">High light</option>
              </select>
            </label>
          </div>
        ) : null}

        {tab === "plants" ? (
          <label className="mt-2 flex cursor-pointer items-center gap-2 text-[0.75rem] text-ink/80">
            <input
              type="checkbox"
              checked={petSafe}
              onChange={(event) => setPetSafe(event.target.checked)}
              className="h-4 w-4 accent-[var(--brand)]"
            />
            Pet-safe records only
          </label>
        ) : null}

        <p className="mt-2 font-mono text-[0.5625rem] uppercase tracking-[0.12em] text-muted">
          {tab === "plants" ? `${filtered.length} plant records` : `${HARDSCAPE_CATALOG.length} planning blocks`} ,{" "}
          {itemCount}/{MAX_ITEMS} placed
        </p>
        {full ? <p className="mt-1 text-[0.75rem] text-[var(--danger)]">The layout is full. Remove an object to add another.</p> : null}
      </div>

      <div className="max-h-[28rem] min-h-0 flex-1 overflow-y-auto py-3 pr-1 lg:max-h-none">
        {tab === "plants" ? (
          filtered.length === 0 ? (
            <div className="rounded-[2px] border border-dashed border-line px-4 py-8 text-center text-[0.8125rem] text-muted">
              No plants match these filters. Try a broader group or clear the search.
            </div>
          ) : (
            <ul className="space-y-2">
              {filtered.map((plant) => {
                const size =
                  plant.spreadCm && plant.heightCm
                    ? `recorded ${formatMeasurement(plant.spreadCm)} × ${formatMeasurement(plant.heightCm)} cm`
                    : "recorded size incomplete";
                return (
                  <li key={plant.id} className="rounded-[2px] border border-line bg-surface p-2.5 transition-colors hover:border-leaf/40">
                    <div className="flex gap-2.5">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-[2px] border border-line bg-sunken">
                        {plant.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={plant.image} alt="" loading="lazy" className="h-full w-full object-cover" />
                        ) : (
                          <PlannerIcon name="leaf" size={20} className="text-leaf" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-display text-[0.95rem] leading-tight text-ink">{plant.title}</p>
                        <p className="truncate font-mono text-[0.5625rem] italic text-muted">{plant.scientificName}</p>
                        <p className="mt-0.5 text-[0.625rem] text-muted">
                          {plantGroupText(plant)}, {size}
                        </p>
                        <p className="mt-0.5 flex flex-wrap gap-x-2 text-[0.5625rem] uppercase tracking-[0.08em] text-muted">
                          <span>{humanLevel(plant.lightLevel)} light</span>
                          <span>{humanLevel(plant.humidity)} humidity</span>
                          {plant.toxicity === "non-toxic" ? <span className="text-leaf">Pet safe</span> : null}
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={full}
                        onClick={() => onAddPlant(plant)}
                        aria-label={`Add ${plant.title} to layout`}
                        className="mt-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[2px] border border-line bg-surface text-ink transition-colors hover:border-leaf hover:bg-leaf/10 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <PlannerIcon name="plus" size={15} />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )
        ) : (
          <ul className="space-y-2">
            {HARDSCAPE_CATALOG.filter((item) => {
              const needle = search.trim().toLowerCase();
              return !needle || item.title.toLowerCase().includes(needle) || item.description.toLowerCase().includes(needle);
            }).map((item) => (
              <li key={item.id} className="rounded-[2px] border border-line bg-surface p-2.5 transition-colors hover:border-warm/45">
                <div className="flex gap-2.5">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[2px] border border-line bg-[color-mix(in_oklab,var(--warm)_12%,var(--surface))] text-warm">
                    <PlannerIcon name={hardscapeIcon(item)} size={22} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-[0.95rem] leading-tight text-ink">{item.title}</p>
                    <p className="mt-0.5 text-[0.625rem] leading-snug text-muted">{item.description}</p>
                    <p className="mt-0.5 font-mono text-[0.5625rem] uppercase tracking-[0.08em] text-muted">
                      {item.widthCm} × {item.depthCm} × {item.heightCm} cm block
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={full}
                    onClick={() => onAddHardscape(item.id)}
                    aria-label={`Add ${item.title} to layout`}
                    className="mt-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[2px] border border-line bg-surface text-ink transition-colors hover:border-warm hover:bg-warm/10 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <PlannerIcon name="plus" size={15} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-3 border-t border-line pt-2 text-[0.625rem] leading-relaxed text-muted">
          Plants are added as neutral planning blocks. The species record is shown as reference in the inspector, where
          you can apply it explicitly. Hardscape blocks are planning volumes you can resize to match the real piece.
        </p>
      </div>
    </div>
  );
}
