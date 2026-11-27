import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/ui/navigation";
import { ButtonLink } from "@/components/ui/primitives";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildMetadata({
  title: "About BioTerraLab",
  description:
    "Why BioTerraLab exists, how the knowledge base is written and reviewed, and what the site deliberately does not do.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <>
      <PageHeader
        eyebrow="About"
        title="A field guide, not a shop"
        intro="BioTerraLab is an independent reference for people building terrariums, paludariums and indoor green worlds — with the confidence level of every technical claim made visible."
      />

      <div className="container-page grid gap-12 py-12 md:py-16 lg:grid-cols-[minmax(0,42rem)_18rem] lg:justify-center">
        <div className="rich-text">
          <p>
            Most terrarium content online is either a product page or a photograph with a plant list. Neither explains
            why a build fails six weeks later. BioTerraLab exists to fill that gap: structured records, clear care
            requirements and tools that do real arithmetic.
          </p>

          <h2>What this site is</h2>
          <ul>
            <li>A structured plant, material and substrate database with explicit confidence levels.</li>
            <li>Practical guides written around decisions: what to buy, what to skip, what to check.</li>
            <li>Working calculators for volume, substrate, compatibility, humidity, light and maintenance.</li>
            <li>An inspiration library where every scape lists its plants, materials and sequence.</li>
          </ul>

          <h2>What this site is not</h2>
          <ul>
            <li>Not a shop. We do not sell livestock, plants or equipment.</li>
            <li>Not a source of invented ratings, reviews or community counts.</li>
            <li>Not a guarantee of biological outcomes. Plants vary with provenance, water and local climate.</li>
            <li>Not veterinary or medical advice.</li>
          </ul>

          <h2>How records are made</h2>
          <p>
            Each technical record is written from published sources where they exist: botanical institutions, university
            extension material, peer-reviewed work and specialist growers. When a topic has no reliable source, the record
            says &ldquo;not yet verified&rdquo; rather than filling the gap with confident-sounding text.
          </p>
          <p>
            Every database entry carries an editorial confidence level: verified, well supported, grower observation or
            needs review. The level is displayed on the page, not hidden in a CMS field.
          </p>

          <h2>Corrections</h2>
          <p>
            If a record is wrong, tell us. Send the page URL, the claim, and a source if you have one. Corrections are
            reviewed and the record&rsquo;s updated date changes when the content meaningfully changes.
          </p>

          <h2>Independence</h2>
          <p>
            The site is funded by its editorial work. If affiliate links are added in future, they will be disclosed on
            the page and marked with <code>rel=&quot;sponsored nofollow&quot;</code>. They will never change the care
            guidance in a database record.
          </p>

          <h2>Start here</h2>
          <ul>
            <li>
              <Link href="/terrarium-types">Compare ecosystem types</Link> before choosing plants.
            </li>
            <li>
              <Link href="/guides/build-closed-terrarium">Build a closed terrarium</Link> with the step-by-step guide.
            </li>
            <li>
              <Link href="/tools/terrarium-size-calculator">Calculate usable volume</Link> before buying substrate.
            </li>
          </ul>
        </div>

        <aside className="space-y-4">
          <div className="rounded-md border border-border bg-cream/50 p-5">
            <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-muted">Editorial desk</p>
            <p className="mt-2 text-sm leading-relaxed text-charcoal/85">
              BioTerraLab Editorial Team writes and reviews the database. Grower observations are credited separately and
              labelled as experience rather than proof.
            </p>
            <ButtonLink href="/editorial-policy" variant="secondary" size="sm" className="mt-4">
              Read the editorial policy
            </ButtonLink>
          </div>
          <div className="rounded-md border border-border bg-paper p-5 text-sm leading-relaxed text-muted">
            <p className="font-medium text-charcoal">Something to correct?</p>
            <p className="mt-1">
              Email{" "}
              <a href="mailto:hello@bioterralab.com" className="link-underline text-forest">
                hello@bioterralab.com
              </a>{" "}
              with the page URL and the source.
            </p>
          </div>
        </aside>
      </div>
    </>
  );
}
