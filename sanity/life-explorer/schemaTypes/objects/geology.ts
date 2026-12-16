import {defineField, defineType} from 'sanity'

import {
  asOptions,
  BOUNDARY_DEFINITION_METHODS,
  BOUNDARY_TYPES,
  GSSP_DETAIL_STATUSES,
} from '../../lib/constants'
import {validateGeologicalBoundary} from '../../lib/validation/geology'

const CURRENT_YEAR = new Date().getFullYear() + 1

const BOUNDARY_TITLES: Record<string, string> = {
  gssp: 'GSSP — Global Boundary Stratotype Section and Point',
  gssa: 'GSSA — Global Standard Stratigraphic Age',
  undefined: 'Undefined / not yet ratified',
  approximate: 'Approximate or informal boundary',
}

/**
 * Ratified or proposed definition of a geological boundary. The boundary is
 * embedded in an interval document because it has no independent lifecycle.
 */
export const lifeGeologicalBoundary = defineType({
  name: 'lifeGeologicalBoundary',
  title: 'Geological boundary',
  type: 'object',
  options: {collapsible: true, collapsed: true},
  fields: [
    defineField({
      name: 'boundaryType',
      title: 'Boundary type',
      type: 'string',
      options: {list: asOptions(BOUNDARY_TYPES, BOUNDARY_TITLES), layout: 'dropdown'},
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'definitionMethod',
      title: 'Definition method',
      type: 'string',
      description: 'How the boundary is defined or estimated (GSSP, GSSA, numerical age, unresolved).',
      options: {list: asOptions(BOUNDARY_DEFINITION_METHODS), layout: 'dropdown'},
    }),
    defineField({
      name: 'gsspDetailsStatus',
      title: 'GSSP/GSSA detail status',
      type: 'string',
      description:
        'Explicitly records when official details (section, country, ratification year) were not provided by the source. Do not invent missing details.',
      options: {list: asOptions(GSSP_DETAIL_STATUSES), layout: 'dropdown'},
    }),
    defineField({
      name: 'approximate',
      title: 'Age is approximate',
      type: 'boolean',
      description: 'Preserves source approximation semantics (e.g. ~ ages or uncertified boundaries).',
      initialValue: false,
    }),
    defineField({
      name: 'originalValue',
      title: 'Original source value',
      type: 'string',
      description: 'Original lexical value from the source before numeric parsing.',
      validation: (rule) => rule.max(80),
    }),
    defineField({
      name: 'precision',
      title: 'Decimal precision',
      type: 'number',
      description: 'Number of decimal places present in the source value (0–10).',
      validation: (rule) => rule.min(0).max(10).integer(),
    }),
    defineField({
      name: 'name',
      title: 'Boundary name',
      type: 'string',
      description: 'Formal boundary name, e.g. "Base of the Jurassic".',
      validation: (rule) => rule.required().max(200),
    }),
    defineField({
      name: 'ageMa',
      title: 'Boundary age (Ma)',
      type: 'number',
      validation: (rule) => rule.required().min(0).precision(3),
    }),
    defineField({
      name: 'uncertaintyMa',
      title: 'Age uncertainty (± Ma)',
      type: 'number',
      validation: (rule) => rule.min(0).precision(3),
    }),
    defineField({
      name: 'isRatified',
      title: 'Ratified by ICS',
      type: 'boolean',
      initialValue: false,
    }),
    defineField({
      name: 'ratifiedGSSP',
      title: 'Source asserts ratified GSSP',
      type: 'boolean',
      description: 'Preserves the source GSSP flag independently of numeric age.',
      initialValue: false,
    }),
    defineField({
      name: 'ratifiedGSSA',
      title: 'Source asserts ratified GSSA',
      type: 'boolean',
      description: 'Preserves the source GSSA flag independently of GSSP status.',
      initialValue: false,
    }),
    defineField({
      name: 'ratificationYear',
      title: 'Ratification year',
      type: 'number',
      description: 'Year the boundary was ratified, when applicable.',
      validation: (rule) =>
        rule
          .min(1800)
          .max(CURRENT_YEAR)
          .integer()
          .custom((value, context) => {
            const parent = context.parent as
              | {isRatified?: boolean; gsspDetailsStatus?: string}
              | undefined
            if (
              parent?.isRatified &&
              parent.gsspDetailsStatus !== 'notProvidedInSource' &&
              !value
            ) {
              return 'A ratified boundary requires a ratification year.'
            }
            return true
          }),
    }),
    defineField({
      name: 'location',
      title: 'Stratotype location',
      type: 'geopoint',
      description: 'Exact GSSP/GSSA location. Use coarse coordinates for sensitive sites.',
    }),
    defineField({
      name: 'countryCode',
      title: 'Country code',
      type: 'string',
      description: 'ISO 3166-1 alpha-2, e.g. IT.',
      validation: (rule) =>
        rule.regex(/^[A-Z]{2}$/, {name: 'ISO 3166-1 alpha-2 country code'}),
    }),
    defineField({
      name: 'region',
      title: 'Region',
      type: 'string',
      validation: (rule) => rule.max(160),
    }),
    defineField({
      name: 'section',
      title: 'Stratotype section',
      type: 'string',
      description: 'Named section, quarry, cliff or borehole.',
      validation: (rule) => rule.max(240),
    }),
    defineField({
      name: 'markerDescription',
      title: 'Boundary marker',
      type: 'text',
      rows: 3,
      description: 'Lithological, biostratigraphic or chemostratigraphic marker.',
      validation: (rule) => rule.max(800),
    }),
    defineField({
      name: 'source',
      title: 'Boundary source',
      type: 'lifeSourceProvenance',
      description: 'ICS chart, ratification announcement or primary definition paper.',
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
    rule.custom((value) => validateGeologicalBoundary(value as Parameters<typeof validateGeologicalBoundary>[0])),
  preview: {
    select: {title: 'name', subtitle: 'boundaryType', age: 'ageMa'},
    prepare: ({title, subtitle, age}) => ({
      title: title || 'Unnamed boundary',
      subtitle: [subtitle, age != null ? `${age} Ma` : null].filter(Boolean).join(' · '),
    }),
  },
})
