"use client";

import { useEffect, useMemo, useState } from "react";
import { calculateSubstrate, formatLitres, validateSubstrateInput } from "@/features/tools/lib/substrate";
import {
  Field,
  NumberInput,
  ResetButton,
  ResultNote,
  SelectInput,
  TextInput,
  ToolMethod,
  ToolShell,
} from "@/components/tools/tool-ui";

export interface RecipeOption {
  id: string;
  title: string;
  components: { name: string; parts: number }[];
}

const CUSTOM = "custom";

const DEFAULT_CUSTOM = [
  { id: "custom-1", name: "Coco coir", parts: "3" },
  { id: "custom-2", name: "Bark", parts: "2" },
  { id: "custom-3", name: "Pumice", parts: "1" },
];

export function SubstrateCalculator({
  recipes,
  initialVolume,
}: {
  recipes: RecipeOption[];
  initialVolume?: string;
}) {
  const [recipeId, setRecipeId] = useState(recipes[0]?.id ?? CUSTOM);
  const [prefilledVolume, setPrefilledVolume] = useState<string | undefined>(initialVolume);
  const [target, setTarget] = useState(initialVolume ?? "6");
  const [waste, setWaste] = useState("10");
  const [custom, setCustom] = useState(DEFAULT_CUSTOM);

  // The page is statically generated. Read the optional ?volume= handoff in
  // the browser after hydration so share/prefill URLs do not make the route
  // dynamic and execute on the server for every visit.
  useEffect(() => {
    const raw = new URLSearchParams(window.location.search).get("volume");
    if (!raw) return;
    const parsed = Number(raw);
    if (!Number.isFinite(parsed) || parsed <= 0) return;
    const value = String(Math.round(parsed * 100) / 100);
    setPrefilledVolume(value);
    setTarget(value);
  }, []);

  const selectedRecipe = recipes.find((recipe) => recipe.id === recipeId);
  const useCustom = recipeId === CUSTOM || !selectedRecipe;

  const parts = useMemo(() => {
    if (useCustom) {
      return custom
        .filter((row) => row.name.trim().length > 0)
        .map((row) => ({ id: row.id, name: row.name.trim(), parts: Number(row.parts) }));
    }
    return (
      selectedRecipe?.components.map((component, index) => ({
        id: `${selectedRecipe.id}-${index}`,
        name: component.name,
        parts: component.parts,
      })) ?? []
    );
  }, [useCustom, custom, selectedRecipe]);

  const targetLitres = Number(target);
  const wastePercent = Number(waste);
  const validation = validateSubstrateInput(targetLitres, parts, wastePercent);
  const result = validation.ok ? calculateSubstrate(targetLitres, parts, wastePercent) : null;

  const options = [
    ...recipes.map((recipe) => ({ value: recipe.id, label: recipe.title })),
    { value: CUSTOM, label: "Custom ratios" },
  ];

  function reset() {
    setRecipeId(recipes[0]?.id ?? CUSTOM);
    setTarget(prefilledVolume ?? "6");
    setWaste("10");
    setCustom(DEFAULT_CUSTOM);
  }

  return (
    <ToolShell
      title="Recipe & target volume"
      intro="Enter the volume of substrate you need. The recipe is normalised automatically, so any ratio works."
      form={
        <>
          {prefilledVolume ? (
            <p className="border-l-2 border-leaf/60 pl-3 text-[0.75rem] leading-relaxed text-muted">
              Prefilled with <strong className="text-ink">{prefilledVolume} L</strong> from the container volume
              calculator. You can adjust it.
            </p>
          ) : null}
          <Field label="Recipe" htmlFor="recipe">
            <SelectInput id="recipe" value={recipeId} onChange={setRecipeId} options={options} />
          </Field>

          {useCustom ? (
            <fieldset className="rounded-[2px] border border-line bg-sunken/40 p-3">
              <legend className="px-1 text-[0.75rem] font-medium text-ink">Custom ingredients</legend>
              <div className="space-y-2">
                {custom.map((row, index) => (
                  <div key={row.id} className="grid grid-cols-[1fr_5rem] gap-2">
                    <label className="sr-only" htmlFor={`ingredient-${index}`}>
                      Ingredient {index + 1} name
                    </label>
                    <TextInput
                      id={`ingredient-${index}`}
                      value={row.name}
                      onChange={(value) =>
                        setCustom((rows) => rows.map((item) => (item.id === row.id ? { ...item, name: value } : item)))
                      }
                      placeholder="Ingredient"
                    />
                    <label className="sr-only" htmlFor={`parts-${index}`}>
                      Parts for {row.name || `ingredient ${index + 1}`}
                    </label>
                    <NumberInput
                      id={`parts-${index}`}
                      value={row.parts}
                      onChange={(value) =>
                        setCustom((rows) => rows.map((item) => (item.id === row.id ? { ...item, parts: value } : item)))
                      }
                      min={0.1}
                      suffix="pt"
                    />
                  </div>
                ))}
              </div>
              {custom.length < 5 ? (
                <button
                  type="button"
                  className="mt-2 text-[0.75rem] text-ink underline decoration-line underline-offset-2"
                  onClick={() =>
                    setCustom((rows) => [
                      ...rows,
                      { id: `custom-${rows.length + 1}-${Date.now()}`, name: "", parts: "1" },
                    ])
                  }
                >
                  Add ingredient
                </button>
              ) : null}
            </fieldset>
          ) : (
            <div className="rounded-[2px] border border-line bg-sunken/40 px-3 py-2.5">
              <p className="text-[0.6875rem] uppercase tracking-[0.1em] text-muted">Ratio</p>
              <p className="mt-1 text-[0.8125rem] text-ink">
                {selectedRecipe?.components.map((component) => `${component.parts} ${component.name}`).join(" : ")}
              </p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <Field label="Target volume" htmlFor="target" error={validation.errors.targetLitres}>
              <NumberInput
                id="target"
                value={target}
                onChange={setTarget}
                min={0.1}
                suffix="L"
                error={validation.errors.targetLitres}
              />
            </Field>
            <Field
              label="Waste allowance"
              htmlFor="waste"
              hint="Extra mix for spillage and settling."
              error={validation.errors.wastePercent}
            >
              <NumberInput
                id="waste"
                value={waste}
                onChange={setWaste}
                min={0}
                max={50}
                suffix="%"
                error={validation.errors.wastePercent}
              />
            </Field>
          </div>

          {validation.errors.parts ? <ResultNote tone="danger">{validation.errors.parts}</ResultNote> : null}

          <div className="flex items-center justify-between border-t border-line pt-4">
            <p className="text-[0.75rem] text-muted">Ratios are by volume, not weight.</p>
            <ResetButton onClick={reset} />
          </div>
        </>
      }
      results={
        result ? (
          <div className="space-y-5" aria-live="polite">
            <div>
              <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-muted">Mix to prepare</p>
              <p className="mt-1 font-display text-4xl text-ink">
                {formatLitres(result.totalLitres)}
                <span className="ml-2 font-sans text-sm text-muted">
                  incl. {result.wastePercent}% waste
                </span>
              </p>
              <p className="mt-1 text-[0.8125rem] text-muted">
                Target {formatLitres(result.targetLitres)}, {result.partsTotal} parts total
              </p>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <h3 className="text-[0.8125rem] font-medium text-ink">Shopping list</h3>
                <span className="text-[0.6875rem] text-muted">Volume by part</span>
              </div>
              <ul className="space-y-2">
                {result.lines.map((line) => (
                  <li key={line.id} className="rounded-[2px] border border-line bg-surface px-3 py-2.5">
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="text-[0.875rem] text-ink">{line.name}</span>
                      <span className="shrink-0 text-[0.8125rem] font-medium text-ink">{formatLitres(line.litres)}</span>
                    </div>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-page">
                      <div
                        className="h-full rounded-full bg-leaf"
                        style={{ width: `${Math.max(2, Math.round(line.fraction * 100))}%` }}
                      />
                    </div>
                    <p className="mt-1 text-[0.6875rem] text-muted">
                      {line.parts} part{line.parts === 1 ? "" : "s"}, {Math.round(line.fraction * 100)}% ,{" "}
                      {line.cubicCm.toLocaleString("en-GB")} cm³
                    </p>
                  </li>
                ))}
              </ul>
            </div>

            {result.warnings.map((warning) => (
              <ResultNote key={warning} tone="warn">
                {warning}
              </ResultNote>
            ))}

            <ToolMethod>
              <p>
                Each ingredient&apos;s share is its parts divided by the total parts. The waste allowance is applied to
                the target volume first, then the normalised share is calculated, so the listed quantities always add
                up to the total.
              </p>
              <p className="mt-2">
                A litre of loose substrate is not a litre of solid material. Buy slightly more than the calculated
                volume if the ingredient is sold by dry volume.
              </p>
              <p className="mt-2">
                Worked example: a 3:2:1 mix for 6 L with 10% waste makes 6.6 L in total: 3.3 L coir, 2.2 L bark and
                1.1 L pumice. Limits: parts are loose volume, not weight; settling, moisture and compaction change
                real yield, and the tool does not judge whether a recipe suits a plant or ecosystem.
              </p>
            </ToolMethod>
          </div>
        ) : (
          <div aria-live="polite" className="space-y-3">
            <p className="font-display text-xl text-ink">Check the inputs</p>
            <ResultNote tone="danger">Enter a positive target volume and valid parts before calculating.</ResultNote>
          </div>
        )
      }
    />
  );
}
