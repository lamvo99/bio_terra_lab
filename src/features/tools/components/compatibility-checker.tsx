"use client";

import { useEffect, useMemo, useState } from "react";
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
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [urlReady, setUrlReady] = useState(false);
  const [copied, setCopied] = useState(false);
  const [env, setEnv] = useState(DEFAULTS);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const raw = params.get("plants");
    if (!raw) {
      setUrlReady(true);
      return;
    }
    const valid = raw
      .split(",")
      .filter((id) => plants.some((plant) => plant.id === id))
      .slice(0, 8);
    if (valid.length > 0) setSelected(valid);
    setUrlReady(true);
  }, [plants]);

  useEffect(() => {
    if (!urlReady) return;
    const params = new URLSearchParams(window.location.search);
    if (selected.length > 0) params.set("plants", selected.join(","));
    else params.delete("plants");
    const queryString = params.toString();
    window.history.replaceState(null, "", `${window.location.pathname}${queryString ? `?${queryString}` : ""}`);
  }, [selected, urlReady]);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    const matches = term
      ? plants.filter(
          (plant) =>
            plant.title.toLowerCase().includes(term) ||
            (plant.plantGroup ?? "").toLowerCase().includes(term),
        )
      : plants;
    return matches.slice(0, 12);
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

  async function copyResultLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <ToolShell
      title="Build a plant list"
      intro="Choose up to eight plants, then describe the enclosure you can actually provide."
      form={
        <>
          <div>
            <label htmlFor="plant-search" className="block text-[0.8125rem] font-medium text-ink">
              Search the plant list
            </label>
            <p id="plant-search-hint" className="mt-0.5 text-[0.75rem] leading-relaxed text-muted">
              Type a common or scientific name, or browse. {selected.length}/8 selected.
            </p>
            <div
              className="relative mt-2"
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOpen(false);
              }}
            >
              <input
                id="plant-search"
                type="search"
                role="combobox"
                aria-expanded={open}
                aria-controls="plant-options"
                aria-autocomplete="list"
                aria-describedby="plant-search-hint"
                aria-activedescendant={open && filtered[activeIndex] ? `plant-option-${filtered[activeIndex]!.id}` : undefined}
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setOpen(true);
                  setActiveIndex(0);
                }}
                onFocus={() => setOpen(true)}
                onKeyDown={(event) => {
                  if (event.key === "ArrowDown") {
                    event.preventDefault();
                    setOpen(true);
                    setActiveIndex((index) => Math.min(filtered.length - 1, index + 1));
                  } else if (event.key === "ArrowUp") {
                    event.preventDefault();
                    setActiveIndex((index) => Math.max(0, index - 1));
                  } else if (event.key === "Enter" && open && filtered[activeIndex]) {
                    event.preventDefault();
                    const plant = filtered[activeIndex]!;
                    if (!selected.includes(plant.id) && selected.length < 8) {
                      setSelected((current) => [...current, plant.id]);
                    }
                    setQuery("");
                    setOpen(false);
                  } else if (event.key === "Escape") {
                    setOpen(false);
                  }
                }}
                placeholder="e.g. Ficus pumila, moss, fern…"
                className="h-11 w-full rounded-[2px] border border-line bg-surface px-3 text-[0.9375rem] outline-none focus:border-leaf"
              />
              {open ? (
                <ul
                  id="plant-options"
                  role="listbox"
                  aria-label="Plant options"
                  className="absolute z-30 mt-1 max-h-72 w-full overflow-y-auto border border-line bg-surface p-1 shadow-lift"
                >
                  {filtered.length === 0 ? (
                    <li role="presentation" className="px-2 py-3 text-[0.8125rem] text-muted">
                      No plants match “{query}”. Try a shorter name or the scientific genus.
                    </li>
                  ) : (
                    filtered.map((plant, index) => {
                      const checked = selected.includes(plant.id);
                      const disabled = !checked && selected.length >= 8;
                      return (
                        <li
                          key={plant.id}
                          id={`plant-option-${plant.id}`}
                          role="option"
                          aria-selected={checked}
                          aria-disabled={disabled}
                          onMouseDown={(event) => event.preventDefault()}
                          onClick={() => {
                            if (!disabled) {
                              setSelected((current) =>
                                current.includes(plant.id)
                                  ? current.filter((item) => item !== plant.id)
                                  : [...current, plant.id],
                              );
                              setQuery("");
                              setOpen(false);
                            }
                          }}
                          onMouseEnter={() => setActiveIndex(index)}
                          className={`flex cursor-pointer items-center gap-2.5 px-2 py-2 text-[0.8125rem] ${
                            index === activeIndex ? "bg-sunken" : ""
                          } ${disabled ? "cursor-not-allowed opacity-45" : ""}`}
                        >
                          {plant.image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={plant.image} alt="" className="h-8 w-8 shrink-0 object-cover" />
                          ) : (
                            <span aria-hidden="true" className="flex h-8 w-8 shrink-0 items-center justify-center bg-sunken font-mono text-[0.5rem] text-muted">
                              {plant.title.slice(0, 2).toUpperCase()}
                            </span>
                          )}
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-ink">{plant.title}</span>
                            <span className="font-mono text-[0.5625rem] uppercase tracking-[0.08em] text-muted">
                              {humanLevel(plant.lightLevel)} light, {humanLevel(plant.humidity)} humidity
                            </span>
                          </span>
                          {checked ? <span className="font-mono text-[0.625rem] text-leaf">selected</span> : null}
                        </li>
                      );
                    })
                  )}
                </ul>
              ) : null}
            </div>
          </div>

          {selected.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {selectedPlants.map((plant) => (
                <button
                  key={plant.id}
                  type="button"
                  onClick={() => toggle(plant.id)}
                  className="inline-flex items-center gap-2 border border-line bg-surface py-1 pl-1 pr-2 text-[0.75rem] text-ink hover:border-leaf/40"
                >
                  {plant.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={plant.image} alt="" className="h-6 w-6 object-cover" />
                  ) : null}
                  <span>{plant.title}</span>
                  <span aria-hidden="true" className="text-muted">×</span>
                  <span className="sr-only">Remove {plant.title}</span>
                </button>
              ))}
              <button
                type="button"
                onClick={() => setSelected([])}
                className="px-2 py-1 font-mono text-[0.625rem] uppercase tracking-[0.08em] text-muted underline underline-offset-4 hover:text-ink"
              >
                Clear all
              </button>
            </div>
          ) : null}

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

          <div className="flex items-center justify-between border-t border-line pt-4">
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
                <p className="mt-1 font-display text-4xl text-ink">{result.score}/100</p>
                <p className="mt-1 text-[0.8125rem] text-ink">{result.statusLabel}</p>
              </div>
              <div
                className={`rounded-full border px-3 py-1 text-[0.6875rem] font-medium ${
                  result.status === "good"
                    ? "border-brand/20 bg-brand/5 text-ink"
                    : result.status === "workable"
                      ? "border-leaf/30 bg-leaf/10 text-ink"
                      : result.status === "risky"
                        ? "border-[color-mix(in_oklab,var(--warning)_30%,transparent)] bg-[color-mix(in_oklab,var(--warning)_10%,transparent)] text-[var(--warning)]"
                        : "border-[color-mix(in_oklab,var(--danger)_30%,transparent)] bg-[color-mix(in_oklab,var(--danger)_10%,transparent)] text-[var(--danger)]"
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

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={copyResultLink}
                className="inline-flex h-9 items-center border border-line bg-surface px-3 text-[0.75rem] font-medium text-ink hover:bg-sunken"
              >
                {copied ? "Link copied" : "Copy result link"}
              </button>
              <span className="text-[0.6875rem] text-muted" aria-live="polite">
                {copied ? "The selected plants and environment are in the URL." : "Share this comparison by URL."}
              </span>
            </div>

            <div className="overflow-x-auto border border-line">
              <table className="w-full text-left text-[0.6875rem]">
                <caption className="sr-only">Selected plants compared with the chosen environment</caption>
                <thead className="bg-sunken">
                  <tr>
                    <th scope="col" className="px-2 py-2 font-medium">Plant</th>
                    <th scope="col" className="px-2 py-2 font-medium">Light</th>
                    <th scope="col" className="px-2 py-2 font-medium">Humidity</th>
                    <th scope="col" className="px-2 py-2 font-medium">Temperature</th>
                    <th scope="col" className="px-2 py-2 font-medium">Airflow</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedPlants.map((plant) => {
                    const tempMatch =
                      plant.temperature?.minC == null ||
                      plant.temperature?.maxC == null ||
                      (temperature >= plant.temperature.minC && temperature <= plant.temperature.maxC);
                    const cells = [
                      {
                        label: plant.lightLevel === env.light ? "Match" : `Needs ${humanLevel(plant.lightLevel)}`,
                        ok: plant.lightLevel === env.light,
                      },
                      {
                        label: plant.humidity === env.humidity ? "Match" : `Needs ${humanLevel(plant.humidity)}`,
                        ok: plant.humidity === env.humidity,
                      },
                      {
                        label: tempMatch ? "Match" : "Outside range",
                        ok: tempMatch,
                      },
                      {
                        label: plant.airflow === env.airflow ? "Match" : `Needs ${humanLevel(plant.airflow)}`,
                        ok: plant.airflow === env.airflow,
                      },
                    ];
                    return (
                      <tr key={plant.id} className="border-t border-line">
                        <th scope="row" className="max-w-[12rem] truncate px-2 py-2 font-normal text-ink">
                          {plant.title}
                        </th>
                        {cells.map((cell, index) => (
                          <td key={index} className={`px-2 py-2 ${cell.ok ? "text-leaf" : "text-warm"}`}>
                            {cell.label}
                          </td>
                        ))}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="space-y-2">
              {result.assessments.map((assessment) => (
                <div key={assessment.id} className="rounded-[2px] border border-line bg-surface px-3 py-2.5">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[0.875rem] text-ink">{assessment.title}</span>
                    <span className="font-mono text-[0.75rem] font-medium text-leaf">{assessment.score}</span>
                  </div>
                  <div className="mt-1.5 flex gap-0.5" aria-hidden="true">
                    {Array.from({ length: 10 }).map((_, index) => (
                      <span
                        key={index}
                        className={`h-1 flex-1 ${index < Math.round(assessment.score / 10) ? "bg-leaf" : "bg-line"}`}
                      />
                    ))}
                  </div>
                  {assessment.issues.length > 0 ? (
                    <ul className="mt-1 space-y-0.5">
                      {assessment.issues.map((issue) => (
                        <li key={issue} className="text-[0.75rem] text-[var(--warning)]">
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
            <p className="font-display text-xl text-ink">Select plants to begin</p>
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
            Worked example: a high-light plant placed in a low-light enclosure loses points for the two-level
            difference and is flagged for more light or algae risk. Limits: the score is a heuristic over the fields
            recorded in each plant record, not a biological guarantee.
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
