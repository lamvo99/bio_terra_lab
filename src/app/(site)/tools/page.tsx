import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/ui/navigation";
import { Badge, ButtonLink } from "@/components/ui/primitives";
import { sanityFetch, tags } from "@/lib/sanity/fetch";
import { toolsListQuery } from "@/sanity/lib/queries";
import { buildMetadata } from "@/lib/seo/metadata";
import type { ToolSummary } from "@/types/content";

export const metadata: Metadata = buildMetadata({
  title: "Tools for planning a miniature ecosystem",
  description:
    "Working calculators for terrarium volume, substrate quantities, plant compatibility, humidity, lighting, maintenance and room planning.",
  path: "/tools",
});

function toolHref(tool: ToolSummary): string {
  if (tool.toolKey === "room-planner") return "/indoor-green-spaces/planner";
  if (tool.toolKey === "scape-builder") return "/scapes/planner";
  return `/tools/${tool.slug.current}`;
}

export default async function ToolsPage() {
  const tools = await sanityFetch<ToolSummary[]>(toolsListQuery, {}, [tags.tool]);
  const core = tools.filter((tool) => !["room-planner", "scape-builder"].includes(tool.toolKey));
  const planners = tools.filter((tool) => ["room-planner", "scape-builder"].includes(tool.toolKey));
  const [featured, ...rest] = core;

  return (
    <>
      <PageHeader
        eyebrow="Practical tools"
        title="Calculate the parts that are easy to get wrong"
        intro="Every tool runs a real formula in your browser. Results explain their assumptions, and nothing is stored on a server."
      />

      {featured ? (
        <section aria-labelledby="featured-tool" className="bg-deep-forest text-cream">
          <div className="container-page grid gap-8 py-12 lg:grid-cols-[1fr_0.8fr] lg:items-center lg:gap-16 lg:py-16">
            <div>
              <p className="text-[0.5625rem] font-semibold uppercase tracking-[0.2em] text-cream/60">
                Featured calculator
              </p>
              <h2 id="featured-tool" className="mt-3 font-display text-[2.1rem] leading-[1.05] text-white md:text-[3rem]">
                {featured.title}
              </h2>
              <p className="mt-4 max-w-xl text-[0.9375rem] leading-relaxed text-cream/75">{featured.summary}</p>
              <div className="mt-6">
                <ButtonLink href={toolHref(featured)} variant="inverse">
                  Open the calculator
                </ButtonLink>
              </div>
            </div>
            <div className="border border-cream/20 bg-cream/[0.04] p-6">
              <p className="text-[0.5625rem] font-semibold uppercase tracking-[0.18em] text-cream/60">Worked example</p>
              <div className="mt-4 space-y-3 font-mono text-[0.8125rem] text-cream/85">
                <div className="flex items-center justify-between border-b border-cream/15 pb-2">
                  <span className="text-cream/55">container</span>
                  <span>30 × 30 × 30 cm</span>
                </div>
                <div className="flex items-center justify-between border-b border-cream/15 pb-2">
                  <span className="text-cream/55">formula</span>
                  <span>L × W × H</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-cream/55">gross volume</span>
                  <span className="font-display text-2xl text-white">27 L</span>
                </div>
              </div>
              <p className="mt-4 text-[0.6875rem] leading-relaxed text-cream/50">
                An example only. Enter your own dimensions in the calculator.
              </p>
            </div>
          </div>
        </section>
      ) : null}

      <div className="container-page py-12 md:py-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Calculators</p>
            <h2 className="mt-3 font-display text-3xl text-forest">Volumes, quantities and conditions</h2>
          </div>
          <p className="max-w-md text-[0.8125rem] leading-relaxed text-muted">
            Start with the container, then work out how much substrate it needs and whether the plants agree.
          </p>
        </div>

        <ul className="mt-8 border-t border-border">
          {rest.map((tool, index) => (
            <li key={tool._id} className="border-b border-border">
              <Link
                href={toolHref(tool)}
                className="group grid gap-3 py-5 md:grid-cols-[3rem_1fr_auto] md:items-start md:gap-6"
              >
                <span className="font-display text-[0.9375rem] text-muted">
                  {String(index + 2).padStart(2, "0")}
                </span>
                <span>
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="font-display text-[1.45rem] leading-tight text-forest group-hover:text-moss">
                      {tool.title}
                    </span>
                    {tool.order && tool.order >= 60 ? <Badge tone="moss">Advanced</Badge> : null}
                  </span>
                  <span className="mt-1 block max-w-2xl text-[0.8125rem] leading-relaxed text-muted">
                    {tool.summary}
                  </span>
                  {tool.inputsSummary && tool.inputsSummary.length > 0 ? (
                    <span className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[0.625rem] uppercase tracking-[0.1em] text-muted">
                      {tool.inputsSummary.slice(0, 3).map((input) => (
                        <span key={input}>{input}</span>
                      ))}
                    </span>
                  ) : null}
                </span>
                <span className="hidden items-center gap-1.5 text-[0.75rem] font-medium text-forest md:flex">
                  Open
                  <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">→</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>

        {planners.length > 0 ? (
          <section aria-labelledby="planners" className="mt-16">
            <p className="eyebrow">Planners</p>
            <h2 id="planners" className="mt-3 font-display text-3xl text-forest">
              Fit a build to a room
            </h2>
            <div className="mt-8 grid gap-5 md:grid-cols-2">
              {planners.map((tool, index) => (
                <Link
                  key={tool._id}
                  href={toolHref(tool)}
                  className={
                    index === 0
                      ? "group flex flex-col border border-border bg-mist/60 p-6"
                      : "group flex flex-col border border-earth/20 bg-earth/[0.06] p-6"
                  }
                >
                  <div className="flex items-start justify-between gap-4">
                    <p className="font-display text-[0.8125rem] text-muted">{String(tool.order ?? 70).padStart(2, "0")}</p>
                    <Badge tone="earth">Planner</Badge>
                  </div>
                  <h3 className="mt-4 font-display text-[1.6rem] leading-tight text-forest">{tool.title}</h3>
                  <p className="mt-2 text-[0.8125rem] leading-relaxed text-muted">{tool.summary}</p>
                  <span className="mt-6 inline-flex items-center gap-1.5 text-[0.75rem] font-medium text-forest">
                    Start planning
                    <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">→</span>
                  </span>
                </Link>
              ))}
            </div>
          </section>
        ) : null}

        <div className="mt-16 grid gap-6 border-t border-border pt-8 text-sm leading-relaxed text-muted md:grid-cols-3">
          <div>
            <p className="font-medium text-charcoal">No data collection</p>
            <p className="mt-1">Calculations happen in the browser. Inputs are not stored on our servers.</p>
          </div>
          <div>
            <p className="font-medium text-charcoal">Honest limits</p>
            <p className="mt-1">Where a precise figure cannot be supported, the tool gives a range and says why.</p>
          </div>
          <div>
            <p className="font-medium text-charcoal">Tested formulas</p>
            <p className="mt-1">Units, ratios, rounding and invalid inputs are covered by unit tests.</p>
          </div>
        </div>
      </div>
    </>
  );
}
