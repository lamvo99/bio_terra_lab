import type { PortableTextBlock } from "@/types/content";
import { slugify } from "@/lib/utils/slug";

export function blockText(block: PortableTextBlock): string {
  return (block.children ?? []).map((child) => child.text).join("");
}

export function headingId(block: PortableTextBlock): string {
  const slug = slugify(blockText(block));
  return slug || `section-${block._key}`;
}

export function headingIdMap(blocks?: PortableTextBlock[] | null): Map<string, string> {
  const ids = new Map<string, string>();
  const used = new Map<string, number>();
  for (const block of blocks ?? []) {
    if (block._type !== "block" || (block.style !== "h2" && block.style !== "h3")) continue;
    const base = headingId(block);
    const count = used.get(base) ?? 0;
    used.set(base, count + 1);
    ids.set(block._key, count === 0 ? base : `${base}-${count + 1}`);
  }
  return ids;
}

export interface Heading {
  id: string;
  text: string;
  level: 2 | 3;
}

export function extractHeadings(blocks?: PortableTextBlock[] | null): Heading[] {
  if (!blocks) return [];
  const ids = headingIdMap(blocks);
  return blocks
    .filter((block) => block._type === "block" && (block.style === "h2" || block.style === "h3"))
    .map((block) => ({
      id: ids.get(block._key) ?? headingId(block),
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

export interface FaqPair {
  question: string;
  answer: string;
}

/**
 * Reads a visible "Common questions" section into FAQ pairs. The section is
 * opt-in: only H3 questions followed by paragraph/list text are included.
 */
export function extractFaqs(blocks?: PortableTextBlock[] | null): FaqPair[] {
  if (!blocks) return [];
  const faqs: FaqPair[] = [];
  let inSection = false;
  let question: string | null = null;
  let answer: string[] = [];

  const flush = () => {
    if (question && answer.length > 0) {
      faqs.push({ question, answer: answer.join(" ").replace(/\s+/g, " ").trim() });
    }
    question = null;
    answer = [];
  };

  for (const block of blocks) {
    if (block._type !== "block") continue;
    const text = blockText(block).trim();
    if (!text) continue;
    if (block.style === "h2") {
      flush();
      inSection = /^common questions$/i.test(text);
      continue;
    }
    if (!inSection) continue;
    if (block.style === "h3") {
      flush();
      question = text;
      continue;
    }
    if (question && (block.style === "normal" || block.style === "blockquote" || block.listItem)) {
      answer.push(text);
    }
  }
  flush();
  return faqs.filter((faq) => faq.question.length > 0 && faq.answer.length > 0);
}

