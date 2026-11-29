"use client";

import { useMemo, useState } from "react";
import { calculateVolume, drainageEstimate } from "@/features/tools/lib/volume";
import { NumberInput } from "@/components/tools/tool-ui";

export function MiniVolume() {
  const [width, setWidth] = useState("30");
  const [length, setLength] = useState("30");
  const [height, setHeight] = useState("30");

  const result = useMemo(() => {
    const input = {
      shape: "rectangular" as const,
      width: Number(width),
      length: Number(length),
      height: Number(height),
      unit: "cm" as const,
      fillHeight: null,
      usablePercent: 100,
    };
    if (![input.width, input.length, input.height].every((value) => Number.isFinite(value) && value > 0)) {
      return null;
    }
    const volume = calculateVolume(input);
    return { ...volume, drainage: drainageEstimate(volume.usableLiters) };
  }, [width, length, height]);

  return (
    <div className="grid gap-5 sm:grid-cols-[1fr_1fr]">
      <div className="space-y-3">
        <div className="grid grid-cols-3 gap-2">
          <label className="block">
            <span className="font-mono text-[0.5625rem] uppercase tracking-[0.12em] text-muted">W (cm)</span>
            <NumberInput id="mini-width" value={width} onChange={setWidth} min={1} max={500} />
          </label>
          <label className="block">
            <span className="font-mono text-[0.5625rem] uppercase tracking-[0.12em] text-muted">L (cm)</span>
            <NumberInput id="mini-length" value={length} onChange={setLength} min={1} max={500} />
          </label>
          <label className="block">
            <span className="font-mono text-[0.5625rem] uppercase tracking-[0.12em] text-muted">H (cm)</span>
            <NumberInput id="mini-height" value={height} onChange={setHeight} min={1} max={500} />
          </label>
        </div>
        <p className="text-[0.6875rem] leading-relaxed text-muted">
          Internal dimensions. The result is gross volume; usable volume depends on drainage and planting depth.
        </p>
      </div>
      <div className="border border-line bg-surface p-4" aria-live="polite">
        <p className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-muted">Gross volume</p>
        <p className="mt-1 font-display text-4xl text-ink">
          {result ? result.grossLiters.toFixed(1) : "—"}
          <span className="ml-1 font-sans text-sm text-muted">L</span>
        </p>
        <dl className="mt-3 grid grid-cols-2 gap-3 border-t border-line pt-3 font-mono text-[0.625rem]">
          <div>
            <dt className="text-muted">Usable</dt>
            <dd className="text-ink">{result ? `${result.usableLiters.toFixed(1)} L` : "—"}</dd>
          </div>
          <div>
            <dt className="text-muted">Drainage est.</dt>
            <dd className="text-ink">
              {result ? `${result.drainage.minLiters.toFixed(1)}–${result.drainage.maxLiters.toFixed(1)} L` : "—"}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
