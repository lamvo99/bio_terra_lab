"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { calculateVolume, drainageEstimate, validateVolumeInput, type ContainerShape, type LengthUnit } from "@/features/tools/lib/volume";
import {
  Field,
  NumberInput,
  ResetButton,
  ResultNote,
  ResultStat,
  SegmentedControl,
  SelectInput,
  ToolMethod,
  ToolShell,
} from "@/components/tools/tool-ui";

const SHAPES: { value: ContainerShape; label: string }[] = [
  { value: "rectangular", label: "Rectangular / cube" },
  { value: "cylindrical", label: "Cylinder / jar" },
  { value: "custom", label: "Custom footprint" },
];

const DEFAULTS = {
  shape: "rectangular" as ContainerShape,
  width: "30",
  length: "30",
  height: "30",
  unit: "cm" as LengthUnit,
  fillHeight: "",
  usablePercent: "100",
};

export function VolumeCalculator() {
  const [form, setForm] = useState(DEFAULTS);

  const parsed = useMemo(() => {
    const width = Number(form.width);
    const length = Number(form.length);
    const height = Number(form.height);
    const fillHeight = form.fillHeight.trim() === "" ? null : Number(form.fillHeight);
    const usablePercent = form.usablePercent.trim() === "" ? 100 : Number(form.usablePercent);
    return { width, length, height, fillHeight, usablePercent };
  }, [form]);

  const input = {
    shape: form.shape,
    width: parsed.width,
    length: parsed.length,
    height: parsed.height,
    unit: form.unit,
    fillHeight: parsed.fillHeight,
    usablePercent: parsed.usablePercent,
  };

  const validation = validateVolumeInput(input);
  const result = validation.ok ? calculateVolume(input) : null;
  const drainage = result ? drainageEstimate(result.usableLiters) : null;

  const set = (key: keyof typeof DEFAULTS, value: string) => setForm((current) => ({ ...current, [key]: value }));

  return (
    <ToolShell
      title="Container dimensions"
      intro="Use internal measurements in centimetres or inches. Wall thickness reduces the real volume."
      form={
        <>
          <Field label="Container shape" htmlFor="shape">
            <SelectInput
              id="shape"
              value={form.shape}
              onChange={(value) => setForm((current) => ({ ...current, shape: value }))}
              options={SHAPES}
            />
          </Field>

          <SegmentedControl
            legend="Unit"
            value={form.unit}
            onChange={(value) => setForm((current) => ({ ...current, unit: value }))}
            options={[
              { value: "cm", label: "Centimetres" },
              { value: "in", label: "Inches" },
            ]}
          />

          <div className="grid grid-cols-2 gap-4">
            <Field
              label={form.shape === "cylindrical" ? "Diameter" : "Width"}
              htmlFor="width"
              error={validation.errors.width}
              hint={form.shape === "cylindrical" ? "Measured across the opening." : undefined}
            >
              <NumberInput
                id="width"
                value={form.width}
                onChange={(value) => set("width", value)}
                min={0.1}
                suffix={form.unit}
                error={validation.errors.width}
              />
            </Field>

            {form.shape !== "cylindrical" ? (
              <Field label="Length / depth" htmlFor="length" error={validation.errors.length}>
                <NumberInput
                  id="length"
                  value={form.length}
                  onChange={(value) => set("length", value)}
                  min={0.1}
                  suffix={form.unit}
                  error={validation.errors.length}
                />
              </Field>
            ) : null}

            <Field label="Height" htmlFor="height" error={validation.errors.height}>
              <NumberInput
                id="height"
                value={form.height}
                onChange={(value) => set("height", value)}
                min={0.1}
                suffix={form.unit}
                error={validation.errors.height}
              />
            </Field>

            <Field
              label="Fill height"
              htmlFor="fillHeight"
              hint="Optional. The depth of substrate you plan to add."
              error={validation.errors.fillHeight}
            >
              <NumberInput
                id="fillHeight"
                value={form.fillHeight}
                onChange={(value) => set("fillHeight", value)}
                min={0}
                suffix={form.unit}
                placeholder="Full height"
                error={validation.errors.fillHeight}
              />
            </Field>
          </div>

          <Field
            label="Usable volume"
            htmlFor="usablePercent"
            hint="Leave at 100% unless you want to reserve space for hardscape and air."
            error={validation.errors.usablePercent}
          >
            <NumberInput
              id="usablePercent"
              value={form.usablePercent}
              onChange={(value) => set("usablePercent", value)}
              min={1}
              max={100}
              suffix="%"
              error={validation.errors.usablePercent}
            />
          </Field>

          <div className="flex items-center justify-between border-t border-line pt-4">
            <p className="text-[0.75rem] text-muted">Results update as you type.</p>
            <ResetButton onClick={() => setForm(DEFAULTS)} />
          </div>
        </>
      }
      results={
        result ? (
          <div className="space-y-5" aria-live="polite">
            <div>
              <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-muted">Usable volume</p>
              <p className="mt-1 font-display text-4xl text-ink">
                {result.usableLiters.toLocaleString("en-GB", { maximumFractionDigits: 2 })}
                <span className="ml-2 font-sans text-sm text-muted">litres</span>
              </p>
              <p className="mt-1 text-[0.8125rem] text-muted">
                {result.usableUsGallons.toLocaleString("en-GB", { maximumFractionDigits: 2 })} US gallons ,{" "}
                {result.usableCubicInches.toLocaleString("en-GB", { maximumFractionDigits: 1 })} in³
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <ResultStat label="Gross volume" value={result.grossLiters} unit="L" />
              <ResultStat label="Gross volume" value={result.grossCm3.toLocaleString("en-GB")} unit="cm³" />
              <ResultStat label="Gross US gallons" value={result.grossUsGallons} unit="gal" />
              <ResultStat label="Gross cubic inches" value={result.grossCubicInches} unit="in³" />
            </div>

            <div className="rounded-[2px] border border-line bg-surface px-4 py-3">
              <p className="text-[0.8125rem] font-medium text-ink">Fill depth used</p>
              <p className="mt-0.5 text-[0.8125rem] text-muted">
                {result.fillCm} cm ({form.unit === "cm" ? result.fillCm : (result.fillCm / 2.54).toFixed(1)} in) at{" "}
                {result.usablePercent}% usable.
              </p>
              {drainage ? (
                <p className="mt-1 text-[0.8125rem] text-muted">
                  Suggested drainage layer: {drainage.minLiters}–{drainage.maxLiters} L of coarse pumice or lava rock.
                </p>
              ) : null}
            </div>

            {result.warnings.map((warning) => (
              <ResultNote key={warning} tone="warn">
                {warning}
              </ResultNote>
            ))}

            <div className="flex flex-wrap items-center gap-3 border-t border-line pt-4">
              <Link
                href={`/tools/substrate-calculator?volume=${encodeURIComponent(result.usableLiters.toFixed(2))}`}
                className="inline-flex h-10 items-center bg-brand px-4 text-[0.8125rem] font-medium text-inverse hover:bg-deep"
              >
                Use this volume in the substrate calculator
              </Link>
              <span className="text-[0.6875rem] text-muted">Carries the usable litres forward.</span>
            </div>

            <ToolMethod>
              <p>
                Rectangular: length × width × height. Cylindrical: π × radius² × height. Units are converted to
                centimetres first, then 1 cm³ = 1 ml and 1 litre = 1000 cm³. US gallons use 3,785.411784 cm³ per gallon.
              </p>
              <p className="mt-2">
                Usable volume multiplies the filled volume by your percentage. It does not include displacement from
                stone, wood or pots.
              </p>
              <p className="mt-2">
                Worked example: a 30 × 30 × 30 cm cube is 27 L gross; a 5 cm fill depth uses 4.5 L before the usable
                percentage is applied. Limits: measure internal dimensions, account separately for hardscape
                displacement, and treat the 12–20% drainage estimate as a planning starting point, not a rule.
              </p>
            </ToolMethod>
          </div>
        ) : (
          <div className="space-y-3" aria-live="polite">
            <p className="font-display text-xl text-ink">Check the measurements</p>
            <p className="text-sm text-muted">
              Every dimension must be greater than zero. Fill height cannot exceed the container height.
            </p>
            <ResultNote tone="danger">No result yet — correct the highlighted fields.</ResultNote>
          </div>
        )
      }
    />
  );
}
