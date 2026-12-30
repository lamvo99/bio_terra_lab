"use client";

import { useEffect, useMemo, useState } from "react";
import {
  buildMaintenancePlan,
  type EcosystemKind,
  type MaintenancePreference,
} from "@/features/tools/lib/maintenance";
import {
  CARE_JOURNAL_KEY,
  addJournalEntry,
  formatEntryDate,
  journalSummary,
  parseJournal,
  removeJournalEntry,
  serializeJournal,
  type CareEntry,
} from "@/features/tools/lib/care-journal";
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
  const [journal, setJournal] = useState<CareEntry[]>([]);
  const [journalReady, setJournalReady] = useState(false);
  const [entry, setEntry] = useState({ date: "", humidity: "", note: "" });

  useEffect(() => {
    const stored = window.localStorage.getItem(CARE_JOURNAL_KEY);
    setJournal(parseJournal(stored));
    setEntry((current) => ({
      ...current,
      date: current.date || new Date().toISOString().slice(0, 10),
    }));
    setJournalReady(true);
  }, []);

  const summary = journalSummary(journal);

  function persist(next: CareEntry[]) {
    setJournal(next);
    window.localStorage.setItem(CARE_JOURNAL_KEY, serializeJournal(next));
  }

  function saveEntry() {
    if (!entry.note.trim()) return;
    const id =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `entry-${Date.now()}`;
    persist(
      addJournalEntry(journal, {
        id,
        date: entry.date || new Date().toISOString().slice(0, 10),
        humidity: entry.humidity,
        note: entry.note,
      }),
    );
    setEntry((current) => ({ ...current, note: "" }));
  }

  function deleteEntry(id: string) {
    persist(removeJournalEntry(journal, id));
  }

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
                className="h-11 w-full rounded-[2px] border border-line bg-surface px-3 text-[0.9375rem] outline-none focus:border-brand"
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

          <div className="flex items-center justify-between border-t border-line pt-4">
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
              <p className="mt-1 font-display text-2xl text-ink">
                {result.tasks.length} recurring tasks
              </p>
              <p className="mt-1 text-[0.8125rem] text-muted">
                Generated {formatDate(TODAY.toISOString())} for a {form.preference.replace("-", " ")} routine.
              </p>
            </div>
            <button
              type="button"
              onClick={printPlan}
              className="shrink-0 rounded-[2px] border border-line bg-surface px-3 py-2 text-[0.75rem] font-medium text-ink transition-colors hover:border-brand/40 hover:bg-page"
            >
              Print plan
            </button>
          </div>

          <ol className="space-y-2">
            {result.tasks.map((task) => (
              <li key={task.id} className="rounded-[2px] border border-line bg-surface px-3.5 py-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-[0.875rem] font-medium text-ink">{task.title}</span>
                  <span className="text-[0.6875rem] text-muted">next {formatDate(task.nextDate)}</span>
                </div>
                <p className="mt-1 text-[0.75rem] leading-relaxed text-muted">{task.detail}</p>
                <p className="mt-1 text-[0.625rem] uppercase tracking-[0.1em] text-ink/80">
                  every {task.intervalDays} days, {task.category}
                </p>
              </li>
            ))}
          </ol>

          <ResultList title="Notes for this build" items={result.notes} />

          <ResultNote tone="warn">
            Watering is a check, not a calendar event. Always confirm substrate moisture before adding water, even if
            the schedule says it is due.
          </ResultNote>

          <div className="border-t border-line pt-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-muted">Care journal</p>
                <p className="mt-1 text-[0.8125rem] text-muted">
                  {journalReady
                    ? summary.count === 0
                      ? "No check-ins yet. Entries stay in this browser."
                      : `${summary.count} saved check-in${summary.count === 1 ? "" : "s"}, latest ${formatEntryDate(summary.latest ?? "")}`
                    : "Loading saved check-ins…"}
                </p>
              </div>
              <span className="text-[0.625rem] uppercase tracking-[0.1em] text-muted">Stored locally</span>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <Field label="Date" htmlFor="journal-date">
                <input
                  id="journal-date"
                  type="date"
                  value={entry.date}
                  onChange={(event) => setEntry((current) => ({ ...current, date: event.target.value }))}
                  className="h-11 w-full rounded-[2px] border border-line bg-surface px-3 text-[0.9375rem] outline-none focus:border-brand"
                />
              </Field>
              <Field label="Humidity % (optional)" htmlFor="journal-humidity">
                <input
                  id="journal-humidity"
                  type="number"
                  min={0}
                  max={100}
                  value={entry.humidity}
                  onChange={(event) => setEntry((current) => ({ ...current, humidity: event.target.value }))}
                  className="h-11 w-full rounded-[2px] border border-line bg-surface px-3 text-[0.9375rem] outline-none focus:border-brand"
                />
              </Field>
            </div>

            <Field label="What changed?" htmlFor="journal-note" hint="One sentence is enough.">
              <textarea
                id="journal-note"
                rows={2}
                value={entry.note}
                onChange={(event) => setEntry((current) => ({ ...current, note: event.target.value }))}
                className="w-full rounded-[2px] border border-line bg-surface px-3 py-2 text-[0.875rem] outline-none focus:border-brand"
              />
            </Field>

            <button
              type="button"
              onClick={saveEntry}
              disabled={!entry.note.trim()}
              className="mt-3 rounded-[2px] bg-brand px-3.5 py-2 text-[0.75rem] font-medium text-inverse transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45"
            >
              Save check-in
            </button>

            {journal.length > 0 ? (
              <ul className="mt-4 space-y-2">
                {journal.map((item) => (
                  <li key={item.id} className="rounded-[2px] border border-line bg-surface px-3 py-2.5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-mono text-[0.625rem] uppercase tracking-[0.1em] text-muted">
                          {formatEntryDate(item.date)}
                          {item.humidity ? `, ${item.humidity}% humidity` : ""}
                        </p>
                        <p className="mt-1 text-[0.8125rem] leading-relaxed text-ink">{item.note}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => deleteEntry(item.id)}
                        className="shrink-0 text-[0.6875rem] text-muted underline-offset-2 hover:text-[var(--danger)] hover:underline"
                        aria-label={`Delete check-in from ${formatEntryDate(item.date)}`}
                      >
                        Delete
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          <ToolMethod>
            <p>
              Base intervals are set by ecosystem type, then multiplied by a preference factor (minimal 1.35, balanced
              1.0, hands-on 0.75) and rounded to whole days. Dates are calculated from today, not from the setup date.
            </p>
            <p className="mt-2">
              Worked example: a closed terrarium on balanced care checks moisture every 14 days; on minimal care the
              interval becomes round(14 × 1.35) = 19 days. Limits: intervals are prompts to check, not a watering
              schedule. Read substrate moisture and condensation before adding water.
            </p>
          </ToolMethod>
        </div>
      }
    />
  );
}
