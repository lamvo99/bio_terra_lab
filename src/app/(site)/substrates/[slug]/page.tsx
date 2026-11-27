import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ScapeCardItem } from "@/components/cards";
import { SourceList } from "@/components/content/article-parts";
import { PortableText } from "@/components/content/portable-text";
import { RecipeCalculator } from "@/features/tools/components/recipe-calculator";
import { Breadcrumbs } from "@/components/ui/navigation";
import { Badge, ConfidenceBadge } from "@/components/ui/primitives";
import { sanityFetch, tags } from "@/lib/sanity/fetch";
import { substrateDetailQuery } from "@/sanity/lib/queries";
import { slugsByTypeQuery } from "@/sanity/lib/queries";
import { buildMetadata } from "@/lib/seo/metadata";
import { formatDate, humanLevel } from "@/lib/utils";
import type { SubstrateDetail } from "@/types/content";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const recipe = await sanityFetch<SubstrateDetail | null>(substrateDetailQuery, { slug }, [tags.substrate]);
  if (!recipe) return buildMetadata({ title: "Recipe not found", path: `/substrates/${slug}`, noIndex: true });
  return buildMetadata({
    title: recipe.seo?.metaTitle ?? recipe.title,
    description: recipe.seo?.metaDescription ?? recipe.summary,
    path: `/substrates/${slug}`,
    noIndex: recipe.seo?.noIndex ?? false,
  });
}

export default async function SubstratePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const recipe = await sanityFetch<SubstrateDetail | null>(substrateDetailQuery, { slug }, [tags.substrate]);
  if (!recipe) notFound();

  const components = (recipe.components ?? [])
    .filter((component) => component.material?.title)
    .map((component) => ({ name: component.material?.title ?? "Ingredient", parts: component.parts, notes: component.notes }));

  const totalParts = components.reduce((sum, component) => sum + component.parts, 0);

  return (
    <article className="container-page py-8 md:py-12">
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Substrates", href: "/substrates" },
          { label: recipe.title },
        ]}
      />

      <div className="mt-7 grid gap-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-14">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="earth">{recipe.ecosystem?.title ?? "Substrate recipe"}</Badge>
            <ConfidenceBadge value={recipe.editorialConfidence} />
          </div>
          <h1 className="mt-3 text-4xl leading-[1.05] md:text-5xl">{recipe.title}</h1>
          <p className="mt-4 max-w-2xl text-[1.0625rem] leading-relaxed text-charcoal/85">{recipe.summary}</p>

          <section aria-labelledby="ingredients" className="mt-10">
            <h2 id="ingredients" className="font-display text-2xl text-deep-forest">
              Ingredients & ratios
            </h2>
            <div className="mt-4 overflow-hidden rounded-md border border-border">
              <table className="w-full text-[0.875rem]">
                <thead className="bg-cream text-left">
                  <tr>
                    <th scope="col" className="px-4 py-2.5 font-medium">Component</th>
                    <th scope="col" className="px-4 py-2.5 font-medium">Parts</th>
                    <th scope="col" className="px-4 py-2.5 font-medium">Share</th>
                  </tr>
                </thead>
                <tbody>
                  {components.map((component) => (
                    <tr key={component.name} className="border-t border-border align-top">
                      <td className="px-4 py-3">
                        <span className="text-charcoal">{component.name}</span>
                        {component.notes ? <span className="mt-0.5 block text-[0.75rem] text-muted">{component.notes}</span> : null}
                      </td>
                      <td className="px-4 py-3 text-muted">{component.parts}</td>
                      <td className="px-4 py-3 text-muted">
                        {totalParts > 0 ? Math.round((component.parts / totalParts) * 100) : 0}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {components.length === 0 ? (
              <p className="mt-3 text-sm text-muted">This recipe has no components published yet.</p>
            ) : null}
          </section>

          <div className="mt-8">
            <RecipeCalculator components={components.map(({ name, parts }) => ({ name, parts }))} />
          </div>

          {recipe.body ? (
            <div className="mt-10">
              <PortableText value={recipe.body} />
            </div>
          ) : null}

          {recipe.preparationSteps && recipe.preparationSteps.length > 0 ? (
            <section aria-labelledby="preparation" className="mt-10">
              <h2 id="preparation" className="font-display text-2xl text-deep-forest">
                Preparation
              </h2>
              <ol className="mt-4 space-y-3">
                {recipe.preparationSteps.map((step, index) => (
                  <li key={step} className="flex gap-3 text-[0.9375rem] leading-relaxed text-charcoal/85">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-border text-[0.6875rem] text-muted">
                      {index + 1}
                    </span>
                    {step}
                  </li>
                ))}
              </ol>
            </section>
          ) : null}

          {recipe.troubleshooting ? (
            <section aria-labelledby="troubleshooting" className="mt-10">
              <h2 id="troubleshooting" className="font-display text-2xl text-deep-forest">
                Troubleshooting
              </h2>
              <p className="mt-2 max-w-2xl text-[0.9375rem] leading-relaxed text-charcoal/85">{recipe.troubleshooting}</p>
            </section>
          ) : null}

          <SourceList sources={recipe.sources} />
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-md border border-border bg-paper p-5">
            <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-muted">Profile</p>
            <dl className="mt-4 space-y-3">
              <div>
                <dt className="text-[0.6875rem] uppercase tracking-[0.1em] text-muted">Moisture retention</dt>
                <dd className="mt-1 text-sm">{humanLevel(recipe.moistureRetention)}</dd>
              </div>
              <div>
                <dt className="text-[0.6875rem] uppercase tracking-[0.1em] text-muted">Aeration</dt>
                <dd className="mt-1 text-sm">{humanLevel(recipe.aeration)}</dd>
              </div>
              <div>
                <dt className="text-[0.6875rem] uppercase tracking-[0.1em] text-muted">pH range</dt>
                <dd className="mt-1 text-sm">
                  {recipe.phRange?.min != null && recipe.phRange?.max != null
                    ? `${recipe.phRange.min}–${recipe.phRange.max}`
                    : "Not specified"}
                </dd>
              </div>
            </dl>
            {recipe.phRange?.note ? <p className="mt-2 text-[0.75rem] text-muted">{recipe.phRange.note}</p> : null}
            {recipe.lastReviewedAt ? (
              <p className="mt-4 border-t border-border pt-3 text-[0.6875rem] text-muted">
                Last reviewed {formatDate(recipe.lastReviewedAt)}
              </p>
            ) : null}
          </div>

          {recipe.drainageLayer ? (
            <div className="rounded-md border border-border bg-cream/50 p-4">
              <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-muted">Drainage layer</p>
              <p className="mt-2 text-[0.8125rem] leading-relaxed text-charcoal/85">{recipe.drainageLayer}</p>
            </div>
          ) : null}

          {recipe.useCases && recipe.useCases.length > 0 ? (
            <div className="rounded-md border border-border bg-paper p-4">
              <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-muted">Use cases</p>
              <ul className="mt-2 space-y-1 text-[0.8125rem] text-charcoal/85">
                {recipe.useCases.map((useCase) => (
                  <li key={useCase}>{useCase}</li>
                ))}
              </ul>
            </div>
          ) : null}

          {recipe.ecosystem ? (
            <Link
              href={`/terrarium-types/${recipe.ecosystem.slug.current}`}
              className="block rounded-md border border-border bg-forest/[0.04] p-4 text-sm text-forest"
            >
              Designed for: {recipe.ecosystem.title} →
            </Link>
          ) : null}
        </aside>
      </div>

      {recipe.usedInScapes && recipe.usedInScapes.length > 0 ? (
        <section className="mt-16 border-t border-border pt-10">
          <h2 className="font-display text-2xl text-deep-forest">Scapes using this recipe</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {recipe.usedInScapes.slice(0, 3).map((scape) => (
              <ScapeCardItem key={scape._id} scape={scape} />
            ))}
          </div>
        </section>
      ) : null}
    </article>
  );
}

export async function generateStaticParams() {
  const slugs = await sanityFetch<string[]>(slugsByTypeQuery, { type: "substrate" }, [tags.substrate]);
  return slugs.map((slug) => ({ slug }));
}
