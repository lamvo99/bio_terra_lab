import {GEOLOGICAL_UNIT_RANKS} from '../constants'
import {validateProvenance} from './provenance'
import {validateTemporalRange, validateTemporalContainment} from './temporal'
import type {
  ProvenanceValue,
  ReferenceValue,
  TemporalRangeValue,
  ValidationResult,
} from './types'

export interface FormationValue {
  name?: string | null
  unitRank?: string | null
  parentUnit?: {_ref?: string} | null
  temporal?: TemporalRangeValue | null
  timescaleVersion?: string | null
  sourceRecord?: ProvenanceValue | null
}

export interface OccurrenceValue {
  occurrenceId?: string | null
  taxon?: {_ref?: string} | null
  specimen?: {_ref?: string} | null
  collection?: {_ref?: string} | null
  site?: {_ref?: string} | null
  formation?: {_ref?: string} | null
  memberOrBed?: string | null
  temporal?: TemporalRangeValue | null
  coordinates?: unknown
  coordinateUncertaintyM?: number | null
  sourceRecord?: ProvenanceValue | null
  references?: ReferenceValue[] | null
}

export interface FossilCollectionValue {
  title?: string | null
  institution?: string | null
  collectionCode?: string | null
  catalogNumberStart?: string | null
  catalogNumberEnd?: string | null
}

const unitRankIndex = (rank: string | null | undefined): number =>
  rank ? (GEOLOGICAL_UNIT_RANKS as readonly string[]).indexOf(rank) : -1

export function validateFormation(value: FormationValue | null | undefined): ValidationResult {
  if (!value) return true
  if (!value.name?.trim()) return 'A geological formation requires a name.'
  if (!value.unitRank) return 'A geological formation requires a unit rank.'
  if (!(GEOLOGICAL_UNIT_RANKS as readonly string[]).includes(value.unitRank)) {
    return 'Unsupported geological unit rank.'
  }
  if (!value.temporal) return 'A geological formation requires an age range.'
  const temporal = validateTemporalRange(value.temporal, {
    requireBounds: true,
    label: 'Formation age',
  })
  if (temporal !== true) return temporal
  if (!value.timescaleVersion?.trim()) {
    return 'A geological formation requires the time-scale version used for its age.'
  }
  if (value.sourceRecord) {
    const provenance = validateProvenance(value.sourceRecord, {label: 'Formation source'})
    if (provenance !== true) return provenance
  }
  return true
}

export function validateFormationParent(
  child: FormationValue | null | undefined,
  parent: FormationValue | null | undefined,
): ValidationResult {
  if (!child) return true
  if (child.unitRank === 'group') {
    return child.parentUnit?._ref ? 'A group is the highest supported unit and cannot have a parent.' : true
  }
  if (!child.parentUnit?._ref) {
    return 'Every unit below group requires a parent geological unit.'
  }
  if (!parent) return 'The parent geological unit could not be resolved.'
  const childIndex = unitRankIndex(child.unitRank)
  const parentIndex = unitRankIndex(parent.unitRank)
  if (childIndex < 0 || parentIndex < 0) return 'Geological unit ranks must be known.'
  if (parentIndex >= childIndex) {
    return `A ${child.unitRank} cannot sit inside a ${parent.unitRank}; the parent unit rank must be higher.`
  }
  return validateTemporalContainment(child.temporal, parent.temporal, {
    child: 'Formation age',
    parent: 'parent unit age',
  })
}

export function validateFossilOccurrence(
  value: OccurrenceValue | null | undefined,
): ValidationResult {
  if (!value) return true
  if (!value.occurrenceId?.trim()) return 'An occurrence requires a stable occurrence ID.'
  if (!value.taxon?._ref && !value.specimen?._ref) {
    return 'An occurrence must reference a taxon or a fossil specimen.'
  }
  if (!value.site?._ref && !value.formation?._ref) {
    return 'An occurrence must reference a fossil site or a geological formation.'
  }
  if (!value.temporal) return 'An occurrence requires a geological age range.'
  const temporal = validateTemporalRange(value.temporal, {
    requireBounds: true,
    label: 'Occurrence age',
  })
  if (temporal !== true) return temporal
  if (
    value.coordinateUncertaintyM != null &&
    (!Number.isFinite(value.coordinateUncertaintyM) || value.coordinateUncertaintyM < 0)
  ) {
    return 'Coordinate uncertainty must be zero or positive.'
  }
  if (value.sourceRecord) {
    const provenance = validateProvenance(value.sourceRecord, {label: 'Occurrence source'})
    if (provenance !== true) return provenance
  }
  if (!value.references?.length) {
    return 'An occurrence requires at least one scientific reference.'
  }
  return true
}

export function validateOccurrenceWithinFormation(
  occurrence: OccurrenceValue | null | undefined,
  formation: FormationValue | null | undefined,
): ValidationResult {
  if (!occurrence || !formation) return true
  if (!occurrence.temporal || !formation.temporal) return true
  return validateTemporalContainment(occurrence.temporal, formation.temporal, {
    child: 'Occurrence age',
    parent: 'formation age',
  })
}

export function validateCollection(
  value: FossilCollectionValue | null | undefined,
): ValidationResult {
  if (!value) return true
  if (!value.title?.trim()) return 'A fossil collection requires a title.'
  if (!value.institution?.trim()) return 'A fossil collection requires an institution.'
  if (!value.collectionCode?.trim()) return 'A fossil collection requires a collection code.'
  if (value.catalogNumberStart && value.catalogNumberEnd) {
    if (
      value.catalogNumberStart.localeCompare(value.catalogNumberEnd, undefined, {numeric: true}) >
      0
    ) {
      return 'Catalog number start must not sort after catalog number end.'
    }
  }
  return true
}

/** Catalog numbers are scoped to a collection; this validates the compound key. */
export function validateSpecimenCatalog(
  value: {catalogNumber?: string | null; collection?: {_ref?: string} | null} | null | undefined,
  collection?: {_id?: string; collectionCode?: string | null} | null,
): ValidationResult {
  if (!value) return true
  if (!value.catalogNumber?.trim()) return 'A fossil specimen requires a catalogue number.'
  if (value.collection?._ref && collection && collection._id) {
    if (value.collection._ref !== collection._id) {
      return 'The specimen collection reference does not match the resolved collection.'
    }
  }
  return true
}
