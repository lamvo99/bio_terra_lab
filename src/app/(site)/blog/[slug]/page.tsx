import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleCardItem, GuideCardItem, PlantCardItem } from "@/components/cards";
import { SourceList, TableOfContents } from "@/components/content/article-parts";
import { ArticleNextSteps } from "@/components/content/next-steps";
import { PortableText } from "@/components/content/portable-text";
import { SanityImage } from "@/components/content/sanity-image";
import { ImageCredit } from "@/components/content/image-credit";
import { ShareButtons } from "@/components/content/share-buttons";
import { Breadcrumbs } from "@/components/ui/navigation";
import { Badge, ConfidenceBadge } from "@/components/ui/primitives";
import { sanityFetch, tags } from "@/lib/sanity/fetch";
import { articleDetailQuery } from "@/sanity/lib/queries";
import { slugsByTypeQuery } from "@/sanity/lib/queries";
import { imageUrl } from "@/sanity/lib/image";
import { buildMetadata } from "@/lib/seo/metadata";
import { extractFaqs } from "@/lib/content/portable-text";
import { formatDate } from "@/lib/utils";
import { siteUrl } from "@/sanity/env";
import type { ArticleDetail } from "@/types/content";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const article = await sanityFetch<ArticleDetail | null>(articleDetailQuery, { slug }, [tags.article]);
  if (!article) return buildMetadata({ title: "Article not found", path: `/blog/${slug}`, noIndex: true });
  return buildMetadata({
    title: article.seo?.metaTitle ?? article.title,
    description: article.seo?.metaDescription ?? article.summary,
    path: `/blog/${slug}`,
    type: "article",
    noIndex: article.seo?.noIndex ?? false,
    publishedTime: article.publishedAt,
    modifiedTime: article.updatedAt,
    authors: article.author?.name ? [article.author.name] : undefined,
    image: imageUrl(article.mainImage?.image, 1200, 630),
  });
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = await sanityFetch<ArticleDetail | null>(articleDetailQuery, { slug }, [tags.article]);
  if (!article) notFound();

  const articleImage = imageUrl(article.mainImage?.image, 1200, 630);
  const faqs = extractFaqs(article.body);
  const faqSchema =
    faqs.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((faq) => ({
            "@type": "Question",
            name: faq.question,
            acceptedAnswer: { "@type": "Answer", text: faq.answer },
          })),
        }
      : null;
  const schema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.summary,
    datePublished: article.publishedAt,
    dateModified: article.updatedAt,
    author: { "@type": "Organization", name: article.author?.name ?? "BioTerraLab Editorial Team" },
    publisher: {
      "@type": "Organization",
      name: "BioTerraLab",
      url: siteUrl,
      logo: { "@type": "ImageObject", url: `${siteUrl}/icon.svg` },
    },
    mainEntityOfPage: `${siteUrl}/blog/${slug}`,
    ...(article.category?.title ? { articleSection: article.category.title } : {}),
    ...(article.tags && article.tags.length > 0 ? { keywords: article.tags.map((tag) => tag.title).join(", ") } : {}),
    ...(articleImage
      ? {
          image: {
            "@type": "ImageObject",
            url: articleImage,
            ...(article.mainImage?.creator ? { creator: { "@type": "Person", name: article.mainImage.creator } } : {}),
            ...(article.mainImage?.licenseName ? { license: article.mainImage.licenseName } : {}),
          },
        }
      : {}),
  };

  return (
    <article>
      <div className="container-page py-7">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Blog", href: "/blog" },
            { label: article.title },
          ]}
        />
      </div>

      <header className="container-page max-w-4xl pb-8">
        <div className="flex flex-wrap items-center gap-2">
          {article.category ? <Badge tone="forest">{article.category.title}</Badge> : null}
          {article.difficulty ? <Badge tone="neutral">{article.difficulty}</Badge> : null}
          <ConfidenceBadge value={article.editorialConfidence} />
        </div>
        <h1 className="mt-4 text-4xl leading-[1.04] md:text-[3.25rem]">{article.title}</h1>
        <p className="mt-5 max-w-2xl text-[1.0625rem] leading-relaxed text-ink/85">{article.summary}</p>
        <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line pt-4 text-[0.75rem] text-muted">
          {article.author ? <span>{article.author.name}</span> : null}
          {article.publishedAt ? <span>Published {formatDate(article.publishedAt)}</span> : null}
          {article.updatedAt ? <span>Updated {formatDate(article.updatedAt)}</span> : null}
          {article.readingTime ? <span>{article.readingTime} min read</span> : null}
          <span className="ml-auto">
            <ShareButtons title={article.title} path={`/blog/${slug}`} />
          </span>
        </div>
        {article.mainImage?.image?.asset?._ref ? (
          <>
            <div className="relative mt-8 aspect-[16/7] overflow-hidden rounded-md border border-line">
              <SanityImage
                image={article.mainImage}
                fallbackSeed={`article-${slug}`}
                alt={article.mainImage?.alt ?? `${article.title} photograph`}
                sizes="(max-width: 1024px) 100vw, 896px"
                priority
              />
            </div>
            <ImageCredit image={article.mainImage} className="pr-1" align="right" />
          </>
        ) : null}
      </header>

      <div className="container-page grid gap-10 pb-16 lg:grid-cols-[minmax(0,42rem)_18rem] lg:justify-center lg:gap-16">
        <div>
          <div className="mb-8 lg:hidden">
            <div className="hidden lg:block">
            <TableOfContents blocks={article.body} />
          </div>
          </div>
          <PortableText value={article.body} />

          {article.affiliateProducts && article.affiliateProducts.length > 0 ? (
            <section aria-labelledby="products" className="mt-10 rounded-md border border-line bg-sunken/50 p-5">
              <h2 id="products" className="font-display text-xl text-ink">
                Products mentioned
              </h2>
              <p className="mt-1 text-[0.75rem] text-muted">
                Some links may be affiliate links. This never changes what we recommend. See our{" "}
                <Link href="/affiliate-disclosure" className="underline underline-offset-2">
                  affiliate disclosure
                </Link>
                .
              </p>
              <ul className="mt-3 space-y-2">
                {article.affiliateProducts.map((product) => (
                  <li key={product.name} className="text-[0.875rem]">
                    <a
                      href={product.url}
                      target="_blank"
                      rel="sponsored nofollow noopener noreferrer"
                      className="link-underline text-ink"
                    >
                      {product.name}
                    </a>
                    <span className="text-muted"> — {product.merchant}</span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <SourceList sources={article.sources} />
          <ArticleNextSteps category={article.category} />
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
          {faqSchema ? (
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
          ) : null}
        </div>

        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <div className="hidden lg:block">
            <TableOfContents blocks={article.body} />
          </div>
          {article.author ? (
            <div className="rounded-md border border-line bg-sunken/40 p-4">
              <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-muted">About the author</p>
              <p className="mt-2 text-[0.875rem] font-medium text-ink">{article.author.name}</p>
              {article.author.role ? <p className="text-[0.75rem] text-muted">{article.author.role}</p> : null}
              {article.author.bio ? (
                <p className="mt-2 text-[0.75rem] leading-relaxed text-muted">{article.author.bio.slice(0, 220)}…</p>
              ) : null}
            </div>
          ) : null}
          {article.lastReviewedAt ? (
            <p className="text-[0.6875rem] text-muted">Last reviewed {formatDate(article.lastReviewedAt)}</p>
          ) : null}        </aside>
      </div>

      {article.relatedArticles && article.relatedArticles.length > 0 ? (
        <section className="border-t border-line bg-sunken/40">
          <div className="container-page py-14">
            <h2 className="font-display text-2xl text-ink">Related essays</h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              {article.relatedArticles.map((related) => (
                <ArticleCardItem key={related._id} article={related} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {article.relatedPlants && article.relatedPlants.length > 0 ? (
        <section className="border-t border-line bg-sunken/40">
          <div className="container-page py-14">
            <h2 className="font-display text-2xl text-ink">Plants in this essay</h2>
            <p className="mt-1 text-sm text-muted">Each record carries its own light, humidity and toxicity notes.</p>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {article.relatedPlants.map((plant) => (
                <PlantCardItem key={plant._id} plant={plant} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {article.relatedGuides && article.relatedGuides.length > 0 ? (
        <section className="container-page py-14">
          <h2 className="font-display text-2xl text-ink">Practical guides</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {article.relatedGuides.map((guide) => (
              <GuideCardItem key={guide._id} guide={guide} />
            ))}
          </div>
        </section>
      ) : null}
    </article>
  );
}

export async function generateStaticParams() {
  const slugs = await sanityFetch<string[]>(slugsByTypeQuery, { type: "article" }, [tags.article]);
  return slugs.map((slug) => ({ slug }));
}
