import {
  BOUNDARY_DEFINITION_METHODS,
  BOUNDARY_TYPES,
  GSSP_DETAIL_STATUSES,
} from '../constants'
import {validateProvenance} from './provenance'
import {validateTemporalRange, validateTemporalContainment} from './temporal'
import type {
  GeologicalBoundaryValue,
  ProvenanceValue,
  ReferenceValue,
  TemporalRangeValue,
  ValidationResult,
} from './types'

const COUNTRY_CODE = /^[A-Z]{2}$/
const CURRENT_YEAR = new Date().getFullYear() + 1

export interface GeologicalIntervalValue {
  _type?: string
  temporal?: TemporalRangeValue | null
  timescaleVersion?: string | null
  stratigraphicSource?: ProvenanceValue | null
  baseBoundary?: GeologicalBoundaryValue | null
  topBoundary?: GeologicalBoundaryValue | null
  references?: ReferenceValue[] | null
}

/**
 * Validate the numeric envelope of a geological interval. Geological
 * intervals must always carry both bounds, a time-scale version and a
 * provenance record for the ICS chart or dataset used to populate them.
 */
export function validateGeologicalInterval(
  value: GeologicalIntervalValue | null | undefined,
): ValidationResult {
  if (!value) return true
  const temporal = validateTemporalRange(value.temporal, {
    requireBounds: true,
    label: 'Geological duration',
  })
  if (temporal !== true) return temporal

  if (!value.timescaleVersion?.trim()) {
    return 'A geological interval requires the time-scale version (e.g. ICS 2024/12).'
  }

  if (!value.stratigraphicSource) {
    return 'A geological interval requires a stratigraphic source record.'
  }
  const provenance = validateProvenance(value.stratigraphicSource, {
    label: 'Stratigraphic source',
  })
  if (provenance !== true) return provenance

  for (const [label, boundary] of [
    ['Base boundary', value.baseBoundary],
    ['Top boundary', value.topBoundary],
  ] as const) {
    if (!boundary) continue
    const boundaryResult = validateGeologicalBoundary(boundary, {
      temporal: value.temporal,
      references: value.references,
      label,
    })
    if (boundaryResult !== true) return boundaryResult
  }

  return true
}

export function validateGeologicalBoundary(
  value: GeologicalBoundaryValue | null | undefined,
  options: {
    temporal?: TemporalRangeValue | null
    references?: ReferenceValue[] | null
    label?: string
  } = {},
): ValidationResult {
  if (!value) return true
  const {temporal, references, label = 'Geological boundary'} = options

  if (!value.boundaryType) return `${label} requires a boundary type.`
  if (!(BOUNDARY_TYPES as readonly string[]).includes(value.boundaryType)) {
    return `${label} has an unsupported boundary type.`
  }
  if (
    value.definitionMethod &&
    !(BOUNDARY_DEFINITION_METHODS as readonly string[]).includes(value.definitionMethod)
  ) {
    return `${label} has an unsupported boundary definition method.`
  }
  if (
    value.gsspDetailsStatus &&
    !(GSSP_DETAIL_STATUSES as readonly string[]).includes(value.gsspDetailsStatus)
  ) {
    return `${label} has an unsupported GSSP/GSSA detail status.`
  }
  if (!value.name?.trim()) return `${label} requires a name.`
  if (typeof value.ageMa !== 'number' || !Number.isFinite(value.ageMa) || value.ageMa < 0) {
    return `${label} requires a non-negative age in Ma.`
  }
  if (
    value.uncertaintyMa != null &&
    (!Number.isFinite(value.uncertaintyMa) || value.uncertaintyMa < 0)
  ) {
    return `${label} uncertainty must be zero or positive.`
  }
  if (value.countryCode && !COUNTRY_CODE.test(value.countryCode)) {
    return `${label} country code must be ISO 3166-1 alpha-2.`
  }

  if (value.precision != null && (!Number.isInteger(value.precision) || value.precision < 0 || value.precision > 10)) {
    return `${label} decimal precision must be an integer from 0 to 10.`
  }
  if (value.isRatified) {
    const detailsNotProvided = value.gsspDetailsStatus === 'notProvidedInSource'
    if (!detailsNotProvided) {
      if (!value.ratificationYear) return `${label} is ratified but has no ratification year.`
      if (
        !Number.isInteger(value.ratificationYear) ||
        value.ratificationYear < 1800 ||
        value.ratificationYear > CURRENT_YEAR
      ) {
        return `${label} ratification year is outside the supported range.`
      }
      if (!value.section?.trim()) {
        return `${label} is ratified but has no stratotype section.`
      }
      if (!value.countryCode) {
        return `${label} is ratified but has no country code.`
      }
    }
    if (!value.source) {
      return `${label} is ratified but has no source provenance.`
    }
    const provenance = validateProvenance(value.source, {label: `${label} source`})
    if (provenance !== true) return provenance
    if (!value.references?.length && !references?.length) {
      return `${label} is ratified but has no supporting reference.`
    }
  }

  if (temporal && typeof value.ageMa === 'number') {
    const start = temporal.startMa
    const end = temporal.endMa
    if (typeof start === 'number' && typeof end === 'number') {
      const oldest = start + (temporal.startUncertaintyMa ?? 0)
      const youngest = end - (temporal.endUncertaintyMa ?? 0)
      if (value.ageMa > oldest + (value.uncertaintyMa ?? 0)) {
        return `${label} age (${value.ageMa} Ma) is older than the interval envelope.`
      }
      if (value.ageMa < youngest - (value.uncertaintyMa ?? 0)) {
        return `${label} age (${value.ageMa} Ma) is younger than the interval envelope.`
      }
    }
  }

  return true
}

export function validateGeologicalParentContainment(
  child: GeologicalIntervalValue | null | undefined,
  parent: GeologicalIntervalValue | null | undefined,
  labels: {child?: string; parent?: string} = {},
): ValidationResult {
  return validateTemporalContainment(child?.temporal, parent?.temporal, labels)
}

export interface GeologicalEventValue extends GeologicalIntervalValue {
  locations?: string[] | null
  eventLocations?: Array<{
    name?: string | null
    countryCode?: string | null
    geopoint?: unknown
  }> | null
  isDisputed?: boolean | null
  confidence?: string | null
}

export function validateGeologicalEvent(
  value: GeologicalEventValue | null | undefined,
): ValidationResult {
  if (!value) return true
  const intervalResult = validateGeologicalInterval(value)
  if (intervalResult !== true) return intervalResult

  if (value.eventLocations) {
    for (const location of value.eventLocations) {
      if (!location.name?.trim()) return 'Every structured event location requires a name.'
      if (location.countryCode && !COUNTRY_CODE.test(location.countryCode)) {
        return 'Event location country codes must be ISO 3166-1 alpha-2.'
      }
    }
  }
  return true
}
