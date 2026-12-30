import { describe, expect, it, vi } from "vitest";
import {
  BIOME_SEO,
  WORLD_GUIDE_UPDATED,
  WORLD_TERRARIUM_GUIDES_PATH,
  biomeGuidePath,
  buildRegionSeo,
  getBiomeSeo,
  isWorldBiomeId,
} from "@/content/world/seo";
import { worldRegions } from "@/content/world/regions";
import { WORLD_BIOMES } from "@/content/world/taxonomy";
import { buildMetadata } from "@/lib/seo/metadata";
import { siteUrl } from "@/sanity/env";

vi.mock("@/lib/sanity/fetch", () => ({
  sanityFetch: vi.fn(async () => ({
    plants: [],
    materials: [],
    substrates: [],
    terrariumTypes: [],
    scapes: [],
    guides: [],
    articles: [],
    problems: [],
    glossary: [],
    indoorSpaces: [],
  })),
}));

const TITLE_SUFFIX = " | BioTerraLab";
const MAX_TITLE_WITH_BRAND = 60;
const MAX_DESCRIPTION = 158;

describe("World terrarium guide SEO", () => {
  it("maps every biome to a unique, complete search landing page", () => {
    expect(Object.keys(BIOME_SEO).sort()).toEqual(WORLD_BIOMES.map((biome) => biome.id).sort());
    const titles = new Set<string>();
    const descriptions = new Set<string>();
    const primaryKeywords = new Set<string>();
    const headings = new Set<string>();

    for (const biome of WORLD_BIOMES) {
      const seo = BIOME_SEO[biome.id];
      expect(seo.slug, `${biome.id} slug`).toBe(biome.id);
      expect(seo.metaTitle.length + TITLE_SUFFIX.length, `${biome.id} title length`).toBeLessThanOrEqual(
        MAX_TITLE_WITH_BRAND,
      );
      expect(seo.metaDescription.length, `${biome.id} description length`).toBeLessThanOrEqual(MAX_DESCRIPTION);
      expect(seo.metaDescription.length, `${biome.id} description substance`).toBeGreaterThan(110);
      expect(seo.intro.length, `${biome.id} intro`).toBeGreaterThan(120);
      expect(seo.keywords.length, `${biome.id} keyword count`).toBeGreaterThanOrEqual(5);
      expect(seo.keywords[0], `${biome.id} first keyword`).toBe(seo.primaryKeyword);
      expect(seo.keywords, `${biome.id} keywords include primary`).toContain(seo.primaryKeyword);
      for (const token of seo.primaryKeyword.toLowerCase().split(/\s+/)) {
        expect(seo.metaDescription.toLowerCase(), `${biome.id} description contains "${token}"`).toContain(token);
        expect(seo.h1.toLowerCase(), `${biome.id} H1 contains "${token}"`).toContain(token);
      }
      expect(seo.howToName.length, `${biome.id} how-to name`).toBeGreaterThan(20);
      expect(seo.updatedAt, `${biome.id} updated date`).toBe(WORLD_GUIDE_UPDATED);
      expect(seo.recommendedRegionSlug, `${biome.id} recommended region`).toBeTruthy();

      expect(titles.has(seo.metaTitle), `${biome.id} duplicate title`).toBe(false);
      titles.add(seo.metaTitle);
      expect(descriptions.has(seo.metaDescription), `${biome.id} duplicate description`).toBe(false);
      descriptions.add(seo.metaDescription);
      expect(primaryKeywords.has(seo.primaryKeyword), `${biome.id} duplicate primary keyword`).toBe(false);
      primaryKeywords.add(seo.primaryKeyword);
      expect(headings.has(seo.h1), `${biome.id} duplicate H1`).toBe(false);
      headings.add(seo.h1);
    }
  });

  it("answers real long-tail questions on every landing page", () => {
    for (const biome of WORLD_BIOMES) {
      const seo = BIOME_SEO[biome.id];
      expect(seo.faqs.length, `${biome.id} FAQ count`).toBeGreaterThanOrEqual(3);
      const questions = new Set<string>();
      for (const faq of seo.faqs) {
        expect(faq.question.endsWith("?"), `${biome.id} question mark`).toBe(true);
        expect(faq.question.length, `${biome.id} question length`).toBeGreaterThan(25);
        expect(faq.answer.length, `${biome.id} answer length`).toBeGreaterThan(80);
        expect(questions.has(faq.question), `${biome.id} duplicate question`).toBe(false);
        questions.add(faq.question);
      }
    }
  });

  it("points each biome guide at real regions and unique region metadata", () => {
    const regionsBySlug = new Map(worldRegions.map((region) => [region.slug, region]));
    for (const biome of WORLD_BIOMES) {
      const matchingRegions = worldRegions.filter((region) => region.biome === biome.id);
      expect(matchingRegions.length, `${biome.id} has regions`).toBeGreaterThan(0);
      const recommended = regionsBySlug.get(BIOME_SEO[biome.id].recommendedRegionSlug);
      expect(recommended, `${biome.id} recommended region exists`).toBeTruthy();
      expect(recommended?.biome, `${biome.id} recommended region biome`).toBe(biome.id);
    }

    const regionTitles = new Set<string>();
    const regionDescriptions = new Set<string>();
    for (const region of worldRegions) {
      const seo = buildRegionSeo(region);
      expect(seo.title.length + TITLE_SUFFIX.length, `${region.slug} title length`).toBeLessThanOrEqual(
        MAX_TITLE_WITH_BRAND,
      );
      expect(seo.description.length, `${region.slug} description length`).toBeLessThanOrEqual(MAX_DESCRIPTION);
      expect(seo.keywords, `${region.slug} keywords`).toContain(BIOME_SEO[region.biome].primaryKeyword);
      if (region.biome !== "coral-reef") {
        expect(seo.keywords, `${region.slug} region keyword`).toContain(
          `${region.name.toLowerCase()} terrarium`,
        );
      }
      expect(regionTitles.has(seo.title), `${region.slug} duplicate title`).toBe(false);
      regionTitles.add(seo.title);
      expect(regionDescriptions.has(seo.description), `${region.slug} duplicate description`).toBe(false);
      regionDescriptions.add(seo.description);

      if (region.biome === "coral-reef") {
        expect(seo.title).toContain("Reef");
        expect(seo.description.toLowerCase()).toContain("cannot live in a terrarium");
      } else {
        expect(seo.title, `${region.slug} terrarium title`).toContain("Terrarium");
        expect(seo.description.toLowerCase(), `${region.slug} terrarium description`).toContain(
          "terrarium guide",
        );
      }
    }
  });

  it("builds indexable metadata with canonical, keywords and article Open Graph data", () => {
    const seo = getBiomeSeo("tropical-rainforest");
    expect(seo).toBeTruthy();
    expect(biomeGuidePath("tropical-rainforest")).toBe("/world/terrarium-guides/tropical-rainforest");
    expect(WORLD_TERRARIUM_GUIDES_PATH).toBe("/world/terrarium-guides");
    expect(getBiomeSeo("not-a-biome")).toBeUndefined();
    expect(isWorldBiomeId("desert")).toBe(true);
    expect(isWorldBiomeId("savanna")).toBe(false);

    const metadata = buildMetadata({
      title: seo!.metaTitle,
      description: seo!.metaDescription,
      keywords: seo!.keywords,
      path: biomeGuidePath("tropical-rainforest"),
      type: "article",
      publishedTime: seo!.updatedAt,
      modifiedTime: seo!.updatedAt,
      authors: ["BioTerraLab Editorial"],
    });

    expect(metadata.title).toBe(seo!.metaTitle);
    expect(metadata.description).toBe(seo!.metaDescription);
    expect(metadata.keywords).toEqual(seo!.keywords);
    expect(metadata.robots).toMatchObject({ index: true, follow: true });
    expect(metadata.alternates?.canonical).toBe(`${siteUrl}/world/terrarium-guides/tropical-rainforest`);
    expect(metadata.openGraph).toMatchObject({
      type: "article",
      url: `${siteUrl}/world/terrarium-guides/tropical-rainforest`,
    });
  });

  it("exposes the hub and all nine guides in the sitemap", async () => {
    const { default: sitemap } = await import("@/app/sitemap");
    const routes = await sitemap();
    const urls = routes.map((route) => route.url);
    expect(urls).toContain(`${siteUrl}${WORLD_TERRARIUM_GUIDES_PATH}`);
    for (const biome of WORLD_BIOMES) {
      expect(urls, `${biome.id} sitemap entry`).toContain(`${siteUrl}${biomeGuidePath(biome.id)}`);
    }
    for (const region of worldRegions) {
      expect(urls, `${region.slug} region sitemap entry`).toContain(`${siteUrl}/world/${region.slug}`);
    }
  });

});
