import Link from "next/link";
import { Fragment, type MouseEvent as ReactMouseEvent, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { siteUrl } from "@/sanity/env";

export interface Crumb {
  label: string;
  href?: string;
}

export function Breadcrumbs({ items, className }: { items: Crumb[]; className?: string }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.label,
      ...(item.href ? { item: `${siteUrl}${item.href}` } : {}),
    })),
  };

  return (
    <nav aria-label="Breadcrumb" className={cn("text-[0.8125rem] text-muted", className)}>
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((item, index) => (
          <Fragment key={`${item.label}-${index}`}>
            {index > 0 ? (
              <li aria-hidden="true" className="text-line">
                /
              </li>
            ) : null}
            <li>
              {item.href ? (
                <Link href={item.href} className="transition-colors hover:text-ink">
                  {item.label}
                </Link>
              ) : (
                <span aria-current="page" className="text-ink/80">
                  {item.label}
                </span>
              )}
            </li>
          </Fragment>
        ))}
      </ol>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </nav>
  );
}

export function Pagination({
  page,
  totalPages,
  basePath,
  searchParams,
  onPageChange,
}: {
  page: number;
  totalPages: number;
  basePath: string;
  searchParams: Record<string, string | undefined>;
  onPageChange?: (page: number) => void;
}) {
  if (totalPages <= 1) return null;

  const href = (target: number) => {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(searchParams)) {
      if (value && key !== "page") params.set(key, value);
    }
    if (target > 1) params.set("page", String(target));
    const query = params.toString();
    return query ? `${basePath}?${query}` : basePath;
  };

  const handlePageClick = (target: number) =>
    onPageChange
      ? (event: ReactMouseEvent<HTMLAnchorElement>) => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
          event.preventDefault();
          onPageChange(target);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      : undefined;

  const pages = new Set<number>([1, totalPages, page - 1, page, page + 1]);
  const visible = [...pages].filter((value) => value >= 1 && value <= totalPages).sort((a, b) => a - b);

  return (
    <nav aria-label="Pagination" className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
      <p className="text-sm text-muted">
        Page {page} of {totalPages}
      </p>
      <div className="flex items-center gap-1.5">
        {page > 1 ? (
          <Link
            href={href(page - 1)}
            onClick={handlePageClick(page - 1)}
            className="border border-line-strong px-3 py-2 font-sans text-[13px] text-ink transition-colors hover:border-ink hover:bg-sunken"
          >
            Previous
          </Link>
        ) : null}
        {visible.map((value, index) => {
          const previous = visible[index - 1];
          const gap = previous != null && value - previous > 1;
          return (
            <Fragment key={value}>
              {gap ? <span className="px-1 text-muted">…</span> : null}
              <Link
                href={href(value)}
                onClick={handlePageClick(value)}
                aria-current={value === page ? "page" : undefined}
                className={cn(
                  "min-w-9 px-2.5 py-2 text-center font-sans text-[13px] transition-colors",
                  value === page
                    ? "bg-moss text-white"
                    : "border border-line-strong text-ink hover:border-ink hover:bg-sunken",
                )}
              >
                {value}
              </Link>
            </Fragment>
          );
        })}
        {page < totalPages ? (
          <Link
            href={href(page + 1)}
            onClick={handlePageClick(page + 1)}
            className="border border-line-strong px-3 py-2 font-sans text-[13px] text-ink transition-colors hover:border-ink hover:bg-sunken"
          >
            Next
          </Link>
        ) : null}
      </div>
    </nav>
  );
}

export function PageHeader({
  eyebrow,
  title,
  intro,
  children,
}: {
  eyebrow?: string;
  title: string;
  intro?: string;
  children?: ReactNode;
}) {
  return (
    <header className="border-b border-line">
      <div className="container-page py-9 md:py-12">
        {eyebrow ? <p className="mb-3 font-sans text-[13px] font-medium text-muted">{eyebrow}</p> : null}
        <h1 className="max-w-4xl font-sans text-[2.4rem] font-semibold leading-[1.02] tracking-[-0.03em] text-ink md:text-[3.25rem]">
          {title}
        </h1>
        {intro ? (
          <p className="mt-4 max-w-[58ch] font-serif text-[1.0625rem] leading-relaxed text-muted">{intro}</p>
        ) : null}
        {children ? <div className="mt-6">{children}</div> : null}
      </div>
    </header>
  );
}
