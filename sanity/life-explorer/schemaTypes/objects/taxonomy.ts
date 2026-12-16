import {defineField, defineType} from 'sanity'

import {
  asOptions,
  BIOGEOGRAPHIC_REALMS,
  CLASSIFICATION_CONFIDENCES,
  CLASSIFICATION_STATUSES,
  DISTRIBUTION_REALMS,
  DISTRIBUTION_SCOPES,
  IDENTIFIER_STATUSES,
  IDENTIFIER_TYPES,
  INFRASPECIFIC_RANKS,
  SOURCE_KEYS,
  SOURCE_TITLES,
  SYNONYM_TYPES,
  TAXON_RANKS,
  VERIFICATION_STATUSES,
} from '../../lib/constants'
import {validateDistribution} from '../../lib/validation/taxonomy'
import {validateIdentifierRecord} from '../../lib/validation/provenance'

const CURRENT_YEAR = new Date().getFullYear() + 1

/** A historical or alternative name attached to an accepted taxon. */
export const lifeSynonym = defineType({
  name: 'lifeSynonym',
  title: 'Synonym',
  type: 'object',
  fields: [
    defineField({
      name: 'name',
      title: 'Synonym name',
      type: 'string',
      description: 'The full name as published, including infraspecific epithets.',
      validation: (rule) => rule.required().max(300),
    }),
    defineField({
      name: 'authors',
      title: 'Authors',
      type: 'string',
      description: 'Author(s) of the synonym, e.g. "Smith, J.".',
      validation: (rule) => rule.max(300),
    }),
    defineField({
      name: 'year',
      title: 'Year',
      type: 'number',
      validation: (rule) => rule.min(1700).max(CURRENT_YEAR).integer(),
    }),
    defineField({
      name: 'rank',
      title: 'Rank',
      type: 'string',
      options: {list: asOptions([...TAXON_RANKS, ...INFRASPECIFIC_RANKS, 'species'])},
    }),
    defineField({
      name: 'synonymType',
      title: 'Synonym type',
      type: 'string',
      options: {list: asOptions(SYNONYM_TYPES), layout: 'dropdown'},
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'acceptedTaxon',
      title: 'Accepted taxon',
      type: 'reference',
      to: [{type: 'lifeTaxon'}, {type: 'lifeSpecies'}],
      description: 'The currently accepted name this synonym resolves to.',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'source',
      title: 'Source provenance',
      type: 'lifeSourceProvenance',
    }),
    defineField({
      name: 'references',
      title: 'Supporting references',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifeReference'}]}],
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'notes',
      title: 'Notes',
      type: 'text',
      rows: 2,
      validation: (rule) => rule.max(600),
    }),
  ],
  validation: (rule) =>
    rule.custom((value) => {
      const synonym = value as {name?: string; synonymType?: string; acceptedTaxon?: {_ref?: string}}
      if (!synonym?.name?.trim()) return 'Every synonym requires a name.'
      if (!synonym.synonymType) return 'Every synonym requires a synonym type.'
      if (!synonym.acceptedTaxon?._ref) return 'Every synonym must link to the accepted taxon.'
      return true
    }),
  preview: {
    select: {title: 'name', subtitle: 'synonymType', accepted: 'acceptedTaxon.name'},
    prepare: ({title, subtitle, accepted}) => ({
      title: title || 'Unnamed synonym',
      subtitle: [subtitle, accepted].filter(Boolean).join(' · '),
    }),
  },
})

/**
 * One classification hypothesis. Multiple assertions may coexist; exactly one
 * is preferred for public display.
 */
export const lifeClassificationAssertion = defineType({
  name: 'lifeClassificationAssertion',
  title: 'Classification assertion',
  type: 'object',
  fields: [
    defineField({
      name: 'path',
      title: 'Classification path',
      type: 'array',
      of: [{type: 'lifeClassificationRank'}],
      description: 'Ordered domain → species path asserted by this source.',
      validation: (rule) => rule.required().min(1).max(20),
    }),
    defineField({
      name: 'accordingTo',
      title: 'According to',
      type: 'reference',
      to: [{type: 'lifeReference'}],
      description: 'The publication or dataset that makes this classification claim.',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'confidence',
      title: 'Confidence',
      type: 'string',
      options: {list: asOptions(CLASSIFICATION_CONFIDENCES), layout: 'radio'},
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'status',
      title: 'Assertion status',
      type: 'string',
      options: {list: asOptions(CLASSIFICATION_STATUSES), layout: 'dropdown'},
      initialValue: 'accepted',
    }),
    defineField({
      name: 'preferred',
      title: 'Preferred for display',
      type: 'boolean',
      description: 'Exactly one assertion per taxon may be preferred.',
      initialValue: false,
    }),
    defineField({
      name: 'notes',
      title: 'Notes',
      type: 'text',
      rows: 2,
      description: 'Explain conflicts, uncertainty or alternative interpretations.',
      validation: (rule) => rule.max(800),
    }),
  ],
  validation: (rule) =>
    rule.custom((value) => {
      const assertion = value as {
        path?: unknown[]
        accordingTo?: {_ref?: string}
        confidence?: string
        preferred?: boolean
      }
      if (!assertion?.path?.length) return 'Every classification assertion requires a path.'
      if (!assertion.accordingTo?._ref) return 'Every classification assertion requires an according-to reference.'
      if (!assertion.confidence) return 'Every classification assertion requires a confidence level.'
      return true
    }),
  preview: {
    select: {title: 'accordingTo.title', subtitle: 'confidence', preferred: 'preferred'},
    prepare: ({title, subtitle, preferred}) => ({
      title: title || 'Unattributed classification',
      subtitle: [subtitle, preferred ? 'preferred' : null].filter(Boolean).join(' · '),
    }),
  },
})

/** Geographic distribution with scope, realm and evidence. */
export const lifeDistribution = defineType({
  name: 'lifeDistribution',
  title: 'Geographic distribution',
  type: 'object',
  fields: [
    defineField({
      name: 'scope',
      title: 'Occurrence scope',
      type: 'string',
      options: {list: asOptions(DISTRIBUTION_SCOPES), layout: 'dropdown'},
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'realm',
      title: 'Primary realm',
      type: 'string',
      options: {list: asOptions(DISTRIBUTION_REALMS), layout: 'dropdown'},
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'biogeographicRealms',
      title: 'Biogeographic realms',
      type: 'array',
      of: [{type: 'string'}],
      options: {list: asOptions(BIOGEOGRAPHIC_REALMS), layout: 'tags'},
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'countries',
      title: 'Countries',
      type: 'array',
      of: [{type: 'string'}],
      description: 'ISO 3166-1 alpha-2 codes, e.g. AU, BR, GB.',
      options: {layout: 'tags'},
      validation: (rule) => rule.unique().max(250),
    }),
    defineField({
      name: 'regions',
      title: 'Regions',
      type: 'array',
      of: [{type: 'string'}],
      description: 'Named regions or palaeocontinents where the taxon occurs.',
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'temporal',
      title: 'Temporal extent',
      type: 'lifeTemporalRange',
      description: 'Optional time slice for fossil or historical distributions.',
    }),
    defineField({
      name: 'evidence',
      title: 'Evidence',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifeReference'}]}],
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'notes',
      title: 'Notes',
      type: 'text',
      rows: 2,
      validation: (rule) => rule.max(600),
    }),
  ],
  validation: (rule) =>
    rule.custom((value) => (value ? validateDistribution([value as never]) : true)),
  preview: {
    select: {title: 'scope', subtitle: 'realm', countries: 'countries'},
    prepare: ({title, subtitle, countries}) => ({
      title: title || 'Distribution',
      subtitle: [subtitle, Array.isArray(countries) ? countries.slice(0, 4).join(', ') : null]
        .filter(Boolean)
        .join(' · '),
    }),
  },
})

/**
 * Append-only external identifier record. Importers supersede records instead
 * of overwriting identifiers, preserving source history and retrieval dates.
 */
export const lifeIdentifierRecord = defineType({
  name: 'lifeIdentifierRecord',
  title: 'External identifier',
  type: 'object',
  fields: [
    defineField({
      name: 'source',
      title: 'Source',
      type: 'string',
      options: {list: asOptions(SOURCE_KEYS, SOURCE_TITLES), layout: 'dropdown'},
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'identifier',
      title: 'Identifier value',
      type: 'string',
      validation: (rule) => rule.required().max(200),
    }),
    defineField({
      name: 'authority',
      title: 'Identifier authority',
      type: 'string',
      description: 'Dataset or authority that issued the identifier, e.g. GBIF Backbone Taxonomy.',
      validation: (rule) => rule.max(200),
    }),
    defineField({
      name: 'identifierType',
      title: 'Identifier type',
      type: 'string',
      options: {list: asOptions(IDENTIFIER_TYPES), layout: 'dropdown'},
      initialValue: 'recordId',
    }),
    defineField({
      name: 'url',
      title: 'Source record URL',
      type: 'url',
      validation: (rule) => rule.uri({scheme: ['https']}),
    }),
    defineField({
      name: 'retrievedAt',
      title: 'Retrieved at',
      type: 'datetime',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'sourceUpdatedAt',
      title: 'Source updated at',
      type: 'datetime',
      description: 'Timestamp published by the source dataset, when available.',
    }),
    defineField({
      name: 'confidence',
      title: 'Resolution confidence',
      type: 'string',
      options: {list: asOptions(CLASSIFICATION_CONFIDENCES), layout: 'radio'},
      initialValue: 'medium',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'preferred',
      title: 'Preferred identifier for this source',
      type: 'boolean',
      initialValue: false,
    }),
    defineField({
      name: 'license',
      title: 'Identifier license',
      type: 'lifeLicense',
    }),
    defineField({
      name: 'importBatchId',
      title: 'Import batch ID',
      type: 'string',
      description: 'Batch that first observed this identifier.',
      validation: (rule) => rule.max(128),
    }),
    defineField({
      name: 'verificationStatus',
      title: 'Verification status',
      type: 'string',
      options: {list: asOptions(VERIFICATION_STATUSES), layout: 'dropdown'},
      initialValue: 'unverified',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'firstImportedAt',
      title: 'First imported at',
      type: 'datetime',
    }),
    defineField({
      name: 'lastImportedAt',
      title: 'Last observed at',
      type: 'datetime',
    }),
    defineField({
      name: 'status',
      title: 'Record status',
      type: 'string',
      options: {list: asOptions(IDENTIFIER_STATUSES), layout: 'dropdown'},
      initialValue: 'current',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'supersededBy',
      title: 'Superseded by',
      type: 'string',
      description:
        'Identifier value or import batch that replaced this record. Historical records are never deleted or silently overwritten.',
      hidden: ({parent}) => parent?.status !== 'superseded',
    }),
    defineField({
      name: 'notes',
      title: 'Notes',
      type: 'text',
      rows: 2,
      validation: (rule) => rule.max(500),
    }),
  ],
  validation: (rule) =>
    rule.custom((value) =>
      validateIdentifierRecord(value as Parameters<typeof validateIdentifierRecord>[0]),
    ),
  preview: {
    select: {title: 'identifier', subtitle: 'source', status: 'status', preferred: 'preferred'},
    prepare: ({title, subtitle, status, preferred}) => ({
      title: title || 'Missing identifier',
      subtitle: [subtitle, status, preferred ? 'preferred' : null].filter(Boolean).join(' · '),
    }),
  },
})
