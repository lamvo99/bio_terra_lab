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
        <section aria-labelledby="featured-tool" className="border-b border-line">
          <div className="container-page grid gap-8 py-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-center lg:gap-14">
            <div>
              <p className="font-sans text-[12px] text-muted">Featured calculator</p>
              <h2
                id="featured-tool"
                className="mt-2 font-sans text-[2rem] font-semibold leading-[1.05] tracking-[-0.03em] text-ink md:text-[2.6rem]"
              >
                {featured.title}
              </h2>
              <p className="mt-4 max-w-[52ch] font-serif text-[16px] leading-relaxed text-ink/85">{featured.summary}</p>
              <div className="mt-6">
                <ButtonLink href={toolHref(featured)}>Open the calculator</ButtonLink>
              </div>
            </div>
            <div className="border border-line bg-surface p-6">
              <p className="font-sans text-[12px] text-muted">Worked example</p>
              <dl className="mt-4 space-y-3 font-sans text-[14px] text-ink">
                <div className="flex items-center justify-between gap-4 border-b border-line pb-3">
                  <dt className="text-muted">Container</dt>
                  <dd className="tabular-nums">30 × 30 × 30 cm</dd>
                </div>
                <div className="flex items-center justify-between gap-4 border-b border-line pb-3">
                  <dt className="text-muted">Formula</dt>
                  <dd>L × W × H</dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-muted">Gross volume</dt>
                  <dd className="text-[1.6rem] font-semibold leading-none tabular-nums">27 L</dd>
                </div>
              </dl>
              <p className="mt-4 font-sans text-[12px] leading-relaxed text-muted">
                An example only. Enter your own dimensions in the calculator.
              </p>
            </div>
          </div>
        </section>
      ) : null}

      <div className="container-page py-10 md:py-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-sans text-[12px] text-muted">Calculators</p>
            <h2 className="mt-2 font-sans text-[1.75rem] font-semibold tracking-[-0.02em] text-ink">
              Volumes, quantities and conditions
            </h2>
          </div>
          <p className="max-w-[44ch] font-serif text-[14px] leading-relaxed text-muted">
            Start with the container, then work out how much substrate it needs and whether the plants agree.
          </p>
        </div>

        <ul className="mt-7 divide-y divide-line border-y border-line">
          {rest.map((tool) => (
            <li key={tool._id}>
              <Link
                href={toolHref(tool)}
                className="group grid gap-2 py-5 md:grid-cols-[minmax(0,1fr)_auto] md:items-start md:gap-8"
              >
                <span className="min-w-0">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="font-sans text-[17px] font-semibold leading-snug text-ink group-hover:text-leaf">
                      {tool.title}
                    </span>
                    {tool.order && tool.order >= 60 ? <Badge tone="moss">Advanced</Badge> : null}
                  </span>
                  <span className="mt-1 block max-w-[62ch] font-serif text-[15px] leading-relaxed text-muted">
                    {tool.summary}
                  </span>
                  {tool.inputsSummary && tool.inputsSummary.length > 0 ? (
                    <span className="mt-2 flex flex-wrap gap-x-4 gap-y-1 font-sans text-[12px] text-muted">
                      {tool.inputsSummary.slice(0, 3).map((input) => (
                        <span key={input}>{input}</span>
                      ))}
                    </span>
                  ) : null}
                </span>
                <span className="font-sans text-[13px] font-medium text-ink underline decoration-line-strong underline-offset-4 group-hover:text-leaf group-hover:decoration-moss">
                  Open tool
                </span>
              </Link>
            </li>
          ))}
        </ul>

        {planners.length > 0 ? (
          <section aria-labelledby="planners" className="mt-14">
            <p className="font-sans text-[12px] text-muted">Planners</p>
            <h2 id="planners" className="mt-2 font-sans text-[1.75rem] font-semibold tracking-[-0.02em] text-ink">
              Fit a build to a room
            </h2>
            <ul className="mt-5 divide-y divide-line border-y border-line">
              {planners.map((tool) => (
                <li key={tool._id}>
                  <Link
                    href={toolHref(tool)}
                    className="group grid gap-2 py-5 md:grid-cols-[minmax(0,1fr)_auto] md:items-start md:gap-8"
                  >
                    <span className="min-w-0">
                      <span className="flex flex-wrap items-center gap-2">
                        <span className="font-sans text-[17px] font-semibold leading-snug text-ink group-hover:text-leaf">
                          {tool.title}
                        </span>
                        <Badge tone="earth">Planner</Badge>
                      </span>
                      <span className="mt-1 block max-w-[62ch] font-serif text-[15px] leading-relaxed text-muted">
                        {tool.summary}
                      </span>
                    </span>
                    <span className="font-sans text-[13px] font-medium text-ink underline decoration-line-strong underline-offset-4 group-hover:text-leaf group-hover:decoration-moss">
                      Start planning
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <div className="mt-14 grid gap-6 border-t border-line pt-8 font-serif text-[15px] leading-relaxed text-muted md:grid-cols-3">
          <div>
            <p className="font-sans font-semibold text-ink">No data collection</p>
            <p className="mt-1">Calculations happen in the browser. Inputs are not stored on our servers.</p>
          </div>
          <div>
            <p className="font-sans font-semibold text-ink">Honest limits</p>
            <p className="mt-1">Where a precise figure cannot be supported, the tool gives a range and says why.</p>
          </div>
          <div>
            <p className="font-sans font-semibold text-ink">Tested formulas</p>
            <p className="mt-1">Units, ratios, rounding and invalid inputs are covered by unit tests.</p>
          </div>
        </div>
      </div>
    </>
  );
}
