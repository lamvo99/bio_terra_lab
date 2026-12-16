import {validateContentClassification} from '../access'
import type {ValidationResult} from './types'

interface Ref {
  _ref?: string | null
}

interface LicenseLike {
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

interface StoredAssetLike {
  provider?: string | null
  bucket?: string | null
  key?: string | null
  mimeType?: string | null
  sizeBytes?: number | null
  sha256?: string | null
  version?: string | null
  isPublic?: boolean | null
  publicPreviewUrl?: string | null
  deliveryStatus?: string | null
}

export interface MuseumModelValue {
  _type?: string
  title?: string | null
  accessTier?: string | null
  premiumSku?: string | null
  contentVersion?: string | null
  format?: string | null
  asset?: unknown
  storedAsset?: StoredAssetLike | null
  license?: LicenseLike | null
  attribution?: string | null
  accessTierForAsset?: string | null
  specimenOrReconstruction?: string | null
  assetId?: string | null
  references?: Ref[] | null
}

export interface MuseumImageValue {
  title?: string | null
  imageId?: string | null
  specimen?: Ref | null
  exhibition?: Ref | null
  role?: string | null
  imageSourceKind?: string | null
  bucket?: string | null
  objectKey?: string | null
  format?: string | null
  width?: number | null
  height?: number | null
  sizeBytes?: number | null
  sha256?: string | null
  sourceUrl?: string | null
  sourceOrganization?: string | null
  attribution?: string | null
  license?: LicenseLike | null
  references?: Ref[] | null
}

const IMAGE_ROLES = ['thumbnail', 'preview', 'detail', 'hero', 'gallery']
const IMAGE_SOURCE_KINDS = ['smithsonian_institutional_photograph', 'glb_model_render_fallback', 'neutral_placeholder_fallback']
const IMAGE_FORMATS = ['webp', 'jpeg', 'png']

export function validateMuseumImage(value: MuseumImageValue | null | undefined): ValidationResult {
  if (!value) return true
  if (!value.title?.trim()) return 'A museum image requires a title/alt text.'
  if (!value.imageId?.trim()) return 'A museum image requires a stable imageId.'
  if (!value.specimen?._ref) return 'A museum image requires a specimen reference.'
  if (!value.exhibition?._ref) return 'A museum image requires an exhibition reference.'
  if (!value.role || !IMAGE_ROLES.includes(value.role)) return 'A museum image requires a supported role.'
  if (!value.imageSourceKind || !IMAGE_SOURCE_KINDS.includes(value.imageSourceKind)) {
    return 'A museum image requires a supported source classification.'
  }
  if (!value.bucket?.trim()) return 'A museum image requires a bucket.'
  if (!value.objectKey?.trim() || /^https?:\/\//i.test(value.objectKey) || value.objectKey.includes('?')) {
    return 'Museum image requires an opaque object key, not a URL or signed query.'
  }
  if (!value.objectKey.includes('/museum/')) return 'Museum image key must use the exhibition-specific museum prefix.'
  if (!value.format || !IMAGE_FORMATS.includes(value.format)) return 'Museum image requires a supported format.'
  if (!Number.isInteger(value.width) || (value.width ?? 0) < 1) return 'Museum image requires a positive integer width.'
  if (!Number.isInteger(value.height) || (value.height ?? 0) < 1) return 'Museum image requires a positive integer height.'
  if (!Number.isInteger(value.sizeBytes) || (value.sizeBytes ?? 0) < 1) return 'Museum image requires a positive integer sizeBytes.'
  if (!/^[a-f0-9]{64}$/.test(String(value.sha256 ?? ''))) return 'Museum image requires a lowercase SHA-256 checksum.'
  if (!/^https:\/\//.test(String(value.sourceUrl ?? ''))) return 'Museum image requires an HTTPS source URL.'
  if (!value.sourceOrganization?.trim()) return 'Museum image requires source organization/creator.'
  if (!value.attribution?.trim()) return 'Museum image requires attribution.'
  if (!value.license || value.license.type === 'unknown' || value.license.verified !== true) {
    return 'Museum image requires a verified license.'
  }
  if (value.license.type !== 'cc0' && value.license.type !== 'publicDomain' && !value.license.attribution) {
    return 'Museum image license requires attribution text.'
  }
  if (!Array.isArray(value.references) || value.references.length === 0) return 'Museum image requires at least one reference.'
  return true
}

const MIME_TYPES = ['model/gltf-binary', 'model/gltf+json', 'model/vnd.usdz+zip', 'application/octet-stream']
const SPECIMEN_CLASSES = ['digitizedSpecimen', 'scientificReconstruction', 'educationalReconstruction', 'siteScan']

export function validateMuseumModel(value: MuseumModelValue | null | undefined): ValidationResult {
  if (!value) return true
  if (!value.title?.trim()) return 'A museum model requires a title.'
  if (!value.format) return 'A museum model requires a format.'
  const classification = validateContentClassification(value as never)
  if (classification !== true) return classification
  if (value.specimenOrReconstruction && !SPECIMEN_CLASSES.includes(value.specimenOrReconstruction)) {
    return 'Unsupported specimen/reconstruction classification.'
  }
  const asset = value.storedAsset
  if (!asset && !value.asset) return 'A model requires either a public asset file or stored asset metadata.'
  if (asset) {
    if (asset.provider !== 'cloudflareR2') return 'Stored museum assets must use the cloudflareR2 provider.'
    if (!asset.bucket?.trim()) return 'Stored asset requires a bucket name.'
    if (!asset.key?.trim()) return 'Stored asset requires an object key.'
    if (!asset.key.includes('/museum/')) return 'Museum model key must use the exhibition-specific museum prefix.'
    if (/^https?:\/\//i.test(asset.key) || asset.key.includes('?')) {
      return 'Stored asset key must be an opaque object key, not a URL or signed query.'
    }
    if (!asset.mimeType || !MIME_TYPES.includes(asset.mimeType)) return 'Stored asset has an unsupported MIME type.'
    if (!Number.isInteger(asset.sizeBytes) || (asset.sizeBytes ?? 0) < 1) return 'Stored asset requires a positive integer size.'
    if (!/^[a-f0-9]{64}$/.test(String(asset.sha256 ?? ''))) return 'Stored asset requires a lowercase SHA-256 checksum.'
    if (!asset.version?.trim()) return 'Stored asset requires an asset version.'
    if (typeof asset.isPublic !== 'boolean') return 'Stored asset requires an explicit isPublic boolean.'
    if (value.accessTier === 'pro' && asset.isPublic === true) {
      return 'Pro assets must not be marked publicly accessible.'
    }
    if (value.accessTier === 'pro' && asset.publicPreviewUrl) {
      return 'Pro assets must not expose a public preview URL unless an approved preview policy exists.'
    }
    if (asset.publicPreviewUrl && !/^https:\/\//.test(asset.publicPreviewUrl)) {
      return 'Public preview URL must be HTTPS.'
    }
  }
  if (!value.license) return 'A museum model requires license metadata.'
  if (value.license.type === 'unknown' || value.license.verified !== true) {
    return 'A museum model requires a verified license.'
  }
  if (value.license.type !== 'cc0' && value.license.type !== 'publicDomain' && !value.license.attribution) {
    return 'Museum model license requires attribution.'
  }
  if (value.accessTier === 'pro' && value.asset) {
    return 'Pro assets may not use the legacy public Sanity asset field.'
  }
  return true
}
