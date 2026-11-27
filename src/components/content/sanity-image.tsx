import Image from "next/image";
import type { ImageWithAlt } from "@/types/content";
import { urlForImage } from "@/sanity/lib/image";
import { artUrl } from "@/lib/content/art";
import { cn } from "@/lib/utils";

type Variant = "tropical" | "fern" | "moss" | "stone" | "water" | "desert" | "carnivorous" | "default";

interface SanityImageProps {
  image?: ImageWithAlt | null;
  fallbackSeed: string;
  fallbackVariant?: Variant;
  alt?: string;
  sizes?: string;
  priority?: boolean;
  className?: string;
  imageClassName?: string;
}

/**
 * Renders an uploaded Sanity image through the image CDN, or generated
 * botanical artwork served from the cached `/api/art` route when no licensed
 * photograph exists.
 */
export function SanityImage({
  image,
  fallbackSeed,
  fallbackVariant = "default",
  alt,
  sizes = "(max-width: 768px) 100vw, 50vw",
  priority,
  className,
  imageClassName,
}: SanityImageProps) {
  const asset = image?.image?.asset;
  const builder = asset ? urlForImage(image.image) : null;

  if (builder) {
    const src = builder.width(1800).url();
    return (
      <span className={cn("relative block h-full w-full overflow-hidden bg-cream", className)}>
        <Image
          src={src}
          alt={alt ?? image?.alt ?? "Terrarium photograph"}
          fill
          sizes={sizes}
          priority={priority}
          loader={({ width, quality }) => builder.width(width).quality(quality ?? 80).url()}
          className={cn("object-cover", imageClassName)}
        />
      </span>
    );
  }

  return (
    <span className={cn("relative block h-full w-full overflow-hidden bg-cream", className)}>
      {/* Generated SVG is a local, immutable asset; next/image would add no value for it. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={artUrl(fallbackSeed, fallbackVariant)}
        alt={alt ?? ""}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        decoding="async"
        className={cn("h-full w-full object-cover", imageClassName)}
      />
    </span>
  );
}
