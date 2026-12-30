import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { effectiveEditorialConfidence, type EffectiveConfidence } from "@/lib/content/labels";

type ButtonVariant = "primary" | "secondary" | "ghost" | "inverse" | "inverse-outline" | "danger";
type ButtonSize = "sm" | "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 rounded-[2px] font-sans font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-55";

const variants: Record<ButtonVariant, string> = {
  primary: "border border-moss bg-moss text-white hover:border-[var(--moss-deep)] hover:bg-[var(--moss-deep)]",
  secondary: "border border-line-strong bg-transparent text-ink hover:border-ink hover:bg-sunken",
  ghost: "text-ink hover:bg-sunken",
  inverse: "border border-inverse bg-inverse text-[#16201d] hover:bg-water",
  "inverse-outline": "border border-white/60 bg-transparent text-inverse hover:border-white hover:bg-white/10",
  danger: "border border-danger/40 bg-danger/10 text-danger hover:bg-danger/15",
};

const sizes: Record<ButtonSize, string> = {
  sm: "h-9 px-3.5 text-[13px]",
  md: "h-10 px-4 text-sm",
  lg: "h-11 px-5 text-[15px]",
};

export function buttonClass(variant: ButtonVariant = "primary", size: ButtonSize = "md", className?: string) {
  return cn(base, variants[variant], sizes[size], className);
}

export function Button({
  variant = "primary",
  size = "md",
  className,
  ...props
}: ComponentProps<"button"> & { variant?: ButtonVariant; size?: ButtonSize }) {
  return <button className={buttonClass(variant, size, className)} {...props} />;
}

export function ButtonLink({
  variant = "primary",
  size = "md",
  className,
  ...props
}: ComponentProps<typeof Link> & { variant?: ButtonVariant; size?: ButtonSize }) {
  return <Link className={buttonClass(variant, size, className)} {...props} />;
}

type BadgeTone = "neutral" | "forest" | "moss" | "earth" | "warning" | "danger";

const badgeTones: Record<BadgeTone, string> = {
  neutral: "bg-surface text-muted border-line",
  forest: "bg-moss/10 text-ink border-moss/30",
  moss: "bg-moss/10 text-ink border-moss/25",
  earth: "bg-warm/10 text-warm border-warm/25",
  warning: "bg-warning/10 text-warning border-warning/30",
  danger: "bg-danger/10 text-danger border-danger/30",
};

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: ReactNode;
  tone?: BadgeTone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-[2px] border px-2 py-0.5 font-sans text-[12px] font-medium",
        badgeTones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

const CONFIDENCE: Record<string, { label: string; tone: BadgeTone; title: string }> = {
  verified: {
    label: "Verified",
    tone: "forest",
    title: "Checked against primary or institutional sources.",
  },
  "well-supported": {
    label: "Well supported",
    tone: "moss",
    title: "Consistent across multiple reputable sources.",
  },
  "community-observation": {
    label: "Grower observation",
    tone: "earth",
    title: "Based on documented grower experience, not controlled study.",
  },
  "needs-review": {
    label: "Needs review",
    tone: "warning",
    title: "Incomplete or uncertain — treat with caution.",
  },
};

export function ConfidenceBadge({
  value,
  sources,
  extraUrls,
}: {
  value?: string | null;
  sources?: { url?: string | null }[] | null;
  extraUrls?: (string | null | undefined)[];
}) {
  if (!value) return null;
  const effective: EffectiveConfidence | null = effectiveEditorialConfidence(value, sources, extraUrls);
  if (!effective) return null;
  const config = CONFIDENCE[effective.value] ?? CONFIDENCE["needs-review"]!;
  return (
    <span title={effective.title}>
      <Badge tone={config.tone}>{config.label}</Badge>
    </span>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  intro,
  action,
  className,
  level = 2,
  id,
}: {
  eyebrow?: string;
  title: string;
  intro?: string;
  action?: ReactNode;
  className?: string;
  level?: 1 | 2 | 3;
  id?: string;
}) {
  const Heading = level === 1 ? "h1" : level === 3 ? "h3" : "h2";
  return (
    <div className={cn("flex flex-col gap-5 md:flex-row md:items-end md:justify-between", className)}>
      <div className="max-w-2xl">
        {eyebrow ? <p className="eyebrow mb-3">{eyebrow}</p> : null}
        <Heading id={id} className={cn(level === 1 ? "text-4xl md:text-5xl" : "text-2xl md:text-[2rem]")}>{title}</Heading>
        {intro ? <p className="mt-3 max-w-xl font-serif text-[16px] leading-relaxed text-muted">{intro}</p> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="border border-dashed border-line-strong bg-surface px-6 py-14 text-center">
      <p className="font-sans text-xl font-semibold text-ink">{title}</p>
      <p className="mx-auto mt-2 max-w-md font-serif text-[15px] leading-relaxed text-muted">{description}</p>
      {action ? <div className="mt-6 flex justify-center">{action}</div> : null}
    </div>
  );
}

export function MetaItem({ label, value }: { label: string; value?: ReactNode }) {
  if (value == null || value === "") return null;
  return (
    <div>
      <dt className="text-[0.6875rem] font-medium uppercase tracking-[0.12em] text-muted">{label}</dt>
      <dd className="mt-1 text-sm text-ink">{value}</dd>
    </div>
  );
}

export function FactGrid({ children, className }: { children: ReactNode; className?: string }) {
  return <dl className={cn("grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3", className)}>{children}</dl>;
}

export function Notice({
  tone = "note",
  title,
  children,
}: {
  tone?: "note" | "tip" | "caution";
  title?: string;
  children: ReactNode;
}) {
  const tones = {
    note: "border-line bg-surface",
    tip: "border-moss/40 bg-moss/8",
    caution: "border-[color-mix(in_oklab,var(--warning)_40%,transparent)] bg-[color-mix(in_oklab,var(--warning)_8%,transparent)]",
  } as const;
  return (
    <aside className={cn("rounded-[2px] border px-5 py-4 text-sm leading-relaxed", tones[tone])}>
      {title ? <p className="mb-1 font-sans font-semibold text-ink">{title}</p> : null}
      <div className="font-serif text-[15px] text-ink/90">{children}</div>
    </aside>
  );
}
