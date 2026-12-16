import {defineField, defineType} from 'sanity'

import {validateTemporalRange} from '../../lib/validation/temporal'

/**
 * Geological age range in millions of years before present.
 * `endMa` must be younger than `startMa`; ongoing ranges use `isOngoing`.
 * When the object is present, both bounds are required. Geological intervals
 * add a stricter field-level wrapper that also enforces time-scale provenance.
 */
export const lifeTemporalRange = defineType({
  name: 'lifeTemporalRange',
  title: 'Temporal range',
  type: 'object',
  fields: [
    defineField({
      name: 'startMa',
      title: 'Start (Ma)',
      type: 'number',
      description: 'Older bound, millions of years before present.',
      validation: (rule) => rule.min(0).precision(3),
    }),
    defineField({
      name: 'endMa',
      title: 'End (Ma)',
      type: 'number',
      description: 'Younger bound. Use 0 for the present.',
      validation: (rule) => rule.min(0).precision(3),
    }),
    defineField({
      name: 'isOngoing',
      title: 'Extends to present',
      type: 'boolean',
      initialValue: false,
    }),
    defineField({
      name: 'startUncertaintyMa',
      title: 'Start uncertainty (± Ma)',
      type: 'number',
      validation: (rule) => rule.min(0),
    }),
    defineField({
      name: 'endUncertaintyMa',
      title: 'End uncertainty (± Ma)',
      type: 'number',
      validation: (rule) => rule.min(0),
    }),
    defineField({
      name: 'startApproximate',
      title: 'Start age is approximate',
      type: 'boolean',
      description: 'Preserves source approximation markers or uncertainty semantics.',
      initialValue: false,
    }),
    defineField({
      name: 'endApproximate',
      title: 'End age is approximate',
      type: 'boolean',
      description: 'Preserves source approximation markers or uncertainty semantics.',
      initialValue: false,
    }),
    defineField({
      name: 'startOriginalValue',
      title: 'Start original source value',
      type: 'string',
      description: 'Original lexical/numeric value from the source, e.g. "251.902" or "~4567".',
      validation: (rule) => rule.max(80),
    }),
    defineField({
      name: 'endOriginalValue',
      title: 'End original source value',
      type: 'string',
      validation: (rule) => rule.max(80),
    }),
    defineField({
      name: 'startPrecision',
      title: 'Start decimal precision',
      type: 'number',
      description: 'Number of decimal places present in the source value (0–10).',
      validation: (rule) => rule.min(0).max(10).integer(),
    }),
    defineField({
      name: 'endPrecision',
      title: 'End decimal precision',
      type: 'number',
      validation: (rule) => rule.min(0).max(10).integer(),
    }),
    defineField({
      name: 'notes',
      title: 'Stratigraphic notes',
      type: 'text',
      rows: 2,
      validation: (rule) => rule.max(300),
    }),
  ],
  validation: (rule) =>
    rule.custom((value) =>
      validateTemporalRange(value as Parameters<typeof validateTemporalRange>[0]),
    ),
})

/** A nullable numeric measure with unit and optional uncertainty bounds. */
export const lifeMeasurement = defineType({
  name: 'lifeMeasurement',
  title: 'Measurement',
  type: 'object',
  fields: [
    defineField({
      name: 'value',
      title: 'Value',
      type: 'number',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'unit',
      title: 'Unit',
      type: 'string',
      options: {
        list: [
          {title: 'Metres', value: 'm'},
          {title: 'Centimetres', value: 'cm'},
          {title: 'Millimetres', value: 'mm'},
          {title: 'Kilograms', value: 'kg'},
          {title: 'Grams', value: 'g'},
          {title: 'Square kilometres', value: 'km2'},
          {title: 'Degrees Celsius', value: 'celsius'},
          {title: 'Years', value: 'years'},
        ],
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'min',
      title: 'Minimum',
      type: 'number',
    }),
    defineField({
      name: 'max',
      title: 'Maximum',
      type: 'number',
    }),
    defineField({
      name: 'note',
      title: 'Note',
      type: 'string',
      validation: (rule) => rule.max(160),
    }),
  ],
})
