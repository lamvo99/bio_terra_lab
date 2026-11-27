export type ContainerShape = "rectangular" | "cylindrical" | "custom";
export type LengthUnit = "cm" | "in";

export interface VolumeInput {
  shape: ContainerShape;
  /** Width in the selected unit. For cylinders this is the diameter. */
  width: number;
  /** Length / depth. Ignored for cylinders. */
  length: number;
  height: number;
  unit: LengthUnit;
  /** Optional substrate fill height; defaults to full height. */
  fillHeight?: number | null;
  /** Optional usable percentage (0–100). Defaults to 100. */
  usablePercent?: number | null;
}

export interface VolumeResult {
  shape: ContainerShape;
  unit: LengthUnit;
  grossCm3: number;
  grossLiters: number;
  grossUsGallons: number;
  grossCubicInches: number;
  usableCm3: number;
  usableLiters: number;
  usableUsGallons: number;
  usableCubicInches: number;
  fillCm: number;
  usablePercent: number;
  warnings: string[];
}

export interface ValidationResult {
  ok: boolean;
  errors: Record<string, string>;
}

const UNIT_TO_CM: Record<LengthUnit, number> = { cm: 1, in: 2.54 };
const CM3_PER_US_GALLON = 3785.411784;
const CM3_PER_CUBIC_INCH = 16.387064;

export function round(value: number, decimals = 2): number {
  const factor = 10 ** decimals;
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

export function validateVolumeInput(input: VolumeInput): ValidationResult {
  const errors: Record<string, string> = {};

  if (!Number.isFinite(input.width) || input.width <= 0) {
    errors.width = "Enter a width greater than zero.";
  }
  if (input.shape !== "cylindrical" && (!Number.isFinite(input.length) || input.length <= 0)) {
    errors.length = "Enter a length greater than zero.";
  }
  if (!Number.isFinite(input.height) || input.height <= 0) {
    errors.height = "Enter a height greater than zero.";
  }
  if (input.fillHeight != null && input.fillHeight !== 0) {
    if (!Number.isFinite(input.fillHeight) || input.fillHeight <= 0) {
      errors.fillHeight = "Fill height must be greater than zero, or left blank.";
    } else if (Number.isFinite(input.height) && input.fillHeight > input.height) {
      errors.fillHeight = "Fill height cannot exceed the container height.";
    }
  }
  if (input.usablePercent != null) {
    if (!Number.isFinite(input.usablePercent) || input.usablePercent <= 0 || input.usablePercent > 100) {
      errors.usablePercent = "Usable volume must be between 1 and 100%.";
    }
  }

  return { ok: Object.keys(errors).length === 0, errors };
}

/**
 * Volumes use the internal dimensions of the container in centimetres.
 * 1 cm³ = 1 ml, 1 litre = 1000 cm³, 1 US gallon = 3785.411784 cm³.
 */
export function calculateVolume(input: VolumeInput): VolumeResult {
  const validation = validateVolumeInput(input);
  if (!validation.ok) {
    throw new Error(Object.values(validation.errors).join(" "));
  }

  const factor = UNIT_TO_CM[input.unit];
  const widthCm = input.width * factor;
  const lengthCm = input.length * factor;
  const heightCm = input.height * factor;
  const fillCm = Math.min(input.fillHeight && input.fillHeight > 0 ? input.fillHeight * factor : heightCm, heightCm);
  const usablePercent = input.usablePercent ?? 100;

  const baseArea =
    input.shape === "cylindrical" ? Math.PI * (widthCm / 2) ** 2 : widthCm * lengthCm;

  const grossCm3 = baseArea * heightCm;
  const filledCm3 = baseArea * fillCm;
  const usableCm3 = filledCm3 * (usablePercent / 100);

  const warnings: string[] = [];
  if (usablePercent < 30) {
    warnings.push("A usable percentage below 30% leaves little room for roots after the drainage layer.");
  }
  if (input.shape === "cylindrical" && fillCm / heightCm < 0.35) {
    warnings.push("With a shallow fill in a tall cylinder, most of the container is atmosphere rather than growing space.");
  }

  return {
    shape: input.shape,
    unit: input.unit,
    grossCm3: round(grossCm3, 1),
    grossLiters: round(grossCm3 / 1000, 3),
    grossUsGallons: round(grossCm3 / CM3_PER_US_GALLON, 3),
    grossCubicInches: round(grossCm3 / CM3_PER_CUBIC_INCH, 2),
    usableCm3: round(usableCm3, 1),
    usableLiters: round(usableCm3 / 1000, 3),
    usableUsGallons: round(usableCm3 / CM3_PER_US_GALLON, 3),
    usableCubicInches: round(usableCm3 / CM3_PER_CUBIC_INCH, 2),
    fillCm: round(fillCm, 1),
    usablePercent,
    warnings,
  };
}

/** Suggested drainage volume: roughly 12–20% of the usable volume. */
export function drainageEstimate(usableLiters: number): { minLiters: number; maxLiters: number } {
  if (!Number.isFinite(usableLiters) || usableLiters <= 0) return { minLiters: 0, maxLiters: 0 };
  return {
    minLiters: round(usableLiters * 0.12, 2),
    maxLiters: round(usableLiters * 0.2, 2),
  };
}
