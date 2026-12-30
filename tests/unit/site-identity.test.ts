import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { allDocuments } from "../../scripts/sanity/content";

interface SeedDoc {
  _id: string;
  _type: string;
  name?: string;
  role?: string;
  bio?: string;
  contactEmail?: string;
  sources?: { _ref?: string }[];
  editorialConfidence?: string;
  toxicity?: string;
  toxicitySourceUrl?: string;
  confidence?: string;
}

const docs = allDocuments as unknown as SeedDoc[];
const root = process.cwd();
const oldEmail = ["hello", "bioterralab.com"].join("@");
const newEmail = "qingxun5201314@gmail.com";

function walk(dir: string, out: string[] = []): string[] {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === ".next") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if ([".ts", ".tsx"].includes(path.extname(entry.name))) out.push(full);
  }
  return out;
}

describe("site identity and source updates", () => {
  it("uses the owner-confirmed editor name and contact email without inventing credentials", () => {
    const settings = docs.find((doc) => doc._id === "siteSettings");
    expect(settings?.contactEmail).toBe(newEmail);

    const author = docs.find((doc) => doc._id === "author-editorial-team");
    expect(author?.name).toBe("Xing Zhuang");
    expect(author?.role).toBe("Editor");
    expect(author?.bio).toContain("Xing Zhuang is the editor");
    expect(author?.bio?.toLowerCase()).not.toMatch(/phd|professor|certified|years of experience/);
  });

  it(
    "contains no old contact email in app, schema or seed data",
    () => {
      const hits: string[] = [];
      for (const dir of ["src", "scripts/sanity", "sanity"]) {
        for (const file of walk(path.join(root, dir))) {
          if (fs.readFileSync(file, "utf8").includes(oldEmail)) hits.push(path.relative(root, file));
        }
      }
      expect(hits).toEqual([]);
    },
    30_000,
  );

  it("attaches verified extension sources to maintained guides and high-intent articles", () => {
    const extIds = new Set([
      "source-penn-state-closed-terrarium",
      "source-msstate-closed-terrarium",
      "source-isu-terrarium",
    ]);
    const guideIds = [
      "guide-build-closed-terrarium",
      "guide-maintain-terrarium",
      "guide-choose-container",
      "guide-drainage-layer",
      "guide-planting-terrarium",
      "guide-humidity-without-mould",
      "guide-troubleshoot-terrarium",
      "guide-choose-plants",
    ];
    for (const id of guideIds) {
      const guide = docs.find((doc) => doc._id === id);
      const refs = (guide?.sources ?? []).map((s) => s._ref);
      expect(refs.filter((ref) => ref && extIds.has(ref)).length, id).toBeGreaterThanOrEqual(3);
      expect(guide?.editorialConfidence, id).toBe("needs-review");
    }
    for (const id of ["guide-mount-epiphytes", "guide-cleanup-crew"]) {
      expect(docs.find((doc) => doc._id === id)?.editorialConfidence, id).toBe("community-observation");
    }
    const articleIds = [
      "article-beginner-closed-terrarium",
      "article-open-vs-closed",
      "article-drainage-and-substrate",
      "article-plants-for-miniature-forest",
      "article-preventing-mold",
      "article-how-often-to-water-a-terrarium",
    ];
    for (const id of articleIds) {
      const article = docs.find((doc) => doc._id === id);
      const refs = (article?.sources ?? []).map((s) => s._ref);
      expect(refs.filter((ref) => ref && extIds.has(ref)).length, id).toBeGreaterThanOrEqual(3);
      expect(article?.editorialConfidence, id).toBe("needs-review");
    }
  });

  it("keeps unverified pet-toxicity values explicit and species-specific ASPCA URLs for verified records", () => {
    const plants = docs.filter((doc) => doc._type === "plant");
    for (const id of ["plant-asplenium-nidus", "plant-adiantum-raddianum", "plant-maranta-leuconeura"]) {
      const plant = docs.find((doc) => doc._id === id);
      expect(plant?.toxicity, id).toBe("unknown");
      expect(plant?.editorialConfidence, id).toBe("needs-review");
    }
    const withUrls = plants.filter((plant) => typeof plant.toxicitySourceUrl === "string" && plant.toxicitySourceUrl.includes("aspca.org"));
    expect(withUrls.length).toBeGreaterThanOrEqual(9);
    for (const plant of withUrls) {
      expect(plant.toxicitySourceUrl, plant._id).toMatch(/toxic-and-non-toxic-plants\/[a-z0-9-]+$/);
    }
  });
});
