import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const POLICIES = [
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
  { href: "/affiliate-disclosure", label: "Affiliate disclosure" },
  { href: "/editorial-policy", label: "Editorial policy" },
] as const;

export function LegalLayout({
  current,
  updated,
  children,
}: {
  current: (typeof POLICIES)[number]["href"];
  updated: string;
  children: ReactNode;
}) {
  return (
    <div className="container-page py-12 md:py-16">
      <div className="grid gap-10 lg:grid-cols-[13rem_minmax(0,44rem)] lg:gap-16">
        <article className="rich-text order-1 border-t border-border pt-8 lg:order-2 lg:border-t-0 lg:pt-0">
          {children}
        </article>

        <aside className="order-2 lg:order-1 lg:sticky lg:top-24 lg:self-start">
          <p className="text-[0.5625rem] font-semibold uppercase tracking-[0.18em] text-muted">Policies</p>
          <nav aria-label="Policy pages" className="mt-4 border-t border-border">
            {POLICIES.map((policy) => {
              const active = policy.href === current;
              return (
                <Link
                  key={policy.href}
                  href={policy.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex items-baseline justify-between gap-3 border-b border-border py-2.5 text-[0.8125rem] transition-colors",
                    active ? "font-medium text-forest" : "text-muted hover:text-forest",
                  )}
                >
                  <span>{policy.label}</span>
                  {active ? (
                    <span aria-hidden="true" className="text-earth">
                      ●
                    </span>
                  ) : null}
                </Link>
              );
            })}
          </nav>
          <p className="mt-6 text-[0.6875rem] leading-relaxed text-muted">
            Last updated
            <span className="mt-1 block text-charcoal">{updated}</span>
          </p>
          <p className="mt-4 text-[0.6875rem] leading-relaxed text-muted">
            Plain-language policy for this deployment, not legal advice.
          </p>
        </aside>
      </div>
    </div>
  );
}
