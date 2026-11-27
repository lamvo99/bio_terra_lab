import type { Metadata } from "next";
import { ToolCardItem } from "@/components/cards";
import { PageHeader } from "@/components/ui/navigation";
import { SectionHeading } from "@/components/ui/primitives";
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

export default async function ToolsPage() {
  const tools = await sanityFetch<ToolSummary[]>(toolsListQuery, {}, [tags.tool]);
  const core = tools.filter(
    (tool) => !["room-planner", "scape-builder"].includes(tool.toolKey),
  );
  const planners = tools.filter((tool) => ["room-planner", "scape-builder"].includes(tool.toolKey));

  return (
    <>
      <PageHeader
        eyebrow="Practical tools"
        title="Calculate the parts that are easy to get wrong"
        intro="Every tool here runs a real formula in your browser. Results explain their assumptions, and nothing is stored on a server."
      />

      <div className="container-page py-12 md:py-16">
        <SectionHeading
          eyebrow="Calculators"
          title="Volumes, quantities and conditions"
          intro="Start with the container, then work out how much substrate it needs and whether the plants agree with each other."
        />
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {core.map((tool) => (
            <ToolCardItem key={tool._id} tool={tool} />
          ))}
        </div>

        {planners.length > 0 ? (
          <div className="mt-16">
            <SectionHeading
              eyebrow="Planners"
              title="Fit a build to a room"
              intro="Planners combine several calculators into a guided decision, and end with a printable summary."
            />
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {planners.map((tool) => (
                <ToolCardItem key={tool._id} tool={tool} />
              ))}
            </div>
          </div>
        ) : null}

        <div className="mt-16 grid gap-6 border-t border-border pt-8 text-sm leading-relaxed text-muted md:grid-cols-3">
          <div>
            <p className="font-medium text-charcoal">No data collection</p>
            <p className="mt-1">
              Calculations happen in the browser. Search terms and tool inputs are not stored on our servers.
            </p>
          </div>
          <div>
            <p className="font-medium text-charcoal">Honest limits</p>
            <p className="mt-1">
              Where a precise figure cannot be supported by a source, the tool gives a range and says why.
            </p>
          </div>
          <div>
            <p className="font-medium text-charcoal">Tested formulas</p>
            <p className="mt-1">
              The calculation modules have unit tests for units, ratios, rounding and invalid inputs.
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
