import { Button, ButtonLink } from "@/components/ui/primitives";

/**
 * Newsletter signup.
 *
 * When no email provider is configured the signup form is omitted entirely:
 * visitors should never see a disabled developer-facing form.
 */
export function NewsletterSignup({ configured }: { configured: boolean }) {
  if (!configured) {
    return (
      <section aria-labelledby="newsletter-heading" className="border border-line bg-sunken/60">
        <div className="grid gap-6 p-6 md:grid-cols-[1.2fr_1fr] md:items-center md:p-8">
          <div>
            <p className="font-mono text-[0.5625rem] uppercase tracking-[0.18em] text-warm">Field notes</p>
            <h2 id="newsletter-heading" className="mt-2 font-display text-2xl text-ink md:text-[2rem]">
              The next notes are being written.
            </h2>
            <p className="mt-2 max-w-xl text-[0.875rem] leading-relaxed text-muted">
              There is no mailing list to join yet. In the meantime, the Blog carries the longer build notes and
              corrections.
            </p>
          </div>
          <div className="md:justify-self-end">
            <ButtonLink href="/blog">Read the Blog</ButtonLink>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section aria-labelledby="newsletter-heading" className="border border-line bg-sunken/60">
      <div className="grid gap-6 p-6 md:grid-cols-[1.2fr_1fr] md:items-center md:p-8">
        <div>
          <p className="font-mono text-[0.5625rem] uppercase tracking-[0.18em] text-warm">Field notes</p>
          <h2 id="newsletter-heading" className="mt-2 font-display text-2xl text-ink md:text-[2rem]">
            One considered email a month.
          </h2>
          <p className="mt-2 max-w-xl text-[0.875rem] leading-relaxed text-muted">
            New species records, build notes and corrections. No growth hacks, no daily drip.
          </p>
        </div>
        <form action="/api/newsletter" method="post" className="flex flex-col gap-2 sm:flex-row">
          <label htmlFor="newsletter-email" className="sr-only">
            Email address
          </label>
          <input
            id="newsletter-email"
            name="email"
            type="email"
            required
            placeholder="you@example.com"
            className="h-11 w-full rounded-md border border-line bg-surface px-3 text-sm"
          />
          <Button type="submit">Subscribe</Button>
        </form>
      </div>
    </section>
  );
}
