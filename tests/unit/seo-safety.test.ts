import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const root = process.cwd();
const sourceRoots = ["src", "scripts/sanity", "sanity"].map((dir) => path.join(root, dir));
const sourceExtensions = new Set([".ts", ".tsx", ".js", ".jsx", ".css"]);
const mojibakePatterns = [
  String.fromCharCode(0x00e2, 0x20ac), // common UTF-8 -> Windows-1252 dash/quote mojibake
  String.fromCharCode(0x00c2, 0x00b7), // middle dot mojibake
  String.fromCharCode(0x00c3),
  /\uFFFD/,
];

function walk(dir: string, out: string[] = []): string[] {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === ".next") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (sourceExtensions.has(path.extname(entry.name))) out.push(full);
  }
  return out;
}

function hasMojibake(line: string): boolean {
  return mojibakePatterns.some((pattern) =>
    typeof pattern === "string" ? line.includes(pattern) : pattern.test(line),
  );
}

describe("SEO safety regressions", () => {
  it(
    "contains no mojibake in source, content seed data or schema files",
    () => {
      const hits: string[] = [];
      for (const dir of sourceRoots) {
        for (const file of walk(dir)) {
          const lines = fs.readFileSync(file, "utf8").split(/\r?\n/);
          lines.forEach((line, index) => {
            if (hasMojibake(line)) hits.push(`${path.relative(root, file)}:${index + 1}`);
          });
        }
      }
      expect(hits).toEqual([]);
    },
    30_000,
  );

  it("does not emit FAQPage rich-result markup or the old loading placeholder", () => {
    const guidePage = fs.readFileSync(path.join(root, "src/app/(site)/guides/[slug]/page.tsx"), "utf8");
    const articlePage = fs.readFileSync(path.join(root, "src/app/(site)/blog/[slug]/page.tsx"), "utf8");
    expect(guidePage).not.toContain("FAQPage");
    expect(articlePage).not.toContain("FAQPage");
    expect(fs.existsSync(path.join(root, "src/app/(site)/loading.tsx"))).toBe(false);
  });
});
