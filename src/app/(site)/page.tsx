import type { Metadata } from "next";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/primitives";
import { NewsletterSignup } from "@/components/forms/newsletter-signup";
import { VolumeCrossSection } from "@/features/home/volume-cross-section";
import { EnvironmentComparisonTable } from "@/features/home/environment-comparison-table";
import { PlantRegister } from "@/features/home/plant-register";
import { BuildFeature } from "@/features/home/build-feature";
import { GuideEditorialList } from "@/features/home/guide-editorial-list";
import { sanityFetch, tags } from "@/lib/sanity/fetch";
import { homepageQuery } from "@/sanity/lib/queries";
import type {
  GuideSummary,
  HomePlantRow,
  ImageWithAlt,
  ScapeCard,
  TerrariumTypeCard,
} from "@/types/content";

export const metadata: Metadata = {
  title: { absolute: "BioTerraLab — Build a Terrarium That Lasts" },
  description:
    "A living laboratory for terrariums, paludariums and indoor green worlds: species records, materials, substrate recipes and working calculators.",
  alternates: { canonical: "/" },
};

interface HomepageData {
  plants: HomePlantRow[];
  terrariumTypes: TerrariumTypeCard[];
  guides: GuideSummary[];
  scapes: ScapeCard[];
  buildReference?: { title?: string | null; mainImage?: ImageWithAlt | null } | null;
  stats: { plants: number; materials: number; guides: number; scapes: number };
}

const FIELD_TOOLS = [
  { label: "Size calculator", href: "/tools/terrarium-size-calculator" },
  { label: "Substrate calculator", href: "/tools/substrate-calculator" },
  { label: "Plant compatibility", href: "/tools/plant-compatibility" },
  { label: "Lighting planner", href: "/tools/lighting-planner" },
  { label: "Maintenance planner", href: "/tools/maintenance-planner" },
  { label: "Scape planner", href: "/scapes/planner" },
  { label: "All tools", href: "/tools" },
];

export default async function HomePage() {
  const data = await sanityFetch<HomepageData>(homepageQuery, {}, [
    tags.plant,
    tags.material,
    tags.terrariumType,
    tags.guide,
    tags.article,
    tags.scape,
    tags.tool,
  ]);

  const newsletterConfigured = Boolean(process.env.NEWSLETTER_PROVIDER_API_KEY);

  return (
    <>
      <section className="border-b border-line" aria-label="Container volume and cross-section">
        <div className="container-page py-9 md:py-12">
          <VolumeCrossSection />
        </div>
      </section>

      <nav aria-label="Field tools" className="border-b border-line bg-surface">
        <div className="container-page flex flex-wrap items-center gap-x-5 gap-y-2 py-3">
          <span className="font-sans text-[12px] text-muted">Working tools</span>
          {FIELD_TOOLS.map((tool) => (
            <Link
              key={tool.href}
              href={tool.href}
              prefetch={false}
              className="font-sans text-[13px] text-ink underline decoration-line-strong underline-offset-4 transition-colors hover:text-leaf hover:decoration-moss"
            >
              {tool.label}
            </Link>
          ))}
        </div>
      </nav>

      <section aria-labelledby="ecosystems-heading" className="container-page py-12 md:py-16">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <h2
              id="ecosystems-heading"
              className="font-sans text-[1.9rem] font-semibold leading-[1.06] tracking-[-0.025em] text-ink sm:text-[2.35rem]"
            >
              A plant list is not a habitat.
            </h2>
            <p className="mt-3 max-w-[56ch] font-serif text-[16px] leading-relaxed text-muted">
              Sealed, vented and open systems hold different air. Compare the ten enclosure types by humidity,
              ventilation and difficulty before choosing plants.
            </p>
          </div>
          <ButtonLink href="/terrarium-types" variant="secondary" prefetch={false}>
            Compare all {data.terrariumTypes.length} environments
          </ButtonLink>
        </div>

        <div className="mt-7">
          <EnvironmentComparisonTable environments={data.terrariumTypes} />
        </div>
      </section>

      <section aria-labelledby="plants-heading" className="border-y border-line bg-surface/60">
        <div className="container-page py-12 md:py-16">
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <h2
                id="plants-heading"
                className="font-sans text-[1.9rem] font-semibold leading-[1.06] tracking-[-0.025em] text-ink sm:text-[2.35rem]"
              >
                Plants with measured needs.
              </h2>
              <p className="mt-3 max-w-[58ch] font-serif text-[16px] leading-relaxed text-muted">
                A working register of {data.stats.plants} published records. Filter by light and pet-safety status;
                records without a verified field say so.
              </p>
            </div>
            <Link
              href="/plants"
              prefetch={false}
              className="self-start border-b border-moss pb-0.5 font-sans text-[13px] font-medium text-ink hover:text-leaf md:self-auto"
            >
              Full plant database
            </Link>
          </div>
          <div className="mt-6">
            <PlantRegister plants={data.plants} />
          </div>
        </div>
      </section>

      <section aria-labelledby="gallery-heading" className="container-page py-12 md:py-16">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <h2
              id="gallery-heading"
              className="font-sans text-[1.9rem] font-semibold leading-[1.06] tracking-[-0.025em] text-ink sm:text-[2.35rem]"
            >
              Cross-sections, not mood boards.
            </h2>
            <p className="mt-3 max-w-[56ch] font-serif text-[16px] leading-relaxed text-muted">
              Each build plan shows its substrate layers, planting zones and the materials it calls for. The large plan
              below pairs a real reference photograph with a measured layer cross-section.
            </p>
          </div>
          <ButtonLink href="/scapes" variant="secondary" prefetch={false}>
            Full scape library
          </ButtonLink>
        </div>
        <div className="mt-7">
          <BuildFeature scapes={data.scapes} reference={data.buildReference} />
        </div>
      </section>

      <section aria-labelledby="notes-heading" className="border-t border-line">
        <div className="container-page py-12 md:py-16">
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <h2
                id="notes-heading"
                className="font-sans text-[1.9rem] font-semibold leading-[1.06] tracking-[-0.025em] text-ink sm:text-[2.35rem]"
              >
                Notes from the understory.
              </h2>
              <p className="mt-3 max-w-[56ch] font-serif text-[16px] leading-relaxed text-muted">
                Field-tested methods and honest caveats from the editors, with sources attached.
              </p>
            </div>
            <ButtonLink href="/blog" variant="secondary" prefetch={false}>
              Read the Blog
            </ButtonLink>
          </div>
          <div className="mt-7">
            <GuideEditorialList guides={data.guides} />
          </div>
          <div className="mt-10">
            <NewsletterSignup configured={newsletterConfigured} />
          </div>
        </div>
      </section>
    </>
  );
}
