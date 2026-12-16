import {
  CONTENT_VERSION_PATTERN,
  isPremiumCapableType,
  PREMIUM_SKU_PATTERN,
} from './access'
import {findProtectedPaths} from './public-projection'
import {validatePublicationGate} from './validation/publication'
import type {DocumentValue} from './validation/types'

export type AuditSeverity = 'critical' | 'warning'

export interface ReleaseViolation {
  code: string
  severity: AuditSeverity
  documentId: string
  documentType: string
  path?: string
  message: string
}

export interface ResolvedDocument {
  _id?: string
  _type?: string
  editorial?: {status?: string | null} | null
}

export interface ReleaseAuditOptions {
  /** Published docs resolved by _id from the dataset/audit query. */
  resolvedDocuments?: Map<string, ResolvedDocument>
}

const RELATION_FIELDS: Record<string, string[]> = {
  lifeFossilOccurrence: ['taxon', 'specimen', 'collection', 'site', 'formation'],
  lifeFossil: ['species', 'collection', 'site', 'occurrences', 'models', 'primaryExhibition', 'exhibitions', 'coverImage', 'images'],
  lifeFossilSite: ['formationRef', 'formations'],
  lifeFoodWeb: ['ecosystem', 'habitat', 'site', 'formation'],
  lifeFossilCollection: ['parentCollection'],
  lifeGeologicalFormation: ['parentUnit'],
  lifeTaxon: ['parent'],
  lifeSpecies: ['genus', 'parentSpecies'],
  lifeClade: ['parentClade'],
  lifeMuseumCollection: ['parentCollection', 'periods', 'species', 'fossils', 'specimens', 'featuredSpecimens', 'models', 'ecosystems', 'coverImage', 'heroImageAsset', 'relatedLearning'],
  lifeMuseumSpecimen: ['species', 'holdingCollection', 'geologicalPeriod', 'geologicalAge', 'geologicalUnit', 'fossilSite', 'models', 'primaryExhibition', 'exhibitions', 'coverImage', 'images', 'ecosystems', 'taxa', 'relatedLearning'],
  lifeMuseumImage: ['specimen', 'exhibition'],
  life3dModel: ['species', 'fossil', 'specimen', 'variants', 'ecosystems', 'exhibition', 'exhibitions', 'previewImage'],
  lifeModelVariant: ['model'],
  lifeLearningPath: ['courses', 'prerequisites'],
  lifeCourse: ['lessons'],
  lifeLesson: ['quizzes', 'species', 'periods', 'ecosystems', 'fossils'],
  lifeQuiz: ['questionRefs', 'questions'],
  lifeQuizQuestion: ['species'],
  lifeFlashcard: ['species', 'lessons'],
  lifeDiscovery: ['site', 'fossils', 'occurrences', 'collections', 'species'],
}

const PUBLIC_TOKEN_FIELDS = new Set([
  'downloadUrl',
  'signedUrl',
  'privateDownloadUrl',
  'entitlementToken',
  'purchaseToken',
  'receipt',
])

function collectRefs(value: unknown, refs: Set<string>): void {
  if (Array.isArray(value)) {
    for (const entry of value) collectRefs(entry, refs)
    return
  }
  if (!value || typeof value !== 'object') return
  const record = value as Record<string, unknown>
  if (typeof record._ref === 'string') refs.add(record._ref)
  for (const child of Object.values(record)) collectRefs(child, refs)
}

/** All document IDs that a published document references. */
export function collectReferencedIds(document: DocumentValue): string[] {
  const refs = new Set<string>()
  collectRefs(document.references, refs)
  for (const field of RELATION_FIELDS[document._type ?? ''] ?? []) {
    collectRefs(document[field], refs)
  }
  return [...refs]
}

function privateAssetPaths(value: unknown, path: string[] = []): string[] {
  const found: string[] = []
  if (Array.isArray(value)) {
    value.forEach((entry, index) => {
      found.push(...privateAssetPaths(entry, [...path, `[${index}]`]))
    })
    return found
  }
  if (!value || typeof value !== 'object') return found
  const record = value as Record<string, unknown>
  if (path[path.length - 1] === 'storedAsset' && record.key && record.isPublic !== true) {
    found.push([...path, 'key'].join('.'))
  }
  for (const [key, child] of Object.entries(record)) {
    found.push(...privateAssetPaths(child, [...path, key]))
  }
  return found
}

function tokenPaths(value: unknown, path: string[] = []): string[] {
  const found: string[] = []
  if (Array.isArray(value)) {
    value.forEach((entry, index) => {
      found.push(...tokenPaths(entry, [...path, `[${index}]`]))
    })
    return found
  }
  if (!value || typeof value !== 'object') return found
  for (const [key, child] of Object.entries(value as Record<string, unknown>)) {
    if (PUBLIC_TOKEN_FIELDS.has(key)) found.push([...path, key].join('.'))
    found.push(...tokenPaths(child, [...path, key]))
  }
  return found
}

function add(
  violations: ReleaseViolation[],
  code: string,
  document: DocumentValue,
  message: string,
  options: {path?: string; severity?: AuditSeverity} = {},
): void {
  violations.push({
    code,
    severity: options.severity ?? 'critical',
    documentId: document._id ?? '(missing id)',
    documentType: document._type ?? '(missing type)',
    path: options.path,
    message,
  })
}

function classify(
  document: DocumentValue,
  violations: ReleaseViolation[],
): void {
  if (!isPremiumCapableType(document._type)) return

  const tier = document.accessTier
  if (tier !== 'free' && tier !== 'pro') {
    add(violations, 'MISSING_ACCESS_TIER', document, 'Premium-capable content requires free/pro classification.')
    return
  }

  if (tier === 'pro') {
    add(
      violations,
      'PRO_DOCUMENT_PUBLIC',
      document,
      'A Pro document is published in the public dataset. Pro content must use the private release projection.',
    )
    for (const path of findProtectedPaths(document)) {
      add(
        violations,
        'PROTECTED_FIELD_IN_PUBLIC_DOCUMENT',
        document,
        `Protected content field is publicly readable: ${path}`,
        {path},
      )
    }
  }

  const sku = document.premiumSku
  if (tier === 'pro' && (typeof sku !== 'string' || !PREMIUM_SKU_PATTERN.test(sku))) {
    add(violations, 'INVALID_PREMIUM_SKU', document, 'Pro content requires a valid premium SKU.', {
      path: 'premiumSku',
    })
  }
  if (tier === 'free' && sku) {
    add(violations, 'PREMIUM_SKU_ON_FREE_CONTENT', document, 'Free content must not carry a premium SKU.', {
      path: 'premiumSku',
      severity: 'warning',
    })
  }

  const version =
    document._type === 'lifeContentPack' ? document.schemaVersion : document.contentVersion
  if (typeof version !== 'string' || !version.trim()) {
    add(violations, 'MISSING_CONTENT_VERSION', document, 'Content version is required.', {
      path: document._type === 'lifeContentPack' ? 'schemaVersion' : 'contentVersion',
    })
  } else if (document._type !== 'lifeContentPack' && !CONTENT_VERSION_PATTERN.test(version)) {
    add(violations, 'INVALID_CONTENT_VERSION', document, 'Content version must be semver.', {
      path: 'contentVersion',
    })
  }
}

function provenance(
  document: DocumentValue,
  violations: ReleaseViolation[],
): void {
  if (document._type === 'lifeFossilOccurrence' && !document.sourceRecord) {
    add(violations, 'MISSING_PROVENANCE', document, 'A published occurrence requires source provenance.', {
      path: 'sourceRecord',
    })
  }
  if (Array.isArray(document.identifiers) && document.identifiers.length > 0 && !document.sourceRecord) {
    add(
      violations,
      'MISSING_PROVENANCE',
      document,
      'Externally identified content requires source provenance.',
      {path: 'sourceRecord'},
    )
  }
}

function references(
  document: DocumentValue,
  options: ReleaseAuditOptions,
  violations: ReleaseViolation[],
): void {
  const resolved = options.resolvedDocuments
  if (!resolved) return

  for (const reference of document.references ?? []) {
    if (!reference._ref) continue
    const target = resolved.get(reference._ref)
    if (!target) {
      add(violations, 'MISSING_REFERENCED_DOCUMENT', document, `Referenced document ${reference._ref} was not resolved.`, {
        path: 'references',
      })
      continue
    }
    const status = target.editorial?.status
    if (status === 'archived') {
      add(violations, 'ARCHIVED_REFERENCE', document, `Published content references archived reference ${reference._ref}.`, {
        path: 'references',
      })
    } else if (status !== 'published') {
      add(violations, 'UNPUBLISHED_REFERENCE', document, `Published content references unpublished reference ${reference._ref}.`, {
        path: 'references',
      })
    }
  }

  for (const field of RELATION_FIELDS[document._type ?? ''] ?? []) {
    const refs = new Set<string>()
    collectRefs(document[field], refs)
    for (const id of refs) {
      const target = resolved.get(id)
      if (!target) {
        add(violations, 'MISSING_RELATED_DOCUMENT', document, `Related document ${id} was not resolved.`, {
          path: field,
        })
        continue
      }
      const status = target.editorial?.status
      if (status === 'archived') {
        add(violations, 'ARCHIVED_RELATED_DOCUMENT', document, `Published content references archived related document ${id}.`, {
          path: field,
        })
      } else if (status !== 'published') {
        add(violations, 'UNPUBLISHED_RELATED_DOCUMENT', document, `Published content references unpublished related document ${id}.`, {
          path: field,
        })
      }
    }
  }
}

function leakage(
  document: DocumentValue,
  violations: ReleaseViolation[],
): void {
  for (const path of privateAssetPaths(document)) {
    add(violations, 'PRIVATE_ASSET_KEY_PUBLIC', document, `Private asset storage key is public: ${path}`, {
      path,
    })
  }
  for (const path of tokenPaths(document)) {
    add(violations, 'PRIVATE_URL_OR_TOKEN_PUBLIC', document, `Download URL or entitlement token field is public: ${path}`, {
      path,
    })
  }
  if (document._type === 'lifeContentPack' && document.accessTier === 'pro' && document.manifest) {
    add(violations, 'PRIVATE_MANIFEST_PUBLIC', document, 'A Pro pack manifest is present in the public dataset.', {
      path: 'manifest',
    })
  }
}

/** Audit one published document. Read-only. */
export function auditPublishedDocument(
  document: DocumentValue,
  options: ReleaseAuditOptions = {},
): ReleaseViolation[] {
  const violations: ReleaseViolation[] = []
  const gate = validatePublicationGate(document, {
    resolvedReferences: options.resolvedDocuments,
  })
  if (gate !== true) {
    add(violations, 'PUBLICATION_GATE_FAILED', document, gate)
  }
  classify(document, violations)
  references(document, options, violations)
  provenance(document, violations)
  leakage(document, violations)
  return violations
}

export function auditPublishedDocuments(
  documents: DocumentValue[],
  options: ReleaseAuditOptions = {},
): ReleaseViolation[] {
  return documents.flatMap((document) => auditPublishedDocument(document, options))
}

export function hasCriticalViolations(violations: ReleaseViolation[]): boolean {
  return violations.some((violation) => violation.severity === 'critical')
}
