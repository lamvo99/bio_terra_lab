import {
  TROPHIC_INTERACTIONS,
  TROPHIC_ROLES,
} from '../constants'
import type {ValidationResult} from './types'

const ECOSYSTEM_TYPES = [
  'terrestrial',
  'marine',
  'freshwater',
  'transitional',
  'aerial',
  'subsurface',
  'hydrothermal',
] as const
const ECOSYSTEM_BIOMES = [
  'tropicalRainforest',
  'temperateForest',
  'borealForest',
  'grassland',
  'desert',
  'tundra',
  'wetland',
  'reef',
  'openOcean',
  'deepSea',
  'shelf',
  'riverLake',
  'other',
] as const
const HABITAT_ENVIRONMENTS = [
  'forest',
  'rainforest',
  'grassland',
  'desert',
  'wetland',
  'riverLake',
  'reef',
  'pelagic',
  'benthic',
  'deepSea',
  'tundra',
  'cave',
  'coastal',
  'other',
] as const
const SALINITIES = ['freshwater', 'brackish', 'marine', 'hypersaline'] as const
const CONFIDENCES = ['high', 'medium', 'low', 'disputed', 'unresolved'] as const

interface Ref {
  _ref?: string | null
}

interface LinkFields {
  references?: Ref[] | null
}

const refCount = (value: unknown): number =>
  Array.isArray(value)
    ? value.filter((entry) => typeof (entry as Ref)?._ref === 'string' && (entry as Ref)._ref!.trim().length > 0).length
    : 0

export interface EcosystemValue extends LinkFields {
  name?: string | null
  type?: string | null
  biome?: string | null
  summary?: string | null
  parentEcosystem?: Ref | null
  accessTier?: string | null
  premiumSku?: string | null
  contentVersion?: string | null
}

export function validateEcosystem(value: EcosystemValue | null | undefined): ValidationResult {
  if (!value) return true
  if (!value.name?.trim()) return 'An ecosystem requires a name.'
  if (!value.type || !(ECOSYSTEM_TYPES as readonly string[]).includes(value.type)) {
    return 'An ecosystem requires a supported ecosystem type.'
  }
  if (value.biome && !(ECOSYSTEM_BIOMES as readonly string[]).includes(value.biome)) {
    return 'Unsupported ecosystem biome.'
  }
  if (!value.summary?.trim()) return 'An ecosystem requires a summary.'
  if (refCount(value.references) === 0) return 'An ecosystem requires at least one scientific reference.'
  if (!value.accessTier) return 'An ecosystem requires an access tier (free or pro).'
  if (!value.contentVersion) return 'An ecosystem requires a content version.'
  if (value.accessTier === 'pro' && !value.premiumSku) return 'Pro ecosystem content requires a premium SKU.'
  if (value.accessTier === 'free' && value.premiumSku) return 'Free ecosystem content must not carry a premium SKU.'
  return true
}

export interface HabitatValue extends LinkFields {
  name?: string | null
  ecosystem?: Ref | null
  ecosystems?: Ref[] | null
  environment?: string | null
  depthMinM?: number | null
  depthMaxM?: number | null
  elevationMinM?: number | null
  elevationMaxM?: number | null
  salinity?: string | null
  summary?: string | null
  accessTier?: string | null
  premiumSku?: string | null
  contentVersion?: string | null
}

export function validateHabitat(value: HabitatValue | null | undefined): ValidationResult {
  if (!value) return true
  if (!value.name?.trim()) return 'A habitat requires a name.'
  if (!value.ecosystem?._ref && refCount(value.ecosystems) === 0) {
    return 'A habitat requires at least one ecosystem reference.'
  }
  if (!value.environment || !(HABITAT_ENVIRONMENTS as readonly string[]).includes(value.environment)) {
    return 'A habitat requires a supported environment.'
  }
  if (value.salinity && !(SALINITIES as readonly string[]).includes(value.salinity)) {
    return 'Unsupported habitat salinity.'
  }
  if (
    value.depthMinM != null &&
    value.depthMaxM != null &&
    Number.isFinite(value.depthMinM) &&
    Number.isFinite(value.depthMaxM) &&
    value.depthMaxM < value.depthMinM
  ) {
    return 'Maximum depth must be greater than minimum depth.'
  }
  if (
    value.elevationMinM != null &&
    value.elevationMaxM != null &&
    Number.isFinite(value.elevationMinM) &&
    Number.isFinite(value.elevationMaxM) &&
    value.elevationMaxM < value.elevationMinM
  ) {
    return 'Maximum elevation must be greater than minimum elevation.'
  }
  if (!value.summary?.trim()) return 'A habitat requires a summary.'
  if (refCount(value.references) === 0) return 'A habitat requires at least one scientific reference.'
  if (!value.accessTier) return 'A habitat requires an access tier (free or pro).'
  if (!value.contentVersion) return 'A habitat requires a content version.'
  if (value.accessTier === 'pro' && !value.premiumSku) return 'Pro habitat content requires a premium SKU.'
  if (value.accessTier === 'free' && value.premiumSku) return 'Free habitat content must not carry a premium SKU.'
  return true
}

export interface TrophicNodeValue {
  species?: Ref | null
  role?: string | null
  trophicLevel?: number | null
}

export interface TrophicLinkValue extends LinkFields {
  predator?: Ref | null
  prey?: Ref | null
  interactionType?: string | null
  confidence?: string | null
  evidence?: string | null
  source?: unknown
  geographicScope?: string | null
  notes?: string | null
}

export interface FoodWebValue extends LinkFields {
  name?: string | null
  ecosystem?: Ref | null
  summary?: string | null
  nodes?: TrophicNodeValue[] | null
  links?: TrophicLinkValue[] | null
  accessTier?: string | null
  premiumSku?: string | null
  contentVersion?: string | null
}

export function validateFoodWeb(value: FoodWebValue | null | undefined): ValidationResult {
  if (!value) return true
  if (!value.name?.trim()) return 'A food web requires a name.'
  if (!value.ecosystem?._ref) return 'A food web requires an ecosystem reference.'
  if (!value.summary?.trim()) return 'A food web requires a summary.'
  if (!Array.isArray(value.nodes) || value.nodes.length < 2) {
    return 'A food web requires at least two trophic nodes.'
  }
  const nodeSpecies = new Set<string>()
  const roles = new Set<string>()
  for (const node of value.nodes) {
    const id = node?.species?._ref
    if (!id) return 'Every trophic node requires a species reference.'
    if (nodeSpecies.has(id)) return 'A species may appear only once as a food-web node.'
    nodeSpecies.add(id)
    if (!node.role || !(TROPHIC_ROLES as readonly string[]).includes(node.role)) {
      return 'Every trophic node requires a supported trophic role.'
    }
    roles.add(node.role)
    if (node.trophicLevel != null && (!Number.isFinite(node.trophicLevel) || node.trophicLevel < 1 || node.trophicLevel > 6)) {
      return 'Trophic level must be between 1 and 6.'
    }
  }
  if (roles.size < 2) return 'A food web must include organisms in at least two trophic roles.'
  const links = value.links ?? []
  if (links.length === 0) return 'A food web requires at least one ecological relationship link.'
  const seen = new Set<string>()
  for (const link of links) {
    const predator = link?.predator?._ref
    const prey = link?.prey?._ref
    if (!predator || !prey) return 'Every relationship link requires both consumer and resource references.'
    if (predator === prey) return 'A relationship link cannot point a species at itself.'
    if (!nodeSpecies.has(predator) || !nodeSpecies.has(prey)) {
      return 'Every relationship link endpoint must appear as a node in this food web.'
    }
    if (!link.interactionType || !(TROPHIC_INTERACTIONS as readonly string[]).includes(link.interactionType)) {
      return 'Every relationship link requires a supported interaction type.'
    }
    if (!link.confidence || !(CONFIDENCES as readonly string[]).includes(link.confidence)) {
      return 'Every relationship link requires a supported confidence value.'
    }
    if (!link.evidence?.trim() && !link.notes?.trim()) {
      return 'Every relationship link requires evidence or a documented note.'
    }
    if (refCount(link.references) === 0) {
      return 'Every relationship link requires at least one supporting scientific reference.'
    }
    const key = `${predator}:${prey}:${link.interactionType}`
    if (seen.has(key)) return 'Duplicate relationship links are not allowed.'
    seen.add(key)
  }
  if (refCount(value.references) === 0) return 'A food web requires at least one scientific reference.'
  if (!value.accessTier) return 'A food web requires an access tier (free or pro).'
  if (!value.contentVersion) return 'A food web requires a content version.'
  if (value.accessTier === 'pro' && !value.premiumSku) return 'Pro food-web content requires a premium SKU.'
  if (value.accessTier === 'free' && value.premiumSku) return 'Free food-web content must not carry a premium SKU.'
  return true
}
