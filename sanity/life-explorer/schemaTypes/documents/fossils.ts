import {defineField, defineType} from 'sanity'

import {
  ACCESS_POLICIES,
  asOptions,
  COLLECTION_TYPES,
  GEOLOGICAL_UNIT_RANKS,
  OCCURRENCE_ABUNDANCE,
  PRESERVATION_QUALITIES,
  PROTECTION_STATUSES,
  SPECIMEN_TYPES,
} from '../../lib/constants'
import {
  validateCollection,
  validateFormation,
  validateFormationParent,
  validateFossilOccurrence,
  validateOccurrenceWithinFormation,
  validateSpecimenCatalog,
} from '../../lib/validation/fossils'
import {
  editorialField,
  geologicalTemporalField,
  referencesField,
  richTextField,
  seoField,
  slugField,
  sourceProvenanceField,
  temporalField,
  timescaleVersionField,
} from '../helpers/fields'

const API_VERSION = '2026-05-25'

interface AsyncContext {
  document?: unknown
  getClient: (options: {apiVersion: string}) => {
    fetch: <T>(query: string, params?: Record<string, unknown>) => Promise<T>
  }
}

async function validateOccurrenceFormation(value: unknown, context: AsyncContext) {
  const ref = (value as {_ref?: string} | undefined)?._ref
  if (!ref) return true
  try {
    const formation = await context.getClient({apiVersion: API_VERSION}).fetch<{
      temporal?: unknown
    }>('*[_id == $id][0]{temporal}', {id: ref})
    if (!formation?.temporal) return true
    return validateOccurrenceWithinFormation(
      context.document as Parameters<typeof validateOccurrenceWithinFormation>[0],
      formation as Parameters<typeof validateOccurrenceWithinFormation>[1],
    )
  } catch {
    return true
  }
}

async function validateFormationParentReference(value: unknown, context: AsyncContext) {
  const ref = (value as {_ref?: string} | undefined)?._ref
  if (!ref) return true
  try {
    const parent = await context.getClient({apiVersion: API_VERSION}).fetch<{
      unitRank?: string
      temporal?: unknown
    }>('*[_id == $id][0]{unitRank, temporal}', {id: ref})
    if (!parent) return true
    return validateFormationParent(
      context.document as Parameters<typeof validateFormationParent>[0],
      parent as Parameters<typeof validateFormationParent>[1],
    )
  } catch {
    return true
  }
}

async function validateSpecimenCollection(value: unknown, context: AsyncContext) {
  const ref = (value as {_ref?: string} | undefined)?._ref
  if (!ref) return true
  const specimenRef = (context.document as {specimen?: {_ref?: string}} | undefined)?.specimen?._ref
  if (!specimenRef) return true
  try {
    const specimen = await context.getClient({apiVersion: API_VERSION}).fetch<{
      collection?: {_ref?: string}
    }>('*[_id == $id][0]{collection}', {id: specimenRef})
    if (!specimen?.collection?._ref) return true
    if (specimen.collection._ref !== ref) {
      return 'The occurrence collection must match the referenced specimen collection.'
    }
    return true
  } catch {
    return true
  }
}

export const lifeFossilSite = defineType({
  name: 'lifeFossilSite',
  title: 'Fossil site',
  type: 'document',
  fields: [
    defineField({
      name: 'name',
      title: 'Site name',
      type: 'string',
      validation: (rule) => rule.required().max(160),
    }),
    slugField('name'),
    defineField({
      name: 'country',
      title: 'Country',
      type: 'string',
      validation: (rule) => rule.required().max(120),
    }),
    defineField({
      name: 'countryCode',
      title: 'Country code',
      type: 'string',
      description: 'ISO 3166-1 alpha-2, e.g. US, CN, AU.',
      validation: (rule) =>
        rule.required().regex(/^[A-Z]{2}$/, {name: 'ISO 3166-1 alpha-2 country code'}),
    }),
    defineField({
      name: 'region',
      title: 'Region',
      type: 'string',
      validation: (rule) => rule.max(160),
    }),
    defineField({
      name: 'coordinates',
      title: 'Coordinates',
      type: 'geopoint',
      description: 'Use coarse coordinates for sensitive or protected localities.',
    }),
    defineField({
      name: 'coordinateUncertaintyM',
      title: 'Coordinate uncertainty (m)',
      type: 'number',
      description: 'Radius of uncertainty around the published coordinates.',
      validation: (rule) => rule.min(0).precision(1),
    }),
    defineField({
      name: 'formationRef',
      title: 'Primary geological formation',
      type: 'reference',
      to: [{type: 'lifeGeologicalFormation'}],
    }),
    defineField({
      name: 'formations',
      title: 'Geological formations',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifeGeologicalFormation'}]}],
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'formation',
      title: 'Geological formation (legacy text)',
      type: 'string',
      description: 'Deprecated: use formationRef and formations.',
      readOnly: true,
      validation: (rule) => rule.max(200),
    }),
    defineField({
      name: 'stratigraphicSection',
      title: 'Stratigraphic section',
      type: 'string',
      description: 'Named measured section or member.',
      validation: (rule) => rule.max(240),
    }),
    defineField({
      name: 'geologicalAge',
      title: 'Geological age (as published)',
      type: 'string',
      description: 'e.g. "Late Jurassic (Kimmeridgian)".',
      validation: (rule) => rule.max(200),
    }),
    temporalField('temporal', 'Age range'),
    defineField({
      name: 'depositionalEnvironment',
      title: 'Depositional environment',
      type: 'text',
      rows: 2,
      validation: (rule) => rule.max(800),
    }),
    defineField({
      name: 'protectionStatus',
      title: 'Protection status',
      type: 'string',
      options: {list: asOptions(PROTECTION_STATUSES), layout: 'dropdown'},
      initialValue: 'unknown',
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
      name: 'fossils',
      title: 'Notable fossils',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifeFossil'}]}],
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'ecosystems',
      title: 'Ancient ecosystems',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifeEcosystem'}]}],
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'accessNotes',
      title: 'Access & protection',
      type: 'text',
      rows: 2,
      description: 'Permits, protection status or locality sensitivity.',
      validation: (rule) => rule.max(800),
    }),
    defineField({
      name: 'media',
      title: 'Media',
      type: 'array',
      of: [{type: 'lifeMedia'}],
      validation: (rule) => rule.max(12),
    }),
    sourceProvenanceField(),
    referencesField(),
    editorialField(),
    seoField(),
  ],
  preview: {
    select: {title: 'name', subtitle: 'country', status: 'editorial.status'},
    prepare: ({title, subtitle, status}) => ({
      title: title || 'Unnamed site',
      subtitle: [subtitle, status].filter(Boolean).join(' · '),
    }),
  },
})

/**
 * Fossil specimen: a catalogued physical object. Locality and age belong to
 * occurrence records; legacy site/time fields remain for migration only.
 */
export const lifeFossil = defineType({
  name: 'lifeFossil',
  title: 'Fossil specimen',
  type: 'document',
  description:
    'A physical specimen. Occurrences record evidence of a taxon at a site and horizon.',
  fields: [
    defineField({
      name: 'catalogNumber',
      title: 'Catalogue number',
      type: 'string',
      description: 'Unique within the holding collection, not globally.',
      validation: (rule) =>
        rule.required().max(120).custom((value) => {
          if (!value) return 'A specimen requires a catalogue number.'
          return true
        }),
    }),
    defineField({
      name: 'collection',
      title: 'Holding collection',
      type: 'reference',
      to: [{type: 'lifeFossilCollection'}],
      description: 'Required for catalogued specimens; the compound key is collection + catalogue number.',
    }),
    defineField({
      name: 'species',
      title: 'Species / taxon (legacy direct link)',
      type: 'reference',
      to: [{type: 'lifeSpecies'}],
      description: 'Prefer linking the occurrence to a taxon or species.',
    }),
    defineField({
      name: 'fossilType',
      title: 'Fossil type',
      type: 'string',
      options: {
        list: [
          {title: 'Body fossil', value: 'body'},
          {title: 'Trace fossil', value: 'trace'},
          {title: 'Coprolite', value: 'coprolite'},
          {title: 'Amber inclusion', value: 'amber'},
          {title: 'Egg / nest', value: 'egg'},
          {title: 'Molecular / biomarker', value: 'molecular'},
          {title: 'Subfossil', value: 'subfossil'},
          {title: 'Other', value: 'other'},
        ],
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'specimenType',
      title: 'Specimen type',
      type: 'string',
      options: {list: asOptions(SPECIMEN_TYPES), layout: 'dropdown'},
      initialValue: 'unclassified',
    }),
    defineField({
      name: 'material',
      title: 'Preserved material',
      type: 'string',
      description: 'Bone, shell, tooth, wood, leaf, soft tissue, etc.',
      validation: (rule) => rule.max(200),
    }),
    defineField({
      name: 'preparation',
      title: 'Preparation',
      type: 'text',
      rows: 2,
      description: 'Mechanical/chemical preparation, mounting or reconstruction.',
      validation: (rule) => rule.max(800),
    }),
    defineField({
      name: 'length',
      title: 'Length',
      type: 'lifeMeasurement',
    }),
    defineField({
      name: 'width',
      title: 'Width',
      type: 'lifeMeasurement',
    }),
    defineField({
      name: 'height',
      title: 'Height',
      type: 'lifeMeasurement',
    }),
    temporalField('temporal', 'Age range (legacy)'),
    defineField({
      name: 'site',
      title: 'Discovery site (legacy)',
      type: 'reference',
      to: [{type: 'lifeFossilSite'}],
      description: 'Deprecated: locality belongs to the occurrence record.',
    }),
    defineField({
      name: 'stratigraphy',
      title: 'Stratigraphy (legacy)',
      type: 'string',
      readOnly: true,
      validation: (rule) => rule.max(240),
    }),
    defineField({
      name: 'occurrences',
      title: 'Occurrences',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifeFossilOccurrence'}]}],
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'discoveredAt',
      title: 'Discovery date',
      type: 'date',
    }),
    defineField({
      name: 'discoverers',
      title: 'Discoverers',
      type: 'array',
      of: [{type: 'string'}],
      validation: (rule) => rule.max(12),
    }),
    defineField({
      name: 'repository',
      title: 'Holding institution (legacy text)',
      type: 'string',
      readOnly: true,
      validation: (rule) => rule.max(200),
    }),
    defineField({
      name: 'preservation',
      title: 'Preservation quality',
      type: 'string',
      options: {list: asOptions(PRESERVATION_QUALITIES), layout: 'dropdown'},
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
      name: 'media',
      title: 'Specimen media',
      type: 'array',
      of: [{type: 'lifeMedia'}],
      validation: (rule) => rule.max(16),
    }),
    defineField({
      name: 'models',
      title: '3D models',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'life3dModel'}]}],
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'accessTier',
      title: 'Museum access tier (optional, for museum exhibition use)',
      type: 'string',
      description: 'Used when a legacy fossil record participates in a museum exhibition: free or pro.',
      options: {
        list: [
          {title: 'Free', value: 'free'},
          {title: 'Pro', value: 'pro'},
        ],
        layout: 'dropdown',
      },
    }),
    defineField({
      name: 'primaryExhibition',
      title: 'Primary museum exhibition',
      type: 'reference',
      to: [{type: 'lifeMuseumCollection'}],
      description: 'Canonical exhibition owning the exhibition-scoped R2 prefix and primary placement.',
    }),
    defineField({
      name: 'exhibitions',
      title: 'Museum exhibitions (cross-links)',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifeMuseumCollection'}]}],
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'coverImage',
      title: 'Museum cover image asset',
      type: 'reference',
      to: [{type: 'lifeMuseumImage'}],
    }),
    defineField({
      name: 'images',
      title: 'Museum preview and gallery images',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifeMuseumImage'}]}],
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'commonNames',
      title: 'Common names (museum card)',
      type: 'array',
      of: [{type: 'string'}],
      validation: (rule) => rule.unique().max(20),
    }),
    defineField({
      name: 'educationalIntroduction',
      title: 'Educational introduction (museum card)',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.max(1200),
    }),
    defineField({
      name: 'scientificIdentification',
      title: 'Scientific identification notes (museum card)',
      type: 'text',
      rows: 2,
      validation: (rule) => rule.max(800),
    }),
    defineField({
      name: 'geographicalContext',
      title: 'Geographic context (museum card)',
      type: 'text',
      rows: 2,
      validation: (rule) => rule.max(800),
    }),
    defineField({
      name: 'isFeatured',
      title: 'Featured museum specimen',
      type: 'boolean',
      initialValue: false,
    }),
    defineField({
      name: 'addedAt',
      title: 'Recently added date (museum card)',
      type: 'date',
    }),
    sourceProvenanceField(),
    referencesField(),
    editorialField(),
    seoField(),
  ],
  validation: (rule) =>
    rule.custom((value) =>
      validateSpecimenCatalog(value as Parameters<typeof validateSpecimenCatalog>[0]),
    ),
  preview: {
    select: {
      title: 'catalogNumber',
      subtitle: 'species.scientificName',
      status: 'editorial.status',
      media: 'media.0.image',
    },
    prepare: ({title, subtitle, status, media}) => ({
      title: title || 'Uncatalogued fossil',
      subtitle: [subtitle || 'Unidentified', status].filter(Boolean).join(' · '),
      media,
    }),
  },
})

export const lifeFossilCollection = defineType({
  name: 'lifeFossilCollection',
  title: 'Fossil collection / repository',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Collection name',
      type: 'string',
      validation: (rule) => rule.required().max(200),
    }),
    slugField('title'),
    defineField({
      name: 'institution',
      title: 'Institution',
      type: 'string',
      validation: (rule) => rule.required().max(200),
    }),
    defineField({
      name: 'institutionCode',
      title: 'Institution code',
      type: 'string',
      description: 'Stable abbreviation, e.g. AMNH, NHMUK.',
      validation: (rule) => rule.required().max(40),
    }),
    defineField({
      name: 'collectionCode',
      title: 'Collection code',
      type: 'string',
      description: 'Catalog prefix used by this collection.',
      validation: (rule) => rule.required().max(40),
    }),
    defineField({
      name: 'catalogPrefix',
      title: 'Catalogue prefix',
      type: 'string',
      validation: (rule) => rule.max(80),
    }),
    defineField({
      name: 'catalogNumberStart',
      title: 'Catalogue number range start',
      type: 'string',
      validation: (rule) => rule.max(80),
    }),
    defineField({
      name: 'catalogNumberEnd',
      title: 'Catalogue number range end',
      type: 'string',
      validation: (rule) => rule.max(80),
    }),
    defineField({
      name: 'collectionType',
      title: 'Collection type',
      type: 'string',
      options: {list: asOptions(COLLECTION_TYPES), layout: 'dropdown'},
      initialValue: 'institutional',
    }),
    defineField({
      name: 'parentCollection',
      title: 'Parent collection',
      type: 'reference',
      to: [{type: 'lifeFossilCollection'}],
    }),
    defineField({
      name: 'accessPolicy',
      title: 'Access policy',
      type: 'string',
      options: {list: asOptions(ACCESS_POLICIES), layout: 'dropdown'},
      initialValue: 'unknown',
    }),
    defineField({
      name: 'contact',
      title: 'Contact',
      type: 'string',
      validation: (rule) => rule.max(240),
    }),
    defineField({
      name: 'url',
      title: 'Collection URL',
      type: 'url',
      validation: (rule) => rule.uri({scheme: ['https']}),
    }),
    defineField({
      name: 'license',
      title: 'Collection metadata license',
      type: 'lifeLicense',
    }),
    sourceProvenanceField(),
    referencesField(),
    editorialField(),
    seoField(),
  ],
  validation: (rule) =>
    rule.custom((value) => validateCollection(value as Parameters<typeof validateCollection>[0])),
  preview: {
    select: {title: 'title', subtitle: 'institutionCode', status: 'editorial.status'},
    prepare: ({title, subtitle, status}) => ({
      title: title || 'Unnamed collection',
      subtitle: [subtitle, status].filter(Boolean).join(' · '),
    }),
  },
})

export const lifeGeologicalFormation = defineType({
  name: 'lifeGeologicalFormation',
  title: 'Geological formation',
  type: 'document',
  fields: [
    defineField({
      name: 'name',
      title: 'Name',
      type: 'string',
      validation: (rule) => rule.required().max(200),
    }),
    slugField('name'),
    defineField({
      name: 'unitRank',
      title: 'Unit rank',
      type: 'string',
      options: {list: asOptions(GEOLOGICAL_UNIT_RANKS), layout: 'dropdown'},
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'parentUnit',
      title: 'Parent geological unit',
      type: 'reference',
      to: [{type: 'lifeGeologicalFormation'}],
      description: 'Group → formation → member → bed. Rank and age are validated.',
      validation: (rule) =>
        rule.custom((value, context) =>
          validateFormationParentReference(value, context as unknown as AsyncContext),
        ),
    }),
    geologicalTemporalField('temporal', 'Age range'),
    timescaleVersionField(),
    defineField({
      name: 'lithology',
      title: 'Lithology',
      type: 'array',
      of: [{type: 'string'}],
      description: 'Dominant rock types, e.g. sandstone, mudstone, limestone.',
      validation: (rule) => rule.unique().max(12),
    }),
    defineField({
      name: 'basin',
      title: 'Basin',
      type: 'string',
      validation: (rule) => rule.max(200),
    }),
    defineField({
      name: 'region',
      title: 'Region',
      type: 'string',
      validation: (rule) => rule.max(200),
    }),
    defineField({
      name: 'countryCode',
      title: 'Country code',
      type: 'string',
      validation: (rule) =>
        rule.regex(/^[A-Z]{2}$/, {name: 'ISO 3166-1 alpha-2 country code'}),
    }),
    defineField({
      name: 'depositionalEnvironment',
      title: 'Depositional environment',
      type: 'text',
      rows: 2,
      validation: (rule) => rule.max(800),
    }),
    defineField({
      name: 'summary',
      title: 'Summary',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.required().max(600),
    }),
    richTextField('description', 'Description'),
    sourceProvenanceField(),
    referencesField(),
    editorialField(),
    seoField(),
  ],
  validation: (rule) =>
    rule.custom((value) => validateFormation(value as Parameters<typeof validateFormation>[0])),
  preview: {
    select: {title: 'name', subtitle: 'unitRank', status: 'editorial.status'},
    prepare: ({title, subtitle, status}) => ({
      title: title || 'Unnamed formation',
      subtitle: [subtitle, status].filter(Boolean).join(' · '),
    }),
  },
})

export const lifeFossilOccurrence = defineType({
  name: 'lifeFossilOccurrence',
  title: 'Fossil occurrence',
  type: 'document',
  description:
    'Evidence of a taxon at a site, formation and time. Separate from the specimen and the collection.',
  fields: [
    defineField({
      name: 'occurrenceId',
      title: 'Occurrence ID',
      type: 'string',
      description: 'Stable identifier from the source dataset or field record.',
      validation: (rule) => rule.required().max(160),
    }),
    defineField({
      name: 'taxon',
      title: 'Taxon / species',
      type: 'reference',
      to: [{type: 'lifeTaxon'}, {type: 'lifeSpecies'}],
    }),
    defineField({
      name: 'specimen',
      title: 'Fossil specimen',
      type: 'reference',
      to: [{type: 'lifeFossil'}],
    }),
    defineField({
      name: 'collection',
      title: 'Collection',
      type: 'reference',
      to: [{type: 'lifeFossilCollection'}],
      validation: (rule) =>
        rule.custom((value, context) =>
          validateSpecimenCollection(value, context as unknown as AsyncContext),
        ),
    }),
    defineField({
      name: 'site',
      title: 'Fossil site',
      type: 'reference',
      to: [{type: 'lifeFossilSite'}],
    }),
    defineField({
      name: 'formation',
      title: 'Geological formation',
      type: 'reference',
      to: [{type: 'lifeGeologicalFormation'}],
      validation: (rule) =>
        rule.custom((value, context) =>
          validateOccurrenceFormation(value, context as unknown as AsyncContext),
        ),
    }),
    defineField({
      name: 'memberOrBed',
      title: 'Member / bed / horizon',
      type: 'string',
      validation: (rule) => rule.max(240),
    }),
    geologicalTemporalField('temporal', 'Occurrence age'),
    defineField({
      name: 'coordinates',
      title: 'Coordinates',
      type: 'geopoint',
      description: 'Occurrence-level coordinates when they differ from the site.',
    }),
    defineField({
      name: 'coordinateUncertaintyM',
      title: 'Coordinate uncertainty (m)',
      type: 'number',
      validation: (rule) => rule.min(0).precision(1),
    }),
    defineField({
      name: 'abundance',
      title: 'Abundance',
      type: 'string',
      options: {list: asOptions(OCCURRENCE_ABUNDANCE), layout: 'dropdown'},
    }),
    defineField({
      name: 'abundanceCount',
      title: 'Specimen count',
      type: 'number',
      validation: (rule) => rule.min(0).integer(),
    }),
    defineField({
      name: 'preservation',
      title: 'Preservation quality',
      type: 'string',
      options: {list: asOptions(PRESERVATION_QUALITIES), layout: 'dropdown'},
    }),
    defineField({
      name: 'collector',
      title: 'Collector',
      type: 'string',
      validation: (rule) => rule.max(200),
    }),
    defineField({
      name: 'collectedAt',
      title: 'Collected at',
      type: 'date',
    }),
    defineField({
      name: 'sourceRecord',
      title: 'Source provenance',
      type: 'lifeSourceProvenance',
      description: 'Required for imported occurrences; preserves source and import batch.',
    }),
    referencesField(),
    editorialField(),
    seoField(),
  ],
  validation: (rule) =>
    rule.custom((value) =>
      validateFossilOccurrence(value as Parameters<typeof validateFossilOccurrence>[0]),
    ),
  preview: {
    select: {
      title: 'occurrenceId',
      subtitle: 'taxon.scientificName',
      site: 'site.name',
      status: 'editorial.status',
    },
    prepare: ({title, subtitle, site, status}) => ({
      title: title || 'Unnamed occurrence',
      subtitle: [subtitle || 'Unidentified taxon', site, status].filter(Boolean).join(' · '),
    }),
  },
})

export const lifeDiscovery = defineType({
  name: 'lifeDiscovery',
  title: 'Scientific discovery',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      validation: (rule) => rule.required().max(200),
    }),
    slugField('title'),
    defineField({
      name: 'discoveryType',
      title: 'Discovery type',
      type: 'string',
      options: {
        list: [
          {title: 'Field discovery', value: 'find'},
          {title: 'Excavation', value: 'excavation'},
          {title: 'Reanalysis of existing material', value: 'reanalysis'},
          {title: 'Peer-reviewed publication', value: 'publication'},
          {title: 'Museum exhibit', value: 'exhibit'},
        ],
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'date',
      title: 'Date',
      type: 'date',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'discoverers',
      title: 'Discoverers / authors',
      type: 'array',
      of: [{type: 'string'}],
      validation: (rule) => rule.min(1).max(20),
    }),
    defineField({
      name: 'site',
      title: 'Site',
      type: 'reference',
      to: [{type: 'lifeFossilSite'}],
    }),
    defineField({
      name: 'fossils',
      title: 'Fossils',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifeFossil'}]}],
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'occurrences',
      title: 'Occurrences',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifeFossilOccurrence'}]}],
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'collections',
      title: 'Collections',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifeFossilCollection'}]}],
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'species',
      title: 'Species',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifeSpecies'}]}],
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'summary',
      title: 'Summary',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.required().max(600),
    }),
    richTextField('narrative', 'Narrative', {required: true}),
    defineField({
      name: 'significance',
      title: 'Scientific significance',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.max(1200),
    }),
    defineField({
      name: 'media',
      title: 'Media',
      type: 'array',
      of: [{type: 'lifeMedia'}],
      validation: (rule) => rule.max(12),
    }),
    sourceProvenanceField(),
    referencesField(),
    editorialField(),
    seoField(),
  ],
  preview: {
    select: {title: 'title', subtitle: 'date', status: 'editorial.status'},
    prepare: ({title, subtitle, status}) => ({
      title: title || 'Untitled discovery',
      subtitle: [subtitle, status].filter(Boolean).join(' · '),
    }),
  },
})
