import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/navigation";
import { LegalLayout } from "@/components/ui/legal-layout";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildMetadata({
  title: "Privacy policy",
  description:
    "What BioTerraLab does and does not collect, how hosting and the CMS handle requests, and how to make a privacy request.",
  path: "/privacy",
});

const UPDATED = "18 October 2026";

export default function PrivacyPage() {
  return (
    <>
      <PageHeader
        eyebrow="Legal"
        title="Privacy policy"
        intro={`Last updated ${UPDATED}. This is a plain-language description of current practice, not legal advice.`}
      />

      <LegalLayout current="/privacy" updated={UPDATED}>
        <h2>The short version</h2>
          <ul>
            <li>There are no user accounts.</li>
            <li>No advertising script is configured.</li>
            <li>
              A cookieless, aggregate analytics script may be enabled by the operator. It does not set cookies or
              identify individual visitors; see &ldquo;Analytics&rdquo; below.
            </li>
            <li>There is no newsletter backend connected; the signup form is disabled.</li>
            <li>Tool calculations run in your browser and are not sent to us.</li>
            <li>Recent searches are stored in your browser&rsquo;s local storage, not on our servers.</li>
          </ul>

          <h2>What is collected</h2>
          <p>
            <strong>Server logs.</strong> The hosting provider records standard request data — IP address, user agent,
            requested URL, timestamp and response status — to operate and secure the site. These logs are retained for a
            short operational period and are not used to build advertising profiles.
          </p>
          <p>
            <strong>Content requests.</strong> Published content is delivered through Sanity&rsquo;s content API and image
            CDN. Those requests are subject to Sanity&rsquo;s privacy terms. The browser never receives a write token.
          </p>
          <p>
            <strong>Local storage.</strong> Recent search terms are stored in <code>localStorage</code> under the key
            <code>bioterralab:recent-searches</code> so the search dialog can show them again. Clearing site data removes
            them.
          </p>

          <h2>What is not collected</h2>
          <ul>
            <li>No account data, passwords or payment details.</li>
            <li>No precise location data.</li>
            <li>No advertising identifiers or third-party tracking pixels.</li>
            <li>No tool input values sent to a server.</li>
            <li>No email addresses, because the newsletter is not connected.</li>
          </ul>

          <h2>Cookies</h2>
          <p>
            This deployment does not set marketing or analytics cookies. If a future feature requires cookies, it will be
            disclosed here and, where required, gated behind consent.
          </p>

          <h2>Analytics</h2>
          <p>
            The operator may enable a privacy-friendly, cookieless analytics service to understand aggregate page views,
            referrers, country and device type. It does not create a user profile, set advertising cookies or track
            visitors across other sites. When analytics is not configured, no analytics script loads. Server logs from the
            hosting provider are described above.
          </p>

          <h2>Legal bases (where GDPR applies)</h2>
          <p>
            Server logs are processed on the basis of legitimate interests in operating and securing the site. Any future
            newsletter subscription would be based on consent, with a clear opt-in and an unsubscribe route.
          </p>

          <h2>Your rights</h2>
          <p>
            Depending on where you live, you may have rights to access, correct or delete personal data, or to object to
            processing. Because we do not run accounts and do not store tool inputs, there is usually very little personal
            data to act on. Send requests to{" "}
            <a href="mailto:qingxun5201314@gmail.com">qingxun5201314@gmail.com</a> with the subject
            &ldquo;Privacy request&rdquo;.
          </p>

          <h2>Children</h2>
          <p>
            The site is not directed at children under 13 and does not knowingly collect their personal data.
          </p>

          <h2>Changes</h2>
          <p>
            If the way the site handles data changes materially — for example by adding analytics or a newsletter — this
            page will be updated before the feature goes live.
          </p>

          <h2>Jurisdiction note</h2>
          <p>
            This policy is written for a general international audience. Jurisdiction-specific review is required before
            commercial launch in some markets. It is not legal advice.
          </p>
      </LegalLayout>
    </>
  );
}
