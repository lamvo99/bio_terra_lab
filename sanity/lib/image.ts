import { createImageUrlBuilder, type ImageUrlBuilder } from "@sanity/image-url";
import type { Image } from "sanity";
import { dataset, projectId } from "../env";

const builder = createImageUrlBuilder({ projectId, dataset });

interface ImageSource {
  _type?: string;
  asset?: { _ref?: string; _type?: string } | null;
  hotspot?: Image["hotspot"] | null;
  crop?: Image["crop"] | null;
}

export function urlForImage(source: ImageSource | null | undefined): ImageUrlBuilder | null {
  if (!source?.asset?._ref) return null;
  return builder.image(source as Image).auto("format").fit("max");
}

/** Returns a sized CDN URL, or null when the document has no image. */
export function imageUrl(
  source: ImageSource | null | undefined,
  width: number,
  height?: number,
  quality = 82,
): string | null {
  const sized = urlForImage(source);
  if (!sized) return null;
  const builderWithSize = height ? sized.width(width).height(height) : sized.width(width);
  return builderWithSize.quality(quality).url();
}

