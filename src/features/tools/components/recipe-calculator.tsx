"use client";

import { useMemo, useState } from "react";
import { calculateSubstrate, formatLitres } from "@/features/tools/lib/substrate";
import { Field, NumberInput, ResultNote } from "@/components/tools/tool-ui";

export function RecipeCalculator({ components }: { components: { name: string; parts: number }[] }) {
  const [target, setTarget] = useState("3");
  const [waste, setWaste] = useState("10");

  const result = useMemo(() => {
    const litres = Number(target);
    const wastePercent = Number(waste);
    if (!Number.isFinite(litres) || litres <= 0 || !Number.isFinite(wastePercent) || wastePercent < 0) return null;
    const parts = components.map((component, index) => ({
      id: `part-${index}`,
      name: component.name,
      parts: component.parts,
    }));
    try {
      return calculateSubstrate(litres, parts, wastePercent);
    } catch {
      return null;
    }
  }, [target, waste, components]);

  return (
    <div className="rounded-[2px] border border-line bg-surface p-5">
      <p className="font-display text-lg text-ink">Scale this recipe</p>
      <p className="mt-1 text-[0.8125rem] text-muted">Enter the volume of mix you need; the parts are converted for you.</p>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <Field label="Target volume" htmlFor="recipe-target">
          <NumberInput id="recipe-target" value={target} onChange={setTarget} min={0.1} suffix="L" />
        </Field>
        <Field label="Waste" htmlFor="recipe-waste">
          <NumberInput id="recipe-waste" value={waste} onChange={setWaste} min={0} max={50} suffix="%" />
        </Field>
      </div>

      {result ? (
        <div className="mt-4" aria-live="polite">
          <p className="text-[0.8125rem] text-ink">
            Total to prepare:{" "}
            <span className="font-medium text-ink">{formatLitres(result.totalLitres)}</span>
          </p>
          <ul className="mt-2 divide-y divide-line rounded-[2px] border border-line">
            {result.lines.map((line) => (
              <li key={line.id} className="flex items-center justify-between px-3 py-2 text-[0.8125rem]">
                <span className="text-ink">{line.name}</span>
                <span className="text-ink">{formatLitres(line.litres)}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="mt-4">
          <ResultNote tone="danger">Enter a positive target volume.</ResultNote>
        </div>
      )}
    </div>
  );
}
