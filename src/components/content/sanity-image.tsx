import type { ImageWithAlt } from "@/types/content";
import { urlForImage } from "@/sanity/lib/image";
import { cn } from "@/lib/utils";

interface SanityImageProps {
  image?: ImageWithAlt | null;
  fallbackSeed?: string;
  alt?: string;
  sizes?: string;
  priority?: boolean;
  className?: string;
  imageClassName?: string;
  /** Show the "No verified photograph" plate when no asset exists. Disable for purely decorative slots. */
  showPendingLabel?: boolean;
}

const WIDTHS = [400, 640, 900, 1200, 1600, 2000];

/**
 * Renders an uploaded Sanity image through the Sanity image CDN.
 *
 * A plain responsive <img> is used deliberately: the Sanity CDN already
 * handles format negotiation (AVIF/WebP) and resizing, and passing a custom
 * loader function across the Server/Client Component boundary is not allowed.
 */
export function SanityImage({
  image,
  alt,
  sizes = "(max-width: 768px) 100vw, 50vw",
  priority,
  className,
  imageClassName,
  showPendingLabel = true,
}: SanityImageProps) {
  const asset = image?.image?.asset;
  const builder = asset ? urlForImage(image.image) : null;

  if (builder) {
    const src = builder.width(1200).url();
    const srcSet = WIDTHS.map((width) => `${builder.width(width).quality(82).url()} ${width}w`).join(", ");
    return (
      <span className={cn("relative block h-full w-full overflow-hidden bg-mist", className)}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          srcSet={srcSet}
          sizes={sizes}
          alt={alt ?? image?.alt ?? "Ecological photograph"}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          decoding="async"
          className={cn("h-full w-full object-cover", imageClassName)}
        />
      </span>
    );
  }

  return (
    <span
      className={cn(
        "relative flex h-full w-full items-center justify-center overflow-hidden bg-deep-forest",
        className,
      )}
    >
      <span aria-hidden="true" className="absolute inset-3 border border-cream/15" />
      <span className="relative flex flex-col items-center gap-3 px-4 text-center">
        <svg viewBox="0 0 40 24" className="h-7 w-14 text-cream/30" fill="none" aria-hidden="true">
          <path d="M2 20h36M7 20V9m0 3c0-3 2.2-5 5.5-5 0 3-2.2 5-5.5 5Zm0 4c0-2.5-1.8-4-4.5-4 0 2.5 1.9 4 4.5 4Zm22 4V6m0 3c0-3 2.2-5 5.5-5 0 3-2.2 5-5.5 5Zm0 4c0-2.5-1.8-4-4.5-4 0 2.5 1.9 4 4.5 4Z" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
        </svg>
        {showPendingLabel ? (
          <>
            <span aria-hidden="true" className="h-px w-6 bg-cream/20" />
            <span className="max-w-[11rem] text-[0.5625rem] font-medium uppercase tracking-[0.16em] text-cream/70">
              No verified photograph
            </span>
          </>
        ) : null}
      </span>
    </span>
  );
}
