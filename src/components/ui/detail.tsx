import type { ReactNode } from "react";

export function DetailFact({
  label,
  text,
  fallback = "Not yet verified.",
}: {
  label: string;
  text?: string | null;
  children?: ReactNode;
  fallback?: string;
}) {
  return (
    <div className="rounded-md border border-border bg-paper p-4">
      <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-muted">{label}</p>
      <p className="mt-1.5 text-[0.875rem] leading-relaxed text-charcoal/85">{text?.trim() ? text : fallback}</p>
    </div>
  );
}

export function DetailSection({
  title,
  intro,
  children,
  className,
}: {
  title: string;
  intro?: string;
  children: ReactNode;
  className?: string;
}) {
  const id = title.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  return (
    <section aria-labelledby={id} className={className}>
      <h2 id={id} className="font-display text-2xl text-deep-forest">
        {title}
      </h2>
      {intro ? <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">{intro}</p> : null}
      <div className="mt-4">{children}</div>
    </section>
  );
}
