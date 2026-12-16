import {
  BIOGEOGRAPHIC_REALMS,
  CLASSIFICATION_CONFIDENCES,
  CLASSIFICATION_STATUSES,
  DISTRIBUTION_REALMS,
  DISTRIBUTION_SCOPES,
  INFRASPECIFIC_RANKS,
  NAME_ADDENDA,
  NOMENCLATURAL_CODES,
  NOMENCLATURAL_STATUSES,
  SYNONYM_TYPES,
  TAXON_KINDS,
  TAXON_RANKS,
  type TaxonKind,
  type TaxonRank,
} from '../constants'
import {validateIdentifierRecords} from './provenance'
import {validateTemporalRange} from './temporal'
import type {
  DistributionValue,
  IdentifierRecordValue,
  ProvenanceValue,
  ReferenceValue,
  ValidationResult,
} from './types'

const CURRENT_YEAR = new Date().getFullYear() + 1
const COUNTRY_CODE = /^[A-Z]{2}$/
const GENUS_NAME = /^×?[A-Z][a-z-]+$/
const EPITHET = /^[a-z][a-z-]*$/

export interface SpeciesNameValue {
  scientificName?: string | null
  genusName?: string | null
  specificEpithet?: string | null
  infraspecificRank?: string | null
  infraspecificEpithet?: string | null
  nameAddendum?: string | null
  isHybrid?: boolean | null
  authority?: string | null
  authorityYear?: number | null
  taxonKind?: string | null
  nomenclaturalStatus?: string | null
  nomenclaturalCode?: string | null
  parentSpecies?: {_ref?: string} | null
}

export interface TaxonLinkValue {
  _id?: string
  rank?: string | null
  name?: string | null
  parent?: {_ref?: string} | null
}

export interface SynonymValue {
  name?: string | null
  authors?: string | null
  year?: number | null
  rank?: string | null
  synonymType?: string | null
  acceptedTaxon?: {_ref?: string} | null
  source?: unknown
  references?: ReferenceValue[] | null
  notes?: string | null
}

export interface ClassificationAssertionValue {
  path?: Array<{rank?: string | null; name?: string | null}> | null
  accordingTo?: {_ref?: string} | null
  confidence?: string | null
  preferred?: boolean | null
  status?: string | null
  notes?: string | null
}

export interface TaxonSemanticsValue {
  taxonKind?: string | null
  nomenclaturalStatus?: string | null
  nomenclaturalCode?: string | null
  extant?: boolean | null
  synonyms?: SynonymValue[] | null
}

const rankIndex = (rank: string | null | undefined): number =>
  rank ? (TAXON_RANKS as readonly string[]).indexOf(rank) : -1

/**
 * The child rank must be below the parent rank. Cycles are rejected separately
 * by `detectTaxonCycle` / `walkTaxonAncestors`.
 */
export function validateTaxonParentLink(
  childRank: string | null | undefined,
  parentRank: string | null | undefined,
  options: {hasParent?: boolean} = {},
): ValidationResult {
  const {hasParent = Boolean(parentRank)} = options
  if (childRank === 'domain') {
    return hasParent ? 'A domain is the root taxon and cannot have a parent.' : true
  }
  if (!childRank) return true
  if (!(TAXON_RANKS as readonly string[]).includes(childRank)) {
    return `Unknown taxon rank "${childRank}".`
  }
  if (!hasParent || !parentRank) {
    return 'Every taxon above domain requires a parent taxon.'
  }
  if (!(TAXON_RANKS as readonly string[]).includes(parentRank)) {
    return `Parent rank "${parentRank}" is not a supported taxonomic rank.`
  }
  const child = rankIndex(childRank)
  const parent = rankIndex(parentRank)
  if (parent < 0 || child < 0) return 'Taxonomic ranks must be known.'
  if (parent >= child) {
    return `A ${childRank} cannot sit under a ${parentRank}; the parent rank must be higher.`
  }
  return true
}

/** Pure cycle check used by tests and by the Studio ancestor walk. */
export function detectTaxonCycle(
  startId: string,
  parentById: Map<string, string | undefined>,
): boolean {
  const seen = new Set<string>()
  let current: string | undefined = startId
  while (current) {
    if (seen.has(current)) return true
    seen.add(current)
    current = parentById.get(current)
  }
  return false
}

export function validateStructuredSpeciesName(
  value: SpeciesNameValue | null | undefined,
): ValidationResult {
  if (!value) return true
  const displayName = value.scientificName?.trim()

  if (!displayName) return 'Scientific name is required.'
  if (!value.genusName?.trim()) return 'Genus name is required for a species.'
  if (!GENUS_NAME.test(value.genusName)) {
    return 'Genus name must be capitalised, one word, and may start with × for a hybrid.'
  }
  if (!value.specificEpithet?.trim()) return 'Specific epithet is required for a species.'
  if (!EPITHET.test(value.specificEpithet)) {
    return 'Specific epithet must be a single lowercase word.'
  }

  const hasInfraspecificRank = Boolean(value.infraspecificRank)
  const hasInfraspecificEpithet = Boolean(value.infraspecificEpithet?.trim())
  if (hasInfraspecificRank && !hasInfraspecificEpithet) {
    return 'An infraspecific rank requires an infraspecific epithet.'
  }
  if (!hasInfraspecificRank && hasInfraspecificEpithet) {
    return 'An infraspecific epithet requires an infraspecific rank.'
  }
  if (hasInfraspecificRank) {
    if (!(INFRASPECIFIC_RANKS as readonly string[]).includes(value.infraspecificRank!)) {
      return 'Unsupported infraspecific rank.'
    }
    if (!EPITHET.test(value.infraspecificEpithet!)) {
      return 'Infraspecific epithet must be a single lowercase word.'
    }
    if (!value.parentSpecies?._ref) {
      return 'An infraspecific taxon must link to its parent species.'
    }
  }

  if (value.nameAddendum && !(NAME_ADDENDA as readonly string[]).includes(value.nameAddendum)) {
    return 'Unsupported name addendum.'
  }

  const normalized = displayName
    .toLowerCase()
    .replace(/×/g, '')
    .replace(/[^a-z\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  if (!normalized.includes(value.genusName.toLowerCase().replace('×', ''))) {
    return 'Scientific name must contain the structured genus name.'
  }
  if (!normalized.includes(value.specificEpithet.toLowerCase())) {
    return 'Scientific name must contain the structured specific epithet.'
  }
  if (hasInfraspecificEpithet && !normalized.includes(value.infraspecificEpithet!.toLowerCase())) {
    return 'Scientific name must contain the structured infraspecific epithet.'
  }

  const looksHybrid = displayName.includes('×') || Boolean(value.genusName.includes('×'))
  if (value.isHybrid && !looksHybrid) {
    return 'A hybrid name must contain the × hybrid marker.'
  }
  if (!value.isHybrid && looksHybrid) {
    return 'Names containing × must be marked as hybrids.'
  }

  if (
    value.authorityYear != null &&
    (!Number.isInteger(value.authorityYear) ||
      value.authorityYear < 1700 ||
      value.authorityYear > CURRENT_YEAR)
  ) {
    return 'Authority year is outside the supported range.'
  }

  return true
}

export function validateTaxonSemantics(
  value: TaxonSemanticsValue | null | undefined,
): ValidationResult {
  if (!value) return true
  if (value.taxonKind && !(TAXON_KINDS as readonly string[]).includes(value.taxonKind)) {
    return 'Unsupported taxon kind.'
  }
  if (
    value.nomenclaturalStatus &&
    !(NOMENCLATURAL_STATUSES as readonly string[]).includes(value.nomenclaturalStatus)
  ) {
    return 'Unsupported nomenclatural status.'
  }
  if (
    value.nomenclaturalCode &&
    !(NOMENCLATURAL_CODES as readonly string[]).includes(value.nomenclaturalCode)
  ) {
    return 'Unsupported nomenclatural code.'
  }
  if (
    value.taxonKind === 'ichnotaxon' &&
    value.nomenclaturalCode &&
    value.nomenclaturalCode !== 'iczn'
  ) {
    return 'Ichnotaxa follow the ICZN; check the nomenclatural code.'
  }
  if (
    value.nomenclaturalStatus === 'synonym' &&
    (!value.synonyms || value.synonyms.length === 0)
  ) {
    return 'A taxon marked as a synonym must list at least one synonym record.'
  }
  if (value.taxonKind === 'fossil' && value.extant === true) {
    return 'A fossil taxon cannot be marked extant unless a living representative is documented.'
  }
  return true
}

export function validateSynonyms(
  value: SynonymValue[] | null | undefined,
  options: {documentId?: string; allowSelfAccepted?: boolean} = {},
): ValidationResult {
  if (!value || value.length === 0) return true
  const names = new Set<string>()
  for (const synonym of value) {
    if (!synonym.name?.trim()) return 'Every synonym requires a name.'
    if (!synonym.synonymType) return 'Every synonym requires a synonym type.'
    if (!(SYNONYM_TYPES as readonly string[]).includes(synonym.synonymType)) {
      return 'Unsupported synonym type.'
    }
    if (!synonym.acceptedTaxon?._ref) {
      return 'Every synonym must link to the accepted taxon.'
    }
    // Phase 4: embedded synonyms may link to their owning accepted species/taxon.
    // Direct callers that do not opt in retain the historical self-link rejection.
    if (
      options.documentId &&
      synonym.acceptedTaxon._ref === options.documentId &&
      options.allowSelfAccepted !== true
    ) {
      return 'A synonym cannot point at the document that owns it.'
    }
    if (
      synonym.rank &&
      !(TAXON_RANKS as readonly string[]).includes(synonym.rank) &&
      synonym.rank !== 'species' &&
      !(INFRASPECIFIC_RANKS as readonly string[]).includes(synonym.rank)
    ) {
      return 'Unsupported synonym rank.'
    }
    if (
      synonym.year != null &&
      (!Number.isInteger(synonym.year) || synonym.year < 1700 || synonym.year > CURRENT_YEAR)
    ) {
      return 'Synonym year is outside the supported range.'
    }
    const key = synonym.name.trim().toLowerCase()
    if (names.has(key)) return `Duplicate synonym "${synonym.name}".`
    names.add(key)
  }
  return true
}

export function validateClassificationAssertions(
  value: ClassificationAssertionValue[] | null | undefined,
): ValidationResult {
  if (!value || value.length === 0) return true
  let preferred = 0
  for (const assertion of value) {
    if (!assertion.path || assertion.path.length === 0) {
      return 'Every classification assertion requires a classification path.'
    }
    if (assertion.path.some((entry) => !entry.rank || !entry.name)) {
      return 'Every classification path entry needs a rank and a name.'
    }
    if (!assertion.accordingTo?._ref) {
      return 'Every classification assertion requires an according-to reference.'
    }
    if (
      !assertion.confidence ||
      !(CLASSIFICATION_CONFIDENCES as readonly string[]).includes(assertion.confidence)
    ) {
      return 'Every classification assertion requires a confidence level.'
    }
    if (
      assertion.status &&
      !(CLASSIFICATION_STATUSES as readonly string[]).includes(assertion.status)
    ) {
      return 'Unsupported classification status.'
    }
    if (assertion.preferred) preferred += 1
  }
  if (preferred === 0) return 'At least one classification assertion must be preferred.'
  if (preferred > 1) return 'Only one classification assertion may be preferred.'
  return true
}

export function validateDistribution(
  value: DistributionValue[] | null | undefined,
): ValidationResult {
  if (!value || !Array.isArray(value) || value.length === 0) return true
  for (const entry of value) {
    if (!entry?.scope || !(DISTRIBUTION_SCOPES as readonly string[]).includes(entry.scope)) {
      return 'Every distribution entry requires a supported scope.'
    }
    if (!entry.realm || !(DISTRIBUTION_REALMS as readonly string[]).includes(entry.realm)) {
      return 'Every distribution entry requires a supported realm.'
    }
    if (!entry.countries?.length && !entry.regions?.length && !entry.biogeographicRealms?.length) {
      return 'Distribution requires at least one country, region or biogeographic realm.'
    }
    const seen = new Set<string>()
    for (const country of entry.countries ?? []) {
      if (!COUNTRY_CODE.test(country)) {
        return `Country code "${country}" must be ISO 3166-1 alpha-2 (for example AU).`
      }
      if (seen.has(country)) return `Duplicate country code "${country}".`
      seen.add(country)
    }
    for (const realm of entry.biogeographicRealms ?? []) {
      if (!(BIOGEOGRAPHIC_REALMS as readonly string[]).includes(realm)) {
        return `Unsupported biogeographic realm "${realm}".`
      }
    }
    if (entry.temporal) {
      const temporal = validateTemporalRange(entry.temporal, {label: 'Distribution range'})
      if (temporal !== true) return temporal
    }
  }
  return true
}

export function validateExternalProvenance(value: {
  identifiers?: IdentifierRecordValue[] | null
  sourceRecord?: ProvenanceValue | null
}): ValidationResult {
  if (value.identifiers?.length && !value.sourceRecord) {
    return 'Externally identified taxa require a source provenance record.'
  }
  return true
}

export function validateSpeciesTaxonomy(
  value:
    | (SpeciesNameValue & {
        _id?: string
        synonyms?: SynonymValue[] | null
        classificationAssertions?: ClassificationAssertionValue[] | null
        classificationStatus?: string | null
        distribution?: DistributionValue[] | null
        identifiers?: IdentifierRecordValue[] | null
        sourceRecord?: ProvenanceValue | null
        extinct?: boolean | null
        temporal?: {startMa?: number | null; endMa?: number | null} | null
      })
    | null
    | undefined,
): ValidationResult {
  if (!value) return true
  for (const result of [
    validateStructuredSpeciesName(value),
    validateTaxonSemantics(value),
    validateSynonyms(value.synonyms, {documentId: value._id, allowSelfAccepted: true}),
    validateClassificationAssertions(value.classificationAssertions),
    validateDistribution(value.distribution),
    validateIdentifierRecords(value.identifiers),
    validateExternalProvenance(value),
  ]) {
    if (result !== true) return result
  }
  if (
    value.classificationStatus &&
    !(CLASSIFICATION_STATUSES as readonly string[]).includes(value.classificationStatus)
  ) {
    return 'Unsupported classification status.'
  }
  if (
    (value.extinct === true || value.taxonKind === 'fossil') &&
    (!value.temporal ||
      typeof value.temporal.startMa !== 'number' ||
      typeof value.temporal.endMa !== 'number')
  ) {
    return 'Extinct or fossil species require a bounded temporal range.'
  }
  return true
}

export function isFossilKind(kind: string | null | undefined): boolean {
  return Boolean(kind && (TAXON_KINDS as readonly string[]).slice(1).includes(kind as TaxonKind))
}

export function rankLabel(rank: string | null | undefined): string {
  return (rank as TaxonRank | undefined) ?? 'unranked'
}
