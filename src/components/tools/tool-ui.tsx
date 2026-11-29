import type { ReactNode } from "react";
import { LabBench } from "@/components/ui/lab";
import { cn } from "@/lib/utils";

export function ToolShell({
  title,
  intro,
  form,
  results,
  footer,
}: {
  title: string;
  intro: string;
  form: ReactNode;
  results: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className="container-page py-10 md:py-14">
      <LabBench className="grid gap-0 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
        <section aria-labelledby="tool-form-heading" className="border-b border-line bg-surface p-5 md:p-6 lg:border-b-0 lg:border-r">
          <p className="font-mono text-[0.5625rem] uppercase tracking-[0.16em] text-warm">Lab bench / input</p>
          <h2 id="tool-form-heading" className="mt-2 font-display text-xl text-ink">
            {title}
          </h2>
          <p className="mt-1 text-[0.8125rem] text-muted">{intro}</p>
          <div className="mt-6 space-y-5">{form}</div>
        </section>
        <section aria-label="Results" className="bg-sunken/45 p-5 md:p-6">
          <p className="font-mono text-[0.5625rem] uppercase tracking-[0.16em] text-warm">Lab bench / output</p>
          <div className="mt-3">{results}</div>
        </section>
      </LabBench>
      {footer ? <div className="mt-10 border-t border-line pt-8">{footer}</div> : null}
    </div>
  );
}

export function Field({
  label,
  htmlFor,
  hint,
  error,
  children,
  className,
}: {
  label: string;
  htmlFor?: string;
  hint?: string;
  error?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className="block text-[0.8125rem] font-medium text-ink">
        {label}
      </label>
      {hint ? (
        <p id={htmlFor ? `${htmlFor}-hint` : undefined} className="mt-0.5 text-[0.75rem] leading-relaxed text-muted">
          {hint}
        </p>
      ) : null}
      <div className="mt-2">{children}</div>
      {error ? (
        <p id={htmlFor ? `${htmlFor}-error` : undefined} className="mt-1 text-[0.75rem] text-[var(--danger)]" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

const controlClass =
  "h-11 w-full rounded-md border border-line bg-surface px-3 text-[0.9375rem] text-ink outline-none transition-colors focus:border-brand disabled:cursor-not-allowed disabled:bg-page disabled:text-muted";

export function NumberInput({
  id,
  value,
  onChange,
  min,
  max,
  step,
  suffix,
  placeholder,
  error,
  hint,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  min?: number;
  max?: number;
  step?: number;
  suffix?: string;
  placeholder?: string;
  error?: string;
  hint?: string;
}) {
  return (
    <div className="relative">
      <input
        id={id}
        type="number"
        inputMode="decimal"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        min={min}
        max={max}
        step={step ?? "any"}
        placeholder={placeholder}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
        className={cn(controlClass, "pr-12", error && "border-[var(--danger)]")}
      />
      {suffix ? (
        <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-[0.75rem] text-muted">
          {suffix}
        </span>
      ) : null}
    </div>
  );
}

export function TextInput({
  id,
  value,
  onChange,
  placeholder,
  type = "text",
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
}) {
  return (
    <input
      id={id}
      type={type}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder}
      className={controlClass}
    />
  );
}

export function SelectInput<T extends string>({
  id,
  value,
  onChange,
  options,
}: {
  id: string;
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: string }[];
}) {
  return (
    <select
      id={id}
      value={value}
      onChange={(event) => onChange(event.target.value as T)}
      className={cn(controlClass, "appearance-none bg-[length:12px] bg-[right_0.75rem_center] bg-no-repeat pr-9")}
      style={{
        backgroundImage:
          "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 8' fill='none'%3E%3Cpath d='M1 1.5 6 6.5l5-5' stroke='%23697268' stroke-width='1.4'/%3E%3C/svg%3E\")",
      }}
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}

export function SegmentedControl<T extends string>({
  legend,
  value,
  onChange,
  options,
}: {
  legend: string;
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: string }[];
}) {
  return (
    <fieldset>
      <legend className="text-[0.8125rem] font-medium text-ink">{legend}</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {options.map((option) => (
          <label
            key={option.value}
            className={cn(
              "cursor-pointer rounded-md border px-3 py-2 text-[0.8125rem] transition-colors",
              value === option.value
                ? "border-brand bg-brand text-inverse"
                : "border-line bg-surface text-ink hover:border-brand/35",
            )}
          >
            <input
              type="radio"
              name={legend}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              className="sr-only"
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function CheckboxList({
  legend,
  options,
  selected,
  onToggle,
  max,
  hint,
  emptyMessage,
}: {
  legend: string;
  options: { value: string; label: string; meta?: string }[];
  selected: string[];
  onToggle: (value: string) => void;
  max?: number;
  hint?: string;
  emptyMessage?: string;
}) {
  return (
    <fieldset>
      <legend className="text-[0.8125rem] font-medium text-ink">{legend}</legend>
      {hint ? <p className="mt-0.5 text-[0.75rem] text-muted">{hint}</p> : null}
      {options.length === 0 ? (
        <p className="mt-2 text-sm text-muted">{emptyMessage ?? "No options available."}</p>
      ) : (
        <div className="mt-2 max-h-56 overflow-y-auto rounded-md border border-line bg-surface p-1.5">
          {options.map((option) => {
            const checked = selected.includes(option.value);
            const disabled = !checked && max != null && selected.length >= max;
            return (
              <label
                key={option.value}
                className={cn(
                  "flex cursor-pointer items-center gap-2.5 rounded px-2 py-1.5 text-[0.8125rem]",
                  checked ? "bg-page text-ink" : "text-ink/85 hover:bg-page/60",
                  disabled && "cursor-not-allowed opacity-45",
                )}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  disabled={disabled}
                  onChange={() => onToggle(option.value)}
                  className="h-4 w-4 accent-[var(--brand)]"
                />
                <span className="min-w-0 flex-1">{option.label}</span>
                {option.meta ? <span className="shrink-0 text-[0.6875rem] text-muted">{option.meta}</span> : null}
              </label>
            );
          })}
        </div>
      )}
    </fieldset>
  );
}

export function ResultStat({
  label,
  value,
  unit,
  emphasis,
}: {
  label: string;
  value: string | number;
  unit?: string;
  emphasis?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-md border border-line bg-surface px-3 py-2.5",
        emphasis && "border-brand/25 bg-brand/[0.04]",
      )}
    >
      <p className="text-[0.625rem] uppercase tracking-[0.1em] text-muted">{label}</p>
      <p className={cn("mt-0.5 font-display text-xl text-ink", emphasis && "text-2xl")}>
        {value}
        {unit ? <span className="ml-1 font-sans text-[0.6875rem] font-normal text-muted">{unit}</span> : null}
      </p>
    </div>
  );
}

export function ResultNote({ tone = "note", children }: { tone?: "note" | "warn" | "danger"; children: ReactNode }) {
  const classes = {
    note: "border-line bg-page/70 text-ink/85",
    warn: "border-[color-mix(in_oklab,var(--warning)_30%,transparent)] bg-[color-mix(in_oklab,var(--warning)_10%,transparent)] text-[var(--warning)]",
    danger: "border-[color-mix(in_oklab,var(--danger)_30%,transparent)] bg-[color-mix(in_oklab,var(--danger)_10%,transparent)] text-[var(--danger)]",
  }[tone];
  return <div className={cn("rounded-md border px-3.5 py-2.5 text-[0.8125rem] leading-relaxed", classes)}>{children}</div>;
}

export function ResultList({ title, items, empty }: { title: string; items: string[]; empty?: string }) {
  if (items.length === 0) {
    return empty ? (
      <div>
        <h3 className="text-[0.8125rem] font-medium text-ink">{title}</h3>
        <p className="mt-1 text-[0.8125rem] text-muted">{empty}</p>
      </div>
    ) : null;
  }
  return (
    <div>
      <h3 className="text-[0.8125rem] font-medium text-ink">{title}</h3>
      <ul className="mt-2 space-y-1.5">
        {items.map((item, index) => (
          <li key={`${item}-${index}`} className="flex gap-2 text-[0.8125rem] leading-relaxed text-ink/85">
            <span aria-hidden="true" className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-leaf" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ResetButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="text-[0.8125rem] font-medium text-muted underline decoration-line underline-offset-4 transition-colors hover:text-ink"
    >
      Reset
    </button>
  );
}

export function ToolMethod({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-md border border-line bg-sunken/50 p-5 text-[0.8125rem] leading-relaxed text-muted">
      <p className="mb-1 text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-ink">How this works</p>
      {children}
    </div>
  );
}
