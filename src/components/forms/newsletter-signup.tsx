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
      <section
        aria-labelledby="newsletter-heading"
        className="grid gap-6 border-y border-line py-8 md:grid-cols-[1.4fr_1fr] md:items-center"
      >
        <div>
          <p className="font-sans text-[13px] text-muted">Field notes</p>
          <h2 id="newsletter-heading" className="mt-2 font-sans text-2xl font-semibold text-ink md:text-[1.75rem]">
            The next notes are being written.
          </h2>
          <p className="mt-2 max-w-xl font-serif text-[16px] leading-relaxed text-muted">
            There is no mailing list to join yet. In the meantime, the Blog carries the longer build notes and
            corrections.
          </p>
        </div>
        <div className="md:justify-self-end">
          <ButtonLink href="/blog">Read the Blog</ButtonLink>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-labelledby="newsletter-heading"
      className="grid gap-6 border-y border-line py-8 md:grid-cols-[1.4fr_1fr] md:items-center"
    >
      <div>
        <p className="font-sans text-[13px] text-muted">Field notes</p>
        <h2 id="newsletter-heading" className="mt-2 font-sans text-2xl font-semibold text-ink md:text-[1.75rem]">
          One considered email a month.
        </h2>
        <p className="mt-2 max-w-xl font-serif text-[16px] leading-relaxed text-muted">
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
          className="h-11 w-full border border-line-strong bg-surface px-3 font-sans text-base text-ink md:text-sm"
        />
        <Button type="submit">Subscribe</Button>
      </form>
    </section>
  );
}
