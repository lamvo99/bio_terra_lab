"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { calculateVolume, validateVolumeInput } from "@/features/tools/lib/volume";
import { calculateSubstrate, formatLitres } from "@/features/tools/lib/substrate";
import {
  CheckboxList,
  Field,
  NumberInput,
  ResetButton,
  ResultNote,
  SelectInput,
  TextInput,
  ToolMethod,
  ToolShell,
} from "@/components/tools/tool-ui";
import type { RecipeOption } from "@/features/tools/components/substrate-calculator";

const ECOSYSTEMS = [
  { value: "closed-tropical", label: "Closed tropical terrarium" },
  { value: "semi-open-temperate", label: "Semi-open temperate" },
  { value: "open-desert", label: "Open arid display" },
  { value: "mossarium", label: "Mossarium" },
  { value: "paludarium", label: "Paludarium" },
  { value: "bioactive-vivarium", label: "Bioactive vivarium" },
  { value: "bottle-garden", label: "Bottle garden" },
  { value: "miniature-forest", label: "Miniature forest" },
];

const GROUPS = [
  { value: "moss", label: "Moss" },
  { value: "fern", label: "Ferns" },
  { value: "tropical", label: "Tropical foliage" },
  { value: "aroid", label: "Aroids" },
  { value: "groundcover", label: "Groundcover" },
  { value: "bromeliad", label: "Bromeliads" },
  { value: "carnivorous", label: "Carnivorous" },
  { value: "aquatic-marginal", label: "Aquatic / marginal" },
  { value: "succulent-arid", label: "Succulents" },
];

const HARDSCAPE = [
  "Cork bark background",
  "Driftwood branch",
  "Dragon stone",
  "Seiryu stone",
  "Lava rock",
  "Mixed wood and stone",
];

const LIGHTING = ["Natural window light", "Small LED (20–40 cm)", "LED bar (30–50 cm)", "No dedicated light yet"];

const DEFAULTS = {
  name: "Untitled scape",
  container: "Rimless glass cube",
  unit: "cm" as "cm" | "in",
  width: "40",
  length: "30",
  height: "35",
  substrateDepth: "8",
  ecosystem: "closed-tropical",
  groups: ["fern", "moss"],
  recipe: "",
  hardscape: HARDSCAPE[0]!,
  lighting: LIGHTING[1]!,
};

export function ScapeBuilder({
  recipes,
  presets = [],
  plantPreset = null,
}: {
  recipes: RecipeOption[];
  presets?: {
    slug: string;
    title: string;
    containerType?: string | null;
    dimensions?: { width?: number | null; length?: number | null; height?: number | null; unit?: string | null } | null;
    ecosystem?: string | null;
    recipe?: string | null;
  }[];
  plantPreset?: { title: string; plantGroup?: string | null } | null;
}) {
  const [form, setForm] = useState({
    ...DEFAULTS,
    recipe: recipes[0]?.id ?? "",
  });

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const scapeSlug = params.get("scape");
    const preset = scapeSlug ? presets.find((item) => item.slug === scapeSlug) : undefined;
    if (preset) {
      setForm((current) => ({
        ...current,
        name: preset.title,
        container: preset.containerType ?? current.container,
        width: String(preset.dimensions?.width ?? current.width),
        length: String(preset.dimensions?.length ?? current.length),
        height: String(preset.dimensions?.height ?? current.height),
        unit: (preset.dimensions?.unit as "cm" | "in" | undefined) ?? current.unit,
        ecosystem: preset.ecosystem ?? current.ecosystem,
        recipe: preset.recipe ?? current.recipe,
      }));
    }
    const plantSlug = params.get("plant");
    if (plantSlug && plantPreset) {
      setForm((current) => ({
        ...current,
        name: `Build for ${plantPreset.title}`,
        groups: plantPreset.plantGroup && GROUPS.some((group) => group.value === plantPreset.plantGroup)
          ? [plantPreset.plantGroup]
          : current.groups,
      }));
    }
  }, [presets, plantPreset]);

  const width = Number(form.width);
  const length = Number(form.length);
  const height = Number(form.height);
  const depth = Number(form.substrateDepth);

  const validation = validateVolumeInput({
    shape: "rectangular",
    width,
    length,
    height,
    unit: form.unit,
  });

  const volume = validation.ok
    ? calculateVolume({ shape: "rectangular", width, length, height, unit: form.unit })
    : null;

  const recipe = recipes.find((item) => item.id === form.recipe);

  const substrate = useMemo(() => {
    if (!volume || !Number.isFinite(depth) || depth <= 0 || !recipe) return null;
    const factor = form.unit === "cm" ? 1 : 2.54;
    const depthCm = Math.min(depth * factor, height * factor);
    const footprintCm2 = (width * factor) * (length * factor);
    const litres = (footprintCm2 * depthCm) / 1000;
    const parts = recipe.components.map((component, index) => ({
      id: `${recipe.id}-${index}`,
      name: component.name,
      parts: component.parts,
    }));
    try {
      return { litres, result: calculateSubstrate(litres, parts, 10) };
    } catch {
      return null;
    }
  }, [volume, depth, recipe, width, length, height, form.unit]);

  const summary = [
    `${form.name} — ${form.container}`,
    `Dimensions: ${form.width} × ${form.length} × ${form.height} ${form.unit}`,
    `Ecosystem: ${ECOSYSTEMS.find((item) => item.value === form.ecosystem)?.label ?? form.ecosystem}`,
    `Plant groups: ${form.groups.map((group) => GROUPS.find((item) => item.value === group)?.label ?? group).join(", ") || "not set"}`,
    `Substrate: ${recipe?.title ?? "not selected"}`,
    `Hardscape: ${form.hardscape}`,
    `Lighting: ${form.lighting}`,
    volume ? `Gross volume: ${volume.grossLiters} L` : "Volume: check dimensions",
  ];

  function exportJson() {
    const payload = {
      exportedAt: new Date().toISOString(),
      tool: "BioTerraLab scape builder",
      scape: {
        name: form.name,
        container: form.container,
        dimensions: { width, length, height, unit: form.unit },
        ecosystem: form.ecosystem,
        plantGroups: form.groups,
        substrateRecipe: recipe?.title ?? null,
        substrateLitres: substrate ? Number(substrate.litres.toFixed(2)) : null,
        hardscape: form.hardscape,
        lighting: form.lighting,
      },
      notes: "Generated locally in the browser. No account or server storage is used.",
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${form.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "scape"}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <ToolShell
      title="Build details"
      intro="Fill in the plan and the summary updates as you go. Everything stays in this browser tab."
      form={
        <>
          <Field label="Scape name" htmlFor="scape-name">
            <TextInput
              id="scape-name"
              value={form.name}
              onChange={(value) => setForm((current) => ({ ...current, name: value }))}
              placeholder="e.g. Misty ravine"
            />
          </Field>

          <Field label="Container" htmlFor="container">
            <TextInput
              id="container"
              value={form.container}
              onChange={(value) => setForm((current) => ({ ...current, container: value }))}
            />
          </Field>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Width" htmlFor="sb-width">
              <NumberInput
                id="sb-width"
                value={form.width}
                onChange={(value) => setForm((current) => ({ ...current, width: value }))}
                min={1}
                suffix={form.unit}
              />
            </Field>
            <Field label="Length / depth" htmlFor="sb-length">
              <NumberInput
                id="sb-length"
                value={form.length}
                onChange={(value) => setForm((current) => ({ ...current, length: value }))}
                min={1}
                suffix={form.unit}
              />
            </Field>
            <Field label="Height" htmlFor="sb-height">
              <NumberInput
                id="sb-height"
                value={form.height}
                onChange={(value) => setForm((current) => ({ ...current, height: value }))}
                min={1}
                suffix={form.unit}
              />
            </Field>
            <Field label="Substrate depth" htmlFor="sb-depth">
              <NumberInput
                id="sb-depth"
                value={form.substrateDepth}
                onChange={(value) => setForm((current) => ({ ...current, substrateDepth: value }))}
                min={1}
                suffix={form.unit}
              />
            </Field>
          </div>

          <Field label="Ecosystem" htmlFor="ecosystem">
            <SelectInput
              id="ecosystem"
              value={form.ecosystem}
              onChange={(value) => setForm((current) => ({ ...current, ecosystem: value }))}
              options={ECOSYSTEMS}
            />
          </Field>

          <CheckboxList
            legend="Plant groups"
            options={GROUPS}
            selected={form.groups}
            onToggle={(value) =>
              setForm((current) => ({
                ...current,
                groups: current.groups.includes(value)
                  ? current.groups.filter((item) => item !== value)
                  : [...current.groups, value],
              }))
            }
          />

          <Field label="Substrate recipe" htmlFor="recipe">
            <SelectInput
              id="recipe"
              value={form.recipe}
              onChange={(value) => setForm((current) => ({ ...current, recipe: value }))}
              options={recipes.map((item) => ({ value: item.id, label: item.title }))}
            />
          </Field>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Hardscape" htmlFor="hardscape">
              <SelectInput
                id="hardscape"
                value={form.hardscape}
                onChange={(value) => setForm((current) => ({ ...current, hardscape: value }))}
                options={HARDSCAPE.map((item) => ({ value: item, label: item }))}
              />
            </Field>
            <Field label="Lighting" htmlFor="lighting">
              <SelectInput
                id="lighting"
                value={form.lighting}
                onChange={(value) => setForm((current) => ({ ...current, lighting: value }))}
                options={LIGHTING.map((item) => ({ value: item, label: item }))}
              />
            </Field>
          </div>

          <div className="flex items-center justify-between border-t border-line pt-4">
            <p className="text-[0.75rem] text-muted">Unit is set to centimetres for this planner.</p>
            <ResetButton onClick={() => setForm({ ...DEFAULTS, recipe: recipes[0]?.id ?? "" })} />
          </div>
        </>
      }
      results={
        <div className="space-y-5">
          <div>
            <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-muted">Plan summary</p>
            <p className="mt-1 font-display text-2xl text-ink">{form.name || "Untitled scape"}</p>
          </div>

          {volume ? (
            <div className="grid grid-cols-2 gap-3 text-[0.8125rem]">
              <div className="rounded-md border border-line bg-surface px-3 py-2">
                <p className="text-[0.625rem] uppercase tracking-[0.1em] text-muted">Gross volume</p>
                <p className="mt-0.5 text-ink">{volume.grossLiters} L</p>
              </div>
              <div className="rounded-md border border-line bg-surface px-3 py-2">
                <p className="text-[0.625rem] uppercase tracking-[0.1em] text-muted">Substrate needed</p>
                <p className="mt-0.5 text-ink">{substrate ? formatLitres(substrate.result.totalLitres) : "—"}</p>
              </div>
            </div>
          ) : (
            <ResultNote tone="danger">Check the dimensions: every value must be greater than zero.</ResultNote>
          )}

          {substrate ? (
            <div>
              <h3 className="text-[0.8125rem] font-medium text-ink">Substrate quantities (incl. 10% waste)</h3>
              <ul className="mt-2 divide-y divide-line rounded-md border border-line bg-surface">
                {substrate.result.lines.map((line) => (
                  <li key={line.id} className="flex items-baseline justify-between px-3 py-2 text-[0.8125rem]">
                    <span className="text-ink">{line.name}</span>
                    <span className="text-ink">{formatLitres(line.litres)}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <ul className="space-y-1.5 text-[0.8125rem] text-ink/85">
            {summary.map((line) => (
              <li key={line} className="flex gap-2">
                <span aria-hidden="true" className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-leaf" />
                <span>{line}</span>
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="rounded-md border border-line bg-surface px-3 py-2 text-[0.75rem] font-medium text-ink hover:border-brand/40"
            >
              Print checklist
            </button>
            <button
              type="button"
              onClick={exportJson}
              className="rounded-md bg-brand px-3 py-2 text-[0.75rem] font-medium text-inverse hover:bg-deep"
            >
              Export plan (JSON)
            </button>
            <Link
              href="/substrates"
              className="rounded-md px-3 py-2 text-[0.75rem] font-medium text-ink underline decoration-line underline-offset-4"
            >
              Browse recipes
            </Link>
          </div>

          <ToolMethod>
            <p>
              Substrate volume is calculated from the footprint and the substrate depth you entered, with a 10% waste
              allowance. It does not subtract the volume of hardscape, so treat it as an upper estimate.
            </p>
            <p className="mt-2">
              The exported JSON contains only what you typed here. No account, cookie or server storage is involved.
            </p>
          </ToolMethod>
        </div>
      }
    />
  );
}
