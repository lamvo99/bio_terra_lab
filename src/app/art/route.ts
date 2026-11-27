import { isArtVariant } from "@/lib/content/art";
import { renderBotanicalSvg } from "@/lib/art/svg";

/**
 * Generated botanical artwork, served as a cacheable SVG.
 *
 * Rendering illustrations in their own response keeps page HTML small (cards
 * would otherwise embed tens of kilobytes of paths each) and lets the browser
 * cache the same artwork across pages.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const seed = (searchParams.get("seed") ?? "bioterralab").slice(0, 120);
  const variantParam = searchParams.get("variant") ?? "default";
  const variant = isArtVariant(variantParam) ? variantParam : "default";

  return new Response(renderBotanicalSvg(seed, variant), {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
