import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GuideCardItem, PlantCardItem } from "@/components/cards";
import { SourceList } from "@/components/content/article-parts";
import { PortableText } from "@/components/content/portable-text";
import { Breadcrumbs } from "@/components/ui/navigation";
import { Badge, ConfidenceBadge, Notice } from "@/components/ui/primitives";
import { sanityFetch, tags } from "@/lib/sanity/fetch";
import { problemDetailQuery } from "@/sanity/lib/queries";
import { slugsByTypeQuery } from "@/sanity/lib/queries";
import { buildMetadata } from "@/lib/seo/metadata";
import { humanLevel } from "@/lib/utils";
import type { ProblemDetail } from "@/types/content";

const SEVERITY_TONE: Record<string, "neutral" | "warning" | "danger"> = {
  low: "neutral",
  moderate: "warning",
  high: "danger",
  critical: "danger",
};

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const problem = await sanityFetch<ProblemDetail | null>(problemDetailQuery, { slug }, [tags.problem]);
  if (!problem) return buildMetadata({ title: "Problem not found", path: `/problems/${slug}`, noIndex: true });
  return buildMetadata({
    title: problem.seo?.metaTitle ?? problem.title,
    description: problem.seo?.metaDescription ?? problem.summary,
    path: `/problems/${slug}`,
    noIndex: problem.seo?.noIndex ?? false,
  });
}

export default async function ProblemPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const problem = await sanityFetch<ProblemDetail | null>(problemDetailQuery, { slug }, [tags.problem]);
  if (!problem) notFound();

  return (
    <article className="container-page py-8 md:py-12">
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Troubleshooting", href: "/problems" },
          { label: problem.title },
        ]}
      />

      <div className="mt-7 grid gap-10 lg:grid-cols-[minmax(0,1fr)_19rem] lg:gap-14">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={SEVERITY_TONE[problem.severity ?? "moderate"] ?? "warning"}>
              {humanLevel(problem.severity ?? "moderate")} severity
            </Badge>
            <ConfidenceBadge value={problem.editorialConfidence} sources={problem.sources} />
          </div>
          <h1 className="mt-3 text-4xl leading-[1.04] md:text-5xl">{problem.title}</h1>
          <p className="mt-4 max-w-2xl text-[1.0625rem] leading-relaxed text-ink/85">{problem.summary}</p>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {problem.symptoms && problem.symptoms.length > 0 ? (
              <div className="rounded-md border border-line bg-surface p-5">
                <h2 className="text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-ink">Symptoms</h2>
                <ul className="mt-2 space-y-1.5">
                  {problem.symptoms.map((symptom) => (
                    <li key={symptom} className="flex gap-2 text-[0.875rem] leading-relaxed text-ink/85">
                      <span aria-hidden="true" className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-leaf" />
                      {symptom}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            {problem.likelyCauses && problem.likelyCauses.length > 0 ? (
              <div className="rounded-md border border-line bg-surface p-5">
                <h2 className="text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-warm">
                  Likely causes
                </h2>
                <ul className="mt-2 space-y-1.5">
                  {problem.likelyCauses.map((cause) => (
                    <li key={cause} className="flex gap-2 text-[0.875rem] leading-relaxed text-ink/85">
                      <span aria-hidden="true" className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-warm" />
                      {cause}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>

          {problem.diagnosticSteps && problem.diagnosticSteps.length > 0 ? (
            <section aria-labelledby="diagnose" className="mt-10">
              <h2 id="diagnose" className="font-display text-2xl text-ink">
                Check this first
              </h2>
              <ol className="mt-4 space-y-3">
                {problem.diagnosticSteps.map((step, index) => (
                  <li key={step} className="flex gap-3 text-[0.9375rem] leading-relaxed text-ink/85">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-line text-[0.6875rem] text-muted">
                      {index + 1}
                    </span>
                    {step}
                  </li>
                ))}
              </ol>
            </section>
          ) : null}

          <div className="mt-10 grid gap-5 sm:grid-cols-2">
            {problem.immediateActions && problem.immediateActions.length > 0 ? (
              <div className="rounded-md border border-[color-mix(in_oklab,var(--warning)_30%,transparent)] bg-[color-mix(in_oklab,var(--warning)_10%,transparent)] p-5">
                <h2 className="text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-[var(--warning)]">
                  Immediate actions
                </h2>
                <ul className="mt-2 space-y-1.5">
                  {problem.immediateActions.map((action) => (
                    <li key={action} className="text-[0.875rem] leading-relaxed text-[var(--warning)]">
                      {action}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            {problem.longTermPrevention && problem.longTermPrevention.length > 0 ? (
              <div className="rounded-md border border-line bg-sunken/50 p-5">
                <h2 className="text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-ink">
                  Long-term prevention
                </h2>
                <ul className="mt-2 space-y-1.5">
                  {problem.longTermPrevention.map((item) => (
                    <li key={item} className="text-[0.875rem] leading-relaxed text-ink/85">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>

          {problem.body ? (
            <div className="mt-10">
              <PortableText value={problem.body} />
            </div>
          ) : null}

          {problem.disclaimer ? (
            <div className="mt-8">
              <Notice tone="note" title="Safety note">
                {problem.disclaimer}
              </Notice>
            </div>
          ) : null}

          <SourceList sources={problem.sources} />
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          {problem.affectedPlants && problem.affectedPlants.length > 0 ? (
            <div className="rounded-md border border-line bg-surface p-4">
              <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-muted">Commonly affected</p>
              <ul className="mt-2 space-y-1">
                {problem.affectedPlants.map((plant) => (
                  <li key={plant._id}>
                    <Link href={`/plants/${plant.slug.current}`} className="link-underline text-[0.8125rem] text-ink">
                      {plant.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {problem.relatedProblems && problem.relatedProblems.length > 0 ? (
            <div className="rounded-md border border-line bg-surface p-4">
              <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-muted">Related problems</p>
              <ul className="mt-2 space-y-1">
                {problem.relatedProblems.map((related) => (
                  <li key={related._id}>
                    <Link href={`/problems/${related.slug.current}`} className="link-underline text-[0.8125rem] text-ink">
                      {related.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {problem.relatedGuides && problem.relatedGuides.length > 0 ? (
            <div className="rounded-md border border-line bg-sunken/50 p-4">
              <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-muted">Read next</p>
              <ul className="mt-2 space-y-2">
                {problem.relatedGuides.map((guide) => (
                  <li key={guide._id}>
                    <Link href={`/guides/${guide.slug.current}`} className="link-underline text-[0.8125rem] text-ink">
                      {guide.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </aside>
      </div>

      {problem.affectedPlants && problem.affectedPlants.length > 0 ? (
        <section className="mt-16 border-t border-line pt-10">
          <h2 className="font-display text-2xl text-ink">Affected plants</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {problem.affectedPlants.slice(0, 3).map((plant) => (
              <PlantCardItem key={plant._id} plant={plant} />
            ))}
          </div>
        </section>
      ) : null}

      {problem.relatedGuides && problem.relatedGuides.length > 0 ? (
        <section className="mt-16 border-t border-line pt-10">
          <h2 className="font-display text-2xl text-ink">Guides that help</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {problem.relatedGuides.map((guide) => (
              <GuideCardItem key={guide._id} guide={guide} />
            ))}
          </div>
        </section>
      ) : null}
    </article>
  );
}

export async function generateStaticParams() {
  const slugs = await sanityFetch<string[]>(slugsByTypeQuery, { type: "problem" }, [tags.problem]);
  return slugs.map((slug) => ({ slug }));
}
