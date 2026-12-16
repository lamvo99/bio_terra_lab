import type {LicenseValue, ValidationResult} from './types'

const ATTRIBUTION_FREE_LICENSES = new Set(['cc0', 'publicDomain'])

/**
 * Structural license validation. This deliberately permits an unverified
 * license on a draft; publication requires `isPublishableLicense` to pass.
 */
export function validateLicense(value: LicenseValue | null | undefined): ValidationResult {
  if (!value) return true
  if (value.type === 'unknown') {
    return 'Unknown licenses cannot be published. Resolve rights before publication.'
  }
  if (value.verified) {
    if (!value.verifiedAt) return 'A verified license requires the verification date.'
    if (!value.verifiedBy) return 'A verified license requires the verifier name.'
  }
  if (value.type && !ATTRIBUTION_FREE_LICENSES.has(value.type) && !value.attribution) {
    return 'Add the exact attribution line required by this license.'
  }
  return true
}

/** Publication-grade license check: verified, known and attributed. */
export function isPublishableLicense(value: LicenseValue | null | undefined): ValidationResult {
  if (!value) return 'License is required before publication.'
  if (!value.type) return 'License type is required before publication.'
  if (value.type === 'unknown') {
    return 'Unknown licenses cannot be published. Resolve rights first.'
  }
  if (!value.verified) return 'License terms must be verified before publication.'
  if (!value.verifiedAt) return 'Verified licenses require a verification date.'
  if (!value.verifiedBy) return 'Verified licenses require a verifier name.'
  if (!ATTRIBUTION_FREE_LICENSES.has(value.type) && !value.attribution) {
    return 'Add the exact attribution line required by this license.'
  }
  return true
}
