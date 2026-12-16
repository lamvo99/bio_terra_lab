import {defineField, defineType} from 'sanity'

import {
  asOptions,
  CLASSIFICATION_STATUSES,
  INFRASPECIFIC_RANKS,
  NAME_ADDENDA,
  NOMENCLATURAL_CODES,
  NOMENCLATURAL_STATUSES,
  TAXON_KINDS,
  TAXON_RANKS,
} from '../../lib/constants'
import {
  validateClassificationAssertions,
  validateDistribution,
  validateExternalProvenance,
  validateSpeciesTaxonomy,
  validateStructuredSpeciesName,
  validateSynonyms,
  validateTaxonParentLink,
  validateTaxonSemantics,
} from '../../lib/validation/taxonomy'
import {
  editorialField,
  externalIdentifiersField,
  identifierRecordsField,
  referencesField,
  richTextField,
  seoField,
  slugField,
  sourceProvenanceField,
  temporalField,
} from '../helpers/fields'

const API_VERSION = '2026-05-25'
const CURRENT_YEAR = new Date().getFullYear() + 1

async function validateGenusReference(value: unknown, context: ParentLookupContext) {
  const ref = (value as {_ref?: string} | undefined)?._ref
  if (!ref) return true
  try {
    const genus = await context
      .getClient({apiVersion: API_VERSION})
      .fetch<{rank?: string}>('*[_id == $id][0]{rank}', {id: ref})
    if (genus?.rank && genus.rank !== 'genus') {
      return 'The genus reference must point to a taxon with rank "genus".'
    }
    return true
  } catch {
    return true
  }
}

interface ParentLookupContext {
  document?: {_id?: string}
  getClient: (options: {apiVersion: string}) => {
    fetch: <T>(query: string, params?: Record<string, unknown>) => Promise<T>
  }
}

/**
 * Enforce rank ordering and cycle prevention across the taxon tree. The walk
 * is bounded so a malformed dataset cannot stall validation.
 */
async function validateTaxonParent(value: unknown, context: ParentLookupContext) {
  const ref = (value as {_ref?: string} | undefined)?._ref
  if (!ref) return true
  const document = context.document
  if (document?._id && ref === document._id) return 'A taxon cannot be its own parent.'
  try {
    const client = context.getClient({apiVersion: API_VERSION})
    const parent = await client.fetch<{
      _id?: string
      rank?: string
      parent?: {_ref?: string}
    }>('*[_id == $id][0]{_id, rank, parent}', {id: ref})
    if (!parent?.rank) return true
    const childRank = (context.document as {rank?: string} | undefined)?.rank
    const rankResult = validateTaxonParentLink(childRank, parent.rank)
    if (rankResult !== true) return rankResult

    const seen = new Set<string>([ref])
    let current = parent.parent?._ref
    for (let depth = 0; current && depth < 32; depth += 1) {
      if (current === document?._id) return 'Taxonomic parent references form a cycle.'
      if (seen.has(current)) return 'Taxonomic parent references form a cycle.'
      seen.add(current)
      const ancestor = await client.fetch<{parent?: {_ref?: string}}>(
        '*[_id == $id][0]{parent}',
        {id: current},
      )
      current = ancestor?.parent?._ref
    }
    return true
  } catch {
    return true
  }
}

const TAXON_RANK_TITLES: Record<string, string> = {
  domain: 'Domain',
  kingdom: 'Kingdom',
  subkingdom: 'Subkingdom',
  phylum: 'Phylum',
  subphylum: 'Subphylum',
  infraphylum: 'Infraphylum',
  class: 'Class',
  subclass: 'Subclass',
  infraclass: 'Infraclass',
  order: 'Order',
  suborder: 'Suborder',
  infraorder: 'Infraorder',
  family: 'Family',
  subfamily: 'Subfamily',
  tribe: 'Tribe',
  subtribe: 'Subtribe',
  genus: 'Genus',
  subgenus: 'Subgenus',
  section: 'Section',
  subsection: 'Subsection',
  series: 'Series',
}

export const lifeTaxon = defineType({
  name: 'lifeTaxon',
  title: 'Taxon',
  type: 'document',
  fields: [
    defineField({
      name: 'name',
      title: 'Scientific name',
      type: 'string',
      validation: (rule) => rule.required().max(200),
    }),
    slugField('name'),
    defineField({
      name: 'commonNames',
      title: 'Common names',
      type: 'array',
      of: [{type: 'string'}],
      description: 'Vernacular names used for this taxon; scientific name remains authoritative.',
      validation: (rule) => rule.unique().max(20),
    }),
    defineField({
      name: 'rank',
      title: 'Rank',
      type: 'string',
      options: {list: asOptions(TAXON_RANKS, TAXON_RANK_TITLES), layout: 'dropdown'},
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'parent',
      title: 'Parent taxon',
      type: 'reference',
      to: [{type: 'lifeTaxon'}],
      description: 'Leave empty only for a domain. Rank order and cycles are validated.',
      validation: (rule) =>
        rule
          .custom((value, context) =>
            validateTaxonParent(value, context as unknown as ParentLookupContext),
          )
          .custom((value, context) => {
            const rank = (context.document as {rank?: string} | undefined)?.rank
            if (rank === 'domain' && value) return 'A domain is the root taxon and cannot have a parent.'
            if (rank !== 'domain' && !value) {
              return 'Every taxon above domain needs a parent taxon.'
            }
            return true
          }),
    }),
    defineField({
      name: 'taxonKind',
      title: 'Taxon kind',
      type: 'string',
      options: {list: asOptions(TAXON_KINDS), layout: 'dropdown'},
      initialValue: 'crown',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'nomenclaturalStatus',
      title: 'Nomenclatural status',
      type: 'string',
      options: {list: asOptions(NOMENCLATURAL_STATUSES), layout: 'dropdown'},
      initialValue: 'accepted',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'nomenclaturalCode',
      title: 'Nomenclatural code',
      type: 'string',
      options: {list: asOptions(NOMENCLATURAL_CODES), layout: 'dropdown'},
      description: 'ICZN, ICN, ICNP or ICNafp where relevant.',
    }),
    defineField({
      name: 'authority',
      title: 'Authority',
      type: 'string',
      description: 'Author(s) who established the taxon.',
      validation: (rule) => rule.max(200),
    }),
    defineField({
      name: 'yearDescribed',
      title: 'Year described',
      type: 'number',
      validation: (rule) => rule.min(1700).max(CURRENT_YEAR).integer(),
    }),
    defineField({
      name: 'isHybrid',
      title: 'Hybrid taxon',
      type: 'boolean',
      initialValue: false,
    }),
    temporalField('temporal', 'Temporal range'),
    defineField({
      name: 'extant',
      title: 'Extant',
      type: 'boolean',
      description: 'Whether the taxon has living representatives.',
      initialValue: true,
    }),
    defineField({
      name: 'synonyms',
      title: 'Synonyms',
      type: 'array',
      of: [{type: 'lifeSynonym'}],
      validation: (rule) =>
        rule
          .unique()
          .custom((value, context) =>
            validateSynonyms(value as never, {
              documentId: (context.document as {_id?: string} | undefined)?._id,
            }),
          ),
    }),
    defineField({
      name: 'classificationStatus',
      title: 'Classification status',
      type: 'string',
      options: {list: asOptions(CLASSIFICATION_STATUSES), layout: 'dropdown'},
      initialValue: 'accepted',
    }),
    defineField({
      name: 'classificationUncertaintyNote',
      title: 'Classification uncertainty',
      type: 'text',
      rows: 2,
      description: 'Explain disputed or uncertain placement.',
      validation: (rule) => rule.max(800),
    }),
    defineField({
      name: 'classificationAssertions',
      title: 'Classification assertions',
      type: 'array',
      of: [{type: 'lifeClassificationAssertion'}],
      description: 'Alternative classifications from different authorities.',
      validation: (rule) =>
        rule.unique().custom((value) => validateClassificationAssertions(value as never)),
    }),
    defineField({
      name: 'distribution',
      title: 'Geographic distribution',
      type: 'array',
      of: [{type: 'lifeDistribution'}],
      validation: (rule) =>
        rule.unique().custom((value) => validateDistribution(value as never)),
    }),
    identifierRecordsField(),
    defineField({
      name: 'summary',
      title: 'Summary',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.required().max(600),
    }),
    richTextField('description', 'Description'),
    defineField({
      name: 'diagnosticTraits',
      title: 'Diagnostic traits',
      type: 'array',
      of: [{type: 'string'}],
      validation: (rule) => rule.max(20),
    }),
    sourceProvenanceField(),
    externalIdentifiersField(),
    referencesField(),
    editorialField(),
    seoField(),
  ],
  validation: (rule) =>
    rule.custom((value) => {
      if (!value) return true
      const taxon = value as {
        rank?: string
        taxonKind?: string
        synonyms?: unknown[]
        parent?: unknown
      }
      const semantics = validateTaxonSemantics(taxon as Parameters<typeof validateTaxonSemantics>[0])
      if (semantics !== true) return semantics
      const provenance = validateExternalProvenance(
        taxon as Parameters<typeof validateExternalProvenance>[0],
      )
      if (provenance !== true) return provenance
      const hasParent = Boolean(taxon.parent)
      if (taxon.rank === 'domain' && hasParent) {
        return 'A domain is the root taxon and cannot have a parent.'
      }
      if (taxon.rank && taxon.rank !== 'domain' && !hasParent) {
        return 'Every taxon above domain needs a parent taxon.'
      }
      return true
    }),
  preview: {
    select: {
      title: 'name',
      subtitle: 'rank',
      kind: 'taxonKind',
      status: 'editorial.status',
    },
    prepare: ({title, subtitle, kind, status}) => ({
      title: title || 'Untitled taxon',
      subtitle: [subtitle, kind, status].filter(Boolean).join(' · '),
    }),
  },
})

/** Phylogenetic clade; may cross Linnaean ranks. */
export const lifeClade = defineType({
  name: 'lifeClade',
  title: 'Clade',
  type: 'document',
  fields: [
    defineField({
      name: 'name',
      title: 'Clade name',
      type: 'string',
      validation: (rule) => rule.required().max(160),
    }),
    slugField('name'),
    defineField({
      name: 'parentClade',
      title: 'Parent clade',
      type: 'reference',
      to: [{type: 'lifeClade'}],
    }),
    defineField({
      name: 'definition',
      title: 'Phylogenetic definition',
      type: 'text',
      rows: 4,
      description: 'Node-, branch- or apomorphy-based definition.',
      validation: (rule) => rule.required().max(1200),
    }),
    temporalField('temporal', 'Temporal range'),
    defineField({
      name: 'extant',
      title: 'Extant',
      type: 'boolean',
      initialValue: true,
    }),
    defineField({
      name: 'classificationStatus',
      title: 'Classification status',
      type: 'string',
      options: {list: asOptions(CLASSIFICATION_STATUSES), layout: 'dropdown'},
      initialValue: 'accepted',
    }),
    defineField({
      name: 'classificationAssertions',
      title: 'Classification assertions',
      type: 'array',
      of: [{type: 'lifeClassificationAssertion'}],
      validation: (rule) =>
        rule.unique().custom((value) => validateClassificationAssertions(value as never)),
    }),
    defineField({
      name: 'summary',
      title: 'Summary',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.required().max(600),
    }),
    richTextField('description', 'Description'),
    defineField({
      name: 'distinguishingTraits',
      title: 'Distinguishing traits',
      type: 'array',
      of: [{type: 'string'}],
      validation: (rule) => rule.max(20),
    }),
    defineField({
      name: 'representativeSpecies',
      title: 'Representative species',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifeSpecies'}]}],
      validation: (rule) => rule.unique().max(24),
    }),
    referencesField(),
    editorialField(),
    seoField(),
  ],
  preview: {
    select: {title: 'name', subtitle: 'parentClade.name', status: 'editorial.status'},
    prepare: ({title, subtitle, status}) => ({
      title: title || 'Untitled clade',
      subtitle: [subtitle ? `within ${subtitle}` : 'Root clade', status].filter(Boolean).join(' · '),
    }),
  },
})

/** A species or infraspecific taxon: the core natural-history entity. */
export const lifeSpecies = defineType({
  name: 'lifeSpecies',
  title: 'Species / infraspecific taxon',
  type: 'document',
  fields: [
    defineField({
      name: 'scientificName',
      title: 'Scientific name (display)',
      type: 'string',
      description:
        'Display and search cache. Structured name parts below are authoritative.',
      validation: (rule) =>
        rule
          .required()
          .max(300)
          .custom((value, context) =>
            validateStructuredSpeciesName({
              ...(context.document as object),
              scientificName: value as string,
            } as never),
          ),
    }),
    defineField({
      name: 'genusName',
      title: 'Genus name',
      type: 'string',
      description: 'Capitalised genus, optionally prefixed with × for a hybrid.',
      validation: (rule) => rule.required().max(80),
    }),
    defineField({
      name: 'specificEpithet',
      title: 'Specific epithet',
      type: 'string',
      validation: (rule) => rule.required().max(80),
    }),
    defineField({
      name: 'infraspecificRank',
      title: 'Infraspecific rank',
      type: 'string',
      options: {list: asOptions(INFRASPECIFIC_RANKS), layout: 'dropdown'},
      description: 'Set for subspecies, variety, forma, morph or ichnosubspecies.',
    }),
    defineField({
      name: 'infraspecificEpithet',
      title: 'Infraspecific epithet',
      type: 'string',
      validation: (rule) => rule.max(80),
    }),
    defineField({
      name: 'parentSpecies',
      title: 'Parent species',
      type: 'reference',
      to: [{type: 'lifeSpecies'}],
      description: 'Required for an infraspecific taxon; links a trinomial to its binomial.',
      validation: (rule) =>
        rule.custom((value, context) => {
          const ref = (value as {_ref?: string} | undefined)?._ref
          const documentId = (context.document as {_id?: string} | undefined)?._id
          if (ref && documentId && ref === documentId) {
            return 'A species cannot be its own parent species.'
          }
          return true
        }),
    }),
    defineField({
      name: 'nameAddendum',
      title: 'Name addendum',
      type: 'string',
      options: {list: asOptions(NAME_ADDENDA), layout: 'dropdown'},
      description: 'Open nomenclature qualifier such as cf., aff. or sp.',
      initialValue: 'none',
    }),
    defineField({
      name: 'isHybrid',
      title: 'Hybrid name',
      type: 'boolean',
      initialValue: false,
    }),
    defineField({
      name: 'authority',
      title: 'Species authority',
      type: 'string',
      description: 'Author(s) and parentheses exactly as published.',
      validation: (rule) => rule.max(300),
    }),
    defineField({
      name: 'authorityYear',
      title: 'Authority year',
      type: 'number',
      validation: (rule) => rule.min(1700).max(CURRENT_YEAR).integer(),
    }),
    defineField({
      name: 'commonName',
      title: 'Common name',
      type: 'string',
      validation: (rule) => rule.max(160),
    }),
    defineField({
      name: 'commonNames',
      title: 'Common names',
      type: 'array',
      of: [{type: 'string'}],
      validation: (rule) => rule.unique().max(20),
    }),
    slugField('scientificName'),
    defineField({
      name: 'genus',
      title: 'Genus record',
      type: 'reference',
      to: [{type: 'lifeTaxon'}],
      options: {filter: 'rank == "genus"'},
      validation: (rule) =>
        rule
          .required()
          .custom((value, context) =>
            validateGenusReference(value, context as unknown as ParentLookupContext),
          ),
    }),
    defineField({
      name: 'taxonKind',
      title: 'Taxon kind',
      type: 'string',
      options: {list: asOptions(TAXON_KINDS), layout: 'dropdown'},
      initialValue: 'crown',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'nomenclaturalStatus',
      title: 'Nomenclatural status',
      type: 'string',
      options: {list: asOptions(NOMENCLATURAL_STATUSES), layout: 'dropdown'},
      initialValue: 'accepted',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'nomenclaturalCode',
      title: 'Nomenclatural code',
      type: 'string',
      options: {list: asOptions(NOMENCLATURAL_CODES), layout: 'dropdown'},
    }),
    defineField({
      name: 'synonyms',
      title: 'Synonyms',
      type: 'array',
      of: [{type: 'lifeSynonym'}],
      validation: (rule) =>
        rule
          .unique()
          .custom((value, context) =>
            validateSynonyms(value as never, {
              documentId: (context.document as {_id?: string} | undefined)?._id,
            }),
          ),
    }),
    defineField({
      name: 'classification',
      title: 'Classification path (legacy)',
      type: 'array',
      of: [{type: 'lifeClassificationRank'}],
      description:
        'Deprecated: use classificationAssertions so each path records its according-to source.',
      validation: (rule) => rule.max(20),
    }),
    defineField({
      name: 'classificationStatus',
      title: 'Classification status',
      type: 'string',
      options: {list: asOptions(CLASSIFICATION_STATUSES), layout: 'dropdown'},
      initialValue: 'accepted',
    }),
    defineField({
      name: 'classificationUncertaintyNote',
      title: 'Classification uncertainty',
      type: 'text',
      rows: 2,
      validation: (rule) => rule.max(800),
    }),
    defineField({
      name: 'classificationAssertions',
      title: 'Classification assertions',
      type: 'array',
      of: [{type: 'lifeClassificationAssertion'}],
      validation: (rule) =>
        rule.unique().custom((value) => validateClassificationAssertions(value as never)),
    }),
    defineField({
      name: 'distribution',
      title: 'Geographic distribution',
      type: 'array',
      of: [{type: 'lifeDistribution'}],
      validation: (rule) =>
        rule.unique().custom((value) => validateDistribution(value as never)),
    }),
    identifierRecordsField(),
    defineField({
      name: 'clades',
      title: 'Clades',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifeClade'}]}],
      validation: (rule) => rule.unique().max(20),
    }),
    defineField({
      name: 'extinct',
      title: 'Extinct',
      type: 'boolean',
      initialValue: false,
    }),
    temporalField('temporal', 'Temporal range'),
    defineField({
      name: 'discoveryYear',
      title: 'Year described',
      type: 'number',
      validation: (rule) => rule.min(1700).max(CURRENT_YEAR).integer(),
    }),
    defineField({
      name: 'summary',
      title: 'Summary',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.required().max(600),
    }),
    richTextField('description', 'Description', {required: true}),
    defineField({
      name: 'morphology',
      title: 'Morphology',
      type: 'text',
      rows: 4,
      validation: (rule) => rule.max(1600),
    }),
    defineField({
      name: 'length',
      title: 'Body length',
      type: 'lifeMeasurement',
    }),
    defineField({
      name: 'mass',
      title: 'Body mass',
      type: 'lifeMeasurement',
    }),
    defineField({
      name: 'diet',
      title: 'Diet',
      type: 'string',
      options: {
        list: [
          {title: 'Herbivore', value: 'herbivore'},
          {title: 'Carnivore', value: 'carnivore'},
          {title: 'Omnivore', value: 'omnivore'},
          {title: 'Detritivore', value: 'detritivore'},
          {title: 'Filter feeder', value: 'filterFeeder'},
          {title: 'Photosynthetic', value: 'photosynthetic'},
          {title: 'Parasite', value: 'parasite'},
          {title: 'Unknown', value: 'unknown'},
        ],
      },
    }),
    defineField({
      name: 'locomotion',
      title: 'Locomotion',
      type: 'string',
      options: {
        list: [
          {title: 'Bipedal', value: 'bipedal'},
          {title: 'Quadrupedal', value: 'quadrupedal'},
          {title: 'Flying', value: 'flying'},
          {title: 'Swimming', value: 'swimming'},
          {title: 'Sessile', value: 'sessile'},
          {title: 'Burrowing', value: 'burrowing'},
          {title: 'Unknown', value: 'unknown'},
        ],
      },
    }),
    defineField({
      name: 'habitats',
      title: 'Habitats',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifeHabitat'}]}],
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'ecosystems',
      title: 'Ecosystems',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifeEcosystem'}]}],
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'media',
      title: 'Media',
      type: 'array',
      of: [{type: 'lifeMedia'}],
      validation: (rule) => rule.max(12),
    }),
    defineField({
      name: 'conservationStatus',
      title: 'Conservation status',
      type: 'string',
      description: 'Only meaningful for extant species.',
      hidden: ({document}) => Boolean(document?.extinct),
      options: {
        list: [
          {title: 'Least concern', value: 'lc'},
          {title: 'Near threatened', value: 'nt'},
          {title: 'Vulnerable', value: 'vu'},
          {title: 'Endangered', value: 'en'},
          {title: 'Critically endangered', value: 'cr'},
          {title: 'Extinct in the wild', value: 'ew'},
          {title: 'Data deficient', value: 'dd'},
          {title: 'Not evaluated', value: 'ne'},
        ],
      },
    }),
    sourceProvenanceField(),
    externalIdentifiersField(),
    referencesField(),
    editorialField(),
    seoField(),
  ],
  validation: (rule) =>
    rule.custom((value) => validateSpeciesTaxonomy(value as never)),
  orderings: [
    {
      title: 'Scientific name',
      name: 'scientificName',
      by: [{field: 'scientificName', direction: 'asc'}],
    },
  ],
  preview: {
    select: {
      title: 'scientificName',
      subtitle: 'commonName',
      extinct: 'extinct',
      status: 'editorial.status',
      media: 'media.0.image',
    },
    prepare: ({title, subtitle, extinct, status, media}) => ({
      title: title || 'Untitled species',
      subtitle: [subtitle, extinct ? 'extinct' : 'extant', status].filter(Boolean).join(' · '),
      media,
    }),
  },
})

/** Speciation, radiation, extinction or major transition. */
export const lifeEvolutionaryEvent = defineType({
  name: 'lifeEvolutionaryEvent',
  title: 'Evolutionary event',
  type: 'document',
  fields: [
    defineField({
      name: 'name',
      title: 'Name',
      type: 'string',
      validation: (rule) => rule.required().max(160),
    }),
    slugField('name'),
    defineField({
      name: 'eventType',
      title: 'Event type',
      type: 'string',
      options: {
        list: [
          {title: 'Speciation', value: 'speciation'},
          {title: 'Adaptive radiation', value: 'radiation'},
          {title: 'Extinction', value: 'extinction'},
          {title: 'Major transition', value: 'transition'},
          {title: 'Migration / dispersal', value: 'migration'},
          {title: 'Coevolution', value: 'coevolution'},
          {title: 'Other', value: 'other'},
        ],
      },
      validation: (rule) => rule.required(),
    }),
    temporalField('temporal', 'When', {required: true}),
    defineField({
      name: 'summary',
      title: 'Summary',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.required().max(600),
    }),
    richTextField('narrative', 'Narrative'),
    defineField({
      name: 'ancestorClades',
      title: 'Ancestral clades',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifeClade'}]}],
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'descendantClades',
      title: 'Descendant clades',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifeClade'}]}],
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'species',
      title: 'Involved species',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifeSpecies'}]}],
      validation: (rule) => rule.unique().max(40),
    }),
    defineField({
      name: 'evidence',
      title: 'Evidence',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.max(1200),
    }),
    referencesField(),
    editorialField(),
    seoField(),
  ],
  preview: {
    select: {title: 'name', subtitle: 'eventType', status: 'editorial.status'},
    prepare: ({title, subtitle, status}) => ({
      title: title || 'Untitled event',
      subtitle: [subtitle, status].filter(Boolean).join(' · '),
    }),
  },
})
