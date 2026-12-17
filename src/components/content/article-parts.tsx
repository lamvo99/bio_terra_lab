import type { PortableTextBlock, SourceRef } from "@/types/content";
import { extractHeadings } from "@/lib/content/portable-text";
import { sourceUrlIsSpecific } from "@/lib/content/labels";
import { formatDate, titleCase } from "@/lib/utils";

export function TableOfContents({ blocks }: { blocks?: PortableTextBlock[] | null }) {
  const headings = extractHeadings(blocks);
  if (headings.length < 3) return null;

  return (
    <nav aria-label="On this page" className="rounded-md border border-line bg-sunken/50 p-5">
      <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-muted">On this page</p>
      <ol className="mt-3 space-y-2">
        {headings.map((heading) => (
          <li key={heading.id} className={heading.level === 3 ? "pl-4" : undefined}>
            <a
              href={`#${heading.id}`}
              className="text-[0.8125rem] leading-snug text-ink/80 transition-colors hover:text-ink"
            >
              {heading.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function SourceList({ sources }: { sources?: SourceRef[] | null }) {
  if (!sources || sources.length === 0) return null;

  return (
    <section aria-labelledby="sources-heading" className="mt-14 border-t border-line pt-8">
      <h2 id="sources-heading" className="font-display text-2xl text-ink">
        Sources & further reading
      </h2>
      <p className="mt-2 max-w-2xl text-sm text-muted">
        Sources are the institutional references consulted for this record. A page is labelled as a claim-specific
        source only when its URL points to that record; home, search-tool and overview pages are marked as background
        pages and are not treated as proof of a specific claim.
      </p>
      <ol className="mt-5 space-y-3 list-none">
        {sources.map((source, index) => {
          const specific = sourceUrlIsSpecific(source.url);
          return (
            <li key={source._id} className="flex gap-3 text-sm leading-relaxed">
              <span className="w-5 shrink-0 text-muted">{index + 1}.</span>
              <div>
                {source.url ? (
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    className="link-underline text-ink"
                  >
                    {source.title}
                  </a>
                ) : (
                  <span className="text-ink">{source.title}</span>
                )}
                <span className="text-muted">
                  {" "}
                  — {source.publisher}
                  {source.sourceType ? ` · ${titleCase(source.sourceType)}` : ""}
                  {source.accessedAt ? ` · accessed ${formatDate(source.accessedAt)}` : ""}
                  {source.url && !specific ? " · institutional overview page (background only)" : ""}
                </span>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
