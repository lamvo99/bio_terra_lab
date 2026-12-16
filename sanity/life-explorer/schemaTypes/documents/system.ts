import {defineField, defineType} from 'sanity'

import {accessTierField, editorialField, premiumSkuField} from '../helpers/fields'

/**
 * Versioned, downloadable bundle of published content.
 * The app never downloads directly from Sanity; packs are built and signed by
 * the ingestion pipeline and published to object storage.
 */
export const lifeContentPack = defineType({
  name: 'lifeContentPack',
  title: 'Content pack',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      validation: (rule) => rule.required().max(160),
    }),
    defineField({
      name: 'packId',
      title: 'Pack ID',
      type: 'string',
      description: 'Stable identifier, e.g. "deep-time-core".',
      validation: (rule) =>
        rule.required().regex(/^[a-z0-9][a-z0-9-]{2,63}$/, {name: 'kebab-case pack id'}),
    }),
    defineField({
      name: 'version',
      title: 'Version',
      type: 'string',
      description: 'Semantic version, e.g. 1.0.0.',
      validation: (rule) =>
        rule.required().regex(/^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/, {
          name: 'semantic version',
        }),
    }),
    defineField({
      name: 'schemaVersion',
      title: 'Schema version',
      type: 'string',
      description: 'Content schema contract the pack satisfies.',
      validation: (rule) => rule.required().max(20),
    }),
    accessTierField(),
    premiumSkuField(),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.max(600),
    }),
    defineField({
      name: 'coverImage',
      title: 'Cover image',
      type: 'lifeMedia',
    }),
    defineField({
      name: 'manifest',
      title: 'Manifest JSON',
      type: 'file',
      options: {accept: '.json'},
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'checksum',
      title: 'SHA-256 checksum',
      type: 'string',
      validation: (rule) => rule.regex(/^[a-f0-9]{64}$/, {name: 'SHA-256'}),
    }),
    defineField({
      name: 'sizeBytes',
      title: 'Size (bytes)',
      type: 'number',
      validation: (rule) => rule.min(0).integer(),
    }),
    defineField({
      name: 'publishedAt',
      title: 'Published at',
      type: 'datetime',
    }),
    defineField({
      name: 'minAppVersion',
      title: 'Minimum app version',
      type: 'string',
      validation: (rule) => rule.regex(/^\d+\.\d+\.\d+$/, {name: 'app version'}),
    }),
    defineField({
      name: 'installStrategy',
      title: 'Install strategy',
      type: 'string',
      options: {
        list: [
          {title: 'Bundled with app', value: 'bundled'},
          {title: 'Download on first launch', value: 'eager'},
          {title: 'Download on demand', value: 'onDemand'},
          {title: 'Stream individual assets', value: 'streaming'},
        ],
      },
      initialValue: 'onDemand',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'includedContentTypes',
      title: 'Included document types',
      type: 'array',
      of: [{type: 'string'}],
      description: 'Sanity schema types contained in this pack.',
      validation: (rule) => rule.unique().min(1),
    }),
    defineField({
      name: 'collections',
      title: 'Museum collections',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifeMuseumCollection'}]}],
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'licenseSummary',
      title: 'License summary',
      type: 'text',
      rows: 2,
      validation: (rule) => rule.max(600),
    }),
    defineField({
      name: 'isActive',
      title: 'Active',
      type: 'boolean',
      initialValue: false,
    }),
    editorialField(),
  ],
  preview: {
    select: {title: 'packId', subtitle: 'version'},
    prepare: ({title, subtitle}) => ({
      title: title || 'Unnamed pack',
      subtitle: subtitle ? `v${subtitle}` : undefined,
    }),
  },
})

/**
 * Singleton application configuration (document ID: `lifeAppConfig`).
 */
export const lifeAppConfig = defineType({
  name: 'lifeAppConfig',
  title: 'App configuration',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Configuration name',
      type: 'string',
      initialValue: 'BioTerraLab Life Explorer',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'minSupportedAppVersion',
      title: 'Minimum supported app version',
      type: 'string',
      validation: (rule) => rule.required().regex(/^\d+\.\d+\.\d+$/, {name: 'app version'}),
    }),
    defineField({
      name: 'maintenanceMode',
      title: 'Maintenance mode',
      type: 'boolean',
      initialValue: false,
    }),
    defineField({
      name: 'maintenanceMessage',
      title: 'Maintenance message',
      type: 'text',
      rows: 2,
      hidden: ({parent}) => !parent?.maintenanceMode,
      validation: (rule) => rule.max(300),
    }),
    defineField({
      name: 'featureFlags',
      title: 'Feature flags',
      type: 'array',
      of: [
        {
          type: 'object',
          name: 'lifeFeatureFlag',
          fields: [
            defineField({
              name: 'key',
              title: 'Key',
              type: 'string',
              validation: (rule) => rule.required().regex(/^[a-z][a-zA-Z0-9.]{1,60}$/),
            }),
            defineField({
              name: 'enabled',
              title: 'Enabled',
              type: 'boolean',
              initialValue: false,
            }),
            defineField({
              name: 'description',
              title: 'Description',
              type: 'string',
              validation: (rule) => rule.max(200),
            }),
          ],
          preview: {
            select: {title: 'key', enabled: 'enabled'},
            prepare: ({title, enabled}) => ({
              title: title || 'Unnamed flag',
              subtitle: enabled ? 'enabled' : 'disabled',
            }),
          },
        },
      ],
      validation: (rule) =>
        rule.custom((value) => {
          const flags = value as Array<{key?: string}> | undefined
          if (!flags) return true
          const keys = flags.map((flag) => flag.key).filter(Boolean)
          if (new Set(keys).size !== keys.length) {
            return 'Feature flag keys must be unique.'
          }
          return true
        }),
    }),
    defineField({
      name: 'activeContentPack',
      title: 'Active content pack',
      type: 'reference',
      to: [{type: 'lifeContentPack'}],
    }),
    defineField({
      name: 'featuredLearningPath',
      title: 'Featured learning path',
      type: 'reference',
      to: [{type: 'lifeLearningPath'}],
    }),
    defineField({
      name: 'featuredCollection',
      title: 'Featured museum collection',
      type: 'reference',
      to: [{type: 'lifeMuseumCollection'}],
    }),
    defineField({
      name: 'announcement',
      title: 'Announcement',
      type: 'object',
      fields: [
        defineField({
          name: 'message',
          title: 'Message',
          type: 'string',
          validation: (rule) => rule.max(240),
        }),
        defineField({
          name: 'isActive',
          title: 'Active',
          type: 'boolean',
          initialValue: false,
        }),
        defineField({name: 'startsAt', title: 'Starts at', type: 'datetime'}),
        defineField({name: 'endsAt', title: 'Ends at', type: 'datetime'}),
        defineField({
          name: 'severity',
          title: 'Severity',
          type: 'string',
          options: {
            list: [
              {title: 'Information', value: 'info'},
              {title: 'Warning', value: 'warning'},
              {title: 'Critical', value: 'critical'},
            ],
          },
          initialValue: 'info',
        }),
      ],
    }),
    editorialField(),
  ],
  preview: {
    select: {title: 'title', subtitle: 'minSupportedAppVersion'},
  },
})
