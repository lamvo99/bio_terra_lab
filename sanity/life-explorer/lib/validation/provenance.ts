import {
  SOURCE_ACCESS_METHODS,
  SOURCE_KEYS,
  SOURCE_RELIABILITY_LEVELS,
  SOURCE_TYPES,
  VERIFICATION_STATUSES,
} from '../constants'
import {validateLicense} from './licensing'
import type {IdentifierRecordValue, ProvenanceValue, ValidationResult} from './types'

export interface SourceRecordValue {
  name?: string | null
  sourceKey?: string | null
  sourceType?: string | null
  publisher?: string | null
  persistentIdentifier?: string | null
  url?: string | null
  apiEndpoint?: string | null
  datasetReference?: string | null
  version?: string | null
  publicationDate?: string | null
  sourceUpdatedAt?: string | null
  accessedAt?: string | null
  lastVerifiedAt?: string | null
  citation?: string | null
  license?: ProvenanceValue['license']
  accessMethod?: string | null
  usageRestrictions?: string | null
  retrievalNotes?: string | null
  scientificReliability?: string | null
  editorialNotes?: string | null
  description?: string | null
  isActive?: boolean | null
}

/** Validate a reusable source-registry document. */
export function validateSourceRecord(
  value: SourceRecordValue | null | undefined,
): ValidationResult {
  if (!value) return true
  if (!value.name?.trim()) return 'A source record requires a name.'
  if (!value.sourceKey || !(SOURCE_KEYS as readonly string[]).includes(value.sourceKey)) {
    return 'A source record requires a supported source key.'
  }
  if (!value.sourceType || !(SOURCE_TYPES as readonly string[]).includes(value.sourceType)) {
    return 'A source record requires a supported source type.'
  }
  if (!value.publisher?.trim()) return 'A source record requires a publisher or institution.'
  if (!value.url && !value.persistentIdentifier?.trim() && !value.apiEndpoint) {
    return 'A source record requires a source URL or persistent identifier, or an API endpoint.'
  }
  const httpsUrl = /^https:\/\/[^\s]+$/i
  if (value.url && !httpsUrl.test(value.url)) {
    return 'A source record URL must be a valid HTTPS URL.'
  }
  if (value.apiEndpoint && !httpsUrl.test(value.apiEndpoint)) {
    return 'A source record API endpoint must be a valid HTTPS URL.'
  }
  if (!value.citation?.trim()) return 'A source record requires citation metadata.'
  if (!value.license) return 'A source record requires a license.'
  const license = validateLicense(value.license)
  if (license !== true) return license
  if (
    value.accessMethod &&
    !(SOURCE_ACCESS_METHODS as readonly string[]).includes(value.accessMethod)
  ) {
    return 'A source record has an unsupported access method.'
  }
  if (
    value.scientificReliability &&
    !(SOURCE_RELIABILITY_LEVELS as readonly string[]).includes(value.scientificReliability)
  ) {
    return 'A source record has an unsupported scientific reliability level.'
  }
  for (const [label, date] of [
    ['publication date', value.publicationDate],
    ['source-updated date', value.sourceUpdatedAt],
    ['access date', value.accessedAt],
    ['last verified date', value.lastVerifiedAt],
  ] as const) {
    if (date && !ISO_DATE.test(date)) {
      return `Source ${label} must be an ISO-8601 date.`
    }
  }
  return true
}

export interface ProvenanceOptions {
  /** Imported records must carry a batch ID and a verification state. */
  requireImportMetadata?: boolean
  label?: string
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}(?:T.*)?$/
const IMPORT_BATCH = /^[A-Za-z0-9][A-Za-z0-9._:-]{2,127}$/

/**
 * Validate a source provenance record. The schema requires this object on
 * imported scientific records; the arrays inside identifier records keep the
 * full import history rather than overwriting earlier values.
 */
export function validateProvenance(
  value: ProvenanceValue | null | undefined,
  options: ProvenanceOptions = {},
): ValidationResult {
  const {requireImportMetadata = false, label = 'Source provenance'} = options
  if (!value) return true

  if (!value.source) return `${label} requires a source.`
  if (!value.retrievedAt) return `${label} requires a retrieval timestamp.`
  if (!ISO_DATE.test(value.retrievedAt)) {
    return `${label} retrieval timestamp must be an ISO-8601 value.`
  }
  if (!value.license) return `${label} requires the source license.`
  const licenseResult = validateLicense(value.license)
  if (licenseResult !== true) return licenseResult

  if (!value.sourceRecordId && !value.sourceUrl) {
    return `${label} requires a source record ID or a stable source URL.`
  }
  if (!value.confidence) return `${label} requires a resolution confidence.`

  if (value.sourceUpdatedAt && !ISO_DATE.test(value.sourceUpdatedAt)) {
    return `${label} source-updated date must be an ISO-8601 value.`
  }

  if (value.verificationStatus) {
    if (!(VERIFICATION_STATUSES as readonly string[]).includes(value.verificationStatus)) {
      return `${label} has an unknown verification status.`
    }
    if (value.verificationStatus === 'humanVerified') {
      if (!value.verifiedAt) return `${label} needs a verification date when human-verified.`
      if (!value.verifiedBy) return `${label} needs a verifier name when human-verified.`
    }
  }

  if (value.importBatchId && !IMPORT_BATCH.test(value.importBatchId)) {
    return `${label} import batch ID contains unsupported characters.`
  }

  if (requireImportMetadata) {
    if (!value.importBatchId) return `${label} requires an import batch ID.`
    if (!value.verificationStatus) return `${label} requires a verification status.`
    if (value.source === 'manual') {
      return `${label} cannot claim an import batch for a manual source.`
    }
  }

  return true
}

/**
 * Identifier records are append-only: a superseded record must point at what
 * replaced it, and only one current preferred record may exist per source.
 */
export function validateIdentifierRecord(
  value: IdentifierRecordValue | null | undefined,
): ValidationResult {
  if (!value) return true
  if (!value.source) return 'Identifier record requires a source.'
  if (!value.identifier) return 'Identifier record requires an identifier value.'
  if (value.status === 'superseded' && !value.supersededBy) {
    return 'A superseded identifier record must name the record that replaced it.'
  }
  if (value.status !== 'superseded' && value.supersededBy) {
    return 'Only a superseded identifier record may have a replacement reference.'
  }
  if (!value.retrievedAt) return 'Identifier record requires a retrieval timestamp.'
  if (value.license) {
    const licenseResult = validateLicense(value.license)
    if (licenseResult !== true) return licenseResult
  }
  return true
}

export function validateIdentifierRecords(
  records: IdentifierRecordValue[] | null | undefined,
): ValidationResult {
  if (!records || records.length === 0) return true
  const currentKeys = new Set<string>()
  const preferredKeys = new Set<string>()

  for (const record of records) {
    const result = validateIdentifierRecord(record)
    if (result !== true) return result
    if (!record.identifier || !record.source) continue
    if (record.status === 'current' || record.status == null) {
      const key = `${record.source}:${record.identifier.toLowerCase()}`
      if (currentKeys.has(key)) {
        return `Duplicate current identifier ${record.source}:${record.identifier}. Supersede the old record instead of overwriting it.`
      }
      currentKeys.add(key)
      if (record.preferred) {
        if (preferredKeys.has(record.source)) {
          return `Only one preferred identifier per source is allowed (${record.source}).`
        }
        preferredKeys.add(record.source)
      }
    }
  }
  return true
}
