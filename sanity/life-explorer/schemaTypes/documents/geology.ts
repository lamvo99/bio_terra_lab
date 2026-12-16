import {defineField, defineType} from 'sanity'

import {
  asOptions,
  CHRONOSTRATIGRAPHIC_RANKS,
  CLASSIFICATION_CONFIDENCES,
  FORMAL_STATUSES,
  GEOLOGICAL_EVENT_TYPES,
  GEOLOGICAL_RANKS,
} from '../../lib/constants'
import {
  validateGeologicalEvent,
  validateGeologicalInterval,
  validateGeologicalParentContainment,
} from '../../lib/validation/geology'
import {
  editorialField,
  geologicalTemporalField,
  referencesField,
  richTextField,
  seoField,
  slugField,
  stratigraphicSourceField,
  timescaleVersionField,
} from '../helpers/fields'

const API_VERSION = '2026-05-25'

interface ParentLookupContext {
  document?: unknown
  getClient: (options: {apiVersion: string}) => {
    fetch: <T>(query: string, params?: Record<string, unknown>) => Promise<T>
  }
}

/**
 * Fetch the referenced parent interval and enforce temporal containment.
 * Cross-document checks run against the dataset, not just the current form.
 * If the lookup fails (offline CLI validation), the gate is deferred to the
 * publication audit rather than blocking the editor with a network error.
 */
async function validateParentContainment(
  value: unknown,
  context: ParentLookupContext,
  labels: {child: string; parent: string},
): Promise<true | string> {
  const ref = (value as {_ref?: string} | undefined)?._ref
  if (!ref) return true
  try {
    const parent = await context.getClient({apiVersion: API_VERSION}).fetch<{
      temporal?: unknown
    }>('*[_id == $id][0]{temporal}', {id: ref})
    if (!parent?.temporal) return true
    const child = context.document as {temporal?: unknown} | undefined
    return validateGeologicalParentContainment(
      child as Parameters<typeof validateGeologicalParentContainment>[0],
      parent as Parameters<typeof validateGeologicalParentContainment>[1],
      labels,
    )
  } catch {
    return true
  }
}

function parentReferenceField(
  name: string,
  title: string,
  type: string,
  labels: {child: string; parent: string},
) {
  return defineField({
    name,
    title,
    type: 'reference',
    to: [{type}],
    description: `The enclosing ${labels.parent}. Validation checks that this interval is inside the parent.`,
    validation: (rule) =>
      rule
        .required()
        .custom((value, context) =>
          validateParentContainment(value, context as unknown as ParentLookupContext, labels),
        ),
  })
}

function optionalParentReferenceField(
  name: string,
  title: string,
  type: string,
  labels: {child: string; parent: string},
) {
  return defineField({
    name,
    title,
    type: 'reference',
    to: [{type}],
    description: `Optional enclosing ${labels.parent} used for super-eons, sub-periods or cross-rank hierarchy.`,
    validation: (rule) =>
      rule.custom((value, context) => {
        if (!value) return true
        const ref = (value as {_ref?: string})._ref
        if (ref && context.document?._id && ref === context.document._id) {
          return 'A geological unit cannot be its own parent.'
        }
        return validateParentContainment(
          value,
          context as unknown as ParentLookupContext,
          labels,
        )
      }),
  })
}

function geologicalMetadataFields() {
  return [
    defineField({
      name: 'geologicalUnitId',
      title: 'Geological unit ID',
      type: 'string',
      description:
        'Stable source identifier/URI for this geological unit (for example an ICS concept URI).',
      validation: (rule) => rule.max(300),
    }),
    defineField({
      name: 'geologicalRank',
      title: 'Geological rank',
      type: 'string',
      description: 'Exact ICS rank, including informal Super-Eon and Sub-Period distinctions.',
      options: {list: asOptions(GEOLOGICAL_RANKS), layout: 'dropdown'},
    }),
    defineField({
      name: 'chronostratigraphicRank',
      title: 'Chronostratigraphic equivalent rank',
      type: 'string',
      description:
        'Chronostratigraphic counterpart (Eonothem/Erathem/System/Subsystem/Series/Stage); kept distinct from geochronologic ranks.',
      options: {list: asOptions(CHRONOSTRATIGRAPHIC_RANKS), layout: 'dropdown'},
    }),
    defineField({
      name: 'formalStatus',
      title: 'Formal/informal status',
      type: 'string',
      description:
        'Whether the source represents the unit as formal, informal, placeholder/unnamed or unresolved.',
      options: {list: asOptions(FORMAL_STATUSES), layout: 'dropdown'},
    }),
    defineField({
      name: 'alternateNames',
      title: 'Alternate names',
      type: 'array',
      of: [{type: 'string'}],
      description: 'Alternative or historical names/labels supplied by the source. Do not invent synonyms.',
      validation: (rule) => rule.unique().max(20),
    }),
    defineField({
      name: 'sourceNotation',
      title: 'Source notation / map code',
      type: 'string',
      description: 'CCGM/ICS short notation such as J, J1 or p1.',
      validation: (rule) => rule.max(40),
    }),
    defineField({
      name: 'sourceOrder',
      title: 'Source display order',
      type: 'number',
      validation: (rule) => rule.integer(),
    }),
    defineField({
      name: 'contentVersion',
      title: 'Content version',
      type: 'string',
      description: 'Semantic version of the normalized geological content payload, e.g. 1.0.0.',
      validation: (rule) =>
        rule.regex(/^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/, {name: 'semantic version'}),
    }),
  ]
}

function boundaryField(name: 'baseBoundary' | 'topBoundary', title: string) {
  return defineField({
    name,
    title,
    type: 'lifeGeologicalBoundary',
    description:
      name === 'baseBoundary'
        ? 'GSSP/GSSA or approximate definition of the older boundary.'
        : 'Definition of the younger boundary, when separately defined.',
  })
}

function previewWithStatus(select: Record<string, string>) {
  return {
    select: {...select, status: 'editorial.status'},
    prepare: ({
      title,
      subtitle,
      start,
      status,
    }: {
      title?: string
      subtitle?: string
      start?: number
      status?: string
    }) => ({
      title: title || 'Untitled geological interval',
      subtitle: [subtitle, start != null ? `${start} Ma` : null, status]
        .filter(Boolean)
        .join(' · '),
    }),
  }
}

export const lifeEon = defineType({
  name: 'lifeEon',
  title: 'Geological eon',
  type: 'document',
  fields: [
    defineField({
      name: 'name',
      title: 'Name',
      type: 'string',
      validation: (rule) => rule.required().max(80),
    }),
    slugField('name'),
    ...geologicalMetadataFields(),
    optionalParentReferenceField('parentEon', 'Parent super-eon', 'lifeEon', {
      child: 'Eon',
      parent: 'super-eon',
    }),
    geologicalTemporalField('temporal', 'Duration'),
    timescaleVersionField(),
    stratigraphicSourceField(),
    boundaryField('baseBoundary', 'Base boundary'),
    boundaryField('topBoundary', 'Top boundary'),
    defineField({
      name: 'summary',
      title: 'Summary',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.required().max(600),
    }),
    richTextField('narrative', 'Narrative', {required: true}),
    defineField({
      name: 'color',
      title: 'Timeline colour',
      type: 'string',
      description: 'Hex colour used by the geological timeline.',
      validation: (rule) => rule.regex(/^#[0-9a-fA-F]{6}$/, {name: 'hex colour'}),
    }),
    defineField({
      name: 'keyEvents',
      title: 'Defining events',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifeGeologicalEvent'}]}],
      validation: (rule) => rule.unique(),
    }),
    referencesField(),
    editorialField(),
    seoField(),
  ],
  validation: (rule) =>
    rule.custom((value) => validateGeologicalInterval(value as never)),
  orderings: [
    {
      title: 'Oldest first',
      name: 'oldestFirst',
      by: [{field: 'temporal.startMa', direction: 'desc'}],
    },
  ],
  preview: previewWithStatus({title: 'name', subtitle: 'temporal.startMa'}),
})

export const lifeEra = defineType({
  name: 'lifeEra',
  title: 'Geological era',
  type: 'document',
  fields: [
    defineField({
      name: 'name',
      title: 'Name',
      type: 'string',
      validation: (rule) => rule.required().max(80),
    }),
    slugField('name'),
    parentReferenceField('eon', 'Parent eon', 'lifeEon', {
      child: 'Era',
      parent: 'eon',
    }),
    ...geologicalMetadataFields(),
    geologicalTemporalField('temporal', 'Duration'),
    timescaleVersionField(),
    stratigraphicSourceField(),
    boundaryField('baseBoundary', 'Base boundary'),
    boundaryField('topBoundary', 'Top boundary'),
    defineField({
      name: 'summary',
      title: 'Summary',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.required().max(600),
    }),
    richTextField('narrative', 'Narrative'),
    defineField({
      name: 'paleogeography',
      title: 'Palaeogeography',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.max(1200),
    }),
    defineField({
      name: 'color',
      title: 'Timeline colour',
      type: 'string',
      validation: (rule) => rule.regex(/^#[0-9a-fA-F]{6}$/, {name: 'hex colour'}),
    }),
    defineField({
      name: 'keyEvents',
      title: 'Defining events',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifeGeologicalEvent'}]}],
      validation: (rule) => rule.unique(),
    }),
    referencesField(),
    editorialField(),
    seoField(),
  ],
  validation: (rule) =>
    rule.custom((value) => validateGeologicalInterval(value as never)),
  orderings: [
    {
      title: 'Oldest first',
      name: 'oldestFirst',
      by: [{field: 'temporal.startMa', direction: 'desc'}],
    },
  ],
  preview: previewWithStatus({title: 'name', subtitle: 'eon.name'}),
})

export const lifePeriod = defineType({
  name: 'lifePeriod',
  title: 'Geological period',
  type: 'document',
  fields: [
    defineField({
      name: 'name',
      title: 'Name',
      type: 'string',
      validation: (rule) => rule.required().max(80),
    }),
    slugField('name'),
    parentReferenceField('era', 'Parent era', 'lifeEra', {
      child: 'Period',
      parent: 'era',
    }),
    optionalParentReferenceField('parentPeriod', 'Parent period (for Sub-Periods)', 'lifePeriod', {
      child: 'Sub-Period',
      parent: 'period',
    }),
    ...geologicalMetadataFields(),
    geologicalTemporalField('temporal', 'Duration'),
    timescaleVersionField(),
    stratigraphicSourceField(),
    boundaryField('baseBoundary', 'Base boundary'),
    boundaryField('topBoundary', 'Top boundary'),
    defineField({
      name: 'summary',
      title: 'Summary',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.required().max(600),
    }),
    richTextField('narrative', 'Narrative', {required: true}),
    defineField({
      name: 'paleoclimate',
      title: 'Palaeoclimate',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.max(1200),
    }),
    defineField({
      name: 'paleogeography',
      title: 'Palaeogeography',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.max(1200),
    }),
    defineField({
      name: 'boundaryMarker',
      title: 'Boundary marker (legacy text)',
      type: 'string',
      description: 'Deprecated: use the structured base and top boundary objects.',
      readOnly: true,
      validation: (rule) => rule.max(200),
    }),
    defineField({
      name: 'color',
      title: 'Timeline colour',
      type: 'string',
      validation: (rule) => rule.regex(/^#[0-9a-fA-F]{6}$/, {name: 'hex colour'}),
    }),
    defineField({
      name: 'keyEvents',
      title: 'Defining events',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifeGeologicalEvent'}]}],
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'representativeSpecies',
      title: 'Representative species',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifeSpecies'}]}],
      validation: (rule) => rule.unique().max(24),
    }),
    defineField({
      name: 'ecosystems',
      title: 'Representative ecosystems',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifeEcosystem'}]}],
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'media',
      title: 'Palaeogeographic reconstructions',
      type: 'array',
      of: [{type: 'lifeMedia'}],
      validation: (rule) => rule.max(8),
    }),
    defineField({
      name: 'externalSource',
      title: 'Legacy source record',
      type: 'lifeSourceProvenance',
      description: 'Deprecated: migrate to stratigraphicSource.',
      readOnly: true,
    }),
    referencesField(),
    editorialField(),
    seoField(),
  ],
  validation: (rule) =>
    rule.custom((value) => validateGeologicalInterval(value as never)),
  orderings: [
    {
      title: 'Oldest first',
      name: 'oldestFirst',
      by: [{field: 'temporal.startMa', direction: 'desc'}],
    },
  ],
  preview: previewWithStatus({title: 'name', subtitle: 'era.name'}),
})

export const lifeEpoch = defineType({
  name: 'lifeEpoch',
  title: 'Geological epoch',
  type: 'document',
  fields: [
    defineField({
      name: 'name',
      title: 'Name',
      type: 'string',
      validation: (rule) => rule.required().max(80),
    }),
    slugField('name'),
    parentReferenceField('period', 'Parent period', 'lifePeriod', {
      child: 'Epoch',
      parent: 'period',
    }),
    ...geologicalMetadataFields(),
    geologicalTemporalField('temporal', 'Duration'),
    timescaleVersionField(),
    stratigraphicSourceField(),
    boundaryField('baseBoundary', 'Base boundary'),
    boundaryField('topBoundary', 'Top boundary'),
    defineField({
      name: 'summary',
      title: 'Summary',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.required().max(600),
    }),
    richTextField('narrative', 'Narrative'),
    defineField({
      name: 'climate',
      title: 'Climate',
      type: 'text',
      rows: 2,
      validation: (rule) => rule.max(800),
    }),
    defineField({
      name: 'boundaryMarker',
      title: 'Boundary marker (legacy text)',
      type: 'string',
      description: 'Deprecated: use the structured base and top boundary objects.',
      readOnly: true,
      validation: (rule) => rule.max(200),
    }),
    defineField({
      name: 'color',
      title: 'Timeline colour',
      type: 'string',
      validation: (rule) => rule.regex(/^#[0-9a-fA-F]{6}$/, {name: 'hex colour'}),
    }),
    defineField({
      name: 'keyEvents',
      title: 'Defining events',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifeGeologicalEvent'}]}],
      validation: (rule) => rule.unique(),
    }),
    referencesField(),
    editorialField(),
    seoField(),
  ],
  validation: (rule) =>
    rule.custom((value) => validateGeologicalInterval(value as never)),
  preview: previewWithStatus({title: 'name', subtitle: 'period.name'}),
})

export const lifeGeologicalAge = defineType({
  name: 'lifeGeologicalAge',
  title: 'Geological age (stage)',
  type: 'document',
  fields: [
    defineField({
      name: 'name',
      title: 'Name',
      type: 'string',
      validation: (rule) => rule.required().max(80),
    }),
    slugField('name'),
    optionalParentReferenceField('epoch', 'Parent epoch', 'lifeEpoch', {
      child: 'Geological age',
      parent: 'epoch',
    }),
    optionalParentReferenceField(
      'parentPeriod',
      'Parent period (for source ages directly under a period, e.g. Pridoli)',
      'lifePeriod',
      {
        child: 'Geological age',
        parent: 'period',
      },
    ),
    ...geologicalMetadataFields(),
    geologicalTemporalField('temporal', 'Duration'),
    timescaleVersionField(),
    stratigraphicSourceField(),
    boundaryField('baseBoundary', 'Base boundary'),
    boundaryField('topBoundary', 'Top boundary'),
    defineField({
      name: 'summary',
      title: 'Summary',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.required().max(600),
    }),
    richTextField('narrative', 'Narrative'),
    defineField({
      name: 'climate',
      title: 'Climate',
      type: 'text',
      rows: 2,
      validation: (rule) => rule.max(800),
    }),
    defineField({
      name: 'color',
      title: 'Timeline colour',
      type: 'string',
      validation: (rule) => rule.regex(/^#[0-9a-fA-F]{6}$/, {name: 'hex colour'}),
    }),
    defineField({
      name: 'keyEvents',
      title: 'Defining events',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifeGeologicalEvent'}]}],
      validation: (rule) => rule.unique(),
    }),
    referencesField(),
    editorialField(),
    seoField(),
  ],
  validation: (rule) =>
    rule.custom((value) => {
      const age = value as {epoch?: unknown; parentPeriod?: unknown} | undefined
      if (age && !age.epoch && !age.parentPeriod) {
        return 'A geological age requires a parent epoch or a parent period reference.'
      }
      return validateGeologicalInterval(value as never)
    }),
  preview: previewWithStatus({title: 'name', subtitle: 'epoch.name'}),
})

export const lifeGeologicalEvent = defineType({
  name: 'lifeGeologicalEvent',
  title: 'Geological event',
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
        list: asOptions(GEOLOGICAL_EVENT_TYPES, {
          originOfEarth: 'Origin/accretion of Earth',
          originOfMoon: 'Origin of the Moon',
          originOfLife: 'Origin/early evidence of life',
          oxidation: 'Atmospheric/ocean oxygenation',
          supercontinent: 'Supercontinent assembly/breakup',
          climateTransition: 'Climate transition',
          massExtinction: 'Mass extinction',
          extinction: 'Background extinction',
          radiation: 'Evolutionary radiation',
          glaciation: 'Glaciation',
          impact: 'Impact event',
          volcanism: 'Volcanism',
          anoxia: 'Ocean anoxia',
          tectonic: 'Tectonic event',
          boundary: 'Stratigraphic boundary',
          other: 'Other',
        }),
      },
      validation: (rule) => rule.required(),
    }),
    geologicalTemporalField('temporal', 'When'),
    timescaleVersionField(),
    stratigraphicSourceField(),
    defineField({
      name: 'geologicalInterval',
      title: 'Containing geological interval',
      type: 'reference',
      to: [
        {type: 'lifeEon'},
        {type: 'lifeEra'},
        {type: 'lifePeriod'},
        {type: 'lifeEpoch'},
        {type: 'lifeGeologicalAge'},
      ],
      description: 'Optional link used to check that the event lies within an interval.',
      validation: (rule) =>
        rule.custom((value, context) =>
          validateParentContainment(value, context as unknown as ParentLookupContext, {
            child: 'Event',
            parent: 'geological interval',
          }),
        ),
    }),
    defineField({
      name: 'severity',
      title: 'Severity (1–5)',
      type: 'number',
      validation: (rule) => rule.min(1).max(5).integer(),
    }),
    defineField({
      name: 'confidence',
      title: 'Evidence confidence',
      type: 'string',
      options: {list: CLASSIFICATION_CONFIDENCES.map((value) => ({title: value, value}))},
      initialValue: 'medium',
    }),
    defineField({
      name: 'isDisputed',
      title: 'Scientific interpretation disputed',
      type: 'boolean',
      initialValue: false,
    }),
    defineField({
      name: 'summary',
      title: 'Summary',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.required().max(600),
    }),
    richTextField('narrative', 'Narrative'),
    defineField({
      name: 'affectedClades',
      title: 'Affected clades',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifeClade'}]}],
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'affectedSpecies',
      title: 'Affected species',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifeSpecies'}]}],
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'eventLocations',
      title: 'Structured evidence locations',
      type: 'array',
      of: [
        {
          type: 'object',
          name: 'lifeEventLocation',
          fields: [
            defineField({
              name: 'name',
              title: 'Location name',
              type: 'string',
              validation: (rule) => rule.required().max(200),
            }),
            defineField({
              name: 'geopoint',
              title: 'Coordinates',
              type: 'geopoint',
            }),
            defineField({
              name: 'countryCode',
              title: 'Country code',
              type: 'string',
              validation: (rule) =>
                rule.regex(/^[A-Z]{2}$/, {name: 'ISO 3166-1 alpha-2 country code'}),
            }),
            defineField({
              name: 'reference',
              title: 'Evidence reference',
              type: 'reference',
              to: [{type: 'lifeReference'}],
            }),
          ],
          preview: {
            select: {title: 'name', subtitle: 'countryCode'},
          },
        },
      ],
      validation: (rule) => rule.unique().max(12),
    }),
    defineField({
      name: 'locations',
      title: 'Evidence locations (legacy text)',
      type: 'array',
      of: [{type: 'string'}],
      description: 'Deprecated: use eventLocations for mappable evidence.',
      readOnly: true,
      validation: (rule) => rule.max(12),
    }),
    defineField({
      name: 'evidence',
      title: 'Evidence summary',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.max(1200),
    }),
    defineField({
      name: 'externalSource',
      title: 'Legacy source record',
      type: 'lifeSourceProvenance',
      description: 'Deprecated: migrate to stratigraphicSource.',
      readOnly: true,
    }),
    referencesField(),
    editorialField(),
    seoField(),
  ],
  validation: (rule) => rule.custom((value) => validateGeologicalEvent(value as never)),
  preview: {
    select: {title: 'name', subtitle: 'eventType', start: 'temporal.startMa', status: 'editorial.status'},
    prepare: ({title, subtitle, start, status}) => ({
      title: title || 'Untitled event',
      subtitle: [subtitle, start != null ? `${start} Ma` : null, status].filter(Boolean).join(' · '),
    }),
  },
})
