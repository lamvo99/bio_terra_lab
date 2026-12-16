import {isPremiumCapableType} from './access'
import type {DocumentValue, ValidationResult} from './validation/types'

/**
 * Strict public catalog projection.
 *
 * This is an allowlist, not a redaction pass. New fields are excluded unless
 * explicitly added here. The projection never contains lesson bodies, quiz
 * options/answers, private asset keys, manifests, download URLs or entitlement
 * data.
 */

export type PublicCatalogEntry = Record<string, unknown>

const PROTECTED_FIELD_NAMES = new Set([
  'content',
  'front',
  'back',
  'questions',
  'questionRefs',
  'options',
  'isCorrect',
  'explanation',
  'answers',
  'answerKey',
  'solution',
  'manifest',
  'asset',
  'storedAsset',
  'downloadUrl',
  'signedUrl',
  'entitlementToken',
  'purchaseToken',
  'receipt',
  'privateKey',
  'storageKey',
  'privateDownloadUrl',
])

/** Fields that must never appear in a public catalog projection. */
export function findProtectedPaths(
  value: unknown,
  path: string[] = [],
): string[] {
  const found: string[] = []
  if (Array.isArray(value)) {
    value.forEach((entry, index) => {
      found.push(...findProtectedPaths(entry, [...path, `[${index}]`]))
    })
    return found
  }
  if (!value || typeof value !== 'object') return found

  for (const [key, child] of Object.entries(value as Record<string, unknown>)) {
    const nextPath = [...path, key]
    if (PROTECTED_FIELD_NAMES.has(key)) {
      found.push(nextPath.join('.'))
    }
    found.push(...findProtectedPaths(child, nextPath))
  }
  return found
}

/** Validate that a value is a safe public catalog projection. */
export function validatePublicProjection(value: unknown): ValidationResult {
  const protectedPaths = findProtectedPaths(value)
  if (protectedPaths.length > 0) {
    return `Public projection contains protected field(s): ${protectedPaths.join(', ')}`
  }
  return true
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  Boolean(value) && typeof value === 'object' && !Array.isArray(value)

function projectSlug(value: unknown): {current?: string} | undefined {
  if (!isRecord(value)) return undefined
  return typeof value.current === 'string' ? {current: value.current} : undefined
}

function projectMedia(value: unknown): Record<string, unknown> | undefined {
  if (!isRecord(value)) return undefined
  const projected: Record<string, unknown> = {}
  for (const key of ['image', 'alt', 'caption', 'credit']) {
    if (value[key] !== undefined) projected[key] = value[key]
  }
  return Object.keys(projected).length > 0 ? projected : undefined
}

function projectLicense(value: unknown): Record<string, unknown> | undefined {
  if (!isRecord(value)) return undefined
  const projected: Record<string, unknown> = {}
  for (const key of ['type', 'name', 'url', 'attribution']) {
    if (value[key] !== undefined) projected[key] = value[key]
  }
  return Object.keys(projected).length > 0 ? projected : undefined
}

function projectArCapability(value: unknown): Record<string, unknown> | undefined {
  if (!isRecord(value)) return undefined
  const projected: Record<string, unknown> = {}
  for (const key of [
    'platforms',
    'arkit',
    'arcore',
    'minimumOsVersion',
    'requiredFormat',
    'scaleMeters',
    'animations',
    'hasCollisionMesh',
    'orientation',
  ]) {
    if (value[key] !== undefined) projected[key] = value[key]
  }
  return Object.keys(projected).length > 0 ? projected : undefined
}

function projectReferences(value: unknown): Array<{_ref: string}> | undefined {
  if (!Array.isArray(value)) return undefined
  const refs = value
    .filter((entry): entry is {_ref: string} => isRecord(entry) && typeof entry._ref === 'string')
    .map((entry) => ({_ref: entry._ref}))
  return refs.length > 0 ? refs : undefined
}

function projectImage(document: Record<string, unknown>): Record<string, unknown> | undefined {
  for (const key of ['thumbnail', 'heroImage', 'coverImage']) {
    const projected = projectMedia(document[key])
    if (projected) return projected
  }
  return undefined
}

/**
 * Build the only object that may be published as Pro catalog metadata (and the
 * catalog projection for free content). Returns null for non-catalog types and
 * for Pro packs, whose metadata is private by design.
 */
export function projectPublicCatalog(document: DocumentValue): PublicCatalogEntry | null {
  if (!isPremiumCapableType(document._type)) return null
  if (document._type === 'lifeQuizQuestion' || document._type === 'lifeFlashcard') {
    // These payloads are not catalog items; their bodies/answers stay private.
    return null
  }
  if (document._type === 'lifeContentPack' && document.accessTier === 'pro') {
    return null
  }

  const projected: PublicCatalogEntry = {}
  if (document._id) projected._id = document._id
  if (document._type) projected._type = document._type

  const title = document.title ?? document.name
  if (typeof title === 'string' && title.trim()) projected.title = title.trim()

  const slug = projectSlug(document.slug)
  if (slug) projected.slug = slug

  const summary =
    typeof document.summary === 'string'
      ? document.summary
      : document._type === 'lifeQuiz' && typeof document.description === 'string'
        ? document.description
        : undefined
  if (summary?.trim()) projected.summary = summary.trim()

  if (document.accessTier === 'free' || document.accessTier === 'pro') {
    projected.accessTier = document.accessTier
  }
  if (typeof document.premiumSku === 'string' && document.premiumSku.trim()) {
    projected.premiumSku = document.premiumSku.trim()
  }
  const contentVersion =
    document._type === 'lifeContentPack' ? document.schemaVersion : document.contentVersion
  if (typeof contentVersion === 'string' && contentVersion.trim()) {
    projected.contentVersion = contentVersion.trim()
  }

  for (const key of [
    'level',
    'estimatedMinutes',
    'format',
    'scaleMeters',
    'polyCount',
    'quality',
    'platform',
    'sizeBytes',
    'isFeatured',
    'order',
    'packId',
    'version',
    'schemaVersion',
    'installStrategy',
    'minAppVersion',
  ]) {
    if (document[key] !== undefined && document[key] !== null) projected[key] = document[key]
  }

  const image = projectImage(document)
  if (image) projected.image = image

  const arCapability = projectArCapability(document.arCapability)
  if (arCapability) projected.arCapability = arCapability

  const license = projectLicense(document.license)
  if (license) projected.license = license
  if (typeof document.attribution === 'string' && document.attribution.trim()) {
    projected.attribution = document.attribution.trim()
  }

  const storedAsset = isRecord(document.storedAsset) ? document.storedAsset : undefined
  if (storedAsset && typeof storedAsset.publicPreviewUrl === 'string') {
    projected.publicPreviewUrl = storedAsset.publicPreviewUrl
  }

  const references = projectReferences(document.references)
  if (references) projected.references = references

  return projected
}
