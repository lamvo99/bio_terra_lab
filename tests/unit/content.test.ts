import { describe, expect, it } from "vitest";
import { buildMetadata, truncateDescription, absoluteUrl } from "@/lib/seo/metadata";
import { extractFaqs } from "@/lib/content/portable-text";
import { isValidSlug, slugify } from "@/lib/utils/slug";
import { searchQuerySchema } from "@/lib/validation";
import { validateDocuments } from "../../scripts/sanity/validate";
import { allDocuments } from "../../scripts/sanity/content";

describe("slug helpers", () => {
  it("normalises titles into URL slugs", () => {
    expect(slugify("Ficus pumila 'Green Island'")).toBe("ficus-pumila-green-island");
    expect(slugify("  Moss & Ferns — Care  ")).toBe("moss-ferns-care");
    expect(slugify("Café au lait")).toBe("cafe-au-lait");
  });

  it("validates slug shape", () => {
    expect(isValidSlug("closed-terrarium")).toBe(true);
    expect(isValidSlug("Closed-Terrarium")).toBe(false);
    expect(isValidSlug("-leading")).toBe(false);
    expect(isValidSlug("")).toBe(false);
  });
});

describe("SEO metadata helper", () => {
  it("truncates descriptions at a word boundary", () => {
    const long = "word ".repeat(60);
    const result = truncateDescription(long, 50);
    expect(result.length).toBeLessThanOrEqual(51);
    expect(result.endsWith("…")).toBe(true);
  });

  it("builds canonical and Open Graph URLs", () => {
    const metadata = buildMetadata({
      title: "Creeping fig",
      description: "A fast climbing terrarium vine.",
      path: "/plants/ficus-pumila",
    });
    expect(metadata.alternates?.canonical).toContain("/plants/ficus-pumila");
    expect(metadata.openGraph?.title).toBe("Creeping fig");
    expect(metadata.robots).toMatchObject({ index: true });
  });

  it("supports noindex records", () => {
    const metadata = buildMetadata({ title: "Draft", path: "/draft", noIndex: true });
    expect(metadata.robots).toMatchObject({ index: false, follow: false });
  });

  it("creates absolute URLs without double slashes", () => {
    expect(absoluteUrl("/plants")).toMatch(/^https?:\/\/.+\/plants$/);
    expect(absoluteUrl("https://example.com/x")).toBe("https://example.com/x");
  });
});

describe("FAQ extraction", () => {
  it("reads visible common-question pairs and ignores other sections", () => {
    const block = (key: string, style: string, text: string) => ({
      _key: key,
      _type: "block" as const,
      style,
      markDefs: [],
      children: [{ _key: `${key}-span`, _type: "span" as const, text, marks: [] }],
    });
    const blocks = [
      block("a", "h2", "Common questions"),
      block("b", "h3", "Do I need a drainage layer?"),
      block("c", "normal", "Yes. It keeps roots out of standing water."),
      block("d", "h3", "How often should I open it?"),
      block("e", "normal", "When the glass stays wet or mould appears."),
      block("f", "h2", "Sources"),
      block("g", "normal", "Not a question."),
    ];
    expect(extractFaqs(blocks)).toEqual([
      { question: "Do I need a drainage layer?", answer: "Yes. It keeps roots out of standing water." },
      { question: "How often should I open it?", answer: "When the glass stays wet or mould appears." },
    ]);
  });

  it("returns no FAQ pairs when the section is absent", () => {
    expect(extractFaqs([])).toEqual([]);
  });
});

describe("search input validation", () => {
  it("accepts a normal query", () => {
    expect(searchQuerySchema.safeParse({ q: "moss" }).success).toBe(true);
  });

  it("rejects short, long and empty queries", () => {
    expect(searchQuerySchema.safeParse({ q: "a" }).success).toBe(false);
    expect(searchQuerySchema.safeParse({ q: "x".repeat(81) }).success).toBe(false);
    expect(searchQuerySchema.safeParse({ q: "   " }).success).toBe(false);
  });
});

describe("seed content integrity", () => {
  const result = validateDocuments(allDocuments);

  it("has no structural errors or broken references", () => {
    expect(result.errors).toEqual([]);
  });

  it("meets the required content targets", () => {
    expect(result.stats.total).toBeGreaterThan(150);
    expect(result.stats.byType.plant).toBeGreaterThanOrEqual(35);
    expect(result.stats.byType.material).toBeGreaterThanOrEqual(20);
    expect(result.stats.byType.substrate).toBeGreaterThanOrEqual(10);
    expect(result.stats.byType.terrariumType).toBeGreaterThanOrEqual(8);
    expect(result.stats.byType.scape).toBeGreaterThanOrEqual(12);
    expect(result.stats.byType.guide).toBeGreaterThanOrEqual(10);
    expect(result.stats.byType.article).toBeGreaterThanOrEqual(8);
    expect(result.stats.byType.glossaryTerm).toBeGreaterThanOrEqual(15);
    expect(result.stats.byType.problem).toBeGreaterThanOrEqual(12);
    expect(result.stats.byType.indoorGreenSpace).toBeGreaterThanOrEqual(6);
    expect(result.stats.byType.tool).toBeGreaterThanOrEqual(5);
  });

  it("includes the required moss and fern records", () => {
    expect(result.stats.plantsByGroup.moss ?? 0).toBeGreaterThanOrEqual(8);
    expect(result.stats.plantsByGroup.fern ?? 0).toBeGreaterThanOrEqual(5);
  });

  it("detects duplicate slugs", () => {
    const duplicate = validateDocuments([
      { _id: "a", _type: "tag", title: "A", slug: { current: "same" } },
      { _id: "b", _type: "tag", title: "B", slug: { current: "same" } },
    ]);
    expect(duplicate.errors.some((error) => error.includes("Duplicate slug"))).toBe(true);
  });

  it("detects broken references", () => {
    const broken = validateDocuments([
      { _id: "tag-a", _type: "tag", title: "A", slug: { current: "a" } },
      {
        _id: "material-a",
        _type: "material",
        title: "A",
        summary: "A material",
        materialType: "hardscape",
        slug: { current: "a" },
        relatedMaterials: [{ _type: "reference", _ref: "material-missing" }],
      },
    ]);
    expect(broken.errors.some((error) => error.includes("broken reference"))).toBe(true);
  });
});
