import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { LayerCrossSection } from "@/components/cross-section";

/* ------------------------------ ClocheFrame ----------------------------- */

export function ClocheFrame({
  children,
  label,
  caption,
  className,
  innerClassName,
}: {
  children: ReactNode;
  label?: string;
  caption?: ReactNode;
  className?: string;
  innerClassName?: string;
}) {
  return (
    <figure className={cn("group/cloche relative min-w-0", className)}>
      <div className={cn("relative overflow-hidden border border-line bg-sunken", innerClassName)}>
        {children}
        {label ? (
          <span className="absolute left-2.5 top-2.5 z-20 border border-line bg-glass px-2 py-0.5 font-sans text-[11px] font-medium text-ink">
            {label}
          </span>
        ) : null}
      </div>
      {caption ? (
        <p className="mt-2 font-sans text-[12px] leading-relaxed text-muted">{caption}</p>
      ) : null}
    </figure>
  );
}

/* ----------------------------- SpecimenLabel ---------------------------- */

export function SpecimenLabel({
  items,
  className,
}: {
  items: { label: string; value: ReactNode }[];
  className?: string;
}) {
  return (
    <dl className={cn("divide-y divide-line border-y border-line", className)}>
      {items.map((item) => (
        <div key={item.label} className="flex items-baseline justify-between gap-4 py-2">
          <dt className="font-sans text-[12px] text-muted">{item.label}</dt>
          <dd className="text-right font-sans text-[13px] font-medium leading-snug text-ink">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/* ------------------------------- ParamGauge ----------------------------- */

const GAUGE_TONES: Record<string, string> = {
  light: "bg-data-light",
  humidity: "bg-data-humidity",
  temperature: "bg-data-warm",
  difficulty: "bg-leaf",
  toxicity: "bg-toxic",
};

export function ParamGauge({
  label,
  value,
  level = 2,
  tone = "leaf",
  detail,
  compact,
  className,
}: {
  label: string;
  value: ReactNode;
  level?: number;
  tone?: keyof typeof GAUGE_TONES | "leaf";
  detail?: string;
  compact?: boolean;
  className?: string;
}) {
  const safeLevel = Math.max(0, Math.min(5, Math.round(level)));
  const barTone = tone === "leaf" ? "bg-leaf" : GAUGE_TONES[tone] ?? "bg-leaf";
  return (
    <div className={cn("min-w-0", className)}>
      <span className="block font-sans text-[11px] text-muted">{label}</span>
      <span className={cn("mt-0.5 block font-sans font-medium text-ink", compact ? "text-[12px]" : "text-[13px]")}>
        {value}
      </span>
      <div className="mt-1.5 flex gap-0.5" aria-hidden="true">
        {Array.from({ length: 6 }).map((_, index) => (
          <span
            key={index}
            className={cn("h-[3px] flex-1", index < safeLevel ? barTone : "bg-line")}
          />
        ))}
      </div>
      {detail ? <p className="mt-1 font-sans text-[11px] leading-snug text-muted">{detail}</p> : null}
    </div>
  );
}

/* ------------------------------- StrataSection -------------------------- */

export interface StrataLayer {
  label: string;
  depthCm: number;
  color?: string;
  note?: string;
}

export function StrataSection({
  layers,
  title = "Substrate cross-section",
  caption,
  compact,
  className,
}: {
  layers: StrataLayer[];
  title?: string;
  caption?: ReactNode;
  compact?: boolean;
  className?: string;
}) {
  const clean = layers.filter((layer) => layer.depthCm > 0);
  if (clean.length === 0) return null;

  return (
    <div className={cn(compact ? "" : "bg-surface p-5", className)}>
      <LayerCrossSection
        layers={clean}
        title={title}
        caption={caption}
        compact={compact}
      />
    </div>
  );
}

/* ---------------------------- EcosystemDiagram -------------------------- */

export function EcosystemDiagram({
  title,
  className,
}: {
  title: string;
  enclosure?: string | null;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex h-full w-full flex-col items-center justify-center border border-dashed border-line-strong bg-sunken/60 px-4 py-6 text-center",
        className,
      )}
    >
      <p className="font-sans text-[12px] text-muted">No photograph yet</p>
      <p className="mt-1 font-sans text-[13px] font-medium leading-snug text-ink">{title}</p>
    </div>
  );
}

/* ----------------------------- BotanicalPlate --------------------------- */

export function BotanicalPlate({
  title,
  scientificName,
  className,
  compact,
}: {
  title: string;
  scientificName?: string | null;
  className?: string;
  compact?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex h-full w-full flex-col items-center justify-center border border-dashed border-line-strong bg-sunken/60 px-4 py-6 text-center",
        className,
      )}
    >
      <p className="font-sans text-[12px] text-muted">No verified photograph yet</p>
      <p className={cn("mt-1 font-serif italic leading-snug text-ink", compact ? "text-[13px]" : "text-[15px]")}>
        {scientificName ?? title}
      </p>
    </div>
  );
}

/* --------------------------- RoomPlacement ------------------------------ */

export function RoomPlacementDiagram({
  title,
  roomContext,
  lightConditions,
  className,
  compact,
}: {
  title: string;
  roomContext?: string | null;
  lightConditions?: string | null;
  className?: string;
  compact?: boolean;
}) {
  return (
    <figure className={cn("flex aspect-[4/3] flex-col justify-center border border-dashed border-line-strong bg-sunken/60 p-4", className)}>
      <p className="font-sans text-[12px] text-muted">No room photograph yet</p>
      <figcaption className="mt-1 font-sans text-[13px] font-medium leading-snug text-ink">
        {title}
        {!compact && lightConditions ? (
          <span className="mt-1 block font-serif text-[13px] font-normal text-muted">{lightConditions}</span>
        ) : null}
        {!compact && roomContext ? (
          <span className="mt-1 block font-serif text-[13px] font-normal text-muted">{roomContext}</span>
        ) : null}
      </figcaption>
    </figure>
  );
}

/* -------------------------------- FieldNote ----------------------------- */

export function FieldNote({
  title = "Field note",
  children,
  className,
}: {
  title?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <aside className={cn("border-l-2 border-moss bg-sunken/40 px-5 py-4", className)}>
      <p className="font-sans text-[13px] font-semibold text-ink">{title}</p>
      <div className="mt-1.5 font-serif text-[15px] leading-relaxed text-ink/85">{children}</div>
    </aside>
  );
}

/* --------------------------------- Callout ------------------------------ */

export function Callout({
  tone = "note",
  title,
  children,
}: {
  tone?: "note" | "warn" | "danger";
  title?: string;
  children: ReactNode;
}) {
  const tones = {
    note: "border-line bg-surface",
    warn: "border-warning/40 bg-warning/8",
    danger: "border-danger/40 bg-danger/8",
  } as const;
  return (
    <aside className={cn("border-l-2 px-5 py-4 font-serif text-[15px] leading-relaxed", tones[tone])}>
      {title ? <p className="mb-1 font-sans text-[13px] font-semibold text-ink">{title}</p> : null}
      <div className="text-ink/85">{children}</div>
    </aside>
  );
}

/* ---------------------------------- Chip -------------------------------- */

export function Chip({
  children,
  href,
  active,
  onClick,
  count,
  className,
  ariaLabel,
}: {
  children: ReactNode;
  href?: string;
  active?: boolean;
  onClick?: () => void;
  count?: number;
  className?: string;
  ariaLabel?: string;
}) {
  const classes = cn(
    "inline-flex items-center gap-2 rounded-[2px] border px-2.5 py-1 font-sans text-[12px] transition-colors",
    active
      ? "border-moss bg-moss text-white"
      : "border-line-strong bg-surface text-ink hover:border-ink hover:bg-sunken",
    className,
  );
  const content = (
    <>
      <span>{children}</span>
      {count != null ? <span className={cn("text-[0.625rem]", active ? "text-white" : "text-muted")}>{count}</span> : null}
    </>
  );
  if (href) {
    return (
      <Link href={href} className={classes} aria-label={ariaLabel}>
        {content}
      </Link>
    );
  }
  return (
    <button type="button" onClick={onClick} className={classes} aria-label={ariaLabel} aria-pressed={active}>
      {content}
    </button>
  );
}

/* -------------------------------- LabBench ------------------------------ */

export function LabBench({
  children,
  className,
  ...props
}: ComponentProps<"div"> & { children: ReactNode }) {
  return (
    <div className={cn("measure-grid border border-line bg-surface", className)} {...props}>
      {children}
    </div>
  );
}
