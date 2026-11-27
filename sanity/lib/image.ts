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

