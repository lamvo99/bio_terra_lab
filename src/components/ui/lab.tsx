import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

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
    <figure className={cn("group/cloche relative", className)}>
      <div
        className={cn(
          "relative overflow-hidden rounded-t-[999px] rounded-b-lg border border-line bg-sunken",
          innerClassName,
        )}
      >
        <div className="pointer-events-none absolute inset-0 z-10 rounded-t-[999px] rounded-b-lg ring-1 ring-inset ring-white/25" />
        <div className="glass-highlight pointer-events-none absolute inset-0 z-10" />
        {children}
        {label ? (
          <span className="absolute bottom-3 left-3 z-20 bg-surface/92 px-2.5 py-1 font-mono text-[0.5625rem] uppercase tracking-[0.16em] text-ink backdrop-blur-sm">
            {label}
          </span>
        ) : null}
      </div>
      {caption ? (
        <p className="mt-2 font-mono text-[0.625rem] leading-relaxed text-muted">{caption}</p>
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
          <dt className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-muted">{item.label}</dt>
          <dd className="text-right text-[0.75rem] leading-snug text-ink">{item.value}</dd>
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
      <span className="block truncate font-mono text-[0.5625rem] uppercase tracking-[0.12em] text-muted">{label}</span>
      <span className={cn("mt-0.5 block truncate font-mono text-ink", compact ? "text-[0.625rem]" : "text-[0.75rem]")}>
        {value}
      </span>
      <div className="mt-1.5 flex gap-0.5" aria-hidden="true">
        {Array.from({ length: 6 }).map((_, index) => (
          <span
            key={index}
            className={cn(
              "h-1 flex-1 rounded-[1px]",
              index < safeLevel ? barTone : "bg-line",
            )}
          />
        ))}
      </div>
      {detail ? <p className="mt-1 text-[0.625rem] leading-snug text-muted">{detail}</p> : null}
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

const STRATA_COLORS = ["var(--leaf)", "var(--warm)", "var(--data-cool)", "var(--data-light)", "var(--chlorophyll)"];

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
  const total = clean.reduce((sum, layer) => sum + layer.depthCm, 0) || 1;
  if (clean.length === 0) return null;

  return (
    <figure className={cn("overflow-hidden border border-line bg-surface", className)}>
      <div className={cn("relative w-full", compact ? "h-28" : "h-56")}>
        <svg
          viewBox={`0 0 100 ${total}`}
          preserveAspectRatio="none"
          className="h-full w-full"
          role="img"
          aria-label={`${title}: ${clean.map((layer) => `${layer.label}, ${layer.depthCm} centimetres`).join("; ")}`}
        >
          {clean.map((layer, index) => {
            const offset = clean.slice(0, index).reduce((sum, item) => sum + item.depthCm, 0);
            return (
              <g key={`${layer.label}-${index}`}>
                <rect
                  x="0"
                  y={offset}
                  width="100"
                  height={layer.depthCm}
                  fill={layer.color ?? STRATA_COLORS[index % STRATA_COLORS.length]}
                />
                <line x1="0" x2="100" y1={offset} y2={offset} stroke="var(--line)" strokeWidth="0.2" />
                {!compact ? (
                  <text
                    x="2.2"
                    y={offset + Math.min(layer.depthCm / 2 + 1.1, layer.depthCm - 0.8)}
                    fill="var(--ink)"
                    fontSize="2.1"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {layer.label} · {layer.depthCm} cm
                  </text>
                ) : null}
              </g>
            );
          })}
        </svg>
        <span className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-ink/10" />
      </div>
      <figcaption className="border-t border-line px-3 py-2">
        <span className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-muted">{title}</span>
        {caption ? <span className="mt-1 block text-[0.6875rem] leading-relaxed text-muted">{caption}</span> : null}
      </figcaption>
      <ul className={cn("grid border-t border-line", compact ? "grid-cols-1" : "grid-cols-2")}>
        {clean.map((layer, index) => (
          <li
            key={`${layer.label}-legend-${index}`}
            className="flex items-center justify-between gap-2 border-b border-line px-3 py-1.5 font-mono text-[0.5625rem] uppercase tracking-[0.08em] text-muted last:border-b-0"
          >
            <span className="flex min-w-0 items-center gap-2">
              <span
                aria-hidden="true"
                className="h-2 w-2 shrink-0"
                style={{ backgroundColor: layer.color ?? STRATA_COLORS[index % STRATA_COLORS.length] }}
              />
              <span className="truncate">{layer.label}</span>
            </span>
            <span className="shrink-0 text-ink">{layer.depthCm} cm</span>
          </li>
        ))}
      </ul>
    </figure>
  );
}

/* ---------------------------- EcosystemDiagram -------------------------- */

export function EcosystemDiagram({
  title,
  enclosure,
  className,
}: {
  title: string;
  enclosure?: string | null;
  className?: string;
}) {
  const open = enclosure === "open";
  const semi = enclosure === "semi-open";
  return (
    <div className={cn("relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-sunken px-4", className)}>
      <span aria-hidden="true" className="absolute inset-3 border border-line" />
      <svg viewBox="0 0 100 120" className="relative h-40" aria-hidden="true">
        <path d="M25 110 V52 C25 24 38 8 50 8 C62 8 75 24 75 52 V110 Z" fill="var(--surface)" stroke="var(--ink)" strokeWidth="0.9" opacity="0.9" />
        <path d="M28 110 V54 C28 28 40 13 50 13 C60 13 72 28 72 54 V110" fill="none" stroke="var(--line)" strokeWidth="0.5" />
        <rect x="28" y="92" width="44" height="8" fill="var(--data-cool)" opacity="0.65" />
        <rect x="28" y="84" width="44" height="8" fill="var(--warm)" opacity="0.7" />
        <rect x="28" y="78" width="44" height="6" fill="var(--leaf)" opacity="0.55" />
        <g fill="var(--leaf)" opacity="0.85">
          <path d="M40 80 q-8 -18 2 -30 q8 12 2 30Z" />
          <path d="M54 80 q-4 -22 8 -34 q4 18 -2 34Z" opacity="0.75" />
          <path d="M34 82 q-8 -10 -4 -20 q8 4 8 20Z" opacity="0.6" />
        </g>
        {open ? (
          <g stroke="var(--growlight)" strokeWidth="0.7" opacity="0.8">
            <path d="M36 10 v-6" />
            <path d="M64 10 v-6" />
            <path d="M50 8 v-8" />
          </g>
        ) : semi ? (
          <g stroke="var(--growlight)" strokeWidth="0.7" opacity="0.65">
            <path d="M38 12 l-4 -5" />
            <path d="M62 12 l4 -5" />
          </g>
        ) : (
          <g fill="var(--data-humidity)" opacity="0.8">
            <circle cx="38" cy="22" r="1.1" />
            <circle cx="46" cy="17" r="0.9" />
            <circle cx="58" cy="24" r="1" />
            <circle cx="64" cy="18" r="0.8" />
          </g>
        )}
        <line x1="20" y1="110" x2="80" y2="110" stroke="var(--ink)" strokeWidth="0.8" />
      </svg>
      <p className="relative mt-2 text-center font-display text-[0.95rem] leading-tight text-ink">{title}</p>
      <p className="relative mt-1 font-mono text-[0.5rem] uppercase tracking-[0.16em] text-muted">
        {enclosure ? `${enclosure} climate diagram` : "Climate diagram"}
      </p>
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
  const seed = hashString(`${title}${scientificName ?? ""}`);
  const leaves = 5 + (seed % 4);
  return (
    <div className={cn("relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-sunken px-4", className)}>
      <span aria-hidden="true" className="absolute inset-3 border border-line/80" />
      <svg viewBox="0 0 100 120" className={cn("relative", compact ? "h-24" : "h-52")} aria-hidden="true">
        <path d="M50 112 C48 88 51 40 50 12" stroke="var(--ink)" strokeWidth="1.1" fill="none" opacity="0.65" />
        {Array.from({ length: leaves }).map((_, index) => {
          const y = 100 - index * (70 / leaves);
          const side = index % 2 === 0 ? 1 : -1;
          const spread = 16 + ((seed + index * 7) % 12);
          return (
            <g key={index} opacity={0.7}>
              <path
                d={`M50 ${y} C${50 + side * spread * 0.45} ${y - 7}, ${50 + side * spread} ${y - 3}, ${50 + side * spread} ${y + 4} C${50 + side * spread * 0.55} ${y + 6}, ${50 + side * 0.35} ${y + 4}, 50 ${y}Z`}
                fill="var(--leaf)"
                opacity="0.35"
                stroke="var(--leaf)"
                strokeWidth="0.55"
              />
              <path d={`M50 ${y} L${50 + side * spread * 0.88} ${y + 2}`} stroke="var(--ink)" strokeWidth="0.3" opacity="0.5" />
            </g>
          );
        })}
      </svg>
      <div className="relative mt-2 text-center">
        <p className="font-display text-[0.95rem] italic leading-tight text-ink">{scientificName ?? title}</p>
        <p className="mt-1 font-mono text-[0.5rem] uppercase tracking-[0.16em] text-muted">Botanical plate · not a photograph</p>
      </div>
    </div>
  );
}

/* --------------------------- RoomPlacement ------------------------------ */

function hashString(value: string): number {
  let hash = 0;
  for (let index = 0; index < value.length; index += 1) hash = (hash * 31 + value.charCodeAt(index)) % 997;
  return hash;
}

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
  const seed = hashString(`${title}${roomContext ?? ""}${lightConditions ?? ""}`);
  const windowSide = seed % 2 === 0 ? "top" : "left";
  const furniture = seed % 3 === 0 ? "shelf" : "table";
  const plantCount = 2 + (seed % 2);
  const lightLabel = lightConditions?.split(".")[0]?.slice(0, 42) ?? "Room light";
  const windowX = windowSide === "top" ? 22 : 4;
  const windowY = windowSide === "top" ? 4 : 18;
  const windowW = windowSide === "top" ? 56 : 5;
  const windowH = windowSide === "top" ? 5 : 44;

  return (
    <figure className={cn("overflow-hidden border border-line bg-sunken", className)}>
      <svg
        viewBox="0 0 100 72"
        role="img"
        aria-label={`Room placement diagram for ${title}. ${lightLabel}. ${furniture === "shelf" ? "Shelf" : "Table"} position.`}
        className={cn("w-full", compact ? "h-32" : "h-64")}
      >
        <rect x="1" y="1" width="98" height="70" fill="var(--surface)" stroke="var(--line)" strokeWidth="0.6" />
        <g opacity="0.55" stroke="var(--line)" strokeWidth="0.35">
          {Array.from({ length: 9 }).map((_, index) => (
            <line key={`v-${index}`} x1={12 + index * 10} y1="1" x2={12 + index * 10} y2="71" />
          ))}
          {Array.from({ length: 6 }).map((_, index) => (
            <line key={`h-${index}`} x1="1" y1={12 + index * 10} x2="99" y2={12 + index * 10} />
          ))}
        </g>
        <rect x={windowX} y={windowY} width={windowW} height={windowH} fill="var(--data-light)" opacity="0.55" />
        <rect x={windowX} y={windowY} width={windowW} height={windowH} fill="none" stroke="var(--warm)" strokeWidth="0.8" />
        <g stroke="var(--data-light)" strokeWidth="0.5" opacity="0.5">
          <line x1={windowSide === "top" ? 30 : 10} y1={windowSide === "top" ? 12 : 28} x2={windowSide === "top" ? 52 : 31} y2={windowSide === "top" ? 30 : 49} />
          <line x1={windowSide === "top" ? 42 : 10} y1={windowSide === "top" ? 12 : 40} x2={windowSide === "top" ? 65 : 31} y2={windowSide === "top" ? 31 : 61} />
          <line x1={windowSide === "top" ? 55 : 10} y1={windowSide === "top" ? 12 : 51} x2={windowSide === "top" ? 78 : 31} y2={windowSide === "top" ? 30 : 66} />
        </g>
        <rect
          x={furniture === "table" ? 46 : 62}
          y={furniture === "table" ? 38 : 18}
          width={furniture === "table" ? 38 : 20}
          height={furniture === "table" ? 18 : 34}
          fill="var(--warm)"
          opacity="0.28"
          stroke="var(--warm)"
          strokeWidth="0.6"
        />
        {Array.from({ length: plantCount }).map((_, index) => {
          const cx = furniture === "table" ? 55 + index * 10 : 72;
          const cy = furniture === "table" ? 47 : 26 + index * 10;
          return (
            <g key={`plant-${index}`}>
              <ellipse cx={cx} cy={cy + 4.2} rx="4.5" ry="1.4" fill="var(--ink)" opacity="0.16" />
              <path
                d={`M${cx - 4} ${cy + 4} Q${cx - 4.4} ${cy - 1} ${cx} ${cy - 3} Q${cx + 4.4} ${cy - 1} ${cx + 4} ${cy + 4} Z`}
                fill="var(--leaf)"
                opacity="0.85"
              />
              <path d={`M${cx} ${cy - 2} q-3 -4 -5 -5 m5 5 q3 -4 5 -5 m-5 5 v-6`} stroke="var(--chlorophyll)" strokeWidth="0.55" fill="none" />
            </g>
          );
        })}
        <g fontFamily="IBM Plex Mono, monospace" fontSize="2.2" fill="var(--muted)">
          <text x="3" y="69">N</text>
          <text x="7" y="69">↑</text>
          <text x={windowSide === "top" ? 24 : 11} y={windowSide === "top" ? 16 : 21}>
            window
          </text>
          {!compact ? (
            <text x={furniture === "table" ? 47 : 63} y={furniture === "table" ? 36 : 16}>
              {furniture}
            </text>
          ) : null}
        </g>
      </svg>
      {!compact && roomContext ? (
        <figcaption className="border-t border-line px-3 py-2 text-[0.6875rem] leading-relaxed text-muted">
          {roomContext}
        </figcaption>
      ) : null}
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
    <aside className={cn("border border-line bg-sunken px-5 py-4", className)}>
      <p className="font-mono text-[0.5625rem] uppercase tracking-[0.18em] text-warm">{title}</p>
      <div className="mt-2 text-[0.875rem] leading-relaxed text-ink/85">{children}</div>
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
    note: "border-line bg-sunken",
    warn: "border-warning/35 bg-warning/10",
    danger: "border-danger/35 bg-danger/10",
  } as const;
  return (
    <aside className={cn("border px-5 py-4 text-[0.875rem] leading-relaxed", tones[tone])}>
      {title ? <p className="mb-1 font-mono text-[0.625rem] uppercase tracking-[0.14em] text-ink">{title}</p> : null}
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
    "inline-flex items-center gap-2 border px-3 py-1.5 font-mono text-[0.6875rem] uppercase tracking-[0.08em] transition-colors",
    active
      ? "border-brand bg-brand text-inverse"
      : "border-line bg-surface text-ink hover:border-leaf/45 hover:bg-sunken",
    className,
  );
  const content = (
    <>
      <span>{children}</span>
      {count != null ? <span className={cn("text-[0.625rem]", active ? "text-inverse/65" : "text-muted")}>{count}</span> : null}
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
