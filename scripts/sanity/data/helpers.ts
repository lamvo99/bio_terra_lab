/**
 * Content helpers for the seed dataset.
 *
 * These helpers only shape plain objects — no secrets, no network access.
 * The seed script validates and upserts them against the configured dataset.
 */

let counter = 0;

function key(prefix = "s"): string {
  counter += 1;
  return `${prefix}${counter.toString(36)}`;
}

export interface SeedDocument {
  _id: string;
  _type: string;
  [field: string]: unknown;
}

export const ref = (id: string) => ({ _type: "reference" as const, _ref: id });

export const slug = (current: string) => ({ _type: "slug" as const, current });

export const imageRef = (refId: string) => ({
  _type: "imageWithAlt" as const,
  image: { _type: "image" as const, asset: { _type: "reference" as const, _ref: refId } },
  alt: "",
});

function span(text: string) {
  return { _type: "span" as const, _key: key("span"), text, marks: [] as string[] };
}

export const pt = {
  p: (text: string) => ({
    _type: "block" as const,
    _key: key("block"),
    style: "normal",
    markDefs: [] as unknown[],
    children: [span(text)],
  }),
  h2: (text: string) => ({
    _type: "block" as const,
    _key: key("block"),
    style: "h2",
    markDefs: [] as unknown[],
    children: [span(text)],
  }),
  h3: (text: string) => ({
    _type: "block" as const,
    _key: key("block"),
    style: "h3",
    markDefs: [] as unknown[],
    children: [span(text)],
  }),
  pLinks: (parts: Array<string | { text: string; href: string }>) => {
    const markDefs: Array<{ _key: string; _type: "link"; href: string; openInNewTab: boolean }> = [];
    const children = parts.map((part) => {
      if (typeof part === "string") return span(part);
      const linkKey = key("link");
      markDefs.push({ _key: linkKey, _type: "link", href: part.href, openInNewTab: false });
      return { ...span(part.text), marks: [linkKey] };
    });
    return {
      _type: "block" as const,
      _key: key("block"),
      style: "normal",
      markDefs,
      children,
    };
  },
  quote: (text: string) => ({
    _type: "block" as const,
    _key: key("block"),
    style: "blockquote",
    markDefs: [] as unknown[],
    children: [span(text)],
  }),
  ul: (items: string[]) =>
    items.map((item) => ({
      _type: "block" as const,
      _key: key("block"),
      style: "normal",
      listItem: "bullet" as const,
      level: 1,
      markDefs: [] as unknown[],
      children: [span(item)],
    })),
  ol: (items: string[]) =>
    items.map((item) => ({
      _type: "block" as const,
      _key: key("block"),
      style: "normal",
      listItem: "number" as const,
      level: 1,
      markDefs: [] as unknown[],
      children: [span(item)],
    })),
  callout: (tone: "note" | "tip" | "caution", title: string, text: string) => ({
    _type: "calloutBlock" as const,
    _key: key("callout"),
    tone,
    title,
    text,
  }),
  diagram: (
    diagram:
      | "closed-layers"
      | "mould-cycle"
      | "open-vs-closed"
      | "drainage-layers"
      | "moss-contact"
      | "epiphyte-mount"
      | "paludarium-bank"
      | "gnat-life-cycle"
      | "mite-damage"
      | "root-health"
      | "algae-vs-cyano"
      | "anaerobic-zones"
      | "particle-functions"
      | "charcoal-saturation"
      | "abg-layers"
      | "coir-vs-peat"
      | "pruning-cut"
      | "begonia-crown"
      | "bog-water-level"
      | "mossarium-section"
      | "bottle-tools"
      | "desert-mounding"
      | "epiphyte-wall"
      | "waterline-section"
      | "light-falloff"
      | "desk-light"
      | "wicking"
      | "packing"
      | "pet-barrier"
      | "food-web"
      | "bioactive-vs-sterile"
      | "water-paths"
      | "glass-vs-acrylic"
      | "rebuild-decision",
    title: string,
    caption: string,
  ) => ({
    _type: "diagramBlock" as const,
    _key: key("diagram"),
    diagram,
    title,
    caption,
  }),
  table: (title: string, rows: string[][]) => ({
    _type: "tableBlock" as const,
    _key: key("table"),
    title,
    hasHeaderRow: true,
    rows: rows.map((cells) => ({ _type: "tableRow" as const, _key: key("row"), cells })),
  }),
};

/** Flattens mixed body helpers into a single portable-text array. */
export function body(parts: unknown[]): unknown[] {
  return parts.flat() as unknown[];
}

export function estimates(minutesToWords: number): number {
  return Math.max(1, Math.round(minutesToWords / 220));
}

export const REVIEW_DATE = "2026-10-18";

export function isoDate(daysAgo: number): string {
  const date = new Date("2026-11-20T09:00:00.000Z");
  date.setUTCDate(date.getUTCDate() - daysAgo);
  return date.toISOString();
}
