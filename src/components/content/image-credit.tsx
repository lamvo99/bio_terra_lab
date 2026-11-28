import type { ImageWithAlt } from "@/types/content";
import { cn } from "@/lib/utils";

/**
 * Image caption + attribution line. Rendered under hero images, gallery items
 * and inline content images. The metadata comes from Sanity, never hardcoded.
 */
export function ImageCredit({
  image,
  className,
  align = "left",
}: {
  image?: ImageWithAlt | null;
  className?: string;
  align?: "left" | "right";
}) {
  if (!image) return null;
  const hasCaption = Boolean(image.caption);
  const hasCredit = Boolean(image.creator || image.sourceName || image.licenseName);
  if (!hasCaption && !hasCredit) return null;

  return (
    <div
      className={cn(
        "mt-2.5 flex flex-col gap-1 text-[0.6875rem] leading-relaxed text-muted",
        align === "right" && "text-right",
        className,
      )}
    >
      {image.caption ? <span className="text-charcoal/80">{image.caption}</span> : null}
      {hasCredit ? (
        <span>
          {image.creator ? <span>{image.creator}</span> : null}
          {image.creator && image.sourceName ? <span aria-hidden="true"> · </span> : null}
          {image.sourceName ? (
            image.sourceUrl ? (
              <a
                href={image.sourceUrl}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="underline decoration-border underline-offset-2 hover:text-forest"
              >
                {image.sourceName}
              </a>
            ) : (
              <span>{image.sourceName}</span>
            )
          ) : null}
          {image.licenseName ? (
            <>
              <span aria-hidden="true"> · </span>
              {image.licenseUrl ? (
                <a
                  href={image.licenseUrl}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="underline decoration-border underline-offset-2 hover:text-forest"
                >
                  {image.licenseName}
                </a>
              ) : (
                <span>{image.licenseName}</span>
              )}
            </>
          ) : null}
        </span>
      ) : null}
    </div>
  );
}
