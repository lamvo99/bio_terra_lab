import type { SeedDocument } from "./helpers";
import { isoDate, ref, slug } from "./helpers";

interface ToolInput {
  id: string;
  title: string;
  summary: string;
  toolKey: string;
  order: number;
  inputs: string[];
  outputs: string[];
  guides: string[];
}

const toolInputs: ToolInput[] = [
  {
    id: "terrarium-size-calculator",
    title: "Terrarium Size Calculator",
    summary:
      "Work out the internal volume of a jar, tank or cylinder, then see how much of it is actually usable once drainage and substrate are in place.",
    toolKey: "terrarium-size-calculator",
    order: 10,
    inputs: ["Container shape", "Width, length and height", "Units", "Fill height and usable percentage"],
    outputs: ["Gross volume", "Usable volume", "Litres, US gallons, cm³ and in³"],
    guides: ["guide-choose-container", "guide-build-closed-terrarium"],
  },
  {
    id: "substrate-calculator",
    title: "Substrate Calculator",
    summary:
      "Turn a recipe written in parts into real quantities for your container, including a waste allowance and a printable shopping list.",
    toolKey: "substrate-calculator",
    order: 20,
    inputs: ["Target volume", "Recipe", "Optional custom ratios", "Waste percentage"],
    outputs: ["Total mix volume", "Quantity per ingredient", "Shopping list"],
    guides: ["guide-drainage-layer", "guide-build-closed-terrarium"],
  },
  {
    id: "plant-compatibility",
    title: "Plant Compatibility Checker",
    summary:
      "Compare the light, humidity, temperature and airflow requirements of the plants you want to combine, and see where they genuinely conflict.",
    toolKey: "plant-compatibility",
    order: 30,
    inputs: ["Selected plants", "Terrarium type", "Temperature", "Humidity", "Light", "Airflow"],
    outputs: ["Qualitative compatibility status", "Conflicting requirements", "Missing data warnings", "Suggested adjustments"],
    guides: ["guide-choose-plants", "guide-build-closed-terrarium"],
  },
  {
    id: "humidity-planner",
    title: "Humidity Planner",
    summary:
      "Estimate how an enclosure will hold moisture, what target range to aim for, and how much ventilation the system needs to stay healthy.",
    toolKey: "humidity-planner",
    order: 40,
    inputs: ["Enclosure type", "Plant groups", "Room humidity", "Ventilation", "Dimensions", "Target humidity"],
    outputs: ["Target humidity range", "Ventilation guidance", "Monitoring plan", "Moisture management tips"],
    guides: ["guide-humidity-without-mould", "guide-moss-carpet"],
  },
  {
    id: "lighting-planner",
    title: "Lighting Planner",
    summary:
      "Get a practical photoperiod and placement plan for your plant group and light source, without invented PPFD numbers.",
    toolKey: "lighting-planner",
    order: 50,
    inputs: ["Plant group", "Container size", "Light source", "Distance", "Photoperiod", "Room conditions"],
    outputs: ["General lighting guidance", "Suggested photoperiod", "Distance guidance", "Adjustment plan"],
    guides: ["guide-choose-plants", "guide-maintain-terrarium"],
  },
  {
    id: "maintenance-planner",
    title: "Maintenance Planner",
    summary:
      "Build a realistic observation schedule for your ecosystem — checks that respond to the enclosure, not a rigid watering calendar.",
    toolKey: "maintenance-planner",
    order: 60,
    inputs: ["Ecosystem type", "Plant groups", "Open or closed", "Humidity", "Setup date", "Maintenance preference"],
    outputs: ["Observation schedule", "Moisture checks", "Pruning and cleaning tasks", "Mould monitoring"],
    guides: ["guide-maintain-terrarium", "guide-troubleshoot-terrarium"],
  },
  {
    id: "symptom-checker",
    title: "Terrarium Symptom Checker",
    summary:
      "Describe what you see — mould, yellow leaves, brown moss, tiny flies or cloudy water — and get the likely cause, the first three moves and the reference page to read next.",
    toolKey: "symptom-checker",
    order: 65,
    inputs: ["Where the problem is", "What it looks like", "Severity"],
    outputs: ["Likely causes", "First three moves", "Problem record and guide links"],
    guides: ["guide-troubleshoot-terrarium", "guide-humidity-without-mould"],
  },
  {
    id: "room-planner",
    title: "Room-to-Ecosystem Planner",
    summary:
      "Describe a real room — light, surface, humidity and the time you can spare — and see which kinds of miniature landscape fit it.",
    toolKey: "room-planner",
    order: 70,
    inputs: ["Room type", "Surface", "Dimensions", "Natural light", "Temperature", "Humidity", "Maintenance time", "Aesthetic"],
    outputs: ["Suitable ecosystem categories", "Recommended plant groups", "Display type", "Maintenance profile"],
    guides: ["guide-choose-container", "guide-choose-plants"],
  },
  {
    id: "scape-builder",
    title: "Scape layout planner",
    summary:
      "Set the tank in scale, place plants and hardscape, check clearances, plan the substrate recipe and export a measured top or section plan.",
    toolKey: "scape-builder",
    order: 80,
    inputs: ["Internal dimensions", "Substrate depth", "Ecosystem type", "Plants and hardscape", "Substrate recipe", "Lighting"],
    outputs: ["Scaled top and section views", "Clearance and compatibility notes", "Substrate quantities", "JSON, SVG and print exports"],
    guides: ["guide-drainage-layer", "guide-build-closed-terrarium"],
  },
];

export const tools: SeedDocument[] = toolInputs.map((tool) => ({
  _id: `tool-${tool.id}`,
  _type: "tool",
  title: tool.title,
  slug: slug(tool.id),
  summary: tool.summary,
  toolKey: tool.toolKey,
  order: tool.order,
  inputsSummary: tool.inputs,
  outputsSummary: tool.outputs,
  relatedGuides: tool.guides.map(ref),
  editorialConfidence: "verified",
  status: "published",
  publishedAt: isoDate(90),
  updatedAt: isoDate(12),
  sources: [{ _type: "reference", _ref: "source-wsu-houseplants" }],
}));
