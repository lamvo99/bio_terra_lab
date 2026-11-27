import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/ui/navigation";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildMetadata({
  title: "Contact",
  description:
    "Contact BioTerraLab about corrections, editorial questions, licensing or privacy requests.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title="Corrections, questions and permissions"
        intro="There is no contact form here because there is no form backend. Email is the honest route, and it reaches the editorial desk directly."
      />

      <div className="container-page grid gap-10 py-12 md:py-16 lg:grid-cols-[minmax(0,38rem)_20rem] lg:gap-16">
        <div>
          <div className="rounded-md border border-border bg-cream/50 p-6">
            <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-muted">Email</p>
            <a
              href="mailto:hello@bioterralab.com"
              className="mt-2 block font-display text-2xl text-deep-forest underline decoration-border underline-offset-4 hover:decoration-forest"
            >
              hello@bioterralab.com
            </a>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              We aim to reply to editorial corrections within five working days. There is no support line for plant
              health emergencies.
            </p>
          </div>

          <div className="rich-text mt-10">
            <h2>Corrections</h2>
            <p>Include the exact page URL, the sentence or field that is wrong, and a source if you have one. A short, specific email is more useful than a long one.</p>

            <h2>Editorial questions</h2>
            <p>
              Questions about a care recommendation are welcome. Please include the container type, light, substrate and
              how long the build has been running — those details usually change the answer.
            </p>

            <h2>Image and content permissions</h2>
            <p>
              All photography on this site must be licensed. If you believe an image or passage has been used
              incorrectly, contact us with the URL and the original source, and we will review it promptly.
            </p>

            <h2>Privacy requests</h2>
            <p>
              We do not run accounts or a newsletter provider in this deployment. Recent searches are stored only in your
              own browser and can be cleared there. For any privacy question, email the address above with
              &ldquo;Privacy&rdquo; in the subject line.
            </p>

            <h2>What we cannot help with</h2>
            <ul>
              <li>Diagnosing a sick pet that may have eaten a plant — contact a veterinarian.</li>
              <li>Identifying a plant from a single blurry photograph with certainty.</li>
              <li>Recommending a specific pesticide or chemical treatment.</li>
            </ul>
          </div>
        </div>

        <aside className="space-y-4">
          <div className="rounded-md border border-border bg-paper p-5 text-sm leading-relaxed text-muted">
            <p className="font-medium text-charcoal">Before you email</p>
            <p className="mt-1">
              The troubleshooting section covers mould, algae, root rot, pests and light problems. It may answer the
              question faster.
            </p>
            <Link href="/problems" className="mt-3 inline-block text-forest underline underline-offset-4">
              Open troubleshooting
            </Link>
          </div>
          <div className="rounded-md border border-border bg-paper p-5 text-sm leading-relaxed text-muted">
            <p className="font-medium text-charcoal">Editorial policy</p>
            <p className="mt-1">How sources, confidence levels and corrections are handled.</p>
            <Link href="/editorial-policy" className="mt-3 inline-block text-forest underline underline-offset-4">
              Read the policy
            </Link>
          </div>
        </aside>
      </div>
    </>
  );
}
