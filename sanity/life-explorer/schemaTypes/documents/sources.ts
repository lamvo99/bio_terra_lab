import {defineField, defineType} from 'sanity'

import {
  asOptions,
  SOURCE_ACCESS_METHODS,
  SOURCE_KEYS,
  SOURCE_RELIABILITY_LEVELS,
  SOURCE_TITLES,
  SOURCE_TYPES,
} from '../../lib/constants'
import {validateSourceRecord} from '../../lib/validation/provenance'
import {
  editorialField,
  licenseField,
  referencesField,
  seoField,
  slugField,
} from '../helpers/fields'

/** Reusable source registry entry for datasets, charts, APIs and institutions. */
export const lifeSource = defineType({
  name: 'lifeSource',
  title: 'Source registry',
  type: 'document',
  fields: [
    defineField({
      name: 'name',
      title: 'Source name',
      type: 'string',
      validation: (rule) => rule.required().max(200),
    }),
    slugField('name'),
    defineField({
      name: 'sourceKey',
      title: 'Source key',
      type: 'string',
      options: {list: asOptions(SOURCE_KEYS, SOURCE_TITLES), layout: 'dropdown'},
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'sourceType',
      title: 'Source type',
      type: 'string',
      options: {list: asOptions(SOURCE_TYPES), layout: 'dropdown'},
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'publisher',
      title: 'Publisher / institution',
      type: 'string',
      validation: (rule) => rule.required().max(200),
    }),
    defineField({
      name: 'persistentIdentifier',
      title: 'Persistent identifier',
      type: 'string',
      description: 'DOI, dataset DOI, Handle or other stable source identifier.',
      validation: (rule) => rule.max(240),
    }),
    defineField({
      name: 'url',
      title: 'Official source URL',
      type: 'url',
      validation: (rule) => rule.uri({scheme: ['https']}),
    }),
    defineField({
      name: 'apiEndpoint',
      title: 'API endpoint',
      type: 'url',
      description: 'Base API endpoint when the source is accessed programmatically.',
      validation: (rule) => rule.uri({scheme: ['https']}),
    }),
    defineField({
      name: 'datasetReference',
      title: 'Dataset or release reference',
      type: 'string',
      description: 'Download/archive reference, dataset DOI or snapshot identifier.',
      validation: (rule) => rule.max(300),
    }),
    defineField({
      name: 'version',
      title: 'Source version',
      type: 'string',
      validation: (rule) => rule.max(80),
    }),
    defineField({
      name: 'accessMethod',
      title: 'Access method',
      type: 'string',
      description: 'How the source is accessed; not every source is an API.',
      options: {list: asOptions(SOURCE_ACCESS_METHODS), layout: 'dropdown'},
    }),
    defineField({
      name: 'scientificReliability',
      title: 'Scientific reliability',
      type: 'string',
      description: 'Documented reliability assessment; do not claim authority without evidence.',
      options: {list: asOptions(SOURCE_RELIABILITY_LEVELS), layout: 'dropdown'},
    }),
    defineField({name: 'publicationDate', title: 'Publication date', type: 'date'}),
    defineField({name: 'sourceUpdatedAt', title: 'Source updated date', type: 'date'}),
    defineField({name: 'accessedAt', title: 'Accessed date', type: 'date'}),
    defineField({name: 'lastVerifiedAt', title: 'Last verified date', type: 'date'}),
    defineField({
      name: 'citation',
      title: 'Citation metadata',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.required().max(1000),
    }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.max(1000),
    }),
    defineField({
      name: 'usageRestrictions',
      title: 'Usage restrictions',
      type: 'text',
      rows: 2,
      description: 'Non-license restrictions such as locality sensitivity or redistribution limits.',
      validation: (rule) => rule.max(800),
    }),
    defineField({
      name: 'retrievalNotes',
      title: 'Retrieval notes',
      type: 'text',
      rows: 2,
      description: 'Pagination, rate limits, snapshot format or manual retrieval instructions.',
      validation: (rule) => rule.max(800),
    }),
    defineField({
      name: 'editorialNotes',
      title: 'Editorial notes',
      type: 'text',
      rows: 2,
      validation: (rule) => rule.max(800),
    }),
    licenseField(),
    defineField({
      name: 'isActive',
      title: 'Active',
      type: 'boolean',
      initialValue: true,
    }),
    referencesField(false),
    editorialField(),
    seoField(),
  ],
  validation: (rule) =>
    rule.custom((value) => validateSourceRecord(value as Parameters<typeof validateSourceRecord>[0])),
  preview: {
    select: {title: 'name', subtitle: 'publisher', status: 'editorial.status'},
    prepare: ({title, subtitle, status}) => ({
      title: title || 'Unnamed source',
      subtitle: [subtitle, status].filter(Boolean).join(' · '),
    }),
  },
  orderings: [
    {
      title: 'Source name',
      name: 'sourceName',
      by: [{field: 'name', direction: 'asc'}],
    },
  ],
})
