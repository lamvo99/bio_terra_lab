"use client";

import { useMemo, useState } from "react";
import { calculateHumidity, type EnclosureType, type Ventilation } from "@/features/tools/lib/humidity";
import {
  CheckboxList,
  Field,
  NumberInput,
  ResetButton,
  ResultList,
  ResultNote,
  ResultStat,
  SegmentedControl,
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
  { value: "aquatic-marginal", label: "Aquatic / marginal" },
  { value: "succulent-arid", label: "Succulents" },
];

const DEFAULTS = {
  enclosure: "closed" as EnclosureType,
  groups: ["moss", "fern"],
  roomHumidity: "45",
  ventilation: "low" as Ventilation,
  target: "",
};

export function HumidityPlanner() {
  const [form, setForm] = useState(DEFAULTS);

  const roomHumidity = Number(form.roomHumidity);
  const target = form.target.trim() === "" ? null : Number(form.target);

  const result = useMemo(
    () =>
      Number.isFinite(roomHumidity) && roomHumidity >= 0 && roomHumidity <= 100
        ? calculateHumidity({
            enclosure: form.enclosure,
            plantGroups: form.groups,
            roomHumidity,
            ventilation: form.ventilation,
            targetHumidity: target != null && Number.isFinite(target) ? target : null,
          })
        : null,
    [form, roomHumidity, target],
  );

  return (
    <ToolShell
      title="Enclosure & room"
      intro="Describe the container and the room it lives in. Relative humidity is a property of the air, not the substrate."
      form={
        <>
          <SegmentedControl
            legend="Enclosure type"
            value={form.enclosure}
            onChange={(value) => setForm((current) => ({ ...current, enclosure: value }))}
            options={[
              { value: "closed", label: "Closed" },
              { value: "semi-open", label: "Semi-open" },
              { value: "open", label: "Open" },
            ]}
          />

          <CheckboxList
            legend="Plant groups"
            hint="Choose the groups you plan to keep together."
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

          <div className="grid grid-cols-2 gap-4">
            <Field label="Room humidity" htmlFor="roomHumidity">
              <NumberInput
                id="roomHumidity"
                value={form.roomHumidity}
                onChange={(value) => setForm((current) => ({ ...current, roomHumidity: value }))}
                min={0}
                max={100}
                suffix="%"
              />
            </Field>
            <Field label="Target humidity" htmlFor="target" hint="Optional.">
              <NumberInput
                id="target"
                value={form.target}
                onChange={(value) => setForm((current) => ({ ...current, target: value }))}
                min={0}
                max={100}
                suffix="%"
                placeholder="Not set"
              />
            </Field>
          </div>

          <Field label="Ventilation" htmlFor="ventilation">
            <SelectInput
              id="ventilation"
              value={form.ventilation}
              onChange={(value) => setForm((current) => ({ ...current, ventilation: value }))}
              options={[
                { value: "none", label: "None (sealed)" },
                { value: "low", label: "Low (small vent)" },
                { value: "moderate", label: "Moderate (mesh top)" },
                { value: "high", label: "High (open / fan)" },
              ]}
            />
          </Field>

          <div className="flex items-center justify-between border-t border-line pt-4">
            <p className="text-[0.75rem] text-muted">Estimates assume a typical indoor room.</p>
            <ResetButton onClick={() => setForm(DEFAULTS)} />
          </div>
        </>
      }
      results={
        result ? (
          <div className="space-y-5" aria-live="polite">
            <div>
              <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-muted">Target range</p>
              <p className="mt-1 font-display text-4xl text-ink">
                {result.targetMin}–{result.targetMax}
                <span className="ml-2 font-sans text-sm text-muted">% RH</span>
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <ResultStat label="Expected ceiling" value={result.expectedCeiling} unit="% RH" />
              <ResultStat
                label="Achievable"
                value={result.achievable === "yes" ? "Yes" : result.achievable === "marginal" ? "Marginal" : "No"}
              />
            </div>

            {result.risks.map((risk) => (
              <ResultNote key={risk} tone="danger">
                {risk}
              </ResultNote>
            ))}
            {result.warnings.map((warning) => (
              <ResultNote key={warning} tone="warn">
                {warning}
              </ResultNote>
            ))}

            <ResultList title="Guidance" items={result.guidance} />
            <ResultList title="Monitoring plan" items={result.monitoring} />

            <ToolMethod>
              <p>
                The expected ceiling starts from room humidity and adds a retention bonus for the enclosure type, minus
                a penalty for ventilation. Target ranges come from the plant groups you selected. It is an estimate for
                planning, not a measurement.
              </p>
              <p className="mt-2">
                Worked example: 45% room air in a closed enclosure with low ventilation is estimated at 75% RH (45 + 32
                − 2). Limits: real humidity depends on substrate moisture, plant mass, temperature and vent size; measure
                with a hygrometer at plant level rather than treating this as a guarantee.
              </p>
            </ToolMethod>
          </div>
        ) : (
          <ResultNote tone="danger">Enter a room humidity between 0 and 100%.</ResultNote>
        )
      }
    />
  );
}
