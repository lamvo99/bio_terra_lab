/** Structural types shared by Studio validators and Node tests. */

export type ValidationResult = true | string

export interface ReferenceValue {
  _ref?: string
  _type?: string
  _key?: string
}

export interface TemporalRangeValue {
  startMa?: number | null
  endMa?: number | null
  isOngoing?: boolean | null
  startUncertaintyMa?: number | null
  endUncertaintyMa?: number | null
  startApproximate?: boolean | null
  endApproximate?: boolean | null
  startOriginalValue?: string | null
  endOriginalValue?: string | null
  startPrecision?: number | null
  endPrecision?: number | null
  notes?: string | null
}

export interface EditorialValue {
  status?: string | null
  reviewers?: string[] | null
  lastReviewedAt?: string | null
  submittedAt?: string | null
  submittedBy?: string | null
  approvedAt?: string | null
  approvedBy?: string | null
  publishedAt?: string | null
  publishedBy?: string | null
  archivedAt?: string | null
  archivedBy?: string | null
  archiveReason?: string | null
  scientificReviewRequired?: boolean | null
  reviewScope?: string | null
  notes?: string | null
}

export interface LicenseValue {
  type?: string | null
  name?: string | null
  url?: string | null
  attribution?: string | null
  commercialUse?: boolean | null
  derivativesAllowed?: boolean | null
  verified?: boolean | null
  verifiedAt?: string | null
  verifiedBy?: string | null
}

export interface ProvenanceValue {
  source?: string | null
  sourceOrganization?: string | null
  sourceRecordId?: string | null
  sourceUrl?: string | null
  sourceVersion?: string | null
  sourceUpdatedAt?: string | null
  retrievedAt?: string | null
  citation?: string | null
  license?: LicenseValue | null
  confidence?: string | null
  importBatchId?: string | null
  verificationStatus?: string | null
  verifiedAt?: string | null
  verifiedBy?: string | null
  notes?: string | null
}

export interface MediaValue {
  image?: unknown
  alt?: string | null
  caption?: string | null
  credit?: string | null
  license?: LicenseValue | null
}

export interface DocumentValue {
  _id?: string
  _type?: string
  accessTier?: string | null
  premiumSku?: string | null
  contentVersion?: string | null
  schemaVersion?: string | null
  editorial?: EditorialValue | null
  references?: ReferenceValue[] | null
  sourceRecord?: ProvenanceValue | null
  stratigraphicSource?: ProvenanceValue | null
  baseBoundary?: {source?: ProvenanceValue | null} | null
  topBoundary?: {source?: ProvenanceValue | null} | null
  identifiers?: IdentifierRecordValue[] | null
  media?: MediaValue[] | null
  heroImage?: MediaValue | null
  thumbnail?: MediaValue | null
  coverImage?: MediaValue | null
  license?: LicenseValue | null
  asset?: unknown
  storedAsset?: unknown
  seo?: {
    shareImage?: unknown
    shareImageAlt?: string | null
    shareImageLicense?: LicenseValue | null
  } | null
  [key: string]: unknown
}

export interface IdentifierRecordValue {
  source?: string | null
  identifier?: string | null
  identifierType?: string | null
  url?: string | null
  retrievedAt?: string | null
  sourceUpdatedAt?: string | null
  confidence?: string | null
  preferred?: boolean | null
  license?: LicenseValue | null
  importBatchId?: string | null
  verificationStatus?: string | null
  firstImportedAt?: string | null
  lastImportedAt?: string | null
  status?: string | null
  supersededBy?: string | null
  notes?: string | null
}

export interface DistributionValue {
  scope?: string | null
  realm?: string | null
  biogeographicRealms?: string[] | null
  countries?: string[] | null
  regions?: string[] | null
  temporal?: TemporalRangeValue | null
  evidence?: ReferenceValue[] | null
  notes?: string | null
}

export interface GeologicalBoundaryValue {
  boundaryType?: string | null
  definitionMethod?: string | null
  name?: string | null
  ageMa?: number | null
  uncertaintyMa?: number | null
  approximate?: boolean | null
  originalValue?: string | null
  precision?: number | null
  gsspDetailsStatus?: string | null
  isRatified?: boolean | null
  ratifiedGSSP?: boolean | null
  ratifiedGSSA?: boolean | null
  ratificationYear?: number | null
  location?: {lat?: number; lng?: number} | null
  countryCode?: string | null
  region?: string | null
  section?: string | null
  markerDescription?: string | null
  source?: ProvenanceValue | null
  references?: ReferenceValue[] | null
  notes?: string | null
}

export function asRecord(value: unknown): Record<string, unknown> | undefined {
  if (value && typeof value === 'object' && !Array.isArray(value)) {
    return value as Record<string, unknown>
  }
  return undefined
}

export function asArray<T>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : []
}
