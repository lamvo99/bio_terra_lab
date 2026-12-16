import type {DocumentValue, ValidationResult} from './validation/types'

/** Content that can have a Free/Pro catalog classification. */
export const ACCESS_TIERS = ['free', 'pro'] as const
export type AccessTier = (typeof ACCESS_TIERS)[number]

/**
 * Document types where a Free/Pro distinction is meaningful.
 *
 * Scientific scholarship, taxonomy and reference documents stay free/public.
 * Pro value is carried by learning payloads, assessments and museum assets.
 */
export const PREMIUM_CAPABLE_TYPES = new Set([
  'lifeLearningPath',
  'lifeCourse',
  'lifeLesson',
  'lifeQuiz',
  'lifeQuizQuestion',
  'lifeFlashcard',
  'lifeEcosystem',
  'lifeHabitat',
  'lifeFoodWeb',
  'lifeMuseumCollection',
  'lifeMuseumSpecimen',
  'life3dModel',
  'lifeModelVariant',
  'lifeContentPack',
])

export const CONTENT_VERSION_PATTERN = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/
export const PREMIUM_SKU_PATTERN = /^[a-z0-9][a-z0-9._-]{2,63}$/

export function isPremiumCapableType(type: string | null | undefined): boolean {
  return Boolean(type && PREMIUM_CAPABLE_TYPES.has(type))
}

/**
 * Validate classification fields. This runs in Studio and in the audit; it is
 * not an authorization check. Authorization remains server-side.
 */
export function validateContentClassification(
  document: DocumentValue | null | undefined,
): ValidationResult {
  if (!document || !isPremiumCapableType(document._type)) return true

  const accessTier = document.accessTier
  if (!accessTier) return 'Premium-capable content requires an access tier.'
  if (!(ACCESS_TIERS as readonly string[]).includes(accessTier)) {
    return 'Access tier must be free or pro.'
  }

  // Content packs already carry a schema/payload version; other premium
  // documents carry contentVersion.
  const version =
    document._type === 'lifeContentPack' ? document.schemaVersion : document.contentVersion
  if (!version) return 'Premium-capable content requires a content version.'
  if (document._type !== 'lifeContentPack' && !CONTENT_VERSION_PATTERN.test(version)) {
    return 'Content version must be semantic versioning, e.g. 1.0.0.'
  }

  const sku = document.premiumSku
  if (sku != null && sku !== '' && !PREMIUM_SKU_PATTERN.test(String(sku))) {
    return 'Premium SKU must be a stable lowercase identifier.'
  }

  if (accessTier === 'pro' && !sku) {
    return 'Pro content requires a stable premium SKU.'
  }
  if (accessTier === 'free' && sku) {
    return 'Free content must not carry a premium SKU.'
  }

  return true
}

/**
 * Pro documents are not publishable to the public dataset in Phase 1A. The
 * private release projection/pack pipeline is required before Pro publication.
 */
export function isProPublishedInPublicDataset(document: DocumentValue): boolean {
  return (
    isPremiumCapableType(document._type) &&
    document.accessTier === 'pro' &&
    document.editorial?.status === 'published'
  )
}
