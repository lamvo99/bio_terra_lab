import {defineField, defineType} from 'sanity'

import {
  editorialField,
  referencesField,
  richTextField,
  seoField,
  slugField,
} from '../helpers/fields'

export const lifeChallenge = defineType({
  name: 'lifeChallenge',
  title: 'Challenge',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      validation: (rule) => rule.required().max(160),
    }),
    slugField('title'),
    defineField({
      name: 'challengeType',
      title: 'Challenge type',
      type: 'string',
      options: {
        list: [
          {title: 'Explore species', value: 'explore'},
          {title: 'Quiz streak', value: 'quizStreak'},
          {title: 'Flashcard review', value: 'flashcards'},
          {title: 'Museum visit', value: 'museum'},
          {title: 'Daily discovery', value: 'daily'},
          {title: 'Seasonal event', value: 'seasonal'},
        ],
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'summary',
      title: 'Summary',
      type: 'text',
      rows: 2,
      validation: (rule) => rule.required().max(400),
    }),
    richTextField('description', 'Description', {required: true}),
    defineField({
      name: 'criteria',
      title: 'Completion criteria',
      type: 'lifeCompletionCriteria',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'rewardXp',
      title: 'Reward XP',
      type: 'number',
      initialValue: 50,
      validation: (rule) => rule.required().min(1).max(10000).integer(),
    }),
    defineField({
      name: 'badgeId',
      title: 'Badge ID',
      type: 'string',
      validation: (rule) => rule.max(80),
    }),
    defineField({
      name: 'startsAt',
      title: 'Starts at',
      type: 'datetime',
    }),
    defineField({
      name: 'endsAt',
      title: 'Ends at',
      type: 'datetime',
      validation: (rule) =>
        rule.custom((value, context) => {
          const start = (context.parent as {startsAt?: string} | undefined)?.startsAt
          if (value && start && new Date(value) <= new Date(start)) {
            return 'End must be after start.'
          }
          return true
        }),
    }),
    defineField({
      name: 'isActive',
      title: 'Active',
      type: 'boolean',
      initialValue: false,
    }),
    defineField({
      name: 'species',
      title: 'Featured species',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifeSpecies'}]}],
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'media',
      title: 'Artwork',
      type: 'lifeMedia',
    }),
    referencesField(false),
    editorialField(),
    seoField(),
  ],
  preview: {
    select: {title: 'title', subtitle: 'challengeType'},
  },
})

export const lifeDailyDiscovery = defineType({
  name: 'lifeDailyDiscovery',
  title: 'Daily discovery',
  type: 'document',
  fields: [
    defineField({
      name: 'date',
      title: 'Date',
      type: 'date',
      description: 'One discovery per calendar day (UTC).',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'headline',
      title: 'Headline',
      type: 'string',
      validation: (rule) => rule.required().max(140),
    }),
    defineField({
      name: 'blurb',
      title: 'Blurb',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.required().max(500),
    }),
    defineField({
      name: 'featuredSpecies',
      title: 'Featured species',
      type: 'reference',
      to: [{type: 'lifeSpecies'}],
    }),
    defineField({
      name: 'featuredFossil',
      title: 'Featured fossil',
      type: 'reference',
      to: [{type: 'lifeFossil'}],
    }),
    defineField({
      name: 'featuredGeologicalEvent',
      title: 'Featured geological event',
      type: 'reference',
      to: [{type: 'lifeGeologicalEvent'}],
    }),
    defineField({
      name: 'featuredEvolutionaryEvent',
      title: 'Featured evolutionary event',
      type: 'reference',
      to: [{type: 'lifeEvolutionaryEvent'}],
    }),
    defineField({
      name: 'media',
      title: 'Artwork',
      type: 'lifeMedia',
    }),
    defineField({
      name: 'isPublished',
      title: 'Published',
      type: 'boolean',
      initialValue: false,
    }),
    referencesField(false),
    editorialField(),
  ],
  validation: (rule) =>
    rule.custom((value) => {
      const discovery = value as
        | {
            featuredSpecies?: unknown
            featuredFossil?: unknown
            featuredGeologicalEvent?: unknown
            featuredEvolutionaryEvent?: unknown
          }
        | undefined
      if (!discovery) return true
      const features = [
        discovery.featuredSpecies,
        discovery.featuredFossil,
        discovery.featuredGeologicalEvent,
        discovery.featuredEvolutionaryEvent,
      ].filter(Boolean)
      if (features.length !== 1) {
        return 'Feature exactly one subject: species, fossil, geological event or evolutionary event.'
      }
      return true
    }),
  preview: {
    select: {title: 'headline', subtitle: 'date'},
  },
})
