import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/ui/navigation";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildMetadata({
  title: "Terms of use",
  description:
    "Terms for using BioTerraLab: educational content, no warranty, intellectual property, external links and liability.",
  path: "/terms",
});

const UPDATED = "18 October 2026";

export default function TermsPage() {
  return (
    <>
      <PageHeader
        eyebrow="Legal"
        title="Terms of use"
        intro={`Last updated ${UPDATED}. Plain-language terms for using this site. This is not legal advice.`}
      />

      <div className="container-page py-12 md:py-16">
        <div className="rich-text mx-auto max-w-2xl">
          <h2>1. Educational purpose</h2>
          <p>
            BioTerraLab publishes educational material about terrariums, paludariums and indoor plant cultivation. It is
            general information, not professional horticultural, veterinary, medical, structural or legal advice.
          </p>

          <h2>2. No guarantee of outcomes</h2>
          <p>
            Living systems vary. Plants, substrates, water chemistry and indoor climates differ between homes. We do not
            guarantee that following a guide or calculator result will produce a particular outcome. Use judgement and
            adapt to what you observe.
          </p>

          <h2>3. Safety and animal welfare</h2>
          <p>
            If you keep animals, you are responsible for their welfare and for verifying that every material and plant in
            an enclosure is safe for the species. Statements about toxicity are limited to the sources cited and are not
            a substitute for veterinary advice.
          </p>

          <h2>4. Intellectual property</h2>
          <p>
            Text, layout, generated illustrations and original photography on this site are owned by BioTerraLab or used
            under licence. You may quote short excerpts with attribution and a link. Do not republish substantial portions
            or use the content to train commercial models without written permission.
          </p>

          <h2>5. Acceptable use</h2>
          <ul>
            <li>Do not attempt to disrupt the site or its APIs.</li>
            <li>Do not scrape at a rate that degrades service for others.</li>
            <li>Do not misrepresent the content as professional advice from a qualified practitioner.</li>
          </ul>

          <h2>6. External links</h2>
          <p>
            Links to third-party sources are provided for reference. We do not control those sites and are not responsible
            for their content, availability or privacy practices.
          </p>

          <h2>7. Affiliate links</h2>
          <p>
            If affiliate links are introduced, they will be disclosed on the page and marked appropriately. See the{" "}
            <Link href="/affiliate-disclosure">affiliate disclosure</Link>.
          </p>

          <h2>8. Availability</h2>
          <p>
            The site is provided on an &ldquo;as available&rdquo; basis. Content may change, and pages may be removed when
            they can no longer be supported by evidence.
          </p>

          <h2>9. Limitation of liability</h2>
          <p>
            To the extent permitted by law, BioTerraLab is not liable for indirect or consequential loss arising from use
            of the site, including loss of plants, livestock, equipment or income. Nothing in these terms excludes
            liability that cannot be excluded by law.
          </p>

          <h2>10. Changes</h2>
          <p>
            These terms may be updated as the site changes. The date at the top of the page reflects the current version.
          </p>

          <h2>11. Contact</h2>
          <p>
            Questions about these terms: <a href="mailto:hello@bioterralab.com">hello@bioterralab.com</a>.
          </p>

          <h2>Jurisdiction note</h2>
          <p>
            Governing law and jurisdiction must be confirmed for the operating entity before commercial launch. This
            document is a working draft for that review, not a substitute for legal advice.
          </p>
        </div>
      </div>
    </>
  );
}
