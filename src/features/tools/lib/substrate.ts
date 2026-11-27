export interface SubstratePart {
  id: string;
  name: string;
  parts: number;
}

export interface SubstrateLine {
  id: string;
  name: string;
  parts: number;
  fraction: number;
  litres: number;
  cubicCm: number;
}

export interface SubstrateResult {
  targetLitres: number;
  wastePercent: number;
  totalLitres: number;
  partsTotal: number;
  lines: SubstrateLine[];
  warnings: string[];
}

export interface SubstrateValidation {
  ok: boolean;
  errors: Record<string, string>;
}

export function validateSubstrateInput(
  targetLitres: number,
  parts: SubstratePart[],
  wastePercent: number,
): SubstrateValidation {
  const errors: Record<string, string> = {};

  if (!Number.isFinite(targetLitres) || targetLitres <= 0) {
    errors.targetLitres = "Enter a target volume greater than zero.";
  } else if (targetLitres > 2000) {
    errors.targetLitres = "Target volumes above 2000 litres are outside the range of this tool.";
  }

  if (!Array.isArray(parts) || parts.length === 0) {
    errors.parts = "Add at least one ingredient.";
  } else if (parts.length > 12) {
    errors.parts = "Use no more than 12 ingredients.";
  } else {
    for (const part of parts) {
      if (!Number.isFinite(part.parts) || part.parts <= 0) {
        errors.parts = `Parts for “${part.name || "ingredient"}” must be greater than zero.`;
        break;
      }
      if (part.parts > 100) {
        errors.parts = "Individual part values above 100 are almost certainly a typo.";
        break;
      }
    }
  }

  if (!Number.isFinite(wastePercent) || wastePercent < 0 || wastePercent > 50) {
    errors.wastePercent = "Waste allowance must be between 0 and 50%.";
  }

  return { ok: Object.keys(errors).length === 0, errors };
}

export function totalParts(parts: SubstratePart[]): number {
  return parts.reduce((sum, part) => sum + (Number.isFinite(part.parts) ? part.parts : 0), 0);
}

/**
 * Converts relative parts into litres. Waste is applied to the final mix,
 * then each ingredient receives its normalised share of that total.
 */
export function calculateSubstrate(
  targetLitres: number,
  parts: SubstratePart[],
  wastePercent = 0,
): SubstrateResult {
  const validation = validateSubstrateInput(targetLitres, parts, wastePercent);
  if (!validation.ok) throw new Error(Object.values(validation.errors).join(" "));

  const partsTotal = totalParts(parts);
  const totalLitres = targetLitres * (1 + wastePercent / 100);

  const lines: SubstrateLine[] = parts.map((part) => {
    const fraction = part.parts / partsTotal;
    const litres = totalLitres * fraction;
    return {
      id: part.id,
      name: part.name,
      parts: part.parts,
      fraction,
      litres: Math.round(litres * 1000) / 1000,
      cubicCm: Math.round(litres * 1000),
    };
  });

  const warnings: string[] = [];
  if (partsTotal < 2) {
    warnings.push("A single-component mix has no structure to balance moisture and airflow.");
  }
  if (lines.some((line) => line.fraction > 0.75)) {
    warnings.push("One ingredient makes up more than 75% of the mix. Check that this is intentional.");
  }

  return {
    targetLitres,
    wastePercent,
    totalLitres: Math.round(totalLitres * 1000) / 1000,
    partsTotal,
    lines,
    warnings,
  };
}

/** Formats a litres value for a shopping list. */
export function formatLitres(litres: number): string {
  if (!Number.isFinite(litres)) return "—";
  if (litres < 0.1) return `${Math.round(litres * 1000)} ml`;
  return `${litres.toFixed(litres < 1 ? 2 : 1)} L`;
}
