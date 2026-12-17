"use client";

import { useMemo, useState } from "react";
import { calculateLighting, type ContainerSize, type LightSource, type RoomCondition } from "@/features/tools/lib/lighting";
import {
  Field,
  NumberInput,
  ResetButton,
  ResultList,
  ResultNote,
  ResultStat,
  SelectInput,
  ToolMethod,
  ToolShell,
} from "@/components/tools/tool-ui";

const GROUPS = [
  { value: "moss", label: "Moss" },
  { value: "fern", label: "Ferns" },
  { value: "tropical", label: "Tropical foliage" },
  { value: "aroid", label: "Aroids" },
  { value: "groundcover", label: "Groundcover" },
  { value: "orchid", label: "Orchids" },
  { value: "bromeliad", label: "Bromeliads" },
  { value: "carnivorous", label: "Carnivorous plants" },
  { value: "succulent-arid", label: "Succulents" },
  { value: "aquatic-marginal", label: "Aquatic / marginal" },
];

const DEFAULTS = {
  plantGroup: "tropical",
  lightSource: "led" as LightSource,
  distanceCm: "30",
  photoperiodHours: "9",
  roomConditions: "medium" as RoomCondition,
  containerSize: "medium" as ContainerSize,
};

export function LightingPlanner() {
  const [form, setForm] = useState(DEFAULTS);

  const distance = Number(form.distanceCm);
  const hours = Number(form.photoperiodHours);

  const result = useMemo(
    () =>
      Number.isFinite(distance) && distance >= 0 && Number.isFinite(hours) && hours > 0 && hours <= 24
        ? calculateLighting({
            plantGroup: form.plantGroup,
            lightSource: form.lightSource,
            distanceCm: distance,
            photoperiodHours: hours,
            roomConditions: form.roomConditions,
            containerSize: form.containerSize,
          })
        : null,
    [form, distance, hours],
  );

  const set = (key: keyof typeof DEFAULTS, value: string) => setForm((current) => ({ ...current, [key]: value }));

  return (
    <ToolShell
      title="Lighting setup"
      intro="Describe the light you have and how far it sits from the plants. The planner adjusts guidance to the species group."
      form={
        <>
          <Field label="Plant group" htmlFor="plantGroup">
            <SelectInput
              id="plantGroup"
              value={form.plantGroup}
              onChange={(value) => set("plantGroup", value)}
              options={GROUPS}
            />
          </Field>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Light source" htmlFor="lightSource">
              <SelectInput
                id="lightSource"
                value={form.lightSource}
                onChange={(value) => set("lightSource", value)}
                options={[
                  { value: "led", label: "LED fixture" },
                  { value: "fluorescent", label: "Fluorescent tube" },
                  { value: "natural", label: "Natural window light" },
                  { value: "none", label: "No dedicated light" },
                ]}
              />
            </Field>
            <Field label="Distance to foliage" htmlFor="distance">
              <NumberInput
                id="distance"
                value={form.distanceCm}
                onChange={(value) => set("distanceCm", value)}
                min={0}
                suffix="cm"
              />
            </Field>
            <Field label="Photoperiod" htmlFor="hours">
              <NumberInput
                id="hours"
                value={form.photoperiodHours}
                onChange={(value) => set("photoperiodHours", value)}
                min={0}
                max={24}
                suffix="h/day"
              />
            </Field>
            <Field label="Container size" htmlFor="containerSize">
              <SelectInput
                id="containerSize"
                value={form.containerSize}
                onChange={(value) => set("containerSize", value)}
                options={[
                  { value: "small", label: "Small (< 20 L)" },
                  { value: "medium", label: "Medium (20–60 L)" },
                  { value: "large", label: "Large (> 60 L)" },
                ]}
              />
            </Field>
          </div>

          <Field label="Room light" htmlFor="room">
            <SelectInput
              id="room"
              value={form.roomConditions}
              onChange={(value) => set("roomConditions", value)}
              options={[
                { value: "bright", label: "Bright, with direct sun" },
                { value: "medium", label: "Bright, indirect" },
                { value: "dim", label: "Dim / north-facing" },
              ]}
            />
          </Field>

          <div className="flex items-center justify-between border-t border-line pt-4">
            <p className="text-[0.75rem] text-muted">No PPFD numbers are invented here.</p>
            <ResetButton onClick={() => setForm(DEFAULTS)} />
          </div>
        </>
      }
      results={
        result ? (
          <div className="space-y-5" aria-live="polite">
            <div>
              <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-muted">Photoperiod</p>
              <p className="mt-1 font-display text-4xl text-ink">
                {result.recommendedMinHours}–{result.recommendedMaxHours}
                <span className="ml-2 font-sans text-sm text-muted">hours / day</span>
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <ResultStat
                label="Distance guidance"
                value={
                  result.recommendedDistanceMin > 0
                    ? `${result.recommendedDistanceMin}–${result.recommendedDistanceMax}`
                    : "Natural"
                }
                unit={result.recommendedDistanceMin > 0 ? "cm" : undefined}
              />
              <ResultStat label="Intensity" value={result.intensityLabel} />
            </div>

            {result.warnings.map((warning) => (
              <ResultNote key={warning} tone="warn">
                {warning}
              </ResultNote>
            ))}

            <ResultList title="Adjustments" items={result.adjustments} empty="No adjustments needed." />

            <ToolMethod>
              <p>{result.explanation}</p>
              <p className="mt-2">
                Photoperiod is not the same as intensity. If growth is weak, move the light closer or add a second
                fixture before extending the hours beyond the recommended range.
              </p>
              <p className="mt-2">
                Worked example: a tropical LED at 30 cm with a 9-hour photoperiod sits inside the 8–12 hour range;
                setting 20 hours triggers the &gt;16 h warning. Limits: hours and distances are general cultivation
                heuristics from plant group, not measured PPFD/DLI or species-specific trials.
              </p>
            </ToolMethod>
          </div>
        ) : (
          <ResultNote tone="danger">Enter a photoperiod between 1 and 24 hours and a valid distance.</ResultNote>
        )
      }
    />
  );
}
