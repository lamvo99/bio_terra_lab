/**
 * Shared controlled vocabularies.
 *
 * These values are imported by schema definitions and by the pure validation
 * layer so tests exercise exactly the lists editors see in the Studio.
 */

export type Option = {title: string; value: string}

export const asOptions = (values: readonly string[], titles: Record<string, string> = {}): Option[] =>
  values.map((value) => ({title: titles[value] ?? value, value}))

export const EDITORIAL_STATUSES = [
  'draft',
  'inReview',
  'approved',
  'published',
  'archived',
] as const
export type EditorialStatus = (typeof EDITORIAL_STATUSES)[number]

export const SOURCE_KEYS = [
  'ics',
  'pbdb',
  'col',
  'gbif',
  'smithsonian',
  'wikidata',
  'iucn',
  'manual',
  'other',
] as const

export const SOURCE_TITLES: Record<string, string> = {
  ics: 'International Commission on Stratigraphy (ICS)',
  pbdb: 'Paleobiology Database (PBDB)',
  col: 'Catalogue of Life (COL)',
  gbif: 'GBIF',
  smithsonian: 'Smithsonian Open Access',
  wikidata: 'Wikidata',
  iucn: 'IUCN Red List',
  manual: 'Editorial / manual',
  other: 'Other',
}

export const VERIFICATION_STATUSES = [
  'unverified',
  'machineMatched',
  'humanVerified',
  'disputed',
] as const
export type VerificationStatus = (typeof VERIFICATION_STATUSES)[number]

export const TAXON_RANKS = [
  'domain',
  'kingdom',
  'subkingdom',
  'phylum',
  'subphylum',
  'infraphylum',
  'class',
  'subclass',
  'infraclass',
  'order',
  'suborder',
  'infraorder',
  'family',
  'subfamily',
  'tribe',
  'subtribe',
  'genus',
  'subgenus',
  'section',
  'subsection',
  'series',
] as const
export type TaxonRank = (typeof TAXON_RANKS)[number]

export const INFRASPECIFIC_RANKS = [
  'subspecies',
  'variety',
  'subvariety',
  'forma',
  'subforma',
  'morph',
  'ichnosubspecies',
] as const

export const NAME_ADDENDA = ['none', 'cf', 'aff', 'sp', 'spp', 'uncertain', 'hybridFormula'] as const

export const TAXON_KINDS = ['crown', 'fossil', 'ichnotaxon', 'ootaxon', 'morphotaxon'] as const
export type TaxonKind = (typeof TAXON_KINDS)[number]

export const NOMENCLATURAL_CODES = ['iczn', 'icn', 'icnp', 'icnafp'] as const

export const NOMENCLATURAL_STATUSES = [
  'accepted',
  'provisionallyAccepted',
  'synonym',
  'homotypicSynonym',
  'heterotypicSynonym',
  'misapplied',
  'doubtful',
  'unplaced',
  'incertaeSedis',
  'nomenDubium',
  'nomenNudum',
  'suppressed',
] as const

export const CLASSIFICATION_STATUSES = [
  'accepted',
  'disputed',
  'uncertain',
  'incertaeSedis',
  'unplaced',
] as const

export const CLASSIFICATION_CONFIDENCES = ['high', 'medium', 'low'] as const

export const SYNONYM_TYPES = [
  'basionym',
  'homotypicSynonym',
  'heterotypicSynonym',
  'misspelling',
  'proParte',
  'nomenDubium',
  'other',
] as const

export const DISTRIBUTION_SCOPES = [
  'native',
  'introduced',
  'endemic',
  'vagrant',
  'fossilOccurrence',
  'uncertain',
] as const

export const DISTRIBUTION_REALMS = [
  'terrestrial',
  'freshwater',
  'marine',
  'aerial',
  'subsurface',
] as const

export const BIOGEOGRAPHIC_REALMS = [
  'palearctic',
  'nearctic',
  'neotropical',
  'afrotropical',
  'indomalayan',
  'australasian',
  'oceanic',
  'antarctic',
] as const

export const IDENTIFIER_TYPES = [
  'taxonKey',
  'occurrenceId',
  'specimenId',
  'recordId',
  'other',
] as const

export const IDENTIFIER_STATUSES = ['current', 'superseded', 'deprecated'] as const

export const GEOLOGICAL_UNIT_RANKS = ['group', 'formation', 'member', 'bed'] as const
export type GeologicalUnitRank = (typeof GEOLOGICAL_UNIT_RANKS)[number]

export const GEOLOGICAL_RANKS = [
  'superEon',
  'eon',
  'era',
  'period',
  'subPeriod',
  'epoch',
  'age',
] as const

export const CHRONOSTRATIGRAPHIC_RANKS = [
  'superEonothem',
  'eonothem',
  'erathem',
  'system',
  'subsystem',
  'series',
  'stage',
] as const

export const FORMAL_STATUSES = ['formal', 'informal', 'placeholder', 'unresolved'] as const

export const GEOLOGICAL_EVENT_TYPES = [
  'originOfEarth',
  'originOfMoon',
  'originOfLife',
  'oxidation',
  'supercontinent',
  'climateTransition',
  'massExtinction',
  'extinction',
  'radiation',
  'glaciation',
  'impact',
  'volcanism',
  'anoxia',
  'tectonic',
  'boundary',
  'other',
] as const

export const BOUNDARY_TYPES = ['gssp', 'gssa', 'undefined', 'approximate'] as const

export const BOUNDARY_DEFINITION_METHODS = [
  'gssp',
  'gssa',
  'numericalAge',
  'approximate',
  'unresolved',
  'other',
] as const

export const GSSP_DETAIL_STATUSES = [
  'complete',
  'partial',
  'notProvidedInSource',
  'notApplicable',
  'unknown',
] as const

export const TROPHIC_INTERACTIONS = [
  'predation',
  'herbivory',
  'detritivory',
  'decomposition',
  'parasitism',
  'mutualism',
  'commensalism',
  'competition',
  'pollination',
  'scavenging',
  'disease',
  'other',
] as const

export const SOURCE_TYPES = [
  'scientificPublication',
  'institutionalDatabase',
  'museumCollection',
  'governmentDataset',
  'biodiversityDatabase',
  'geologicalTimescale',
  'taxonomicAuthority',
  'researchProject',
  'licensedMediaRepository',
  'dataset',
  'stratigraphicChart',
  'taxonomyBackbone',
  'occurrenceDatabase',
  'publication',
  'api',
  'other',
] as const

export const SOURCE_ACCESS_METHODS = [
  'publicApi',
  'keyedApi',
  'download',
  'snapshot',
  'website',
  'publication',
  'institutionalRecord',
  'manual',
  'other',
] as const

export const SOURCE_RELIABILITY_LEVELS = [
  'primarySource',
  'institutional',
  'curatedDatabase',
  'community',
  'variable',
  'unverified',
] as const

export const TROPHIC_ROLES = [
  'producer',
  'primaryConsumer',
  'secondaryConsumer',
  'tertiaryConsumer',
  'apexPredator',
  'omnivore',
  'decomposer',
  'detritivore',
  'scavenger',
  'parasite',
] as const

export const PRESERVATION_QUALITIES = [
  'exceptional',
  'excellent',
  'good',
  'fragmentary',
  'poor',
] as const

export const SPECIMEN_TYPES = [
  'holotype',
  'paratype',
  'neotype',
  'lectotype',
  'syntype',
  'topotype',
  'referred',
  'cast',
  'unclassified',
] as const

export const COLLECTION_TYPES = [
  'institutional',
  'museum',
  'university',
  'field',
  'private',
  'repository',
] as const

export const ACCESS_POLICIES = ['open', 'restricted', 'closed', 'unknown'] as const

export const PROTECTION_STATUSES = [
  'unprotected',
  'protected',
  'restricted',
  'sensitive',
  'unknown',
] as const

export const OCCURRENCE_ABUNDANCE = ['rare', 'uncommon', 'common', 'abundant', 'dominant'] as const

export const STORAGE_PROVIDERS = [
  'sanity',
  's3',
  'gcs',
  'azure',
  'cloudflareR2',
  'other',
] as const

export const AR_PLATFORMS = ['android', 'ios'] as const
export const AR_FORMATS = ['glb', 'usdz'] as const
export const AR_ORIENTATIONS = ['yUp', 'zUp'] as const

export const COMPRESSION_TYPES = ['none', 'draco', 'meshopt', 'other'] as const

/**
 * Scientific document types that must carry at least one peer-reviewed or
 * institutional reference before they can be published.
 */
export const SCIENTIFIC_CONTENT_TYPES = new Set([
  'lifeEon',
  'lifeEra',
  'lifePeriod',
  'lifeEpoch',
  'lifeGeologicalAge',
  'lifeGeologicalEvent',
  'lifeGeologicalFormation',
  'lifeTaxon',
  'lifeClade',
  'lifeSpecies',
  'lifeEvolutionaryEvent',
  'lifeEcosystem',
  'lifeHabitat',
  'lifeFoodWeb',
  'lifeFossilSite',
  'lifeFossilCollection',
  'lifeFossil',
  'lifeFossilOccurrence',
  'lifeMuseumSpecimen',
  'lifeMuseumImage',
  'lifeDiscovery',
  'lifeQuizQuestion',
  'lifeDailyDiscovery',
])

/** Media-bearing fields whose license is checked by the publication gate. */
export const MEDIA_FIELDS = ['media', 'heroImage', 'thumbnail', 'coverImage'] as const

/** Exit codes shared by the CLI publication audit. */
export const AUDIT_EXIT_OK = 0
export const AUDIT_EXIT_VIOLATIONS = 1
