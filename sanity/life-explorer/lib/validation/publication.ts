import {
  isProPublishedInPublicDataset,
  validateContentClassification,
} from '../access'
import {
  EDITORIAL_STATUSES,
  MEDIA_FIELDS,
  SCIENTIFIC_CONTENT_TYPES,
} from '../constants'
import {isPublishableLicense} from './licensing'
import {validateProvenance} from './provenance'
import type {DocumentValue, EditorialValue, MediaValue, ValidationResult} from './types'

/** Public reads must apply this filter in addition to the dataset perspective. */
export const PUBLIC_CONTENT_FILTER =
  '_type in $types && editorial.status == "published" && coalesce(accessTier, "free") != "pro" && !(_id in path("drafts.**")) && !(_id in path("versions.**"))'

export const EDITORIAL_QUEUE_FILTERS = {
  draft: 'editorial.status == "draft"',
  inReview: 'editorial.status == "inReview"',
  approved: 'editorial.status == "approved"',
  published: 'editorial.status == "published"',
  archived: 'editorial.status == "archived"',
} as const

export function isPubliclyVisible(document: DocumentValue | null | undefined): boolean {
  if (!document) return false
  if (!document.editorial || document.editorial.status !== 'published') return false
  if (document.accessTier === 'pro') return false
  const id = document._id ?? ''
  if (id.startsWith('drafts.') || id.startsWith('versions.')) return false
  return true
}

/**
 * The Studio publish button is replaced by a guarded action. Publishing is
 * only permitted after the editorial status has explicitly reached
 * `published`; `approved` alone never publishes content.
 */
export function canPublishDocument(document: DocumentValue | null | undefined): boolean {
  if (!document) return false
  if (!document.editorial) return true
  return document.editorial.status === 'published'
}

export interface PublishGuardState {
  allowed: boolean
  message: string
}

/**
 * Pure decision used by the Studio publish action. It combines the explicit
 * status transition with the full document publication gate. Reference-status
 * resolution is not available in the form and remains an audit check.
 */
export function getPublishGuardState(
  document: DocumentValue | null | undefined,
  operationDisabled = false,
): PublishGuardState {
  if (!canPublishDocument(document)) {
    return {
      allowed: false,
      message: 'Set editorial status to Published (publisher role) before publishing.',
    }
  }

  const gate = validatePublicationGate(document)
  if (gate !== true) {
    return {allowed: false, message: gate}
  }

  if (operationDisabled) {
    return {allowed: false, message: 'Publishing is not available for this document.'}
  }

  return {allowed: true, message: 'Publish this document'}
}

export interface ResolvedReference {
  _id?: string
  editorial?: {status?: string | null} | null
}

export interface PublicationGateOptions {
  /** Optional reference resolution supplied by the dataset audit. */
  resolvedReferences?: Map<string, ResolvedReference>
}

export function validatePublicationGate(
  document: DocumentValue | null | undefined,
  options: PublicationGateOptions = {},
): ValidationResult {
  if (!document) return true
  const editorial = document.editorial
  if (!editorial) return true

  const status = editorial.status
  if (!status) return 'Editorial status is required.'
  if (!(EDITORIAL_STATUSES as readonly string[]).includes(status)) {
    return 'Unknown editorial status.'
  }

  const classification = validateContentClassification(document)
  if (classification !== true) return classification

  if (isProPublishedInPublicDataset(document)) {
    return 'Pro content cannot be published to the public dataset. Use the private release projection and pack pipeline.'
  }

  if (status === 'archived') {
    return validateArchiveMetadata(editorial)
  }

  if (status === 'draft' || status === 'inReview') {
    return true
  }

  // approved and published share the scientific gate.
  const review = validateReviewMetadata(editorial)
  if (review !== true) return review

  const scientific = document._type ? SCIENTIFIC_CONTENT_TYPES.has(document._type) : false
  if (scientific && (!document.references || document.references.length === 0)) {
    return 'Approved or published scientific content requires at least one scientific reference.'
  }

  const referenceGate = validateReferenceStatuses(document, options.resolvedReferences)
  if (referenceGate !== true) return referenceGate

  const licenses = validateDocumentLicenses(document)
  if (licenses !== true) return licenses

  if (status === 'published') {
    if (!editorial.publishedAt) return 'Published content requires a publication timestamp.'
    if (!editorial.publishedBy) return 'Published content requires the publisher identity.'
  }

  return true
}

function validateReferenceStatuses(
  document: DocumentValue,
  resolvedReferences?: Map<string, ResolvedReference>,
): ValidationResult {
  if (!resolvedReferences || !document.references?.length) return true
  for (const reference of document.references) {
    const id = reference._ref
    if (!id) continue
    const resolved = resolvedReferences.get(id)
    if (!resolved) continue
    if (resolved.editorial?.status !== 'published') {
      return `Reference ${id} must be published before it can support published content.`
    }
  }
  return true
}

function validateReviewMetadata(editorial: EditorialValue): ValidationResult {
  if (!editorial.reviewers || editorial.reviewers.length === 0) {
    return 'Approved or published content requires at least one scientific reviewer.'
  }
  if (!editorial.lastReviewedAt) {
    return 'Approved or published content requires a review date.'
  }
  return true
}

function validateArchiveMetadata(editorial: EditorialValue): ValidationResult {
  if (!editorial.archivedAt) return 'Archived content requires an archive date.'
  if (!editorial.archivedBy) return 'Archived content requires the archive actor.'
  if (!editorial.archiveReason?.trim()) return 'Archived content requires an archive reason.'
  return true
}

function validateMediaObject(value: MediaValue | null | undefined, label: string): ValidationResult {
  if (!value) return true
  if (!value.image) return `${label} is missing its image.`
  const license = isPublishableLicense(value.license)
  if (license !== true) return `${label}: ${license}`
  return true
}

/**
 * Walk every media-bearing field, the document-level asset license and the
 * source-record license. The traversal is deliberately explicit; it does not
 * trust arbitrary nested objects to carry rights metadata.
 */
export function validateDocumentLicenses(document: DocumentValue): ValidationResult {
  for (const field of MEDIA_FIELDS) {
    const value = document[field]
    if (Array.isArray(value)) {
      for (const [index, media] of value.entries()) {
        const result = validateMediaObject(media as MediaValue, `${field}[${index}]`)
        if (result !== true) return result
      }
    } else if (value) {
      const result = validateMediaObject(value as MediaValue, field)
      if (result !== true) return result
    }
  }

  const shareImage = document.seo?.shareImage
  if (shareImage) {
    if (!document.seo?.shareImageAlt?.trim()) {
      return 'A social share image requires alternative text before publication.'
    }
    const license = isPublishableLicense(document.seo?.shareImageLicense)
    if (license !== true) return `Social share image: ${license}`
  }

  if (document.asset || document.storedAsset || document._type === 'life3dModel' || document._type === 'lifeModelVariant') {
    const license = isPublishableLicense(document.license)
    if (license !== true) return `Asset license: ${license}`
  } else if (document.license) {
    const license = isPublishableLicense(document.license)
    if (license !== true) return `License: ${license}`
  }

  const provenanceFields: Array<[string, DocumentValue['sourceRecord']]> = [
    ['Source provenance', document.sourceRecord],
    ['Stratigraphic source', document.stratigraphicSource],
    ['Base boundary source', document.baseBoundary?.source],
    ['Top boundary source', document.topBoundary?.source],
  ]
  for (const [label, provenanceValue] of provenanceFields) {
    if (!provenanceValue) continue
    const provenance = validateProvenance(provenanceValue, {label})
    if (provenance !== true) return provenance
    const license = isPublishableLicense(provenanceValue.license)
    if (license !== true) return `${label} license: ${license}`
  }

  return true
}

export type EditorialTransition = {
  from: string
  to: string
}

const ALLOWED_TRANSITIONS: EditorialTransition[] = [
  {from: 'draft', to: 'inReview'},
  {from: 'draft', to: 'archived'},
  {from: 'inReview', to: 'draft'},
  {from: 'inReview', to: 'approved'},
  {from: 'inReview', to: 'archived'},
  {from: 'approved', to: 'published'},
  {from: 'approved', to: 'archived'},
  {from: 'published', to: 'archived'},
  {from: 'archived', to: 'draft'},
]

export function isEditorialTransitionAllowed(from: string, to: string): boolean {
  if (from === to) return true
  return ALLOWED_TRANSITIONS.some((transition) => transition.from === from && transition.to === to)
}

export function allowedEditorialTransitions(from: string): string[] {
  return ALLOWED_TRANSITIONS.filter((transition) => transition.from === from).map(
    (transition) => transition.to,
  )
}
