import {defineField, defineType} from 'sanity'

import {
  asOptions,
  CLASSIFICATION_CONFIDENCES,
  TROPHIC_INTERACTIONS,
  TROPHIC_ROLES,
} from '../../lib/constants'

/**
 * One node in a food web. The legacy `prey` array is retained for existing
 * content; new evidence belongs in `lifeTrophicLink` records on the food web.
 */
export const lifeTrophicNode = defineType({
  name: 'lifeTrophicNode',
  title: 'Food-web node',
  type: 'object',
  fields: [
    defineField({
      name: 'species',
      title: 'Species',
      type: 'reference',
      to: [{type: 'lifeSpecies'}],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'role',
      title: 'Trophic role',
      type: 'string',
      options: {list: asOptions(TROPHIC_ROLES), layout: 'dropdown'},
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'trophicLevel',
      title: 'Numeric trophic level',
      type: 'number',
      description: 'Optional quantitative level, e.g. 1 producer, 2 primary consumer.',
      validation: (rule) => rule.min(1).max(6),
    }),
    defineField({
      name: 'abundance',
      title: 'Relative abundance',
      type: 'lifeMeasurement',
    }),
    defineField({
      name: 'prey',
      title: 'Prey species',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifeSpecies'}]}],
      description: 'Species consumed by this node.',
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'evidence',
      title: 'Dietary evidence',
      type: 'text',
      rows: 2,
      validation: (rule) => rule.max(400),
    }),
    defineField({
      name: 'note',
      title: 'Note',
      type: 'string',
      validation: (rule) => rule.max(200),
    }),
  ],
  preview: {
    select: {title: 'species.name', subtitle: 'role'},
    prepare: ({title, subtitle}) => ({
      title: title || 'Unresolved species',
      subtitle: subtitle || 'No role',
    }),
  },
})

/** Per-link trophic evidence, replacing node-level prey relationships. */
export const lifeTrophicLink = defineType({
  name: 'lifeTrophicLink',
  title: 'Trophic link',
  type: 'object',
  fields: [
    defineField({
      name: 'predator',
      title: 'Predator / consumer',
      type: 'reference',
      to: [{type: 'lifeSpecies'}],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'prey',
      title: 'Prey / resource',
      type: 'reference',
      to: [{type: 'lifeSpecies'}],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'interactionType',
      title: 'Interaction type',
      type: 'string',
      options: {list: asOptions(TROPHIC_INTERACTIONS), layout: 'dropdown'},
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
      name: 'evidence',
      title: 'Evidence',
      type: 'text',
      rows: 2,
      description: 'Direct evidence, e.g. gut contents, bite marks, coprolites.',
      validation: (rule) => rule.max(800),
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
      name: 'temporal',
      title: 'Temporal scope',
      type: 'lifeTemporalRange',
    }),
    defineField({
      name: 'geographicScope',
      title: 'Geographic scope',
      type: 'string',
      validation: (rule) => rule.max(240),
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
    rule.custom((value) => {
      const link = value as {predator?: {_ref?: string}; prey?: {_ref?: string}; interactionType?: string}
      if (!link?.predator?._ref) return 'A trophic link requires a predator.'
      if (!link.prey?._ref) return 'A trophic link requires a prey species.'
      if (link.predator._ref === link.prey._ref) {
        return 'A trophic link cannot point a species at itself.'
      }
      if (!link.interactionType) return 'A trophic link requires an interaction type.'
      return true
    }),
  preview: {
    select: {
      predator: 'predator.name',
      prey: 'prey.name',
      interaction: 'interactionType',
      confidence: 'confidence',
    },
    prepare: ({predator, prey, interaction, confidence}) => ({
      title: predator && prey ? `${predator} → ${prey}` : 'Unresolved trophic link',
      subtitle: [interaction, confidence].filter(Boolean).join(' · '),
    }),
  },
})
