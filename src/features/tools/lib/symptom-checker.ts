export type SymptomArea = "leaves" | "surface" | "growth" | "pests" | "water";

export const SYMPTOM_AREAS: { value: SymptomArea; label: string; description: string }[] = [
  { value: "leaves", label: "Leaves", description: "Colour, tips, wilting" },
  { value: "surface", label: "Substrate & glass", description: "Mould, algae, smell" },
  { value: "growth", label: "Growth", description: "Stretching, stalling" },
  { value: "pests", label: "Pests", description: "Flies, webbing, mites" },
  { value: "water", label: "Water", description: "Drainage, cloudiness" },
];

export type SymptomSeverity = "low" | "moderate" | "high";

export interface SymptomEntry {
  id: string;
  area: SymptomArea;
  label: string;
  detail: string;
  severity: SymptomSeverity;
  summary: string;
  causes: string[];
  firstMoves: string[];
  problemSlug?: string;
  guideHref?: string;
  guideLabel?: string;
}

export interface TriageResult extends SymptomEntry {
  severityLabel: string;
}

const SEVERITY_LABEL: Record<SymptomSeverity, string> = {
  low: "Watch and adjust",
  moderate: "Act this week",
  high: "Act now",
};

export const SYMPTOMS: SymptomEntry[] = [
  {
    id: "yellow-lower-leaves",
    area: "leaves",
    label: "Older leaves are turning yellow",
    detail: "The lower or oldest leaves fade while new growth still looks normal.",
    severity: "low",
    summary:
      "Older yellowing leaves are usually a moisture or ageing issue, not a disease. Check the substrate at depth before changing anything else.",
    causes: [
      "Substrate staying wet for too long",
      "Natural ageing of lower leaves",
      "A plant that has outgrown its root space",
    ],
    firstMoves: [
      "Feel the substrate 2 cm down; if it is soggy, stop watering and vent.",
      "Remove fully yellow leaves so they do not become mould food.",
      "Check that the drainage layer is not holding standing water.",
    ],
    problemSlug: "yellowing-leaves",
    guideHref: "/guides/maintain-terrarium",
    guideLabel: "Maintenance routine",
  },
  {
    id: "crispy-tips",
    area: "leaves",
    label: "Leaf tips are brown and crispy",
    detail: "The edges or tips dry out while the rest of the leaf looks normal.",
    severity: "low",
    summary:
      "Crispy tips point to dry air, hard water or an inconsistent water supply. The fix is usually environmental, not a bigger drink.",
    causes: [
      "Room air too dry, especially in winter",
      "Hard water leaving mineral deposits",
      "Substrate drying unevenly between waterings",
    ],
    firstMoves: [
      "Check the hygrometer and move the container away from heat sources.",
      "Switch misting water to rainwater or distilled water.",
      "Water the substrate evenly rather than dumping water in one spot.",
    ],
    problemSlug: "brown-leaf-tips",
    guideHref: "/guides/humidity-without-mould",
    guideLabel: "Humidity without mould",
  },
  {
    id: "wilting-collapse",
    area: "leaves",
    label: "Stems are wilting or collapsing",
    detail: "Plants look limp even when the substrate is damp, and stems may feel soft at the base.",
    severity: "high",
    summary:
      "Wilting in wet substrate is a root problem, not a watering problem. Soft stems at the base usually mean rot has already started.",
    causes: [
      "Waterlogged, airless root zone",
      "Crown or stem buried below the substrate line",
      "Bacterial or fungal rot spreading from dead tissue",
    ],
    firstMoves: [
      "Stop watering and vent the container immediately.",
      "Lift the plant and inspect the roots for brown, soft tissue.",
      "Remove mushy roots and replant into fresh, free-draining mix.",
    ],
    problemSlug: "root-rot",
    guideHref: "/guides/troubleshoot-terrarium",
    guideLabel: "Troubleshooting routine",
  },
  {
    id: "white-fuzz",
    area: "surface",
    label: "White fuzz on soil or wood",
    detail: "Fluffy or web-like growth appears on the substrate surface, cork or dead leaves.",
    severity: "moderate",
    summary:
      "Some surface mould is normal in a new build. Mould that returns within days means the system is too wet and too still.",
    causes: [
      "Saturated substrate with little air movement",
      "Dead leaves or uneaten organic matter",
      "A new container with a high nutrient load",
    ],
    firstMoves: [
      "Remove the visible mould with a paper towel and discard it.",
      "Vent the container and stop misting until the surface dries back.",
      "Remove dead leaves and check the drainage layer.",
    ],
    problemSlug: "mould-substrate",
    guideHref: "/guides/humidity-without-mould",
    guideLabel: "Humidity without mould",
  },
  {
    id: "green-film",
    area: "surface",
    label: "Green film on the glass",
    detail: "A green haze or spots appear on the inside of the glass and on hardscape.",
    severity: "low",
    summary:
      "Algae need light, water and nutrients. Recurring film means the light is stronger than the plant mass can use.",
    causes: [
      "More light than the plants can use",
      "Dissolved nutrients from soil or fertiliser",
      "Poor water movement in a paludarium",
    ],
    firstMoves: [
      "Wipe the glass and reduce the photoperiod slightly.",
      "Check that you are not feeding or over-fertilising.",
      "Improve circulation if the build has a water section.",
    ],
    problemSlug: "algae-glass",
    guideHref: "/guides/maintain-terrarium",
    guideLabel: "Maintenance routine",
  },
  {
    id: "sour-smell",
    area: "surface",
    label: "The container smells sour",
    detail: "Opening the lid releases a sewage or stagnant smell rather than an earthy one.",
    severity: "high",
    summary:
      "A sour smell means the substrate has gone anaerobic. Venting will not fix it; the lower layer needs air or replacement.",
    causes: [
      "Water filling the air spaces in the substrate",
      "A blocked or overflowing drainage layer",
      "Compacted organic matter with no oxygen",
    ],
    firstMoves: [
      "Stop watering and open the container wide.",
      "Inspect the drainage layer for standing water.",
      "If the smell returns after drying, rebuild the substrate.",
    ],
    problemSlug: "root-rot",
    guideHref: "/guides/drainage-layer",
    guideLabel: "Drainage layers",
  },
  {
    id: "white-crust",
    area: "surface",
    label: "White crust on glass or leaves",
    detail: "A chalky ring or spots appear where water evaporates.",
    severity: "low",
    summary:
      "Mineral stains come from hard water. They are cosmetic at first but can burn moss tips over time.",
    causes: [
      "Hard tap water used for misting",
      "Water evaporating from the glass or rim",
      "Substrate releasing soluble salts",
    ],
    firstMoves: [
      "Wipe the glass with distilled or rainwater.",
      "Switch to low-mineral water for misting.",
      "Check that the drainage layer is not drying out and concentrating salts.",
    ],
    problemSlug: "mineral-stains",
    guideHref: "/guides/moss-carpet",
    guideLabel: "Moss carpet",
  },
  {
    id: "leggy-growth",
    area: "growth",
    label: "Growth is long, pale and stretched",
    detail: "New stems have long gaps between leaves, and the plant leans toward the light.",
    severity: "low",
    summary:
      "Stretched growth is a light problem. The plant is investing in stem to reach brighter conditions.",
    causes: [
      "Photoperiod or intensity too low",
      "A container placed too far from the light",
      "A dense canopy shading the lower growth",
    ],
    firstMoves: [
      "Move the container to brighter diffuse light or add a small LED.",
      "Prune the stretched stems back to a leaf node.",
      "Thin the canopy so light reaches the lower plants.",
    ],
    problemSlug: "etiolation",
    guideHref: "/tools/lighting-planner",
    guideLabel: "Lighting planner",
  },
  {
    id: "no-new-growth",
    area: "growth",
    label: "Nothing has grown for weeks",
    detail: "The plants are alive but static, with no new leaves or fronds.",
    severity: "low",
    summary:
      "A stalled terrarium is usually too dark, too cold or too wet at the roots. Check the basics before adding fertiliser.",
    causes: [
      "Light too low for the plant group",
      "Root zone waterlogged or compacted",
      "Cool room temperatures slowing growth",
    ],
    firstMoves: [
      "Check the light level and photoperiod.",
      "Feel the substrate at depth and inspect the drainage layer.",
      "Do not feed until light and moisture are corrected.",
    ],
    guideHref: "/guides/choose-plants",
    guideLabel: "Choosing plants",
  },
  {
    id: "tiny-flies",
    area: "pests",
    label: "Small flies around the glass",
    detail: "Dark, mosquito-like insects walk on the substrate or fly up when the lid opens.",
    severity: "moderate",
    summary:
      "Fungus gnats breed in wet, organic substrate. Drying the surface and trapping adults breaks the cycle.",
    causes: [
      "Constantly wet substrate surface",
      "Fresh compost or overly rich mix",
      "Adults arriving from other houseplants",
    ],
    firstMoves: [
      "Let the substrate surface dry between waterings.",
      "Set yellow sticky traps near the container.",
      "Inspect nearby houseplants and treat the source.",
    ],
    problemSlug: "fungus-gnats",
    guideHref: "/guides/troubleshoot-terrarium",
    guideLabel: "Troubleshooting routine",
  },
  {
    id: "fine-webbing",
    area: "pests",
    label: "Fine webbing under the leaves",
    detail: "Delicate silk, pale stippling or tiny moving specks appear on leaf undersides.",
    severity: "high",
    summary:
      "Spider mites multiply quickly in warm, dry air. Isolate the plant and act before the webbing spreads.",
    causes: [
      "Warm, dry indoor air",
      "New plants introduced without quarantine",
      "A stressed plant with low humidity",
    ],
    firstMoves: [
      "Isolate the affected plant from the rest of the collection.",
      "Rinse the leaf undersides with water and repeat every few days.",
      "Raise humidity around the plant and inspect weekly.",
    ],
    problemSlug: "spider-mites",
    guideHref: "/guides/troubleshoot-terrarium",
    guideLabel: "Troubleshooting routine",
  },
  {
    id: "brown-moss",
    area: "pests",
    label: "Moss is turning brown",
    detail: "Patches go crispy, dark or mushy instead of staying green.",
    severity: "moderate",
    summary:
      "Brown moss is usually a contact, light or water-quality problem. Replacing it without changing the conditions repeats the result.",
    causes: [
      "Moss not in full contact with the surface",
      "Direct light or heat through glass",
      "Waterlogged base or hard water deposits",
    ],
    firstMoves: [
      "Press the moss back into contact and mist lightly.",
      "Move the container out of direct sun.",
      "Trim brown patches and switch to low-mineral water.",
    ],
    problemSlug: "moss-browning",
    guideHref: "/guides/moss-carpet",
    guideLabel: "Moss carpet",
  },
  {
    id: "fern-dieback",
    area: "pests",
    label: "Fern fronds are dying back",
    detail: "Fronds collapse, brown from the base or develop dry patches between veins.",
    severity: "moderate",
    summary:
      "Ferns fail from the crown outward. Check whether the crown is wet, the air is dry or the light is too strong.",
    causes: [
      "Water sitting in the crown",
      "Dry indoor air",
      "Direct sun through glass",
    ],
    firstMoves: [
      "Inspect the crown for soft, black tissue.",
      "Water around the crown, never into it.",
      "Move the fern to bright, diffuse light and raise humidity.",
    ],
    problemSlug: "fern-dieback",
    guideHref: "/blog/ferns-for-humid-spaces",
    guideLabel: "Ferns for humid spaces",
  },
  {
    id: "standing-water",
    area: "water",
    label: "Water is sitting in the drainage layer",
    detail: "The reservoir stays full for days after watering.",
    severity: "high",
    summary:
      "A full reservoir means the substrate is saturated and the drainage layer has become a stagnant sump.",
    causes: [
      "Too much water added at once",
      "Substrate holding water above the mesh",
      "No access point to siphon the reservoir",
    ],
    firstMoves: [
      "Stop watering and vent the container.",
      "Siphon the reservoir if there is an access point.",
      "If it stays full, rebuild with a freer mix and fresh drainage.",
    ],
    problemSlug: "root-rot",
    guideHref: "/guides/drainage-layer",
    guideLabel: "Drainage layers",
  },
  {
    id: "cloudy-water",
    area: "water",
    label: "Paludarium water is cloudy or green",
    detail: "The water section loses clarity, grows a green tint or develops surface film.",
    severity: "moderate",
    summary:
      "Cloudiness is a young tank or a circulation problem. Green water is an algae bloom feeding on light and nutrients.",
    causes: [
      "New tank with an immature biofilm",
      "Too much light on the water section",
      "Low flow and accumulated organic matter",
    ],
    firstMoves: [
      "Do a partial water change with dechlorinated water.",
      "Reduce light and check the filter or pump.",
      "Remove dead leaves and uneaten food from the water.",
    ],
    problemSlug: "cyanobacteria",
    guideHref: "/guides/paludarium-land-area",
    guideLabel: "Paludarium land area",
  },
];

export function symptomsForArea(area: SymptomArea): SymptomEntry[] {
  return SYMPTOMS.filter((symptom) => symptom.area === area);
}

export function triageSymptom(id: string): TriageResult | null {
  const entry = SYMPTOMS.find((symptom) => symptom.id === id);
  if (!entry) return null;
  return { ...entry, severityLabel: SEVERITY_LABEL[entry.severity] };
}

export function severityRank(severity: SymptomSeverity): number {
  if (severity === "high") return 3;
  if (severity === "moderate") return 2;
  return 1;
}

export const SYMPTOM_COUNT = SYMPTOMS.length;
