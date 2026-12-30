"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  SYMPTOM_AREAS,
  SYMPTOMS,
  symptomsForArea,
  triageSymptom,
  type SymptomArea,
} from "@/features/tools/lib/symptom-checker";
import { Field, SelectInput, ToolMethod, ToolShell } from "@/components/tools/tool-ui";

const SEVERITY_STYLE: Record<string, string> = {
  low: "border-brand/30 bg-brand/10 text-brand",
  moderate: "border-warm/40 bg-warm/10 text-warm",
  high: "border-[var(--danger)]/35 bg-[var(--danger)]/10 text-[var(--danger)]",
};

export function SymptomChecker() {
  const [area, setArea] = useState<SymptomArea>("surface");
  const [selected, setSelected] = useState<string>("white-fuzz");

  const options = useMemo(() => symptomsForArea(area), [area]);
  const result = triageSymptom(selected);

  function chooseArea(next: SymptomArea) {
    setArea(next);
    const first = symptomsForArea(next)[0];
    if (first) setSelected(first.id);
  }

  return (
    <ToolShell
      title="What are you seeing?"
      intro="Pick the part of the terrarium that looks wrong, then the closest description. The checker routes you to the likely cause and the first three things to check."
      form={
        <>
          <Field label="Where is the problem?" htmlFor="symptom-area">
            <SelectInput
              id="symptom-area"
              value={area}
              onChange={chooseArea}
              options={SYMPTOM_AREAS.map((item) => ({ value: item.value, label: item.label }))}
            />
          </Field>

          <fieldset>
            <legend className="text-[0.8125rem] font-medium text-ink">What does it look like?</legend>
            <div className="mt-2 space-y-2">
              {options.map((symptom) => (
                <label
                  key={symptom.id}
                  className={`block cursor-pointer rounded-[2px] border px-3 py-2.5 text-[0.8125rem] leading-snug transition-colors ${
                    selected === symptom.id
                      ? "border-brand bg-brand/10 text-ink"
                      : "border-line bg-surface text-ink hover:border-brand/35"
                  }`}
                >
                  <input
                    type="radio"
                    name="symptom"
                    value={symptom.id}
                    checked={selected === symptom.id}
                    onChange={() => setSelected(symptom.id)}
                    className="sr-only"
                  />
                  <span className="font-medium">{symptom.label}</span>
                  <span className="mt-0.5 block text-[0.75rem] text-muted">{symptom.detail}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <p className="border-t border-line pt-4 text-[0.75rem] leading-relaxed text-muted">
            This checker covers common cultivation problems. It is not a diagnosis, and it does not replace advice from
            a qualified professional.
          </p>
        </>
      }
      results={
        <div className="space-y-5" aria-live="polite">
          {result ? (
            <>
              <div>
                <span
                  className={`inline-flex rounded-full border px-2.5 py-1 text-[0.625rem] font-semibold uppercase tracking-[0.12em] ${
                    SEVERITY_STYLE[result.severity]
                  }`}
                >
                  {result.severityLabel}
                </span>
                <h2 className="mt-3 font-display text-2xl leading-tight text-ink">{result.label}</h2>
                <p className="mt-2 text-[0.875rem] leading-relaxed text-muted">{result.summary}</p>
              </div>

              <div>
                <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-muted">Likely causes</p>
                <ul className="mt-2 space-y-1.5">
                  {result.causes.map((cause) => (
                    <li key={cause} className="flex gap-2 text-[0.8125rem] leading-relaxed text-ink">
                      <span aria-hidden="true" className="text-muted">
                        ,
                      </span>
                      {cause}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-muted">First three moves</p>
                <ol className="mt-2 space-y-2">
                  {result.firstMoves.map((move, index) => (
                    <li key={move} className="flex gap-2.5 text-[0.8125rem] leading-relaxed text-ink">
                      <span className="font-mono text-[0.6875rem] text-warm">{String(index + 1).padStart(2, "0")}</span>
                      {move}
                    </li>
                  ))}
                </ol>
              </div>

              <div className="flex flex-wrap gap-3 border-t border-line pt-4">
                {result.problemSlug ? (
                  <Link
                    href={`/problems/${result.problemSlug}`}
                    className="rounded-[2px] border border-line bg-surface px-3 py-2 text-[0.75rem] font-medium text-ink transition-colors hover:border-brand/40 hover:bg-page"
                  >
                    Read the full problem record
                  </Link>
                ) : null}
                {result.guideHref ? (
                  <Link
                    href={result.guideHref}
                    className="rounded-[2px] border border-line bg-surface px-3 py-2 text-[0.75rem] font-medium text-ink transition-colors hover:border-brand/40 hover:bg-page"
                  >
                    {result.guideLabel ?? "Related guide"}
                  </Link>
                ) : null}
              </div>

              <ToolMethod>
                <p>
                  The checker maps visible signs to {SYMPTOMS.length} common terrarium problems. It does not use a
                  score or a diagnosis: it gives the most likely cause, the first checks and the relevant reference
                  page. Change one variable at a time and record what you did.
                </p>
                <p className="mt-2">
                  Worked example: &ldquo;White fuzz on soil or wood&rdquo; returns likely causes, first moves and the
                  mould-problem record rather than a diagnosis. Limits: it covers a short list of visible signs and
                  cannot identify pests, diseases or toxins from a description. Severe or spreading problems need
                  direct inspection.
                </p>
              </ToolMethod>
            </>
          ) : (
            <p className="text-[0.875rem] text-muted">Choose a symptom to see the likely cause and first moves.</p>
          )}
        </div>
      }
    />
  );
}
