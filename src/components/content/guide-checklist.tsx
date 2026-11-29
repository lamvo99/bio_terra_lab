"use client";

import { useState } from "react";

export function GuideChecklist({ items }: { items: string[] }) {
  const [checked, setChecked] = useState<boolean[]>(() => items.map(() => false));
  const done = checked.filter(Boolean).length;

  return (
    <div className="border border-line bg-sunken/60 p-5">
      <div className="flex items-center justify-between gap-4">
        <p className="font-mono text-[0.5625rem] uppercase tracking-[0.16em] text-warm">Before you start</p>
        <p className="font-mono text-[0.625rem] text-muted" aria-live="polite">
          {done}/{items.length}
        </p>
      </div>
      <ul className="mt-3 space-y-2">
        {items.map((item, index) => (
          <li key={item}>
            <label className="flex cursor-pointer items-start gap-3 text-[0.875rem] leading-relaxed text-ink/85">
              <input
                type="checkbox"
                checked={checked[index] ?? false}
                onChange={(event) =>
                  setChecked((current) => current.map((value, itemIndex) => (itemIndex === index ? event.target.checked : value)))
                }
                className="mt-1 h-4 w-4 shrink-0 accent-[var(--brand)]"
              />
              <span className={checked[index] ? "text-muted line-through" : undefined}>{item}</span>
            </label>
          </li>
        ))}
      </ul>
    </div>
  );
}
