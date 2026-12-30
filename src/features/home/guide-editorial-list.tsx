import Link from "next/link";
import type { GuideSummary } from "@/types/content";
import { SanityImage } from "@/components/content/sanity-image";
import { ImageCredit } from "@/components/content/image-credit";
import { difficultyLabel } from "@/lib/content/labels";

const LAYOUTS = [
  {
    row: "md:grid-cols-12 md:items-end",
    figure: "md:col-span-7 md:row-start-1 md:col-start-1",
    aspect: "aspect-[3/2]",
    text: "md:col-span-4 md:row-start-1 md:col-start-9 md:pb-2",
  },
  {
    row: "md:grid-cols-12 md:items-center",
    figure: "md:col-span-4 md:row-start-1 md:col-start-8",
    aspect: "aspect-square",
    text: "md:col-span-5 md:row-start-1 md:col-start-2",
  },
  {
    row: "md:grid-cols-12 md:items-end",
    figure: "md:col-span-5 md:row-start-1 md:col-start-3",
    aspect: "aspect-[4/3]",
    text: "md:col-span-4 md:row-start-1 md:col-start-9 md:pb-2",
  },
] as const;

export function GuideEditorialList({ guides }: { guides: GuideSummary[] }) {
  if (guides.length === 0) return null;

  return (
    <div className="divide-y divide-line border-y border-line">
      {guides.map((guide, index) => {
        const layout = LAYOUTS[index % LAYOUTS.length]!;
        const hasImage = Boolean(guide.mainImage?.image?.asset?._ref);
        return (
          <article key={guide._id} className={`grid gap-5 py-8 first:pt-6 last:pb-6 ${layout.row}`}>
            <div className={layout.figure}>
              {hasImage ? (
                <>
                  <div className={`relative overflow-hidden bg-sunken ${layout.aspect}`}>
                    <SanityImage
                      image={guide.mainImage}
                      alt={guide.mainImage?.alt ?? guide.title}
                      sizes="(max-width: 768px) 100vw, 50vw"
                      priority={index === 0}
                    />
                  </div>
                  <ImageCredit image={guide.mainImage} />
                </>
              ) : (
                <div
                  className={`flex items-center justify-center border border-dashed border-line-strong bg-sunken/50 p-4 text-center ${layout.aspect}`}
                >
                  <span className="font-sans text-[12px] text-muted">No photograph yet</span>
                </div>
              )}
            </div>

            <div className={layout.text}>
              <p className="font-sans text-[12px] text-muted">{guide.category?.title ?? "Guide"}</p>
              <h3 className="mt-2 font-sans text-[1.55rem] font-semibold leading-[1.12] tracking-[-0.02em] text-ink sm:text-[1.85rem]">
                <Link href={`/guides/${guide.slug.current}`} className="hover:text-leaf">
                  {guide.title}
                </Link>
              </h3>
              <p className="mt-3 max-w-[46ch] font-serif text-[16px] leading-relaxed text-ink/85">{guide.summary}</p>
              <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 font-sans text-[12px] text-muted">
                <span>{difficultyLabel(guide.difficulty)}</span>
                {guide.readingTime ? <span>{guide.readingTime} min read</span> : null}
              </p>
              <Link
                href={`/guides/${guide.slug.current}`}
                prefetch={false}
                className="mt-3 inline-block border-b border-moss pb-0.5 font-sans text-[13px] font-medium text-ink hover:text-leaf"
              >
                Read the guide
                <span className="sr-only">: {guide.title}</span>
              </Link>
            </div>
          </article>
        );
      })}
    </div>
  );
}
