import type {TemporalRangeValue, ValidationResult} from './types'

export interface TemporalOptions {
  /** Geological intervals must carry both numeric bounds. */
  requireBounds?: boolean
  label?: string
}

const isFiniteNumber = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value)

/**
 * Validate a numeric Ma range.
 *
 * Older geological ages have larger Ma values, so a valid range satisfies
 * `startMa > endMa`. Ongoing ranges end at 0 Ma. Uncertainty cannot exceed the
 * span of the range.
 */
export function validateTemporalRange(
  value: TemporalRangeValue | null | undefined,
  options: TemporalOptions = {},
): ValidationResult {
  const {requireBounds = false, label = 'Temporal range'} = options
  if (!value) return requireBounds ? `${label} is required.` : true

  const hasStart = isFiniteNumber(value.startMa)
  const hasEnd = isFiniteNumber(value.endMa)

  if (requireBounds && (!hasStart || !hasEnd)) {
    return `${label} requires both Start (Ma) and End (Ma).`
  }
  if (!hasStart && !hasEnd) {
    if (requireBounds) return `${label} requires both Start (Ma) and End (Ma).`
    return true
  }
  if (!hasStart || !hasEnd) {
    return `${label} must provide both Start (Ma) and End (Ma), or neither.`
  }

  if (value.startMa! < 0 || value.endMa! < 0) {
    return `${label} bounds cannot be negative.`
  }
  if (value.isOngoing) {
    if (value.endMa !== 0) return `${label} marked ongoing must end at 0 Ma.`
  } else if (value.endMa! >= value.startMa!) {
    return `${label}: End (Ma) must be younger (smaller) than Start (Ma).`
  }

  const span = value.startMa! - value.endMa!
  const startUncertainty = value.startUncertaintyMa ?? 0
  const endUncertainty = value.endUncertaintyMa ?? 0
  if (!isFiniteNumber(startUncertainty) || startUncertainty < 0) {
    return `${label}: Start uncertainty must be zero or positive.`
  }
  if (!isFiniteNumber(endUncertainty) || endUncertainty < 0) {
    return `${label}: End uncertainty must be zero or positive.`
  }
  if (startUncertainty > span || endUncertainty > span) {
    return `${label}: Uncertainty cannot exceed the range span (${span} Ma).`
  }
  if (startUncertainty > value.startMa! || endUncertainty > value.endMa!) {
    return `${label}: Uncertainty would extend a boundary below 0 Ma.`
  }
  for (const [key, precision] of [
    ['startPrecision', value.startPrecision],
    ['endPrecision', value.endPrecision],
  ] as const) {
    if (precision != null && (!Number.isInteger(precision) || precision < 0 || precision > 10)) {
      return `${label}: ${key} must be an integer from 0 to 10.`
    }
  }

  return true
}

/**
 * A child interval is contained by a parent when its older boundary is not
 * older than the parent's and its younger boundary is not younger than the
 * parent's.
 */
export function isTemporalRangeWithin(
  child: TemporalRangeValue | null | undefined,
  parent: TemporalRangeValue | null | undefined,
  toleranceMa = 0,
): boolean {
  if (!child || !parent) return false
  if (
    !isFiniteNumber(child.startMa) ||
    !isFiniteNumber(child.endMa) ||
    !isFiniteNumber(parent.startMa) ||
    !isFiniteNumber(parent.endMa)
  ) {
    return false
  }
  return (
    child.startMa <= parent.startMa + toleranceMa &&
    child.endMa >= parent.endMa - toleranceMa
  )
}

export function validateTemporalContainment(
  child: TemporalRangeValue | null | undefined,
  parent: TemporalRangeValue | null | undefined,
  labels: {child?: string; parent?: string} = {},
): ValidationResult {
  const {child: childLabel = 'Child interval', parent: parentLabel = 'parent interval'} = labels
  if (!parent) return `${parentLabel} has no temporal range to compare against.`
  if (!child) return `${childLabel} has no temporal range.`
  if (isTemporalRangeWithin(child, parent)) return true
  return `${childLabel} must lie inside the ${parentLabel} (${parent.startMa}–${parent.endMa} Ma).`
}

export function intervalsOverlap(
  a: TemporalRangeValue | null | undefined,
  b: TemporalRangeValue | null | undefined,
): boolean {
  if (!a || !b) return false
  if (
    !isFiniteNumber(a.startMa) ||
    !isFiniteNumber(a.endMa) ||
    !isFiniteNumber(b.startMa) ||
    !isFiniteNumber(b.endMa)
  ) {
    return false
  }
  return a.startMa >= b.endMa && b.startMa >= a.endMa
}
