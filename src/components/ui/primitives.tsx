import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "secondary" | "ghost" | "inverse";
type ButtonSize = "sm" | "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 rounded-md font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-55";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-forest text-white hover:bg-deep-forest",
  secondary: "border border-forest/25 bg-transparent text-forest hover:border-forest/50 hover:bg-cream",
  ghost: "text-forest hover:bg-cream",
  inverse: "bg-paper text-deep-forest hover:bg-cream",
};

const sizes: Record<ButtonSize, string> = {
  sm: "h-9 px-3.5 text-[0.8125rem]",
  md: "h-11 px-5 text-sm",
  lg: "h-12 px-6 text-[0.9375rem]",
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
  neutral: "bg-cream text-muted border-border",
  forest: "bg-forest/8 text-forest border-forest/15",
  moss: "bg-moss/12 text-forest border-moss/25",
  earth: "bg-earth/10 text-[#6b4f36] border-earth/20",
  warning: "bg-[#f4e8d6] text-[#7a5220] border-[#e2cba8]",
  danger: "bg-[#f7e4e0] text-[#8c3627] border-[#e7c4bb]",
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
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[0.6875rem] font-medium tracking-wide",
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

export function ConfidenceBadge({ value }: { value?: string | null }) {
  if (!value) return null;
  const config = CONFIDENCE[value] ?? CONFIDENCE["needs-review"]!;
  return (
    <span title={config.title}>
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
}: {
  eyebrow?: string;
  title: string;
  intro?: string;
  action?: ReactNode;
  className?: string;
  level?: 1 | 2 | 3;
}) {
  const Heading = level === 1 ? "h1" : level === 3 ? "h3" : "h2";
  return (
    <div className={cn("flex flex-col gap-5 md:flex-row md:items-end md:justify-between", className)}>
      <div className="max-w-2xl">
        {eyebrow ? <p className="eyebrow mb-3">{eyebrow}</p> : null}
        <Heading className={cn(level === 1 ? "text-4xl md:text-5xl" : "text-2xl md:text-[2rem]")}>{title}</Heading>
        {intro ? <p className="mt-3 max-w-xl text-[0.9375rem] leading-relaxed text-muted">{intro}</p> : null}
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
    <div className="rounded-md border border-dashed border-border bg-cream/60 px-6 py-14 text-center">
      <p className="font-display text-2xl text-deep-forest">{title}</p>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">{description}</p>
      {action ? <div className="mt-6 flex justify-center">{action}</div> : null}
    </div>
  );
}

export function MetaItem({ label, value }: { label: string; value?: ReactNode }) {
  if (value == null || value === "") return null;
  return (
    <div>
      <dt className="text-[0.6875rem] font-medium uppercase tracking-[0.12em] text-muted">{label}</dt>
      <dd className="mt-1 text-sm text-charcoal">{value}</dd>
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
    note: "border-border bg-cream/70",
    tip: "border-moss/30 bg-moss/8",
    caution: "border-[#e2cba8] bg-[#f8f1e4]",
  } as const;
  return (
    <aside className={cn("rounded-md border px-5 py-4 text-sm leading-relaxed", tones[tone])}>
      {title ? <p className="mb-1 font-medium text-deep-forest">{title}</p> : null}
      <div className="text-[0.9375rem] text-charcoal/85">{children}</div>
    </aside>
  );
}
