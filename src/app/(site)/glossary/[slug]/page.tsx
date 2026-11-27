import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GuideCardItem } from "@/components/cards";
import { SourceList } from "@/components/content/article-parts";
import { PortableText } from "@/components/content/portable-text";
import { Breadcrumbs } from "@/components/ui/navigation";
import { ConfidenceBadge } from "@/components/ui/primitives";
import { sanityFetch, tags } from "@/lib/sanity/fetch";
import { glossaryDetailQuery } from "@/sanity/lib/queries";
import { slugsByTypeQuery } from "@/sanity/lib/queries";
import { buildMetadata } from "@/lib/seo/metadata";
import type { GlossaryDetail } from "@/types/content";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const term = await sanityFetch<GlossaryDetail | null>(glossaryDetailQuery, { slug }, [tags.glossary]);
  if (!term) return buildMetadata({ title: "Term not found", path: `/glossary/${slug}`, noIndex: true });
  return buildMetadata({
    title: term.seo?.metaTitle ?? `${term.term} — glossary`,
    description: term.seo?.metaDescription ?? term.summary,
    path: `/glossary/${slug}`,
    noIndex: term.seo?.noIndex ?? false,
  });
}

export default async function GlossaryTermPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const term = await sanityFetch<GlossaryDetail | null>(glossaryDetailQuery, { slug }, [tags.glossary]);
  if (!term) notFound();

  return (
    <article className="container-page py-8 md:py-12">
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Glossary", href: "/glossary" },
          { label: term.term },
        ]}
      />

      <div className="mx-auto mt-8 max-w-2xl">
        <ConfidenceBadge value={term.editorialConfidence} />
        <h1 className="mt-3 text-4xl leading-[1.05] md:text-5xl">{term.term}</h1>
        {term.alsoKnownAs && term.alsoKnownAs.length > 0 ? (
          <p className="mt-2 text-sm text-muted">Also known as {term.alsoKnownAs.join(", ")}.</p>
        ) : null}
        <p className="mt-4 text-[1.0625rem] leading-relaxed text-charcoal/85">{term.summary}</p>

        <div className="mt-8">
          <PortableText value={term.definition} />
        </div>

        <SourceList sources={term.sources} />
      </div>

      {term.relatedTerms && term.relatedTerms.length > 0 ? (
        <section className="mx-auto mt-14 max-w-4xl border-t border-border pt-10">
          <h2 className="font-display text-2xl text-deep-forest">Related terms</h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {term.relatedTerms.map((related) => (
              <li key={related._id}>
                <Link
                  href={`/glossary/${related.slug.current}`}
                  className="inline-flex rounded-full border border-border px-3 py-1.5 text-[0.8125rem] text-charcoal hover:border-forest/35 hover:text-forest"
                >
                  {related.term}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {term.relatedGuides && term.relatedGuides.length > 0 ? (
        <section className="mt-14 border-t border-border pt-10">
          <h2 className="font-display text-2xl text-deep-forest">Read more</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {term.relatedGuides.map((guide) => (
              <GuideCardItem key={guide._id} guide={guide} />
            ))}
          </div>
        </section>
      ) : null}
    </article>
  );
}

export async function generateStaticParams() {
  const slugs = await sanityFetch<string[]>(slugsByTypeQuery, { type: "glossaryTerm" }, [tags.glossary]);
  return slugs.map((slug) => ({ slug }));
}
