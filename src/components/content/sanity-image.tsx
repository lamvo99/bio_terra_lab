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
  /** Show the "Specimen illustration" plate when no asset exists. Disable for purely decorative slots. */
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
      <span className={cn("relative block h-full w-full overflow-hidden bg-sunken", className)}>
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
        "relative flex h-full w-full items-center justify-center overflow-hidden border border-dashed border-line-strong bg-sunken p-2",
        className,
      )}
    >
      {showPendingLabel ? (
        <span className="max-w-[12rem] text-center font-sans text-[11px] leading-snug text-muted">
          No photograph yet
        </span>
      ) : null}
    </span>
  );
}
