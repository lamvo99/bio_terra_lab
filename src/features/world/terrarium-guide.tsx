import Link from "next/link";
import type { WorldRegion } from "@/types/world";
import { Badge, Notice, SectionHeading } from "@/components/ui/primitives";
import { WORLD_RESOURCE_CATALOG, resourceHref, resourceTitle } from "@/content/world/resources";
import { getRegionTerrariumNote, getTerrariumGuide } from "@/content/world/terrarium-guides";
import { biomeMeta } from "@/content/world/taxonomy";

export function TerrariumGuideSection({ region }: { region: WorldRegion }) {
  const guide = getTerrariumGuide(region.biome);
  const note = getRegionTerrariumNote(region.slug);
  const biome = biomeMeta(region.biome);
  const biomeLabel = biome.shortLabel.toLowerCase();
  const article = /^[aeiou]/i.test(biomeLabel) ? "an" : "a";

  const conditionRows = [
    { key: "container", label: "Container & enclosure", value: guide.container },
    { key: "substrate", label: "Substrate & drainage", value: guide.substrate },
    { key: "lighting", label: "Light", value: guide.lighting },
    { key: "watering", label: "Watering", value: guide.watering },
    { key: "humidity", label: "Humidity", value: guide.humidity },
    { key: "airflow", label: "Airflow", value: guide.airflow },
    { key: "temperature", label: "Temperature", value: guide.temperature },
    { key: "cleanupCrew", label: "Cleanup crew", value: guide.cleanupCrew },
  ];

  const substrateValid = guide.substrateSlug ? Boolean(WORLD_RESOURCE_CATALOG.substrate[guide.substrateSlug]) : false;
  const linkGroups: { label: string; items: { label: string; href: string }[] }[] = [
    ...(substrateValid && guide.substrateSlug
      ? [
          {
            label: "Substrate recipe",
            items: [
              {
                label: resourceTitle("substrate", guide.substrateSlug),
                href: resourceHref("substrate", guide.substrateSlug),
              },
            ],
          },
        ]
      : []),
    {
      label: "Terrarium formats",
      items: guide.terrariumTypeSlugs
        .filter((slug) => Boolean(WORLD_RESOURCE_CATALOG.terrariumType[slug]))
        .map((slug) => ({
          label: resourceTitle("terrariumType", slug),
          href: resourceHref("terrariumType", slug),
        })),
    },
    {
      label: "Build & care guides",
      items: guide.guideSlugs
        .filter((slug) => Boolean(WORLD_RESOURCE_CATALOG.guide[slug]))
        .map((slug) => ({ label: resourceTitle("guide", slug), href: resourceHref("guide", slug) })),
    },
    {
      label: "Field articles",
      items: guide.articleSlugs
        .filter((slug) => Boolean(WORLD_RESOURCE_CATALOG.article[slug]))
        .map((slug) => ({ label: resourceTitle("article", slug), href: resourceHref("article", slug) })),
    },
  ].filter((group) => group.items.length > 0);

  const plantPicks = guide.plantPicks
    .filter((pick) => Boolean(WORLD_RESOURCE_CATALOG.plant[pick.slug]))
    .map((pick) => ({
      ...pick,
      title: resourceTitle("plant", pick.slug),
      href: resourceHref("plant", pick.slug),
    }));

  return (
    <section id="build-guide" className="scroll-mt-24" aria-labelledby="build-guide-heading">
      <SectionHeading
        id="build-guide-heading"
        eyebrow="Terrarium guide"
        title={`Build ${article} ${biomeLabel}-inspired ecosystem at home`}
        intro={guide.summary}
      />

      <div className="mt-6 rounded-xl border border-leaf/30 bg-sunken/55 p-5">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="forest">{guide.title}</Badge>
          <Badge tone="neutral">Inspired by {region.name}</Badge>
          <Badge tone="earth">Guidance, not a wild replica</Badge>
        </div>
        {note ? <p className="mt-3 text-sm leading-relaxed text-ink/85">{note}</p> : null}
        <p className="mt-3 text-sm leading-relaxed text-muted">
          <span className="font-medium text-ink">Difficulty:</span> {guide.difficulty}
        </p>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.02fr)_minmax(0,0.98fr)]">
        <div className="rounded-xl border border-line bg-surface p-5">
          <h3 className="font-display text-2xl text-ink">Conditions to aim for</h3>
          <dl className="mt-4 grid gap-x-5 gap-y-4 sm:grid-cols-2">
            {conditionRows.map((row) => (
              <div key={row.key}>
                <dt className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-muted">{row.label}</dt>
                <dd className="mt-1 text-sm leading-relaxed text-ink/85">
                  {row.value}
                  {row.key === "substrate" && substrateValid && guide.substrateSlug ? (
                    <>
                      {" "}
                      <Link
                        href={resourceHref("substrate", guide.substrateSlug)}
                        prefetch={false}
                        className="link-underline font-medium text-ink"
                      >
                        Use the {resourceTitle("substrate", guide.substrateSlug)} recipe
                      </Link>
                      .
                    </>
                  ) : null}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="rounded-xl border border-line bg-surface p-5">
          <h3 className="font-display text-2xl text-ink">Step-by-step build</h3>
          <ol className="mt-4 space-y-4">
            {guide.steps.map((step, index) => (
              <li key={step.title} className="flex gap-3">
                <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sunken font-mono text-[0.5625rem] text-ink">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div>
                  <p className="font-medium leading-snug text-ink">{step.title}</p>
                  <p className="mt-1 text-sm leading-relaxed text-muted">{step.detail}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-line bg-surface p-5">
          <h3 className="font-display text-2xl text-ink">Common mistakes</h3>
          <ul className="mt-3 space-y-2 text-sm leading-relaxed text-ink/80">
            {guide.avoid.map((item) => (
              <li key={item} className="flex gap-2.5">
                <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-warm" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-line bg-surface p-5">
          <h3 className="font-display text-2xl text-ink">Continue with BioTerraLab</h3>
          <p className="mt-1 text-sm leading-relaxed text-muted">
            These links open existing plant records, terrarium formats, substrate recipes and detailed guides.
          </p>
          <div className="mt-3 space-y-3">
            {linkGroups.map((group) => (
              <div key={group.label}>
                <p className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-muted">{group.label}</p>
                <ul className="mt-1 space-y-1.5">
                  {group.items.map((item) => (
                    <li key={`${group.label}-${item.href}`}>
                      <Link href={item.href} prefetch={false} className="link-underline text-sm text-ink">
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-8">
        <h3 className="font-display text-2xl text-ink">Plants that echo this ecosystem</h3>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted">
          These are existing BioTerraLab records for cultivated terrarium plants chosen as ecological or visual
          analogues for a {region.name}-inspired build. They are not wild-collected plants, and they are not a
          substitute for the region&apos;s wild flora described in the Flora &amp; fauna section above.
        </p>
        {plantPicks.length > 0 ? (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {plantPicks.map((pick) => (
              <Link
                key={pick.slug}
                href={pick.href}
                prefetch={false}
                className="group flex h-full flex-col rounded-xl border border-line bg-surface p-5 transition-colors hover:border-leaf/50 hover:bg-page"
              >
                <span className="font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-muted">Plant record</span>
                <span className="mt-2 font-display text-xl leading-tight text-ink transition-colors group-hover:text-leaf">
                  {pick.title}
                </span>
                <span className="mt-2 flex-1 text-sm leading-relaxed text-ink/80">{pick.why}</span>
                {pick.caution ? (
                  <span className="mt-3 border-t border-line pt-3 text-xs leading-relaxed text-muted">
                    <span className="font-medium text-ink/80">Watch:</span> {pick.caution}
                  </span>
                ) : null}
              </Link>
            ))}
          </div>
        ) : (
          <div className="mt-4">
            <Notice title="No terrestrial plant list for this ecosystem">
              Coral reef organisms are marine and do not belong in a terrarium. Use the ecosystem sections above to
              understand the reef, and see the conservation guidance below before considering any water-based project.
            </Notice>
          </div>
        )}
        {guide.catalogNote ? (
          <p className="mt-4 max-w-3xl text-xs leading-relaxed text-muted">{guide.catalogNote}</p>
        ) : null}
      </div>

      <div className="mt-6">
        <Notice tone="caution" title="Collect ethically, keep wildlife wild">
          {guide.safetyNote}
        </Notice>
      </div>
    </section>
  );
}
