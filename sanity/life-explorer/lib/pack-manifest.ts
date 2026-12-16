/**
 * Signed pack manifest contract.
 *
 * This module validates structure and canonicalization. Cryptographic
 * verification of the Ed25519 signature is intentionally a separate client
 * step with a trusted public key; validating a base64 string is not the same as
 * verifying a signature.
 */

export const MANIFEST_VERSION = 1

export const PACK_CHANNELS = ['stable', 'beta'] as const
export type PackChannel = (typeof PACK_CHANNELS)[number]

export const PACK_DISTRIBUTIONS = ['public', 'private'] as const
export type PackDistribution = (typeof PACK_DISTRIBUTIONS)[number]

export const PACK_ACCESS_TIERS = ['free', 'pro'] as const
export type PackAccessTier = (typeof PACK_ACCESS_TIERS)[number]

export const PACK_FILE_ROLES = [
  'document',
  'model',
  'texture',
  'image',
  'audio',
  'other',
] as const
export type PackFileRole = (typeof PACK_FILE_ROLES)[number]

export interface PackFileEntry {
  fileId: string
  path: string
  role: PackFileRole
  sizeBytes: number
  sha256: string
  contentType: string
  required: boolean
}

export interface PackDependency {
  packId: string
  versionRange: string
}

export interface PackSignature {
  algorithm: 'ed25519'
  value: string
}

export interface PackManifest {
  manifestVersion: number
  packId: string
  packVersion: string
  channel: PackChannel
  distribution: PackDistribution
  accessTier: PackAccessTier
  premiumSku?: string
  schemaVersion: string
  createdAt: string
  minimumAppVersion: string
  locale?: string
  files: PackFileEntry[]
  dependencies: PackDependency[]
  totalSizeBytes: number
  signature: PackSignature
  signingKeyId: string
}

export interface ManifestIssue {
  code: string
  path: string
  message: string
}

export interface ManifestValidationResult {
  ok: boolean
  issues: ManifestIssue[]
  manifest?: PackManifest
}

export interface PackVerificationKey {
  keyId: string
  publicKey: string
}

const SEMVER = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/
const PACK_ID = /^[a-z0-9][a-z0-9-]{2,63}$/
const SKU = /^[a-z0-9][a-z0-9._-]{2,63}$/
const KEY_ID = /^[a-z0-9][a-z0-9._-]{2,63}$/
const SHA256 = /^[a-f0-9]{64}$/
const BASE64 = /^[A-Za-z0-9+/]+={0,2}$/
const ISO_DATE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z$/
const VERSION_RANGE =
  /^(?:\^|~|>=|<=|>|<)?\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\s+(?:>=|<=|>|<)\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?)?$/

const isRecord = (value: unknown): value is Record<string, unknown> =>
  Boolean(value) && typeof value === 'object' && !Array.isArray(value)

function issue(issues: ManifestIssue[], code: string, path: string, message: string): void {
  issues.push({code, path, message})
}

/** Reject absolute paths, traversal and ambiguous separators. */
export function isSafePackPath(path: string): boolean {
  if (!path || path.startsWith('/') || path.startsWith('\\')) return false
  if (/^[A-Za-z]:/.test(path)) return false
  if (path.includes('\\')) return false
  const segments = path.split('/')
  return segments.every((segment) => segment !== '' && segment !== '.' && segment !== '..')
}

function normalizePackPath(path: string): string {
  return path.toLowerCase()
}

function validateFile(
  value: unknown,
  index: number,
  issues: ManifestIssue[],
): PackFileEntry | undefined {
  const path = `files[${index}]`
  if (!isRecord(value)) {
    issue(issues, 'INVALID_FILE_ENTRY', path, 'File entry must be an object.')
    return undefined
  }
  const fileId = value.fileId
  if (typeof fileId !== 'string' || !fileId.trim()) {
    issue(issues, 'MISSING_FILE_ID', `${path}.fileId`, 'File ID is required.')
  }
  const storagePath = value.path
  if (typeof storagePath !== 'string') {
    issue(issues, 'MISSING_FILE_PATH', `${path}.path`, 'File path is required.')
  } else if (!isSafePackPath(storagePath)) {
    issue(
      issues,
      'UNSAFE_FILE_PATH',
      `${path}.path`,
      'File path must be relative, without traversal, backslashes or drive letters.',
    )
  }
  const role = value.role
  if (!(PACK_FILE_ROLES as readonly string[]).includes(String(role))) {
    issue(issues, 'INVALID_FILE_ROLE', `${path}.role`, 'Unknown file role.')
  }
  const sizeBytes = value.sizeBytes
  if (
    typeof sizeBytes !== 'number' ||
    !Number.isInteger(sizeBytes) ||
    sizeBytes < 0
  ) {
    issue(issues, 'INVALID_FILE_SIZE', `${path}.sizeBytes`, 'File size must be a non-negative integer.')
  }
  const sha256 = value.sha256
  if (typeof sha256 !== 'string' || !SHA256.test(sha256)) {
    issue(issues, 'INVALID_SHA256', `${path}.sha256`, 'SHA-256 must be 64 lowercase hex characters.')
  }
  const contentType = value.contentType
  if (typeof contentType !== 'string' || !contentType.trim()) {
    issue(issues, 'MISSING_CONTENT_TYPE', `${path}.contentType`, 'Content type is required.')
  }
  const required = value.required
  if (typeof required !== 'boolean') {
    issue(issues, 'INVALID_REQUIRED_FLAG', `${path}.required`, 'Required must be boolean.')
  }

  if (
    typeof fileId !== 'string' ||
    typeof storagePath !== 'string' ||
    !(PACK_FILE_ROLES as readonly string[]).includes(String(role)) ||
    typeof sizeBytes !== 'number' ||
    typeof sha256 !== 'string' ||
    typeof contentType !== 'string' ||
    typeof required !== 'boolean'
  ) {
    return undefined
  }

  return {
    fileId,
    path: storagePath,
    role: role as PackFileRole,
    sizeBytes,
    sha256,
    contentType,
    required,
  }
}

function validateDependency(
  value: unknown,
  index: number,
  issues: ManifestIssue[],
): PackDependency | undefined {
  const path = `dependencies[${index}]`
  if (!isRecord(value)) {
    issue(issues, 'INVALID_DEPENDENCY', path, 'Dependency must be an object.')
    return undefined
  }
  const packId = value.packId
  if (typeof packId !== 'string' || !PACK_ID.test(packId)) {
    issue(issues, 'INVALID_DEPENDENCY_ID', `${path}.packId`, 'Dependency pack ID is invalid.')
  }
  const versionRange = value.versionRange
  if (typeof versionRange !== 'string' || !VERSION_RANGE.test(versionRange)) {
    issue(
      issues,
      'INVALID_DEPENDENCY_RANGE',
      `${path}.versionRange`,
      'Dependency version range is invalid.',
    )
  }
  if (typeof packId !== 'string' || typeof versionRange !== 'string') return undefined
  return {packId, versionRange}
}

/**
 * Validate a manifest envelope. It does not verify the signature
 * cryptographically; see `PackVerificationKey` and the client verification
 * design in docs/PACK_MANIFEST_CONTRACT.md.
 */
export function validatePackManifest(input: unknown): ManifestValidationResult {
  const issues: ManifestIssue[] = []
  if (!isRecord(input)) {
    return {
      ok: false,
      issues: [{code: 'INVALID_MANIFEST', path: '$', message: 'Manifest must be an object.'}],
    }
  }

  if (input.manifestVersion !== MANIFEST_VERSION) {
    issue(
      issues,
      'UNSUPPORTED_MANIFEST_VERSION',
      'manifestVersion',
      `Manifest version must be ${MANIFEST_VERSION}.`,
    )
  }
  if (typeof input.packId !== 'string' || !PACK_ID.test(input.packId)) {
    issue(issues, 'INVALID_PACK_ID', 'packId', 'Pack ID must be kebab-case.')
  }
  if (typeof input.packVersion !== 'string' || !SEMVER.test(input.packVersion)) {
    issue(issues, 'INVALID_PACK_VERSION', 'packVersion', 'Pack version must be semver.')
  }
  if (!(PACK_CHANNELS as readonly string[]).includes(String(input.channel))) {
    issue(issues, 'INVALID_CHANNEL', 'channel', 'Channel must be stable or beta.')
  }
  if (!(PACK_DISTRIBUTIONS as readonly string[]).includes(String(input.distribution))) {
    issue(issues, 'INVALID_DISTRIBUTION', 'distribution', 'Distribution must be public or private.')
  }
  if (!(PACK_ACCESS_TIERS as readonly string[]).includes(String(input.accessTier))) {
    issue(issues, 'INVALID_ACCESS_TIER', 'accessTier', 'Access tier must be free or pro.')
  }
  if (input.accessTier === 'pro' && (typeof input.premiumSku !== 'string' || !SKU.test(input.premiumSku))) {
    issue(issues, 'MISSING_PREMIUM_SKU', 'premiumSku', 'Pro manifests require a valid premium SKU.')
  }
  if (input.accessTier === 'free' && input.premiumSku != null) {
    issue(issues, 'PREMIUM_SKU_ON_FREE_PACK', 'premiumSku', 'Free packs cannot carry a premium SKU.')
  }
  if (input.accessTier === 'pro' && input.distribution !== 'private') {
    issue(issues, 'PRO_PACK_MUST_BE_PRIVATE', 'distribution', 'Pro packs must be private.')
  }
  if (input.accessTier === 'free' && input.distribution !== 'public') {
    issue(issues, 'FREE_PACK_MUST_BE_PUBLIC', 'distribution', 'Free packs must be public.')
  }
  if (typeof input.schemaVersion !== 'string' || !input.schemaVersion.trim()) {
    issue(issues, 'MISSING_SCHEMA_VERSION', 'schemaVersion', 'Schema version is required.')
  }
  if (typeof input.createdAt !== 'string' || !ISO_DATE.test(input.createdAt)) {
    issue(issues, 'INVALID_CREATED_AT', 'createdAt', 'createdAt must be an ISO UTC timestamp.')
  }
  if (typeof input.minimumAppVersion !== 'string' || !SEMVER.test(input.minimumAppVersion)) {
    issue(
      issues,
      'INVALID_MIN_APP_VERSION',
      'minimumAppVersion',
      'Minimum app version must be semver.',
    )
  }
  if (input.locale != null && (typeof input.locale !== 'string' || !/^[a-z]{2}(?:-[A-Z]{2})?$/.test(input.locale))) {
    issue(issues, 'INVALID_LOCALE', 'locale', 'Locale must be a language or language-region code.')
  }

  const files: PackFileEntry[] = []
  if (!Array.isArray(input.files) || input.files.length === 0) {
    issue(issues, 'MISSING_FILES', 'files', 'Manifest requires at least one file.')
  } else {
    input.files.forEach((entry, index) => {
      const file = validateFile(entry, index, issues)
      if (file) files.push(file)
    })
  }

  const dependencies: PackDependency[] = []
  if (!Array.isArray(input.dependencies)) {
    issue(issues, 'INVALID_DEPENDENCIES', 'dependencies', 'Dependencies must be an array.')
  } else {
    input.dependencies.forEach((entry, index) => {
      const dependency = validateDependency(entry, index, issues)
      if (dependency) dependencies.push(dependency)
    })
  }

  const fileIds = new Set<string>()
  const paths = new Set<string>()
  for (const file of files) {
    if (fileIds.has(file.fileId)) {
      issue(issues, 'DUPLICATE_FILE_ID', 'files', `Duplicate file ID ${file.fileId}.`)
    }
    fileIds.add(file.fileId)
    const normalized = normalizePackPath(file.path)
    if (paths.has(normalized)) {
      issue(issues, 'DUPLICATE_FILE_PATH', 'files', `Duplicate file path ${file.path}.`)
    }
    paths.add(normalized)
  }

  const dependencyIds = new Set<string>()
  for (const dependency of dependencies) {
    if (dependency.packId === input.packId) {
      issue(issues, 'SELF_DEPENDENCY', 'dependencies', 'A pack cannot depend on itself.')
    }
    if (dependencyIds.has(dependency.packId)) {
      issue(issues, 'DUPLICATE_DEPENDENCY', 'dependencies', `Duplicate dependency ${dependency.packId}.`)
    }
    dependencyIds.add(dependency.packId)
  }

  const totalSizeBytes = input.totalSizeBytes
  if (
    typeof totalSizeBytes !== 'number' ||
    !Number.isInteger(totalSizeBytes) ||
    totalSizeBytes < 0
  ) {
    issue(issues, 'INVALID_TOTAL_SIZE', 'totalSizeBytes', 'Total size must be a non-negative integer.')
  } else if (files.length > 0) {
    const sum = files.reduce((total, file) => total + file.sizeBytes, 0)
    if (sum !== totalSizeBytes) {
      issue(
        issues,
        'TOTAL_SIZE_MISMATCH',
        'totalSizeBytes',
        `Total size ${totalSizeBytes} does not equal file sum ${sum}.`,
      )
    }
  }

  if (!isRecord(input.signature)) {
    issue(issues, 'MISSING_SIGNATURE', 'signature', 'Signature object is required.')
  } else {
    if (input.signature.algorithm !== 'ed25519') {
      issue(issues, 'INVALID_SIGNATURE_ALGORITHM', 'signature.algorithm', 'Only Ed25519 is supported.')
    }
    if (typeof input.signature.value !== 'string' || !BASE64.test(input.signature.value)) {
      issue(issues, 'INVALID_SIGNATURE', 'signature.value', 'Signature must be a base64 value.')
    }
  }
  if (typeof input.signingKeyId !== 'string' || !KEY_ID.test(input.signingKeyId)) {
    issue(issues, 'INVALID_SIGNING_KEY_ID', 'signingKeyId', 'Signing key ID is required.')
  }

  if (issues.length > 0) return {ok: false, issues}

  return {
    ok: true,
    issues,
    manifest: {
      manifestVersion: input.manifestVersion as number,
      packId: input.packId as string,
      packVersion: input.packVersion as string,
      channel: input.channel as PackChannel,
      distribution: input.distribution as PackDistribution,
      accessTier: input.accessTier as PackAccessTier,
      premiumSku: typeof input.premiumSku === 'string' ? input.premiumSku : undefined,
      schemaVersion: input.schemaVersion as string,
      createdAt: input.createdAt as string,
      minimumAppVersion: input.minimumAppVersion as string,
      locale: typeof input.locale === 'string' ? input.locale : undefined,
      files,
      dependencies,
      totalSizeBytes: input.totalSizeBytes as number,
      signature: {
        algorithm: 'ed25519',
        value: (input.signature as Record<string, unknown>).value as string,
      },
      signingKeyId: input.signingKeyId as string,
    },
  }
}

function sortValue(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortValue)
  if (!isRecord(value)) return value
  const sorted: Record<string, unknown> = {}
  for (const key of Object.keys(value).sort()) sorted[key] = sortValue(value[key])
  return sorted
}

/** Stable JSON used as the signing payload; excludes the signature object. */
export function manifestSigningPayload(manifest: PackManifest): string {
  const {signature, ...unsigned} = manifest
  void signature
  return JSON.stringify(sortValue(unsigned))
}

/** Select the trusted public key by key ID. Unknown IDs must fail closed. */
export function selectVerificationKey(
  keyId: string,
  keys: readonly PackVerificationKey[],
): PackVerificationKey | undefined {
  return keys.find((key) => key.keyId === keyId)
}
