import type { LayoutPlan, PlannerView } from "@/features/scapes/types";
import { formatMeasurement } from "@/features/scapes/lib/geometry";
import { planToJson } from "@/features/scapes/lib/plan";

const COLORS = {
  ink: "#1f3028",
  muted: "#59685d",
  line: "#d9e1d2",
  paper: "#fffdf8",
  page: "#f8f5ec",
  sunken: "#e9efe3",
  leaf: "#47702f",
  leafWash: "#e4eed7",
  clay: "#8f5230",
  clayWash: "#f7e5da",
  teal: "#4f8b7d",
  tealWash: "#dcece6",
  danger: "#963827",
};

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function itemFill(source: "plant" | "hardscape"): string {
  return source === "plant" ? COLORS.leafWash : COLORS.clayWash;
}

function itemStroke(source: "plant" | "hardscape"): string {
  return source === "plant" ? COLORS.leaf : COLORS.clay;
}

export function buildLayoutSvg(plan: LayoutPlan, view: PlannerView, warnings = 0): string {
  const { settings, items } = plan;
  const widthCm = settings.widthCm;
  const heightCm = view === "top" ? settings.depthCm : settings.heightCm;
  const scale = Math.max(2, Math.min(6, 1000 / Math.max(widthCm, heightCm)));
  const margin = 42;
  const header = 92;
  const legend = 74 + Math.min(6, items.length) * 18;
  const canvasWidth = widthCm * scale;
  const canvasHeight = heightCm * scale;
  const svgWidth = canvasWidth + margin * 2;
  const svgHeight = canvasHeight + margin * 2 + header + legend;

  const gridLines: string[] = [];
  for (let x = 0; x <= widthCm; x += 5) {
    gridLines.push(
      `<line x1="${margin + x * scale}" y1="${margin + header}" x2="${margin + x * scale}" y2="${margin + header + canvasHeight}" stroke="${COLORS.line}" stroke-width="0.6" opacity="0.7"/>`,
    );
  }
  for (let y = 0; y <= heightCm; y += 5) {
    gridLines.push(
      `<line x1="${margin}" y1="${margin + header + y * scale}" x2="${margin + canvasWidth}" y2="${margin + header + y * scale}" stroke="${COLORS.line}" stroke-width="0.6" opacity="0.7"/>`,
    );
  }

  const substrate =
    view === "section"
      ? `<rect x="${margin}" y="${margin + header + (settings.heightCm - settings.substrateCm) * scale}" width="${canvasWidth}" height="${settings.substrateCm * scale}" fill="${COLORS.clay}" opacity="0.22"/>`
      : "";

  const renderedItems = items.map((item) => {
    if (view === "top") {
      const x = margin + item.xCm * scale;
      const y = margin + header + item.zCm * scale;
      const w = item.widthCm * scale;
      const d = item.depthCm * scale;
      return `<g transform="translate(${x} ${y}) rotate(${item.rotation})">
        <rect x="${-w / 2}" y="${-d / 2}" width="${w}" height="${d}" rx="4" fill="${itemFill(item.source)}" stroke="${itemStroke(item.source)}" stroke-width="1.2"/>
        <text x="0" y="3" text-anchor="middle" font-family="Hanken Grotesk, Segoe UI, sans-serif" font-size="8" fill="${COLORS.ink}" opacity="0.9">${escapeXml(item.name)}</text>
      </g>`;
    }
    const x = margin + (item.xCm - item.widthCm / 2) * scale;
    const y = margin + header + (settings.heightCm - item.yCm - item.heightCm) * scale;
    return `<g>
      <rect x="${x}" y="${y}" width="${item.widthCm * scale}" height="${item.heightCm * scale}" rx="4" fill="${itemFill(item.source)}" stroke="${itemStroke(item.source)}" stroke-width="1.2"/>
      <text x="${x + 4}" y="${y + 12}" font-family="Hanken Grotesk, Segoe UI, sans-serif" font-size="8" fill="${COLORS.ink}">${escapeXml(item.name)}</text>
    </g>`;
  });

  const listedItems = items.slice(0, 6).map((item, index) => {
    const y = margin + header + canvasHeight + 30 + index * 18;
    return `<text x="${margin}" y="${y}" font-family="Hanken Grotesk, Segoe UI, sans-serif" font-size="9" fill="${COLORS.ink}">${String(index + 1).padStart(2, "0")} · ${escapeXml(item.name)} — ${formatMeasurement(item.widthCm)} × ${formatMeasurement(item.depthCm)} × ${formatMeasurement(item.heightCm)} cm${item.sizeEstimated ? " (estimated)" : ""}</text>`;
  });
  if (items.length > 6) {
    const y = margin + header + canvasHeight + 30 + 6 * 18;
    listedItems.push(
      `<text x="${margin}" y="${y}" font-family="Hanken Grotesk, Segoe UI, sans-serif" font-size="9" fill="${COLORS.muted}">+ ${items.length - 6} more objects in the plan</text>`,
    );
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${svgWidth}" height="${svgHeight}" viewBox="0 0 ${svgWidth} ${svgHeight}" role="img" aria-label="${escapeXml(settings.name)} — ${view === "top" ? "top view" : "front section"}">
    <rect width="${svgWidth}" height="${svgHeight}" fill="${COLORS.paper}"/>
    <text x="${margin}" y="34" font-family="Fraunces, Georgia, serif" font-size="24" fill="${COLORS.ink}">${escapeXml(settings.name)}</text>
    <text x="${margin}" y="54" font-family="Hanken Grotesk, Segoe UI, sans-serif" font-size="10" fill="${COLORS.muted}">${view === "top" ? "Top view" : "Front section"} · ${settings.widthCm} × ${settings.depthCm} × ${settings.heightCm} cm internal · substrate ${settings.substrateCm} cm</text>
    <text x="${margin}" y="70" font-family="Hanken Grotesk, Segoe UI, sans-serif" font-size="9" fill="${COLORS.muted}">1 unit = 1 cm · ${items.length} objects${warnings ? ` · ${warnings} plan note${warnings === 1 ? "" : "s"}` : ""}</text>
    <rect x="${margin}" y="${margin + header}" width="${canvasWidth}" height="${canvasHeight}" fill="${COLORS.page}" stroke="${COLORS.ink}" stroke-width="1.2"/>
    ${gridLines.join("")}
    ${substrate}
    ${renderedItems.join("")}
    <text x="${margin}" y="${margin + header + canvasHeight + 16}" font-family="Hanken Grotesk, Segoe UI, sans-serif" font-size="8" fill="${COLORS.muted}">${view === "top" ? "Back" : "Tank floor"} ↑ · ${view === "top" ? "Front" : "Tank top"} ↓</text>
    ${listedItems.join("")}
  </svg>`;
}

export function buildPrintHtml(plan: LayoutPlan, view: PlannerView, warnings: number): string {
  const svg = buildLayoutSvg(plan, view, warnings);
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeXml(plan.settings.name)} — BioTerraLab plan</title>
<style>
  body { margin: 24px; font-family: "Hanken Grotesk", "Segoe UI", sans-serif; color: #1f3028; background: #f8f5ec; }
  .sheet { max-width: 1100px; margin: 0 auto; background: #fffdf8; padding: 24px; border: 1px solid #d9e1d2; }
  svg { width: 100%; height: auto; display: block; }
  h1 { font-family: Georgia, serif; font-size: 24px; margin: 0 0 6px; }
  p { color: #59685d; font-size: 12px; line-height: 1.5; }
  .note { margin-top: 18px; border-top: 1px solid #d9e1d2; padding-top: 12px; }
  @media print { body { margin: 0; background: #fff; } .sheet { border: 0; padding: 0; } }
</style>
</head>
<body>
<div class="sheet">
  <h1>${escapeXml(plan.settings.name)}</h1>
  <p>${plan.settings.widthCm} × ${plan.settings.depthCm} × ${plan.settings.heightCm} cm internal · ${plan.items.length} objects · ${warnings} plan note${warnings === 1 ? "" : "s"}</p>
  ${svg}
  <div class="note">
    <p><strong>Planning note.</strong> Dimensions are in centimetres. Plant sizes come from the species record where recorded; estimated sizes are marked. This printout checks space, not climate, load-bearing, drainage or animal welfare.</p>
  </div>
</div>
</body>
</html>`;
}

export function downloadText(filename: string, contents: string, mime: string): void {
  const blob = new Blob([contents], { type: mime });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function downloadPlanJson(plan: LayoutPlan): void {
  downloadText(`${safeFilename(plan.settings.name)}.json`, planToJson(plan), "application/json");
}

export function downloadPlanSvg(plan: LayoutPlan, view: PlannerView, warnings: number): void {
  downloadText(`${safeFilename(plan.settings.name)}-${view}.svg`, buildLayoutSvg(plan, view, warnings), "image/svg+xml");
}

export function openPrintWindow(plan: LayoutPlan, view: PlannerView, warnings: number): boolean {
  const win = window.open("", "_blank");
  if (!win) return false;
  win.opener = null;
  win.document.write(buildPrintHtml(plan, view, warnings));
  win.document.close();
  win.focus();
  window.setTimeout(() => win.print(), 250);
  return true;
}

export function safeFilename(value: string): string {
  return (
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "bioterralab-scape"
  );
}
