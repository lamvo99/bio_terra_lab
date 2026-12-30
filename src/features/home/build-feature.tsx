import Link from "next/link";
import type { ImageWithAlt, ScapeCard } from "@/types/content";
import { SanityImage } from "@/components/content/sanity-image";
import { ImageCredit } from "@/components/content/image-credit";
import { LayerCrossSection } from "@/components/cross-section";
import { buildScapeLayers, difficultyLabel } from "@/lib/content/labels";

export interface BuildReference {
  title?: string | null;
  mainImage?: ImageWithAlt | null;
}

function dimensionsLabel(scape: ScapeCard): string {
  const dims = scape.dimensions;
  if (!dims || (!dims.width && !dims.length && !dims.height)) return "Dimensions not recorded";
  return `${dims.width ?? "?"} × ${dims.length ?? "?"} × ${dims.height ?? "?"} ${dims.unit ?? "cm"}`;
}

export function BuildFeature({ scapes, reference }: { scapes: ScapeCard[]; reference?: BuildReference | null }) {
  const [featured, ...rest] = scapes;
  if (!featured) return null;

  const height = featured.dimensions?.height ?? 30;
  const layers = buildScapeLayers(featured.substrateRecipe, height, featured.layers);
  const hasFeaturePhoto = Boolean(featured.mainImage?.image?.asset?._ref);
  const photo = hasFeaturePhoto ? featured.mainImage : reference?.mainImage;

  return (
    <div>
      <div className="grid gap-8 border-y border-line py-8 lg:grid-cols-[minmax(0,1.02fr)_minmax(0,0.98fr)] lg:gap-12">
        <div>
          {photo ? (
            <>
              <div className="relative aspect-[16/10] bg-sunken">
                <SanityImage
                  image={photo}
                  alt={photo.alt ?? (hasFeaturePhoto ? `${featured.title} build plan` : "Reference photograph of a planted terrarium")}
                  sizes="(max-width: 1024px) 100vw, 46vw"
                  priority
                />
              </div>
              {!hasFeaturePhoto && reference ? (
                <p className="mt-2 font-sans text-[12px] text-muted">
                  Reference photograph from {reference.title ?? "our field notes"}. This is not the {featured.title} plan
                  itself.
                </p>
              ) : null}
              <ImageCredit image={photo} />
            </>
          ) : (
            <div className="flex aspect-[16/10] items-center justify-center border border-dashed border-line-strong bg-sunken/50 p-6 text-center">
              <p className="max-w-[34ch] font-serif text-[15px] leading-relaxed text-muted">
                No build photograph yet. This is a design plan; the measured cross-section alongside is the build
                specification.
              </p>
            </div>
          )}
        </div>

        <div className="flex flex-col justify-center">
          <p className="font-sans text-[12px] text-muted">
            {featured.ecosystemType?.title ?? "Build plan"}
          </p>
          <h3 className="mt-2 font-sans text-[1.9rem] font-semibold leading-[1.05] tracking-[-0.025em] text-ink sm:text-[2.2rem]">
            <Link href={`/scapes/${featured.slug.current}`} className="hover:text-leaf">
              {featured.title}
            </Link>
          </h3>
          <p className="mt-3 max-w-[52ch] font-serif text-[16px] leading-relaxed text-ink/85">{featured.summary}</p>
          <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 border-t border-line pt-4 font-sans text-[13px]">
            <div>
              <dt className="text-muted">Container</dt>
              <dd className="mt-0.5 text-ink">{featured.containerType ?? "Not recorded"}</dd>
            </div>
            <div>
              <dt className="text-muted">Dimensions</dt>
              <dd className="mt-0.5 tabular-nums text-ink">{dimensionsLabel(featured)}</dd>
            </div>
            <div>
              <dt className="text-muted">Difficulty</dt>
              <dd className="mt-0.5 text-ink">{difficultyLabel(featured.buildDifficulty)}</dd>
            </div>
            <div>
              <dt className="text-muted">Estimated build time</dt>
              <dd className="mt-0.5 tabular-nums text-ink">
                {featured.setupTimeHours ? `About ${featured.setupTimeHours} hours` : "Not recorded"}
              </dd>
            </div>
          </dl>
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link
              href={`/scapes/${featured.slug.current}`}
              prefetch={false}
              className="border-b border-moss pb-0.5 font-sans text-[13px] font-medium text-ink hover:text-leaf"
            >
              Open the build plan
            </Link>
            {featured.substrateRecipe ? (
              <Link
                href={`/substrates/${featured.substrateRecipe.slug.current}`}
                prefetch={false}
                className="border-b border-line-strong pb-0.5 font-sans text-[13px] text-ink hover:border-moss"
              >
                {featured.substrateRecipe.title} recipe
              </Link>
            ) : null}
          </div>
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:gap-12">
        <div>
          <h3 className="font-sans text-[15px] font-semibold text-ink">{featured.title} cross-section</h3>
          <p className="mt-1 max-w-[44ch] font-serif text-[14px] leading-relaxed text-muted">
            Layer depths come from the substrate recipe and the planned container height. They are a planning
            specification, not a finished build record.
          </p>
        </div>
        <LayerCrossSection
          layers={layers}
          title={`${featured.title} substrate layers`}
          caption={
            featured.substrateRecipe
              ? `Layers derived from ${featured.substrateRecipe.title} and a ${height} cm container.`
              : `Layers derived from the planned ${height} cm container.`
          }
        />
      </div>

      {rest.length > 0 ? (
        <ul className="mt-10 divide-y divide-line border-y border-line">
          {rest.slice(0, 3).map((scape) => (
            <li key={scape._id} className="grid gap-2 py-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-baseline sm:gap-6">
              <div className="min-w-0">
                <h3 className="font-sans text-[1.1rem] font-semibold leading-snug text-ink">
                  <Link href={`/scapes/${scape.slug.current}`} className="hover:text-leaf">
                    {scape.title}
                  </Link>
                </h3>
                <p className="mt-1 max-w-[62ch] font-serif text-[14px] leading-snug text-muted">{scape.summary}</p>
              </div>
              <div className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-1 font-sans text-[12px] text-muted sm:justify-end">
                <span className="tabular-nums">{dimensionsLabel(scape)}</span>
                <span>{difficultyLabel(scape.buildDifficulty)}</span>
                <Link
                  href={`/scapes/${scape.slug.current}`}
                  prefetch={false}
                  className="border-b border-line-strong pb-0.5 text-ink hover:border-moss"
                >
                  Open plan
                  <span className="sr-only"> for {scape.title}</span>
                </Link>
              </div>
            </li>
          ))}
        </ul>
      ) : null}

      <div className="mt-5">
        <Link
          href="/scapes"
          prefetch={false}
          className="border-b border-line-strong pb-0.5 font-sans text-[13px] text-ink hover:border-moss"
        >
          Browse the full scape library
        </Link>
      </div>
    </div>
  );
}
