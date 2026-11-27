import { Button } from "@/components/ui/primitives";

/**
 * Newsletter signup.
 *
 * No email provider is configured for this deployment, so the form is
 * rendered disabled and says so. We do not pretend submissions are stored.
 */
export function NewsletterSignup({ configured }: { configured: boolean }) {
  return (
    <section aria-labelledby="newsletter-heading" className="border-y border-border bg-cream/60">
      <div className="container-page grid gap-8 py-14 md:grid-cols-[1.2fr_1fr] md:items-center">
        <div>
          <p className="eyebrow mb-3">Field notes</p>
          <h2 id="newsletter-heading" className="font-display text-3xl text-deep-forest md:text-[2.2rem]">
            One considered email a month.
          </h2>
          <p className="mt-3 max-w-xl text-[0.9375rem] leading-relaxed text-muted">
            New species records, build notes and corrections — no growth hacks, no daily drip. We will only send this
            once a real provider is connected and you have confirmed your address.
          </p>
        </div>
        <div>
          {configured ? (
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
                className="h-11 w-full rounded-md border border-border bg-paper px-3 text-sm"
              />
              <Button type="submit">Subscribe</Button>
            </form>
          ) : (
            <div className="rounded-md border border-dashed border-border bg-paper/70 p-5">
              <label htmlFor="newsletter-email" className="text-[0.6875rem] font-medium uppercase tracking-[0.12em] text-muted">
                Email
              </label>
              <input
                id="newsletter-email"
                type="email"
                disabled
                placeholder="Newsletter provider not configured"
                className="mt-2 h-11 w-full cursor-not-allowed rounded-md border border-border bg-cream px-3 text-sm text-muted"
              />
              <p className="mt-2 text-xs leading-relaxed text-muted">
                Signup is disabled until a real email provider is connected. Nothing you type is stored or sent.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
