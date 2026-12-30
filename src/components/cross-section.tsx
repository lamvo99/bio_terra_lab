import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface CrossSectionLayer {
  label: string;
  depthCm: number;
  color?: string;
  note?: string | null;
}

/**
 * Technical cross-section with real layer proportions.
 * The drawing itself is aria-hidden; the paired legend carries the readable
 * layer names, depths and notes so text is never stretched inside an SVG.
 */
export function LayerCrossSection({
  layers,
  title = "Layer cross-section",
  caption,
  airSpaceCm,
  compact = false,
  className,
}: {
  layers: CrossSectionLayer[];
  title?: string;
  caption?: ReactNode;
  airSpaceCm?: number;
  compact?: boolean;
  className?: string;
}) {
  const clean = layers.filter((layer) => Number.isFinite(layer.depthCm) && layer.depthCm > 0);
  const air = airSpaceCm && airSpaceCm > 0 ? airSpaceCm : 0;
  const total = clean.reduce((sum, layer) => sum + layer.depthCm, 0) + air;
  if (total <= 0) return null;

  const displayLayers = [...clean].reverse();

  return (
    <figure className={cn("min-w-0", className)}>
      <div className={cn("grid gap-5", compact ? "sm:grid-cols-[minmax(6rem,9rem)_minmax(0,1fr)]" : "sm:grid-cols-[minmax(10rem,16rem)_minmax(0,1fr)] sm:items-start")}>
        <div
          aria-hidden="true"
          className={cn(
            "flex w-full flex-col self-start border-[1.5px] border-ink bg-surface",
            compact ? "h-36 max-w-[9rem]" : "h-64 max-w-[16rem]",
          )}
        >
          {air > 0 ? (
            <div
              className="border-b border-dashed border-line-strong"
              style={{ height: `${(air / total) * 100}%` }}
            />
          ) : null}
          {displayLayers.map((layer, index) => (
            <div
              key={`${layer.label}-${index}`}
              className="min-h-[2px] border-b border-surface/70 last:border-b-0"
              style={{
                height: `${(layer.depthCm / total) * 100}%`,
                backgroundColor: layer.color ?? "var(--line)",
              }}
            />
          ))}
        </div>

        <div className="min-w-0">
          {!compact ? (
            <p className="font-sans text-[13px] font-semibold text-ink">{title}</p>
          ) : null}
          <ul className={cn("space-y-2.5", !compact && "mt-3")}>
            {air > 0 ? (
              <li className="flex items-start gap-2.5">
                <span
                  aria-hidden="true"
                  className="mt-1 h-3 w-3 shrink-0 border border-line-strong bg-surface"
                />
                <div className="min-w-0">
                  <p className="font-sans text-[13px] font-semibold text-ink">Air space</p>
                  <p className="font-serif text-[13px] leading-snug text-muted">
                    Headroom for growth and airflow.
                  </p>
                </div>
              </li>
            ) : null}
            {displayLayers.map((layer, index) => (
              <li key={`${layer.label}-legend-${index}`} className="flex items-start gap-2.5">
                <span
                  aria-hidden="true"
                  className="mt-1 h-3 w-3 shrink-0 border border-ink/20"
                  style={{ backgroundColor: layer.color ?? "var(--line)" }}
                />
                <div className="min-w-0">
                  <p className="font-sans text-[13px] font-semibold text-ink">
                    {layer.label}{" "}
                    <span className="font-normal tabular-nums text-muted">{layer.depthCm} cm</span>
                  </p>
                  {layer.note ? (
                    <p className="font-serif text-[13px] leading-snug text-muted">{layer.note}</p>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <figcaption className="mt-4 border-t border-line pt-3 font-sans text-[12px] leading-relaxed text-muted">
        {caption ?? `${title}. Depths are shown in proportion to the container.`}
      </figcaption>
    </figure>
  );
}
