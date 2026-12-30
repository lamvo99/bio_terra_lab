"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  calculateVolume,
  drainageEstimate,
  validateVolumeInput,
} from "@/features/tools/lib/volume";

const DEFAULTS = { width: "30", length: "30", height: "30" };
const DRAW = { left: 74, top: 36, width: 372, height: 268 };
const AIR_RATIO = 0.16;
const SVG_WIDTH = 520;
const SVG_HEIGHT = 348;

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function litres(value: number) {
  return value.toLocaleString("en-GB", { maximumFractionDigits: 2 });
}

export function VolumeCrossSection() {
  const [dims, setDims] = useState(DEFAULTS);

  const model = useMemo(() => {
    const width = Number(dims.width);
    const length = Number(dims.length);
    const height = Number(dims.height);
    const input = {
      shape: "rectangular" as const,
      width,
      length,
      height,
      unit: "cm" as const,
      fillHeight: null,
      usablePercent: 100,
    };
    const validation = validateVolumeInput(input);
    if (!validation.ok) {
      return { ok: false as const, error: Object.values(validation.errors)[0] ?? "Enter valid dimensions." };
    }
    if (width > 500 || length > 500 || height > 500) {
      return { ok: false as const, error: "Use dimensions up to 500 cm for this planning sketch." };
    }
    const volume = calculateVolume(input);
    const drainage = drainageEstimate(volume.usableLiters);
    const baseArea = width * length;
    const drainMinCm = (drainage.minLiters * 1000) / baseArea;
    const drainMaxCm = (drainage.maxLiters * 1000) / baseArea;
    return {
      ok: true as const,
      width,
      length,
      height,
      volume,
      drainage,
      drainMinCm,
      drainMaxCm,
    };
  }, [dims]);

  const set = (key: keyof typeof DEFAULTS, value: string) =>
    setDims((current) => ({ ...current, [key]: value }));

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)] lg:gap-14">
      <div>
        <h1 className="max-w-[11ch] font-sans text-[2.65rem] font-semibold leading-[0.98] tracking-[-0.035em] text-ink sm:text-[3.4rem] lg:text-[4rem]">
          Build a terrarium that lasts.
        </h1>
        <p className="mt-5 max-w-[46ch] font-serif text-[1.0625rem] leading-relaxed text-ink/85">
          A working field guide to terrariums, paludariums and indoor green worlds. Start with the climate, measure
          the container, then choose plants that can live together.
        </p>

        <h2 className="mt-9 font-sans text-[15px] font-semibold text-ink">Measure before you build.</h2>
        <p className="mt-1 max-w-[44ch] font-serif text-[15px] leading-relaxed text-muted">
          Enter the internal width, length and height. The cross-section and drainage figure update as you type.
        </p>

        <div className="mt-5 grid grid-cols-3 gap-3">
          {(
            [
              ["width", "Width"],
              ["length", "Length"],
              ["height", "Height"],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="block">
              <span className="block font-sans text-[12px] font-medium text-muted">{label}</span>
              <span className="relative mt-1.5 block">
                <input
                  type="number"
                  inputMode="decimal"
                  min={1}
                  max={500}
                  step={1}
                  value={dims[key]}
                  onChange={(event) => set(key, event.target.value)}
                  aria-invalid={!model.ok ? true : undefined}
                  className="h-11 w-full border border-line-strong bg-surface px-2.5 pr-9 font-sans text-[16px] tabular-nums text-ink outline-none transition-colors focus:border-moss md:text-[15px]"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 right-2.5 flex items-center font-sans text-[12px] text-muted"
                >
                  cm
                </span>
              </span>
            </label>
          ))}
        </div>

        {model.ok ? (
          <div className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-line pt-4 sm:grid-cols-3" aria-live="polite">
            <div>
              <p className="font-sans text-[12px] text-muted">Gross volume</p>
              <p className="mt-1 font-sans text-[1.75rem] font-semibold leading-none tabular-nums text-ink">
                {litres(model.volume.grossLiters)}
                <span className="ml-1 font-sans text-[13px] font-normal text-muted">L</span>
              </p>
            </div>
            <div>
              <p className="font-sans text-[12px] text-muted">Usable volume</p>
              <p className="mt-1 font-sans text-[1.75rem] font-semibold leading-none tabular-nums text-ink">
                {litres(model.volume.usableLiters)}
                <span className="ml-1 font-sans text-[13px] font-normal text-muted">L</span>
              </p>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <p className="font-sans text-[12px] text-muted">Drainage estimate</p>
              <p className="mt-1 font-sans text-[1.75rem] font-semibold leading-none tabular-nums text-ink">
                {litres(model.drainage.minLiters)}–{litres(model.drainage.maxLiters)}
                <span className="ml-1 font-sans text-[13px] font-normal text-muted">L</span>
              </p>
            </div>
          </div>
        ) : (
          <p className="mt-5 border-t border-line pt-4 font-sans text-sm text-[var(--danger)]" role="alert">
            {model.error}
          </p>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
          <Link
            href="/tools/terrarium-size-calculator"
            prefetch={false}
            className="border-b border-moss pb-0.5 font-sans text-[13px] font-medium text-ink transition-colors hover:text-leaf"
          >
            Open the full size calculator
          </Link>
          {model.ok ? (
            <Link
              href={`/tools/substrate-calculator?volume=${encodeURIComponent(model.volume.usableLiters.toFixed(2))}`}
              prefetch={false}
              className="border-b border-line-strong pb-0.5 font-sans text-[13px] text-ink transition-colors hover:border-moss"
            >
              Carry {litres(model.volume.usableLiters)} L into the substrate calculator
            </Link>
          ) : null}
        </div>
      </div>

      <div className="min-w-0 border-t border-line pt-5 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
        {model.ok ? (
          <>
            <figure className="min-w-0">
              <svg
                viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
                className="h-auto w-full"
                role="img"
                aria-label={`Planning cross-section for a ${model.width} by ${model.length} by ${model.height} centimetre container. Drainage density estimate ${litres(model.drainage.minLiters)} to ${litres(model.drainage.maxLiters)} litres.`}
              >
                <defs>
                  <pattern id="drainage-grains" width="14" height="12" patternUnits="userSpaceOnUse">
                    <circle cx="3" cy="3" r="1.8" fill="none" stroke="var(--line-strong)" strokeWidth="0.8" />
                    <circle cx="10" cy="8" r="2.2" fill="none" stroke="var(--line-strong)" strokeWidth="0.8" />
                    <circle cx="4" cy="10" r="1.1" fill="var(--line-strong)" />
                  </pattern>
                </defs>
                {(() => {
                  const scale = Math.min(DRAW.width / model.width, DRAW.height / model.height);
                  const w = model.width * scale;
                  const h = model.height * scale;
                  const x = DRAW.left + (DRAW.width - w) / 2;
                  const y = DRAW.top + (DRAW.height - h) / 2;
                  const drainMaxH = clamp(model.drainMaxCm * scale, 0, h);
                  const drainMinH = clamp(model.drainMinCm * scale, 0, drainMaxH);
                  const airH = h * AIR_RATIO;
                  const substrateTop = y + airH;
                  const drainageTop = y + h - drainMaxH;
                  const substrateHeight = Math.max(0, drainageTop - substrateTop);
                  return (
                    <>
                      <line
                        x1={DRAW.left}
                        y1={y + h + 22}
                        x2={DRAW.left + DRAW.width}
                        y2={y + h + 22}
                        stroke="var(--line)"
                        strokeWidth="1"
                      />
                      <line x1={x} y1={y + h + 16} x2={x} y2={y + h + 28} stroke="var(--ink-muted)" strokeWidth="1" />
                      <line
                        x1={x + w}
                        y1={y + h + 16}
                        x2={x + w}
                        y2={y + h + 28}
                        stroke="var(--ink-muted)"
                        strokeWidth="1"
                      />
                      <line
                        x1={x + w + 22}
                        y1={DRAW.top}
                        x2={x + w + 22}
                        y2={DRAW.top + DRAW.height}
                        stroke="var(--line)"
                        strokeWidth="1"
                      />
                      <line
                        x1={x + w + 16}
                        y1={y}
                        x2={x + w + 28}
                        y2={y}
                        stroke="var(--ink-muted)"
                        strokeWidth="1"
                      />
                      <line
                        x1={x + w + 16}
                        y1={y + h}
                        x2={x + w + 28}
                        y2={y + h}
                        stroke="var(--ink-muted)"
                        strokeWidth="1"
                      />
                      <rect
                        x={x}
                        y={y}
                        width={w}
                        height={h}
                        fill="var(--surface)"
                        stroke="var(--ink)"
                        strokeWidth="1.5"
                      />
                      <rect
                        x={x}
                        y={substrateTop}
                        width={w}
                        height={substrateHeight}
                        fill="var(--soil)"
                      />
                      <rect
                        x={x}
                        y={drainageTop}
                        width={w}
                        height={drainMaxH}
                        fill="var(--sunken)"
                      />
                      <rect
                        x={x}
                        y={drainageTop}
                        width={w}
                        height={drainMaxH}
                        fill="url(#drainage-grains)"
                      />
                      <rect
                        x={x}
                        y={y + h - drainMinH}
                        width={w}
                        height={drainMinH}
                        fill="var(--line)"
                        opacity="0.35"
                      />
                      <line
                        x1={x}
                        y1={y + h - drainMinH}
                        x2={x + w}
                        y2={y + h - drainMinH}
                        stroke="var(--line-strong)"
                        strokeWidth="1"
                        strokeDasharray="4 4"
                      />
                      <line
                        x1={x}
                        y1={substrateTop}
                        x2={x + w}
                        y2={substrateTop}
                        stroke="var(--ink-muted)"
                        strokeWidth="1"
                        strokeDasharray="4 4"
                      />
                      <line
                        x1={x}
                        y1={drainageTop}
                        x2={x + w}
                        y2={drainageTop}
                        stroke="var(--surface)"
                        strokeWidth="1.2"
                      />
                    </>
                  );
                })()}
              </svg>
              <figcaption className="mt-2 flex flex-wrap items-center gap-x-6 gap-y-1 font-sans text-[12px] tabular-nums text-muted">
                <span>
                  W {dims.width || "—"} cm
                </span>
                <span>
                  L {dims.length || "—"} cm
                </span>
                <span>
                  H {dims.height || "—"} cm
                </span>
              </figcaption>
            </figure>

            <ul className="mt-5 divide-y divide-line border-y border-line">
              <li className="flex items-start gap-3 py-3">
                <span
                  aria-hidden="true"
                  className="mt-1 h-3 w-3 shrink-0 border border-line-strong bg-surface"
                />
                <div className="min-w-0">
                  <p className="font-sans text-[13px] font-semibold text-ink">Air space</p>
                  <p className="font-serif text-[14px] leading-snug text-muted">
                    Headroom for growth and airflow. The band is schematic, not a fixed rule.
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3 py-3">
                <span aria-hidden="true" className="mt-1 h-3 w-3 shrink-0 border border-line-strong bg-soil" />
                <div className="min-w-0">
                  <p className="font-sans text-[13px] font-semibold text-ink">Substrate and planting</p>
                  <p className="font-serif text-[14px] leading-snug text-muted">
                    Fills the rest of the container; set an exact fill depth in the full calculator.
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3 py-3">
                <span
                  aria-hidden="true"
                  className="mt-1 h-3 w-3 shrink-0 border border-line-strong bg-[var(--sunken)]"
                />
                <div className="min-w-0">
                  <p className="font-sans text-[13px] font-semibold text-ink">
                    Drainage layer{" "}
                    <span className="font-normal tabular-nums text-muted">
                      {litres(model.drainage.minLiters)}–{litres(model.drainage.maxLiters)} L,{" "}
                      {model.drainMinCm.toFixed(1)}–{model.drainMaxCm.toFixed(1)} cm
                    </span>
                  </p>
                  <p className="font-serif text-[14px] leading-snug text-muted">
                    12–20% of usable volume, calculated with the same drainage estimate as the size calculator.
                    Coarse pumice or lava rock.
                  </p>
                </div>
              </li>
            </ul>
          </>
        ) : (
          <div className="flex min-h-[22rem] items-center justify-center border border-dashed border-line-strong bg-sunken/50 p-8 text-center">
            <p className="max-w-[32ch] font-serif text-[15px] leading-relaxed text-muted">
              Enter positive width, length and height values to draw the cross-section.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
