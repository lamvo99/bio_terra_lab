import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Breadcrumbs } from "@/components/ui/navigation";
import { Badge, ConfidenceBadge, SectionHeading } from "@/components/ui/primitives";
import { GuideCardItem, CardGrid } from "@/components/cards";
import { SourceList } from "@/components/content/article-parts";
import { sanityFetch, tags } from "@/lib/sanity/fetch";
import { toolByKeyQuery } from "@/sanity/lib/queries";
import { buildMetadata } from "@/lib/seo/metadata";
import { siteUrl } from "@/sanity/env";
import type { GuideSummary, SourceRef } from "@/types/content";

export interface ToolRecord {
  _id: string;
  _type: "tool";
  title: string;
  slug: { current: string };
  summary: string;
  toolKey: string;
  inputsSummary?: string[] | null;
  outputsSummary?: string[] | null;
  relatedGuides?: GuideSummary[] | null;
  sources?: SourceRef[] | null;
  seo?: { metaTitle?: string | null; metaDescription?: string | null; noIndex?: boolean | null } | null;
}

export async function getToolRecord(toolKey: string): Promise<ToolRecord | null> {
  return sanityFetch<ToolRecord | null>(toolByKeyQuery, { toolKey }, [tags.tool]);
}

export function toolMetadata(tool: ToolRecord | null, fallbackTitle: string, fallbackDescription: string) {
  return buildMetadata({
    title: tool?.seo?.metaTitle ?? tool?.title ?? fallbackTitle,
    description: tool?.seo?.metaDescription ?? tool?.summary ?? fallbackDescription,
    path: `/tools/${tool?.slug.current ?? ""}`,
    noIndex: tool?.seo?.noIndex ?? false,
  });
}

export async function ToolPage({
  toolKey,
  fallbackTitle,
  fallbackDescription,
  slug,
  children,
}: {
  toolKey: string;
  fallbackTitle: string;
  fallbackDescription: string;
  slug: string;
  children: ReactNode;
}) {
  const tool = await getToolRecord(toolKey);
  const title = tool?.title ?? fallbackTitle;
  const summary = tool?.summary ?? fallbackDescription;
  const schema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: title,
    description: summary,
    url: `${siteUrl}/tools/${slug}`,
    applicationCategory: "EducationalApplication",
    operatingSystem: "Any",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <div className="border-b border-line bg-sunken/50">
        <div className="container-page py-8 md:py-10">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "Tools", href: "/tools" },
              { label: title },
            ]}
          />
          <div className="mt-6 flex flex-wrap items-center gap-2">
            <Badge tone="forest">Working calculation</Badge>
            <Badge tone="neutral">Runs in your browser</Badge>
            {tool?.slug.current && tool.slug.current !== slug ? null : null}
          </div>
          <h1 className="mt-3 max-w-3xl text-4xl leading-[1.05] md:text-5xl">{title}</h1>
          <p className="mt-4 max-w-2xl text-[0.9375rem] leading-relaxed text-muted">{summary}</p>
        </div>
      </div>

      {children}

      {tool?.relatedGuides && tool.relatedGuides.length > 0 ? (
        <section aria-labelledby="related-guides" className="border-t border-line bg-sunken/40">
          <div className="container-page py-14">
            <SectionHeading eyebrow="Before you build" title="Related reading" />
            <div className="mt-8">
              <CardGrid>
                {tool.relatedGuides.map((guide) => (
                  <GuideCardItem key={guide._id} guide={guide} />
                ))}
              </CardGrid>
            </div>
          </div>
        </section>
      ) : null}

      {tool?.sources && tool.sources.length > 0 ? (
        <div className="container-page">
          <SourceList sources={tool.sources} />
        </div>
      ) : null}

      <div className="h-16" />
    </>
  );
}

export function toolPageMetadata(tool: ToolRecord | null, fallbackTitle: string, fallbackDescription: string): Metadata {
  return toolMetadata(tool, fallbackTitle, fallbackDescription);
}

export { ConfidenceBadge };
