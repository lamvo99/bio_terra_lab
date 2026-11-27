import type { PortableTextBlock } from "@/types/content";

export function blockText(block: PortableTextBlock): string {
  return (block.children ?? []).map((child) => child.text).join("");
}

export function headingId(block: PortableTextBlock): string {
  return `h-${block._key}`;
}

export interface Heading {
  id: string;
  text: string;
  level: 2 | 3;
}

export function extractHeadings(blocks?: PortableTextBlock[] | null): Heading[] {
  if (!blocks) return [];
  return blocks
    .filter((block) => block._type === "block" && (block.style === "h2" || block.style === "h3"))
    .map((block) => ({
      id: headingId(block),
      text: blockText(block),
      level: block.style === "h2" ? (2 as const) : (3 as const),
    }))
    .filter((heading) => heading.text.trim().length > 0);
}

export function readingTime(blocks?: PortableTextBlock[] | null): number {
  if (!blocks) return 1;
  const words = blocks
    .filter((block) => block._type === "block")
    .map(blockText)
    .join(" ")
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}
