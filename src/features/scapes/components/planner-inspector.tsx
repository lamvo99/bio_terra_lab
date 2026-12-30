"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PlannerIcon } from "@/features/scapes/components/icons";
import { formatMeasurement } from "@/features/scapes/lib/geometry";
import { plantGroupText } from "@/features/scapes/lib/plan";
import { humanLevel } from "@/lib/utils";
import type {
  CompatibilitySummary,
  LayoutItem,
  LayoutPlan,
  LayoutWarning,
  PlannerPlant,
} from "@/features/scapes/types";
import { cn } from "@/lib/utils";

function NumberControl({
  label,
  value,
  min,
  max,
  step = 1,
  suffix = "cm",
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  suffix?: string;
  onChange: (value: number) => void;
}) {
  const id = `planner-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  const [draft, setDraft] = useState(String(value));
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (!focused) setDraft(String(value));
  }, [focused, value]);

  function commit() {
    const next = Number(draft);
    if (Number.isFinite(next)) {
      const clamped = Math.max(min, Math.min(max, next));
      setDraft(String(clamped));
      if (clamped !== value) onChange(clamped);
    } else {
      setDraft(String(value));
    }
  }

  return (
    <label htmlFor={id} className="block">
      <span className="block text-[0.625rem] font-medium uppercase tracking-[0.08em] text-muted">{label}</span>
      <span className="relative mt-1 block">
        <input
          id={id}
          type="number"
          inputMode="decimal"
          value={draft}
          min={min}
          max={max}
          step={step}
          onFocus={() => setFocused(true)}
          onChange={(event) => setDraft(event.currentTarget.value)}
          onBlur={() => {
            setFocused(false);
            commit();
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") event.currentTarget.blur();
          }}
          className="h-9 w-full rounded-[2px] border border-line bg-surface px-2 pr-7 text-[0.8125rem] text-ink outline-none focus:border-brand"
        />
        <span className="pointer-events-none absolute inset-y-0 right-2 flex items-center text-[0.625rem] text-muted">{suffix}</span>
      </span>
    </label>
  );
}

export function PlannerInspector({
  plan,
  item,
  plant,
  warnings,
  summary,
  onUpdate,
  onRotate,
  onScale,
  onDuplicate,
  onRemove,
  onCenter,
  onSubstrate,
  onUseRecordedSize,
}: {
  plan: LayoutPlan;
  item: LayoutItem | null;
  plant: PlannerPlant | null;
  warnings: LayoutWarning[];
  summary: CompatibilitySummary;
  onUpdate: (patch: Partial<LayoutItem>) => void;
  onRotate: (delta: number) => void;
  onScale: (factor: number) => void;
  onDuplicate: () => void;
  onRemove: () => void;
  onCenter: () => void;
  onSubstrate: () => void;
  onUseRecordedSize: () => void;
}) {
  if (!item) {
    return (
      <div className="space-y-4">
        <div className="rounded-[2px] border border-line bg-surface p-4">
          <p className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-warm">Plan summary</p>
          <p className="mt-1 font-display text-2xl leading-tight text-ink">{plan.settings.name}</p>
          <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 text-[0.75rem]">
            <div>
              <dt className="text-muted">Internal size</dt>
              <dd className="text-ink">
                {plan.settings.widthCm} × {plan.settings.depthCm} × {plan.settings.heightCm} cm
              </dd>
            </div>
            <div>
              <dt className="text-muted">Substrate</dt>
              <dd className="text-ink">{plan.settings.substrateCm} cm</dd>
            </div>
            <div>
              <dt className="text-muted">Plants</dt>
              <dd className="text-ink">{summary.plantCount}</dd>
            </div>
            <div>
              <dt className="text-muted">Hardscape</dt>
              <dd className="text-ink">{plan.items.filter((entry) => entry.source === "hardscape").length}</dd>
            </div>
            <div>
              <dt className="text-muted">Plant cover</dt>
              <dd className="text-ink">{Math.round(summary.coverage * 100)}%</dd>
            </div>
            <div>
              <dt className="text-muted">Pet-safe records</dt>
              <dd className="text-ink">{summary.petSafe}</dd>
            </div>
          </dl>
        </div>

        <div className="rounded-[2px] border border-dashed border-line bg-sunken/35 p-4">
          <p className="flex items-center gap-2 font-display text-lg text-ink">
            <PlannerIcon name="center" size={17} /> Select an object
          </p>
          <p className="mt-1 text-[0.75rem] leading-relaxed text-muted">
            Click an object on the plan, or drag it to move. Then edit its size, rotation and position here. Keyboard
            users can press Tab to reach the plan objects.
          </p>
        </div>

        {warnings.length > 0 ? (
          <div className="rounded-[2px] border border-line bg-surface p-4">
            <p className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-warm">Open plan notes</p>
            <ul className="mt-2 space-y-2">
              {warnings.slice(0, 5).map((warning) => (
                <li key={warning.id} className="text-[0.75rem] leading-relaxed text-ink/85">
                  <span className={cn("mr-1.5 inline-block h-1.5 w-1.5 rounded-full", warning.severity === "danger" ? "bg-[var(--danger)]" : warning.severity === "warning" ? "bg-[var(--warning)]" : "bg-leaf")} />
                  {warning.message}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    );
  }

  const itemWarnings = warnings.filter((warning) => warning.itemIds.includes(item.id));
  const widthMax = plan.settings.widthCm;
  const depthMax = plan.settings.depthCm;
  const heightMax = plan.settings.heightCm;

  return (
    <div className="space-y-4">
      <div className="rounded-[2px] border border-line bg-surface p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-warm">
              {item.source === "plant" ? "Plant" : "Hardscape"} selected
            </p>
            <h3 className="mt-1 font-display text-xl leading-tight text-ink">{item.name}</h3>
            {plant ? (
              <p className="mt-0.5 font-mono text-[0.625rem] italic text-muted">{plant.scientificName}</p>
            ) : (
              <p className="mt-0.5 text-[0.6875rem] text-muted">Planning block — resize to match the real piece.</p>
            )}
          </div>
          <span className="rounded-full border border-line bg-sunken/60 px-2 py-0.5 font-mono text-[0.5625rem] uppercase tracking-[0.1em] text-muted">
            {item.source}
          </span>
        </div>

        {plant ? (
          <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1.5 border-t border-line pt-3 text-[0.6875rem]">
            <p>
              <span className="text-muted">Group: </span>
              <span className="text-ink">{plantGroupText(plant)}</span>
            </p>
            <p>
              <span className="text-muted">Difficulty: </span>
              <span className="text-ink">{humanLevel(plant.difficulty)}</span>
            </p>
            <p>
              <span className="text-muted">Light: </span>
              <span className="text-ink">{humanLevel(plant.lightLevel)}</span>
            </p>
            <p>
              <span className="text-muted">Humidity: </span>
              <span className="text-ink">{humanLevel(plant.humidity)}</span>
            </p>
            <p>
              <span className="text-muted">Temperature: </span>
              <span className="text-ink">
                {plant.temperature?.minC != null && plant.temperature?.maxC != null
                  ? `${plant.temperature.minC}–${plant.temperature.maxC} °C`
                  : "not recorded"}
              </span>
            </p>
            <p>
              <span className="text-muted">Pet safety: </span>
              <span className="text-ink">
                {plant.toxicity === "non-toxic"
                  ? "Non-toxic"
                  : plant.toxicity === "toxic"
                    ? "Toxic"
                    : plant.toxicity === "irritant"
                      ? "Irritant"
                      : "Not verified"}
              </span>
            </p>
          </div>
        ) : null}

        {plant ? (
          <div className="mt-3 rounded-[2px] border border-line bg-sunken/35 px-2.5 py-2">
            <p className="text-[0.625rem] uppercase tracking-[0.1em] text-muted">Recorded mature size</p>
            <p className="mt-0.5 text-[0.75rem] text-ink">
              {plant.spreadCm != null || plant.heightCm != null
                ? `${plant.spreadCm != null ? `${formatMeasurement(plant.spreadCm)} cm spread` : "spread not recorded"}, ${plant.heightCm != null ? `${formatMeasurement(plant.heightCm)} cm high` : "height not recorded"}`
                : "Not recorded"}
            </p>
            <p className="mt-1 text-[0.625rem] leading-relaxed text-muted">
              The block starts as a neutral planning volume. Apply the record only if it reflects the plant at the size
              you expect in this enclosure.
            </p>
            <button
              type="button"
              onClick={onUseRecordedSize}
              disabled={plant.spreadCm == null && plant.heightCm == null}
              className="mt-1.5 inline-flex h-8 items-center gap-1.5 rounded-[2px] border border-line bg-surface px-2 text-[0.6875rem] text-ink hover:bg-sunken disabled:cursor-not-allowed disabled:opacity-40"
            >
              <PlannerIcon name="ruler" size={13} /> Use recorded size
            </button>
          </div>
        ) : null}

        {item.sizeEstimated ? (
          <p className="mt-3 rounded-[2px] border border-[color-mix(in_oklab,var(--warning)_30%,transparent)] bg-[color-mix(in_oklab,var(--warning)_10%,transparent)] px-2.5 py-2 text-[0.6875rem] leading-relaxed text-ink">
            This plant block uses a neutral planning size. The species record may describe a much larger outdoor
            mature plant. Adjust W/D/H, or apply the recorded size only when it reflects the enclosure.
          </p>
        ) : null}

        {plant ? (
          <Link href={`/plants/${plant.slug}`} className="mt-3 inline-flex items-center gap-1 text-[0.6875rem] font-medium text-ink link-underline">
            Open the species record
          </Link>
        ) : null}
      </div>

      <div className="rounded-[2px] border border-line bg-surface p-4">
        <div className="flex items-center justify-between">
          <p className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-warm">Size & position</p>
          <span className="font-mono text-[0.5625rem] text-muted">{formatMeasurement(item.widthCm)} × {formatMeasurement(item.depthCm)} × {formatMeasurement(item.heightCm)} cm</span>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2">
          <NumberControl label="Width" value={item.widthCm} min={1} max={200} onChange={(value) => onUpdate({ widthCm: value })} />
          <NumberControl label="Depth" value={item.depthCm} min={1} max={200} onChange={(value) => onUpdate({ depthCm: value })} />
          <NumberControl label="Height" value={item.heightCm} min={1} max={200} onChange={(value) => onUpdate({ heightCm: value })} />
          <NumberControl label="X" value={item.xCm} min={0} max={widthMax} onChange={(value) => onUpdate({ xCm: value })} />
          <NumberControl label="Z" value={item.zCm} min={0} max={depthMax} onChange={(value) => onUpdate({ zCm: value })} />
          <NumberControl label="Y" value={item.yCm} min={0} max={heightMax} onChange={(value) => onUpdate({ yCm: value })} />
        </div>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <NumberControl label="Rotation" value={item.rotation} min={-360} max={360} step={5} suffix="°" onChange={(value) => onUpdate({ rotation: value })} />
          <label className="block">
            <span className="block text-[0.625rem] font-medium uppercase tracking-[0.08em] text-muted">Scale</span>
            <span className="mt-1 flex h-9 items-center gap-1">
              <button
                type="button"
                onClick={() => onScale(0.9)}
                aria-label="Make object smaller"
                className="inline-flex h-9 w-9 items-center justify-center rounded-[2px] border border-line bg-surface text-ink hover:bg-sunken"
              >
                <PlannerIcon name="minus" size={14} />
              </button>
              <button
                type="button"
                onClick={() => onScale(1.1)}
                aria-label="Make object larger"
                className="inline-flex h-9 w-9 items-center justify-center rounded-[2px] border border-line bg-surface text-ink hover:bg-sunken"
              >
                <PlannerIcon name="plus" size={14} />
              </button>
              <span className="ml-1 text-[0.6875rem] text-muted">10% steps</span>
            </span>
          </label>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button type="button" onClick={() => onRotate(-15)} className="inline-flex h-9 items-center justify-center gap-1.5 rounded-[2px] border border-line bg-surface px-2 text-[0.75rem] text-ink hover:bg-sunken">
            <PlannerIcon name="rotateLeft" size={14} /> −15°
          </button>
          <button type="button" onClick={() => onRotate(15)} className="inline-flex h-9 items-center justify-center gap-1.5 rounded-[2px] border border-line bg-surface px-2 text-[0.75rem] text-ink hover:bg-sunken">
            +15° <PlannerIcon name="rotateRight" size={14} />
          </button>
          <button type="button" onClick={onCenter} className="inline-flex h-9 items-center justify-center gap-1.5 rounded-[2px] border border-line bg-surface px-2 text-[0.75rem] text-ink hover:bg-sunken">
            <PlannerIcon name="center" size={14} /> Centre
          </button>
          <button type="button" onClick={onSubstrate} className="inline-flex h-9 items-center justify-center gap-1.5 rounded-[2px] border border-line bg-surface px-2 text-[0.75rem] text-ink hover:bg-sunken">
            <PlannerIcon name="down" size={14} /> On substrate
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={onDuplicate} className="inline-flex h-9 items-center gap-1.5 rounded-[2px] border border-line bg-surface px-3 text-[0.75rem] text-ink hover:bg-sunken">
          <PlannerIcon name="copy" size={14} /> Duplicate
        </button>
        <button type="button" onClick={onRemove} className="inline-flex h-9 items-center gap-1.5 rounded-[2px] border border-[color-mix(in_oklab,var(--danger)_35%,transparent)] bg-[color-mix(in_oklab,var(--danger)_7%,transparent)] px-3 text-[0.75rem] text-[var(--danger)] hover:bg-[color-mix(in_oklab,var(--danger)_12%,transparent)]">
          <PlannerIcon name="trash" size={14} /> Remove
        </button>
      </div>

      {itemWarnings.length > 0 ? (
        <div className="rounded-[2px] border border-line bg-surface p-4">
          <p className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-warm">Object notes</p>
          <ul className="mt-2 space-y-2">
            {itemWarnings.map((warning) => (
              <li key={warning.id} className="text-[0.75rem] leading-relaxed text-ink/85">
                <span className={cn("mr-1.5 inline-block h-1.5 w-1.5 rounded-full", warning.severity === "danger" ? "bg-[var(--danger)]" : warning.severity === "warning" ? "bg-[var(--warning)]" : "bg-leaf")} />
                {warning.message}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
