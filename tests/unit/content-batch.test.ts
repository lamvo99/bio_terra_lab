import { describe, expect, it } from "vitest";
import { allDocuments } from "../../scripts/sanity/content";

const batchOne = [
  "article-fungus-gnats-terrarium",
  "article-spider-mites-terrarium",
  "article-root-rot-vs-underwatering",
  "article-algae-terrarium-glass",
  "article-sour-smell-terrarium",
];

const batchTwo = [
  "article-akadama-pumice-lava-rock",
  "article-activated-charcoal-terrarium",
  "article-coco-coir-vs-peat-moss",
  "article-perlite-vermiculite-sand",
  "article-abg-mix-recipe",
];

const batchThree = [
  "article-fittonia-terrarium-care",
  "article-peperomia-terrarium-care",
  "article-ficus-pumila-terrarium",
  "article-begonia-rex-terrarium",
  "article-carnivorous-plants-terrarium",
];

const batchFour = [
  "article-mossarium-build",
  "article-bottle-garden-design",
  "article-desert-terrarium-design",
  "article-epiphyte-wall-design",
  "article-paludarium-waterline-design",
];

const batchFive = [
  "article-low-light-terrarium-plants",
  "article-desk-terrarium-setup",
  "article-terrarium-vacation-care",
  "article-moving-terrarium",
  "article-pet-safe-terrarium-plants",
];

const batchSix = [
  "article-springtails-vs-isopods",
  "article-bioactive-vs-sterile-terrarium",
  "article-misting-vs-watering-terrarium",
  "article-glass-vs-acrylic-terrarium",
  "article-rebuild-vs-rescue-terrarium",
];

const batchIds = [...batchOne, ...batchTwo, ...batchThree, ...batchFour, ...batchFive, ...batchSix];

interface BlockChild {
  text?: string;
}

interface Block {
  _type: string;
  children?: BlockChild[];
  markDefs?: Array<{ _type?: string; href?: string }>;
}

interface Draft {
  _id: string;
  body?: Block[];
  summary: string;
  status?: string;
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

describe("published batches", () => {
  const drafts = (allDocuments as unknown as Draft[]).filter((doc) => batchIds.includes(doc._id));

  it("contains all thirty drafted articles", () => {
    expect(drafts).toHaveLength(batchIds.length);
  });

  it("keeps every draft between 1,000 and 2,000 words", () => {
    for (const draft of drafts) {
      const words = wordCount(draft.body ?? []);
      expect(words, draft._id).toBeGreaterThanOrEqual(1000);
      expect(words, draft._id).toBeLessThanOrEqual(2000);
    }
  });

  it("keeps meta descriptions within the SERP range", () => {
    for (const draft of drafts) {
      expect(draft.summary.length, draft._id).toBeGreaterThanOrEqual(140);
      expect(draft.summary.length, draft._id).toBeLessThanOrEqual(160);
    }
  });

  it("publishes every batch article", () => {
    for (const draft of drafts) {
      expect(draft.status, draft._id).toBe("published");
    }
  });

  it("gives every draft a diagram and at least one internal link", () => {
    for (const draft of drafts) {
      const blocks = draft.body ?? [];
      expect(blocks.some((block) => block._type === "diagramBlock"), draft._id).toBe(true);
      const links = blocks
        .flatMap((block) => block.markDefs ?? [])
        .filter((definition) => definition._type === "link" && definition.href);
      expect(links.length, draft._id).toBeGreaterThan(0);
      for (const link of links) expect(link.href?.startsWith("/"), draft._id).toBe(true);
    }
  });
});
