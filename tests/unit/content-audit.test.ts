import { describe, expect, it } from "vitest";
import { allDocuments } from "../../scripts/sanity/content";

interface BlockChild {
  text?: string;
}

interface Block {
  _type: string;
  style?: string;
  children?: BlockChild[];
}

interface Doc {
  _id: string;
  _type: string;
  status?: string;
  summary: string;
  body?: Block[];
}

function wordCount(body: Block[]): number {
  return body
    .map((block) => {
      if (block._type !== "block") return "";
      return (block.children ?? []).map((child) => child.text ?? "").join(" ");
    })
    .join(" ")
    .split(/\s+/)
    .filter(Boolean).length;
}

function headingCounts(body: Block[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const block of body) {
    if (block._type !== "block" || block.style !== "h2") continue;
    const text = (block.children ?? []).map((child) => child.text ?? "").join("");
    counts.set(text, (counts.get(text) ?? 0) + 1);
  }
  return counts;
}

describe("published content audit", () => {
  const published = (allDocuments as unknown as Doc[]).filter((doc) => doc.status === "published");
  const articles = published.filter((doc) => doc._type === "article");
  const guides = published.filter((doc) => doc._type === "guide");

  it("has published articles at the 1,000-word floor", () => {
    for (const article of articles) {
      expect(wordCount(article.body ?? []), article._id).toBeGreaterThanOrEqual(1000);
    }
  });

  it("has published guides at the 700-word floor", () => {
    for (const guide of guides) {
      expect(wordCount(guide.body ?? []), guide._id).toBeGreaterThanOrEqual(700);
    }
  });

  it("keeps published meta descriptions within 140–160 characters", () => {
    for (const doc of [...articles, ...guides]) {
      expect(doc.summary.length, doc._id).toBeGreaterThanOrEqual(140);
      expect(doc.summary.length, doc._id).toBeLessThanOrEqual(160);
    }
  });

  it("does not repeat an H2 in a published page", () => {
    for (const doc of [...articles, ...guides]) {
      for (const [heading, count] of headingCounts(doc.body ?? [])) {
        expect(count, `${doc._id}: ${heading}`).toBe(1);
      }
    }
  });
});
