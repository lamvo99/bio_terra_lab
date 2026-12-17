import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/navigation";
import { LegalLayout } from "@/components/ui/legal-layout";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildMetadata({
  title: "Affiliate disclosure",
  description:
    "BioTerraLab's policy on affiliate links, sponsored content and editorial independence.",
  path: "/affiliate-disclosure",
});

const UPDATED = "18 October 2026";

export default function AffiliateDisclosurePage() {
  return (
    <>
      <PageHeader
        eyebrow="Transparency"
        title="Affiliate disclosure"
        intro="At the time of writing, no affiliate links are active on BioTerraLab. This page explains the policy that will apply if that changes."
      />

      <LegalLayout current="/affiliate-disclosure" updated={UPDATED}>
        <h2>Current status</h2>
          <p>
            This deployment contains no monetised affiliate links. If you see an external product link on an article, it
            is there for reference, not commission. The only advertising slots that exist are structural placeholders;
            no ad network is loaded.
          </p>

          <h2>If affiliate links are added</h2>
          <ul>
            <li>Every affiliate link will be marked with <code>rel=&quot;sponsored nofollow&quot;</code>.</li>
            <li>A disclosure will appear on the page, above the links, in plain language.</li>
            <li>Commission will never determine whether a product is recommended, or how a care record is written.</li>
            <li>Database fields will not carry affiliate links unless the product genuinely belongs in the guidance.</li>
            <li>Prices will only be shown where they can be kept accurate, with a last-checked date.</li>
            <li>We will not claim a product is &ldquo;best&rdquo; without an editorial reason that can be checked.</li>
          </ul>

          <h2>Sponsored content</h2>
          <p>
            Sponsored articles, if ever published, will be labelled as sponsored at the top of the page and separated from
            the reference database. Sponsors do not get to edit a species record or a troubleshooting entry.
          </p>

          <h2>Why this matters</h2>
          <p>
            Terrarium advice is easy to distort with commercial incentives: a bigger lamp, an unnecessary additive, a
            substrate that must be replaced every month. The editorial policy is written to prevent that, and this
            disclosure exists so you can check whether we are living up to it.
          </p>

          <h2>Questions</h2>
          <p>
            Email <a href="mailto:qingxun5201314@gmail.com">qingxun5201314@gmail.com</a> if a link or recommendation looks
            inconsistent with this policy.
          </p>
      </LegalLayout>
    </>
  );
}
