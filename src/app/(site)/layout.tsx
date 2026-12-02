import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { CompareProvider, CompareTray } from "@/features/plants/compare-context";
import { sanityFetch, tags } from "@/lib/sanity/fetch";
import { siteSettingsQuery } from "@/sanity/lib/queries";
import { imageUrl } from "@/sanity/lib/image";
import type { SiteSettings } from "@/types/content";
import { siteUrl } from "@/sanity/env";

export async function generateMetadata(): Promise<Metadata> {
  let settings: SiteSettings | null = null;
  try {
    settings = await sanityFetch<SiteSettings | null>(siteSettingsQuery, {}, [tags.settings]);
  } catch {
    settings = null;
  }

  const hero = settings?.heroImage;
  const ogImage = hero?.image ? imageUrl(hero.image, 1200, 630) : null;

  return {
    alternates: { canonical: "/" },
    openGraph: {
      type: "website",
      siteName: settings?.title ?? "BioTerraLab",
      title: "BioTerraLab — Build a Terrarium That Lasts",
      description:
        settings?.description ??
        "Terrarium and paludarium guides, a measured plant database, substrate recipes and working planners for building a miniature ecosystem that lasts.",
      url: siteUrl,
      ...(ogImage ? { images: [{ url: ogImage, width: 1200, height: 630, alt: hero?.alt ?? "BioTerraLab" }] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: "BioTerraLab — Build a Terrarium That Lasts",
      description:
        settings?.description ??
        "Terrarium and paludarium guides, a measured plant database, substrate recipes and working planners for building a miniature ecosystem that lasts.",
      ...(ogImage ? { images: [ogImage] } : {}),
    },
  };
}

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  let settings: SiteSettings | null = null;
  try {
    settings = await sanityFetch<SiteSettings | null>(siteSettingsQuery, {}, [tags.settings]);
  } catch (error) {
    // The header and footer still render from local defaults if Sanity is
    // temporarily unavailable. Page-level data has its own error boundary.
    console.error("Failed to load site settings", error instanceof Error ? error.message : error);
  }

  const organization = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${siteUrl}/#organization`,
        name: settings?.title ?? "BioTerraLab",
        url: siteUrl,
        logo: `${siteUrl}/icon.svg`,
        description: settings?.description,
        ...(settings?.socials && settings.socials.length > 0
          ? { sameAs: settings.socials.map((social) => social.url) }
          : {}),
        ...(settings?.contactEmail
          ? {
              contactPoint: {
                "@type": "ContactPoint",
                contactType: "editorial",
                email: settings.contactEmail,
              },
            }
          : {}),
      },
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        name: settings?.title ?? "BioTerraLab",
        url: siteUrl,
        inLanguage: "en",
        publisher: { "@id": `${siteUrl}/#organization` },
        potentialAction: {
          "@type": "SearchAction",
          target: `${siteUrl}/search?q={search_term_string}`,
          "query-input": "required name=search_term_string",
        },
      },
    ],
  };

  const announcement = settings?.announcement;

  return (
    <CompareProvider>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:rounded-md focus:bg-brand focus:px-4 focus:py-2 focus:text-sm focus:text-inverse"
      >
        Skip to content
      </a>

      {announcement?.enabled && announcement.text ? (
        <div className="bg-brand text-inverse">
          <div className="container-page flex flex-wrap items-center justify-center gap-x-3 gap-y-1 py-2 text-center text-[0.75rem]">
            <span>{announcement.text}</span>
            {announcement.linkHref && announcement.linkLabel ? (
              <Link href={announcement.linkHref} className="font-medium underline underline-offset-2">
                {announcement.linkLabel}
              </Link>
            ) : null}
          </div>
        </div>
      ) : null}

      <SiteHeader />
      <main id="main" tabIndex={-1} className="min-h-[60vh]">
        {children}
      </main>
      <SiteFooter settings={settings} />
      <CompareTray />

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organization) }} />
    </CompareProvider>
  );
}
