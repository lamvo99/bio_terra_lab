"use client";

import { useMemo, useState } from "react";
import {
  buildMaintenancePlan,
  type EcosystemKind,
  type MaintenancePreference,
} from "@/features/tools/lib/maintenance";
import { formatDate } from "@/lib/utils";
import {
  CheckboxList,
  Field,
  ResetButton,
  ResultList,
  ResultNote,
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
  { value: "bromeliad", label: "Bromeliads" },
  { value: "carnivorous", label: "Carnivorous" },
  { value: "aquatic-marginal", label: "Aquatic / marginal" },
  { value: "succulent-arid", label: "Succulents" },
];

const TODAY = new Date();

const DEFAULTS = {
  ecosystem: "closed" as EcosystemKind,
  groups: ["tropical"],
  humidity: "high" as "low" | "medium" | "high",
  setupDate: "",
  preference: "balanced" as MaintenancePreference,
};

export function MaintenancePlanner() {
  const [form, setForm] = useState(DEFAULTS);

  const result = useMemo(
    () =>
      buildMaintenancePlan({
        ecosystem: form.ecosystem,
        plantGroups: form.groups,
        humidity: form.humidity,
        setupDate: form.setupDate || null,
        preference: form.preference,
        today: TODAY,
      }),
    [form],
  );

  function printPlan() {
    window.print();
  }

  return (
    <ToolShell
      title="Your enclosure"
      intro="The schedule adapts to the ecosystem and how much time you want to spend. Dates start from today."
      form={
        <>
          <Field label="Ecosystem" htmlFor="ecosystem">
            <SelectInput
              id="ecosystem"
              value={form.ecosystem}
              onChange={(value) => setForm((current) => ({ ...current, ecosystem: value }))}
              options={[
                { value: "closed", label: "Closed terrarium" },
                { value: "semi-open", label: "Semi-open terrarium" },
                { value: "open", label: "Open display" },
                { value: "mossarium", label: "Mossarium" },
                { value: "paludarium", label: "Paludarium" },
                { value: "bioactive", label: "Bioactive vivarium" },
              ]}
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

          <SegmentedControl
            legend="Humidity"
            value={form.humidity}
            onChange={(value) => setForm((current) => ({ ...current, humidity: value }))}
            options={[
              { value: "low", label: "Low" },
              { value: "medium", label: "Medium" },
              { value: "high", label: "High" },
            ]}
          />

          <div className="grid grid-cols-2 gap-4">
            <Field label="Setup date" htmlFor="setupDate" hint="Optional.">
              <input
                id="setupDate"
                type="date"
                value={form.setupDate}
                onChange={(event) => setForm((current) => ({ ...current, setupDate: event.target.value }))}
                className="h-11 w-full rounded-md border border-border bg-paper px-3 text-[0.9375rem] outline-none focus:border-forest"
              />
            </Field>
            <Field label="Time available" htmlFor="preference">
              <SelectInput
                id="preference"
                value={form.preference}
                onChange={(value) => setForm((current) => ({ ...current, preference: value }))}
                options={[
                  { value: "minimal", label: "Minimal" },
                  { value: "balanced", label: "Balanced" },
                  { value: "hands-on", label: "Hands-on" },
                ]}
              />
            </Field>
          </div>

          <div className="flex items-center justify-between border-t border-border pt-4">
            <p className="text-[0.75rem] text-muted">Intervals are a starting point, not a rigid calendar.</p>
            <ResetButton onClick={() => setForm(DEFAULTS)} />
          </div>
        </>
      }
      results={
        <div className="space-y-5" aria-live="polite">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-muted">Observation schedule</p>
              <p className="mt-1 font-display text-2xl text-deep-forest">
                {result.tasks.length} recurring tasks
              </p>
              <p className="mt-1 text-[0.8125rem] text-muted">
                Generated {formatDate(TODAY.toISOString())} for a {form.preference.replace("-", " ")} routine.
              </p>
            </div>
            <button
              type="button"
              onClick={printPlan}
              className="shrink-0 rounded-md border border-border bg-paper px-3 py-2 text-[0.75rem] font-medium text-forest transition-colors hover:border-forest/40 hover:bg-cream"
            >
              Print plan
            </button>
          </div>

          <ol className="space-y-2">
            {result.tasks.map((task) => (
              <li key={task.id} className="rounded-md border border-border bg-paper px-3.5 py-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-[0.875rem] font-medium text-charcoal">{task.title}</span>
                  <span className="text-[0.6875rem] text-muted">next {formatDate(task.nextDate)}</span>
                </div>
                <p className="mt-1 text-[0.75rem] leading-relaxed text-muted">{task.detail}</p>
                <p className="mt-1 text-[0.625rem] uppercase tracking-[0.1em] text-forest/80">
                  every {task.intervalDays} days · {task.category}
                </p>
              </li>
            ))}
          </ol>

          <ResultList title="Notes for this build" items={result.notes} />

          <ResultNote tone="warn">
            Watering is a check, not a calendar event. Always confirm substrate moisture before adding water, even if
            the schedule says it is due.
          </ResultNote>

          <ToolMethod>
            <p>
              Base intervals are set by ecosystem type, then multiplied by a preference factor (minimal 1.35, balanced
              1.0, hands-on 0.75) and rounded to whole days. Dates are calculated from today, not from the setup date.
            </p>
          </ToolMethod>
        </div>
      }
    />
  );
}
