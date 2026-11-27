"use client";

import { useMemo, useState } from "react";
import {
  checkCompatibility,
  type EnvironmentInput,
  type PlantTrait,
} from "@/features/tools/lib/compatibility";
import type { Airflow, Level } from "@/types/content";
import { humanLevel } from "@/lib/utils";
import {
  Field,
  NumberInput,
  ResetButton,
  ResultList,
  ResultNote,
  SegmentedControl,
  SelectInput,
  ToolMethod,
  ToolShell,
} from "@/components/tools/tool-ui";

const LEVELS: { value: Level; label: string }[] = [
  { value: "low", label: "Low" },
  { value: "low-medium", label: "Low–medium" },
  { value: "medium", label: "Medium" },
  { value: "medium-high", label: "Medium–high" },
  { value: "high", label: "High" },
  { value: "very-high", label: "Very high" },
];

const AIRFLOW_OPTIONS: { value: Airflow; label: string }[] = [
  { value: "still", label: "Still air" },
  { value: "gentle", label: "Gentle airflow" },
  { value: "moderate", label: "Moderate airflow" },
  { value: "strong", label: "Strong airflow" },
];

const DEFAULTS = {
  enclosure: "closed" as EnvironmentInput["enclosure"],
  light: "medium" as Level,
  humidity: "high" as Level,
  temperature: "22",
  airflow: "gentle" as Airflow,
};

export function CompatibilityChecker({ plants }: { plants: PlantTrait[] }) {
  const [selected, setSelected] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [env, setEnv] = useState(DEFAULTS);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return plants;
    return plants.filter(
      (plant) => plant.title.toLowerCase().includes(term),
    );
  }, [plants, query]);

  const selectedPlants = selected
    .map((id) => plants.find((plant) => plant.id === id))
    .filter((plant): plant is PlantTrait => Boolean(plant));

  const temperature = Number(env.temperature);
  const validTemperature = Number.isFinite(temperature) && temperature >= -10 && temperature <= 45;

  const result = useMemo(
    () =>
      selectedPlants.length > 0 && validTemperature
        ? checkCompatibility(selectedPlants, {
            enclosure: env.enclosure,
            light: env.light,
            humidity: env.humidity,
            temperatureC: temperature,
            airflow: env.airflow,
          })
        : null,
    [selectedPlants, env, temperature, validTemperature],
  );

  function toggle(id: string) {
    setSelected((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : current.length >= 8 ? current : [...current, id],
    );
  }

  return (
    <ToolShell
      title="Build a plant list"
      intro="Choose up to eight plants, then describe the enclosure you can actually provide."
      form={
        <>
          <Field label="Search plants" htmlFor="plant-search" hint={`${selected.length}/8 selected`}>
            <input
              id="plant-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Filter by name…"
              className="h-11 w-full rounded-md border border-border bg-paper px-3 text-[0.9375rem] outline-none focus:border-forest"
            />
          </Field>

          {selected.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {selectedPlants.map((plant) => (
                <button
                  key={plant.id}
                  type="button"
                  onClick={() => toggle(plant.id)}
                  className="inline-flex items-center gap-1 rounded-full border border-forest/20 bg-forest/5 px-2.5 py-1 text-[0.75rem] text-forest"
                >
                  {plant.title}
                  <span aria-hidden="true">×</span>
                  <span className="sr-only">Remove {plant.title}</span>
                </button>
              ))}
            </div>
          ) : null}

          <div className="max-h-60 overflow-y-auto rounded-md border border-border bg-paper p-1.5">
            {filtered.length === 0 ? (
              <p className="px-2 py-3 text-sm text-muted">No plants match that filter.</p>
            ) : (
              filtered.map((plant) => {
                const checked = selected.includes(plant.id);
                const disabled = !checked && selected.length >= 8;
                return (
                  <label
                    key={plant.id}
                    className={`flex cursor-pointer items-center gap-2.5 rounded px-2 py-1.5 text-[0.8125rem] ${
                      checked ? "bg-cream" : "hover:bg-cream/60"
                    } ${disabled ? "cursor-not-allowed opacity-45" : ""}`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={disabled}
                      onChange={() => toggle(plant.id)}
                      className="h-4 w-4 accent-[#234a36]"
                    />
                    <span className="min-w-0 flex-1">{plant.title}</span>
                    <span className="shrink-0 text-[0.6875rem] text-muted">
                      {humanLevel(plant.lightLevel)} · {humanLevel(plant.humidity)}
                    </span>
                  </label>
                );
              })
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Enclosure" htmlFor="enclosure">
              <SelectInput
                id="enclosure"
                value={env.enclosure}
                onChange={(value) => setEnv((current) => ({ ...current, enclosure: value }))}
                options={[
                  { value: "closed", label: "Closed" },
                  { value: "semi-open", label: "Semi-open" },
                  { value: "open", label: "Open" },
                ]}
              />
            </Field>
            <Field label="Temperature" htmlFor="temperature">
              <NumberInput
                id="temperature"
                value={env.temperature}
                onChange={(value) => setEnv((current) => ({ ...current, temperature: value }))}
                min={-10}
                max={45}
                suffix="°C"
              />
            </Field>
            <Field label="Light" htmlFor="light">
              <SelectInput
                id="light"
                value={env.light}
                onChange={(value) => setEnv((current) => ({ ...current, light: value }))}
                options={LEVELS}
              />
            </Field>
            <Field label="Humidity" htmlFor="humidity">
              <SelectInput
                id="humidity"
                value={env.humidity}
                onChange={(value) => setEnv((current) => ({ ...current, humidity: value }))}
                options={LEVELS}
              />
            </Field>
          </div>

          <SegmentedControl
            legend="Airflow"
            value={env.airflow}
            onChange={(value) => setEnv((current) => ({ ...current, airflow: value }))}
            options={AIRFLOW_OPTIONS}
          />

          <div className="flex items-center justify-between border-t border-border pt-4">
            <p className="text-[0.75rem] text-muted">Missing fields are reported, not assumed.</p>
            <ResetButton
              onClick={() => {
                setSelected([]);
                setEnv(DEFAULTS);
                setQuery("");
              }}
            />
          </div>
        </>
      }
      results={
        result ? (
          <div className="space-y-5" aria-live="polite">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-muted">Heuristic score</p>
                <p className="mt-1 font-display text-4xl text-deep-forest">{result.score}/100</p>
                <p className="mt-1 text-[0.8125rem] text-charcoal">{result.statusLabel}</p>
              </div>
              <div
                className={`rounded-full border px-3 py-1 text-[0.6875rem] font-medium ${
                  result.status === "good"
                    ? "border-forest/20 bg-forest/5 text-forest"
                    : result.status === "workable"
                      ? "border-moss/30 bg-moss/10 text-forest"
                      : result.status === "risky"
                        ? "border-[#e2cba8] bg-[#f8f1e4] text-[#7a5220]"
                        : "border-[#e7c4bb] bg-[#f9eae6] text-[#8c3627]"
                }`}
              >
                {result.statusLabel}
              </div>
            </div>

            {Number.isFinite(temperature) ? (
              <p className="text-[0.8125rem] text-muted">
                Assessed at {temperature} °C, {humanLevel(env.light)} light, {humanLevel(env.humidity)} humidity,{" "}
                {env.enclosure.replace("-", " ")} enclosure.
              </p>
            ) : null}

            <div className="space-y-2">
              {result.assessments.map((assessment) => (
                <div key={assessment.id} className="rounded-md border border-border bg-paper px-3 py-2.5">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[0.875rem] text-charcoal">{assessment.title}</span>
                    <span className="text-[0.75rem] font-medium text-forest">{assessment.score}</span>
                  </div>
                  {assessment.issues.length > 0 ? (
                    <ul className="mt-1 space-y-0.5">
                      {assessment.issues.map((issue) => (
                        <li key={issue} className="text-[0.75rem] text-[#7a5220]">
                          {issue}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-0.5 text-[0.75rem] text-muted">No conflicts with the chosen environment.</p>
                  )}
                </div>
              ))}
            </div>

            <ResultList title="Conflicts between plants" items={result.conflicts} empty="No pairwise conflicts found." />
            <ResultList title="Missing or unverified data" items={result.missingData} />
            <ResultList title="Suggested adjustments" items={result.adjustments} />

            <ResultNote>{result.explanation}</ResultNote>
          </div>
        ) : (
          <div className="space-y-3" aria-live="polite">
            <p className="font-display text-xl text-deep-forest">Select plants to begin</p>
            <p className="text-sm text-muted">
              The checker compares each plant with the environment you describe, then looks for conflicts between the
              plants themselves.
            </p>
            {!validTemperature ? <ResultNote tone="danger">Enter a temperature between -10 °C and 45 °C.</ResultNote> : null}
          </div>
        )
      }
      footer={
        <ToolMethod>
          <p>
            Each record is scored against light, humidity, temperature, airflow and enclosure suitability. Points are
            deducted for every mismatch, and pairwise conflicts subtract a fixed penalty. Missing fields reduce
            confidence instead of counting as a match.
          </p>
          <p className="mt-2">
            A high score means &ldquo;these records broadly agree&rdquo;, not &ldquo;this combination is guaranteed to
            thrive&rdquo;. Plant behaviour varies with provenance, substrate and local microclimate.
          </p>
        </ToolMethod>
      }
    />
  );
}
