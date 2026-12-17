import Link from "next/link";
import type { CategoryRef } from "@/types/content";

interface NextStep {
  title: string;
  description: string;
  href: string;
  label: string;
}

const PATHS: Record<string, NextStep[]> = {
  "build-and-setup": [
    {
      title: "Measure the container first",
      description: "Turn internal dimensions into usable volume and substrate quantities.",
      href: "/tools/terrarium-size-calculator",
      label: "Open the size calculator",
    },
    {
      title: "Lay the build out in scale",
      description: "Place plants and hardscape, check clearances, then print or export the plan.",
      href: "/scapes/planner",
      label: "Open the layout planner",
    },
    {
      title: "Follow the full build sequence",
      description: "Drainage, substrate, planting and the first-month checks in one guide.",
      href: "/guides/build-closed-terrarium",
      label: "Read the build guide",
    },
  ],
  "materials-and-substrates": [
    {
      title: "Scale a substrate recipe",
      description: "Convert parts into litres for the container you actually have.",
      href: "/tools/substrate-calculator",
      label: "Open the substrate calculator",
    },
    {
      title: "Compare materials by job",
      description: "Drainage, aeration, retention, preparation and safety in one library.",
      href: "/materials",
      label: "Browse materials",
    },
    {
      title: "Build a drainage layer",
      description: "Why a false bottom needs a mesh separation and where it fails.",
      href: "/guides/drainage-layer",
      label: "Read the drainage guide",
    },
  ],
  "plant-care": [
    {
      title: "Check the plant record",
      description: "Light, humidity, temperature, toxicity and confidence for every species.",
      href: "/plants",
      label: "Open the plant database",
    },
    {
      title: "Test a plant mix",
      description: "See where light, humidity and temperature needs conflict before planting.",
      href: "/tools/plant-compatibility",
      label: "Check compatibility",
    },
    {
      title: "Plan the planting",
      description: "Place the plants in scale and leave room for growth and access.",
      href: "/scapes/planner",
      label: "Open the layout planner",
    },
  ],
  "ecology-and-science": [
    {
      title: "Choose the environment",
      description: "Closed, semi-open, open and bog systems hold different air and water.",
      href: "/terrarium-types",
      label: "Compare ecosystems",
    },
    {
      title: "Check the plant mix",
      description: "Compare measured plant needs before treating a list as a habitat.",
      href: "/tools/plant-compatibility",
      label: "Check compatibility",
    },
    {
      title: "Read the practical guide",
      description: "Move from the principle to a build you can actually assemble.",
      href: "/guides",
      label: "Browse guides",
    },
  ],
  "design-and-inspiration": [
    {
      title: "Browse reproducible builds",
      description: "Substrate layers, planting zones and material notes for each scape.",
      href: "/scapes",
      label: "Open the scape library",
    },
    {
      title: "Lay out your own version",
      description: "Set the tank in scale and test the arrangement before buying.",
      href: "/scapes/planner",
      label: "Open the layout planner",
    },
    {
      title: "Fit a build to a room",
      description: "Match light, humidity and space to an indoor green world.",
      href: "/indoor-green-spaces/planner",
      label: "Open the room planner",
    },
  ],
  "indoor-greenery": [
    {
      title: "Find a space that fits",
      description: "Match light, humidity and maintenance to a real room.",
      href: "/indoor-green-spaces",
      label: "Browse indoor spaces",
    },
    {
      title: "Fit a build to a room",
      description: "Turn room context into a plant and container shortlist.",
      href: "/indoor-green-spaces/planner",
      label: "Open the room planner",
    },
    {
      title: "Check the light",
      description: "Estimate a photoperiod and placement before buying a lamp.",
      href: "/tools/lighting-planner",
      label: "Open the lighting planner",
    },
  ],
  "moss-and-ferns": [
    {
      title: "Compare moss records",
      description: "Species sold as moss are not interchangeable; check the record.",
      href: "/moss",
      label: "Browse moss",
    },
    {
      title: "Compare fern records",
      description: "Light, humidity and size for ferns that work indoors.",
      href: "/ferns",
      label: "Browse ferns",
    },
    {
      title: "Build a moss carpet",
      description: "A practical guide to keeping moss green in a terrarium.",
      href: "/guides/moss-carpet",
      label: "Read the moss guide",
    },
  ],
  troubleshooting: [
    {
      title: "Diagnose before treating",
      description: "Symptom-led checks for mould, yellowing, pests and stagnant air.",
      href: "/problems",
      label: "Open troubleshooting",
    },
    {
      title: "Check the plant mix",
      description: "A plant in the wrong light or humidity band will keep declining.",
      href: "/tools/plant-compatibility",
      label: "Check compatibility",
    },
    {
      title: "Review the humidity plan",
      description: "Estimate the moisture target and ventilation your enclosure needs.",
      href: "/tools/humidity-planner",
      label: "Open the humidity planner",
    },
  ],
};

const FALLBACK: NextStep[] = [
  {
    title: "Browse the plant database",
    description: "Measured care records for terrarium, paludarium and indoor plants.",
    href: "/plants",
    label: "Open the plant database",
  },
  {
    title: "Use a working planner",
    description: "Dimensions, substrate, compatibility and maintenance in one place.",
    href: "/tools",
    label: "Browse tools",
  },
  {
    title: "Read the practical guides",
    description: "Build sequences written to be used during a build, not just read once.",
    href: "/guides",
    label: "Browse guides",
  },
];

export function ArticleNextSteps({
  category,
  hideHeading,
}: {
  category?: CategoryRef | null;
  hideHeading?: boolean;
}) {
  const slug = category?.slug?.current;
  const steps = (slug && PATHS[slug]) || FALLBACK;

  return (
    <section
      aria-labelledby={hideHeading ? undefined : "next-steps-heading"}
      aria-label={hideHeading ? "The next useful step" : undefined}
      className="mt-14 border-t border-line pt-8"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-[0.5625rem] uppercase tracking-[0.16em] text-warm">Put it into practice</p>
          {hideHeading ? null : (
            <h2 id="next-steps-heading" className="mt-2 font-display text-2xl text-ink">
              The next useful step
            </h2>
          )}
        </div>
        <Link href="/tools" className="text-[0.75rem] font-medium text-ink link-underline">
          All tools <span aria-hidden="true">→</span>
        </Link>
      </div>
      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        {steps.map((step, index) => (
          <Link
            key={step.href}
            href={step.href}
            className="group rounded-lg border border-line bg-surface p-4 transition-colors hover:border-leaf/45 hover:bg-sunken/40"
          >
            <span className="font-mono text-[0.5625rem] uppercase tracking-[0.12em] text-muted">
              0{index + 1}
            </span>
            <span className="mt-2 block font-display text-[1.05rem] leading-tight text-ink">{step.title}</span>
            <span className="mt-1.5 block text-[0.75rem] leading-relaxed text-muted">{step.description}</span>
            <span className="mt-3 inline-flex items-center gap-1 text-[0.6875rem] font-medium text-ink">
              {step.label} <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">→</span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
