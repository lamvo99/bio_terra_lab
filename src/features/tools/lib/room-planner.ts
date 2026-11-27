export type RoomType = "living-room" | "bedroom" | "home-office" | "kitchen" | "bathroom" | "hallway";
export type NaturalLight = "bright" | "medium" | "low" | "none";
export type RoomHumidity = "dry" | "normal" | "humid";
export type MaintenanceTime = "low" | "medium" | "high";
export type Aesthetic = "forest" | "minimalist" | "tropical" | "naturalistic" | "mossy" | "water-inspired";

export interface RoomPlannerInput {
  roomType: RoomType;
  surface: string;
  widthCm: number;
  depthCm: number;
  naturalLight: NaturalLight;
  temperatureC: number;
  humidity: RoomHumidity;
  maintenanceTime: MaintenanceTime;
  aesthetic: Aesthetic;
}

export interface EcosystemRecommendation {
  key: string;
  title: string;
  href: string;
  why: string;
  plantGroups: string[];
}

export interface RoomPlannerResult {
  recommendations: EcosystemRecommendation[];
  displayType: string;
  lightingAdvice: string;
  maintenanceProfile: string;
  notes: string[];
  confidenceNote: string;
}

const AESTHETIC_LABEL: Record<Aesthetic, string> = {
  forest: "miniature forest",
  minimalist: "minimalist",
  tropical: "tropical",
  naturalistic: "naturalistic",
  mossy: "moss-led",
  "water-inspired": "water-inspired",
};

export function planRoom(input: RoomPlannerInput): RoomPlannerResult {
  const notes: string[] = [];
  const recommendations: EcosystemRecommendation[] = [];

  const lowLight = input.naturalLight === "low" || input.naturalLight === "none";
  const bright = input.naturalLight === "bright";
  const smallSurface = input.widthCm * input.depthCm < 1200;
  const wantsWater = input.aesthetic === "water-inspired";
  const wantsForest = input.aesthetic === "forest" || input.aesthetic === "mossy";

  if (wantsWater) {
    if (input.maintenanceTime === "low") {
      notes.push("Water features are rarely low-maintenance. A small closed terrarium is a safer fit for the time available.");
    } else if (input.widthCm >= 45 && input.depthCm >= 30) {
      recommendations.push({
        key: "paludarium",
        title: "Compact paludarium",
        href: "/terrarium-types/paludarium",
        why: "You have the surface area and the maintenance time for a land-and-water build.",
        plantGroups: ["aquatic-marginal", "fern", "moss"],
      });
    } else {
      notes.push("A paludarium needs at least 45 × 30 cm of stable surface. Consider a closed water-inspired terrarium instead.");
    }
  }

  if (lowLight) {
    recommendations.push({
      key: "mossarium",
      title: "Mossarium with a small LED",
      href: "/terrarium-types/mossarium",
      why: "Moss tolerates lower light than most foliage plants, and a shallow container fits a modest surface.",
      plantGroups: ["moss", "fern", "groundcover"],
    });
    if (input.maintenanceTime !== "low") {
      recommendations.push({
        key: "closed-tropical",
        title: "Closed tropical terrarium (shade-tolerant planting)",
        href: "/terrarium-types/closed-tropical",
        why: "A sealed container holds humidity, and shade-tolerant species can work with a dedicated LED.",
        plantGroups: ["moss", "groundcover", "fern"],
      });
    }
    notes.push("Low natural light means a dedicated LED is not optional. Choose a full-spectrum fixture on a timer.");
  }

  if (bright && (input.humidity === "dry" || input.maintenanceTime === "low")) {
    recommendations.push({
      key: "open-desert",
      title: "Open arid display",
      href: "/terrarium-types/open-desert",
      why: "Bright light and dry room air suit succulents and many bromeliads better than a sealed jar.",
      plantGroups: ["succulent-arid", "bromeliad"],
    });
  }

  if (!lowLight && input.humidity !== "dry" && input.maintenanceTime !== "low") {
    recommendations.push({
      key: "miniature-forest",
      title: "Miniature forest display",
      href: "/terrarium-types/miniature-forest",
      why: `Your light and humidity support a layered ${AESTHETIC_LABEL[input.aesthetic]} planting.`,
      plantGroups: ["fern", "moss", "tropical", "groundcover"],
    });
  }

  if (input.humidity === "humid" || input.roomType === "bathroom") {
    recommendations.push({
      key: "semi-open",
      title: "Semi-open temperate terrarium",
      href: "/terrarium-types/semi-open-temperate",
      why: "Ambient humidity is already high, so a vented container prevents stagnation while keeping ferns happy.",
      plantGroups: ["fern", "moss"],
    });
  }

  if (recommendations.length === 0) {
    recommendations.push({
      key: "closed-tropical",
      title: "Small closed tropical terrarium",
      href: "/terrarium-types/closed-tropical",
      why: "A compact sealed build is the most forgiving starting point when room conditions are mixed.",
      plantGroups: ["groundcover", "moss", "tropical"],
    });
  }

  if (smallSurface) {
    notes.push("The available surface is small. Keep the footprint under 30 × 30 cm and plan for height instead of width.");
  }
  if (input.temperatureC > 27) {
    notes.push("Rooms above 27 °C make sealed containers heat quickly. Vent more and keep the build out of direct sun.");
  } else if (input.temperatureC < 15) {
    notes.push("Rooms below 15 °C slow tropical growth. Temperate mosses and ferns are the safer choice.");
  }
  if (input.maintenanceTime === "low") {
    notes.push("Choose a sealed or semi-sealed container and slow-growing plants. Avoid moss carpets that need frequent misting.");
  }

  const lightingAdvice = lowLight
    ? "Add a full-spectrum LED 20–35 cm above the container for 8–10 hours, and rotate the build weekly."
    : bright
      ? "Use a diffusing blind during strong sun. Monitor midday temperature inside the container."
      : "A modest LED for 8–10 hours will stabilise growth and make the planting easier to manage.";

  const maintenanceProfile =
    input.maintenanceTime === "low"
      ? "About 10–15 minutes a fortnight: moisture check, glass wipe, remove dead leaves."
      : input.maintenanceTime === "medium"
        ? "About 20 minutes a week: moisture, pruning, mould and pest inspection."
        : "Weekly hands-on care: moisture, pruning, cleaning, and water changes if a water section is included.";

  const seen = new Set<string>();
  const unique = recommendations.filter((item) => {
    if (seen.has(item.key)) return false;
    seen.add(item.key);
    return true;
  });

  return {
    recommendations: unique.slice(0, 3),
    displayType: wantsForest
      ? "Console or shelf with a raised, side-lit container"
      : smallSurface
        ? "Desktop or shelf display with a small footprint"
        : "Side table or low console with room for a wider container",
    lightingAdvice,
    maintenanceProfile,
    notes,
    confidenceNote:
      "This planner matches room conditions to general ecosystem requirements. It is a starting point, not an environmental guarantee.",
  };
}
