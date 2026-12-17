import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/ui/navigation";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildMetadata({
  title: "Editorial policy",
  description:
    "How BioTerraLab sources claims, assigns confidence levels, handles corrections and separates observation from verified fact.",
  path: "/editorial-policy",
});

function Level({ name, children }: { name: string; children: React.ReactNode }) {
  return (
    <div className="rounded-md border border-line bg-surface p-4">
      <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-ink">{name}</p>
      <p className="mt-1.5 text-[0.875rem] leading-relaxed text-ink/85">{children}</p>
    </div>
  );
}

export default function EditorialPolicyPage() {
  return (
    <>
      <PageHeader
        eyebrow="Editorial standards"
        title="How we decide what to publish"
        intro="A terrarium site can sound authoritative without being right. This page explains the standard we hold ourselves to, and how to check us."
      />

      <div className="container-page grid gap-12 py-12 md:py-16 lg:grid-cols-[minmax(0,42rem)_18rem] lg:justify-center">
        <div className="rich-text">
          <h2>Sources come first</h2>
          <p>
            Technical claims are grounded in botanical institutions, university extension publications, peer-reviewed
            research, reputable horticultural references and species-specific specialist sources. Where those do not
            exist, we either omit the claim or label it as grower observation.
          </p>
          <p>
            Sources are listed at the bottom of each record. If a source is listed, it should support the claim it is
            attached to; if it does not, that is a correction we want to hear about.
          </p>

          <h2>Confidence levels</h2>
          <p>Every technical database record shows one of four levels:</p>
          <p>
            The label is shown conservatively: if a record cites only general institutional home, listing or search
            pages rather than claim-specific sources, the page displays <em>Needs review</em> until better references
            are attached.
          </p>
          <div className="not-prose my-5 grid gap-3 sm:grid-cols-2">
            <Level name="Verified">
              Checked against a primary or institutional source. Used sparingly, for claims that are genuinely settled.
            </Level>
            <Level name="Well supported">
              Consistent across multiple reputable sources, but not a single definitive reference.
            </Level>
            <Level name="Grower observation">
              Documented experience from long-running indoor builds. Useful, but not controlled evidence.
            </Level>
            <Level name="Needs review">
              Incomplete, conflicting or uncertain. The page should be read with caution and may change.
            </Level>
          </div>

          <h2>What we will not do</h2>
          <ul>
            <li>Invent toxicity, pet-safety or compatibility data.</li>
            <li>Present a guess as a measurement, especially PPFD, DLI or exact environmental tolerances.</li>
            <li>Publish fake ratings, reviews, likes or community counts.</li>
            <li>Recommend a chemical treatment without a source and a clear safety caveat.</li>
            <li>Publish thin pages solely to capture search traffic.</li>
          </ul>

          <h2>Images</h2>
          <p>
            Uploaded photography must be licensed or owned, with credit and licence recorded in the CMS. When a record has
            no licensed photograph, the site shows an explicit no-photograph plate rather than substituting unrelated
            stock or a generated image. We do not hotlink images from other websites.
          </p>

          <h2>Tool claims</h2>
          <p>
            Calculators use explicit formulas and are covered by unit tests. Results explain their assumptions. Where a
            precise figure cannot be supported — light intensity, for example — the tool gives a range and states the
            limit instead of inventing a number.
          </p>

          <h2>Automation and review</h2>
          <p>
            Seed content for this site was prepared with software assistance, then checked structurally before
            publication: required fields, unique slugs, valid references and plausible ratios. Structural validation is
            not scientific peer review. Records that still lack a reliable source are labelled <em>needs review</em> or
            carry grower-observation status.
          </p>

          <h2>Corrections and updates</h2>
          <p>
            BioTerraLab is edited by Xing Zhuang. Each technical record has a review date. When content meaningfully
            changes, the updated date changes too. To report an error, email{" "}
            <a href="mailto:qingxun5201314@gmail.com">qingxun5201314@gmail.com</a> with the page URL and, where possible, a
            source.
          </p>

          <h2>Independence</h2>
          <p>
            Editorial decisions are not for sale. Affiliate links, if introduced, are disclosed on the page and never
            influence a care recommendation. See the{" "}
            <Link href="/affiliate-disclosure">affiliate disclosure</Link>.
          </p>
        </div>

        <aside className="space-y-4 text-sm leading-relaxed">
          <div className="rounded-md border border-line bg-sunken/50 p-5">
            <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-muted">In short</p>
            <ul className="mt-2 space-y-2 text-ink/85">
              <li>Claims need sources.</li>
              <li>Uncertainty is shown, not hidden.</li>
              <li>Corrections are welcome.</li>
              <li>No fake social proof.</li>
            </ul>
          </div>
          <div className="rounded-md border border-line bg-surface p-5 text-muted">
            <p className="font-medium text-ink">Report an error</p>
            <p className="mt-1">
              <a href="mailto:qingxun5201314@gmail.com" className="link-underline text-ink">
                qingxun5201314@gmail.com
              </a>
            </p>
            <p className="mt-2">Include the URL, the claim and a source if you have one.</p>
          </div>
          <div className="border-t border-line pt-4">
            <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-muted">Related policies</p>
            <ul className="mt-2 space-y-1.5">
              <li>
                <Link href="/privacy" className="link-underline text-ink">
                  Privacy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="link-underline text-ink">
                  Terms of use
                </Link>
              </li>
              <li>
                <Link href="/affiliate-disclosure" className="link-underline text-ink">
                  Affiliate disclosure
                </Link>
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </>
  );
}
