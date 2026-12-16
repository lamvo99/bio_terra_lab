import {defineField, defineType} from 'sanity'

import {
  AR_FORMATS,
  AR_ORIENTATIONS,
  AR_PLATFORMS,
  asOptions,
  COMPRESSION_TYPES,
  EDITORIAL_STATUSES,
  INFRASPECIFIC_RANKS,
  SOURCE_KEYS,
  SOURCE_TITLES,
  STORAGE_PROVIDERS,
  TAXON_RANKS,
  VERIFICATION_STATUSES,
} from '../../lib/constants'
import {validateLicense} from '../../lib/validation/licensing'
import {validateProvenance} from '../../lib/validation/provenance'

/** External link used as a portable-text annotation. */
export const lifeLink = defineType({
  name: 'lifeLink',
  title: 'External link',
  type: 'object',
  fields: [
    defineField({
      name: 'href',
      title: 'URL',
      type: 'url',
      validation: (rule) => rule.required().uri({scheme: ['http', 'https', 'mailto']}),
    }),
    defineField({
      name: 'openInNewTab',
      title: 'Open in new tab',
      type: 'boolean',
      initialValue: true,
    }),
  ],
})

/**
 * License record. Scientific and media content must never publish without a
 * verified license; the ingestion pipeline blocks unverified records.
 */
export const lifeLicense = defineType({
  name: 'lifeLicense',
  title: 'License',
  type: 'object',
  fields: [
    defineField({
      name: 'type',
      title: 'License type',
      type: 'string',
      options: {
        list: [
          {title: 'CC0 / Public domain dedication', value: 'cc0'},
          {title: 'Public domain (expired copyright)', value: 'publicDomain'},
          {title: 'CC BY', value: 'ccBy'},
          {title: 'CC BY-SA', value: 'ccBySa'},
          {title: 'CC BY-ND', value: 'ccByNd'},
          {title: 'CC BY-NC', value: 'ccByNc'},
          {title: 'All rights reserved (permission granted)', value: 'permission'},
          {title: 'Proprietary (licensed)', value: 'proprietary'},
          {title: 'Unknown — do not publish', value: 'unknown'},
        ],
        layout: 'dropdown',
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'name',
      title: 'License name',
      type: 'string',
      validation: (rule) => rule.max(120),
    }),
    defineField({
      name: 'url',
      title: 'License URL',
      type: 'url',
      validation: (rule) => rule.uri({scheme: ['https']}),
    }),
    defineField({
      name: 'attribution',
      title: 'Required attribution',
      type: 'text',
      rows: 2,
      description: 'Exact credit line required by the rights holder.',
      validation: (rule) => rule.max(400),
    }),
    defineField({
      name: 'commercialUse',
      title: 'Commercial use permitted',
      type: 'boolean',
      initialValue: false,
    }),
    defineField({
      name: 'derivativesAllowed',
      title: 'Derivatives permitted',
      type: 'boolean',
      initialValue: false,
    }),
    defineField({
      name: 'verified',
      title: 'License verified',
      type: 'boolean',
      description: 'Set only after a human has checked the source terms.',
      initialValue: false,
    }),
    defineField({
      name: 'verifiedAt',
      title: 'Verified on',
      type: 'date',
      hidden: ({parent}) => !parent?.verified,
    }),
    defineField({
      name: 'verifiedBy',
      title: 'Verified by',
      type: 'string',
      hidden: ({parent}) => !parent?.verified,
    }),
  ],
  validation: (rule) =>
    rule.custom((value) => validateLicense(value as Parameters<typeof validateLicense>[0])),
})

/** Accessible image with caption, credit and license. */
export const lifeMedia = defineType({
  name: 'lifeMedia',
  title: 'Media',
  type: 'object',
  fields: [
    defineField({
      name: 'image',
      title: 'Image',
      type: 'image',
      options: {hotspot: true},
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'alt',
      title: 'Alternative text',
      type: 'string',
      description: 'Describe the image for screen-reader users.',
      validation: (rule) => rule.required().max(300),
    }),
    defineField({
      name: 'caption',
      title: 'Caption',
      type: 'string',
      validation: (rule) => rule.max(400),
    }),
    defineField({
      name: 'credit',
      title: 'Credit',
      type: 'string',
      validation: (rule) => rule.max(300),
    }),
    defineField({
      name: 'license',
      title: 'License',
      type: 'lifeLicense',
      validation: (rule) => rule.required(),
    }),
  ],
  preview: {
    select: {title: 'alt', subtitle: 'caption', media: 'image'},
  },
})

/** Source provenance recorded on every ingested fact. */
export const lifeSourceProvenance = defineType({
  name: 'lifeSourceProvenance',
  title: 'Source provenance',
  type: 'object',
  options: {collapsible: true, collapsed: false},
  fields: [
    defineField({
      name: 'source',
      title: 'Source',
      type: 'string',
      options: {list: asOptions(SOURCE_KEYS, SOURCE_TITLES), layout: 'dropdown'},
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'sourceDocument',
      title: 'Source registry record',
      type: 'reference',
      to: [{type: 'lifeSource'}],
      description: 'Optional link to the reusable source registry document.',
    }),
    defineField({
      name: 'sourceOrganization',
      title: 'Source organization',
      type: 'string',
      description: 'Exact maintaining organization or dataset publisher.',
      validation: (rule) => rule.max(200),
    }),
    defineField({
      name: 'sourceRecordId',
      title: 'Source record ID',
      type: 'string',
      validation: (rule) => rule.max(200),
    }),
    defineField({
      name: 'sourceUrl',
      title: 'Source URL',
      type: 'url',
      description: 'Stable record URL or dataset landing page.',
      validation: (rule) => rule.uri({scheme: ['https']}),
    }),
    defineField({
      name: 'sourceVersion',
      title: 'Source / dataset version',
      type: 'string',
      description: 'Release or dataset version used for this record.',
      validation: (rule) => rule.max(80),
    }),
    defineField({
      name: 'sourceUpdatedAt',
      title: 'Source updated at',
      type: 'datetime',
      description: 'Timestamp published by the source, not the import time.',
    }),
    defineField({
      name: 'retrievedAt',
      title: 'Retrieved at',
      type: 'datetime',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'license',
      title: 'Source license',
      type: 'lifeLicense',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'citation',
      title: 'Dataset citation',
      type: 'text',
      rows: 2,
      validation: (rule) => rule.max(500),
    }),
    defineField({
      name: 'confidence',
      title: 'Resolution confidence',
      type: 'string',
      options: {
        list: [
          {title: 'High — exact identifier match', value: 'high'},
          {title: 'Medium — name match, reviewed', value: 'medium'},
          {title: 'Low — needs human review', value: 'low'},
        ],
        layout: 'radio',
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'importBatchId',
      title: 'Import batch ID',
      type: 'string',
      description: 'Stable batch identifier used by the ingestion pipeline.',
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
      name: 'verifiedAt',
      title: 'Verified at',
      type: 'datetime',
      hidden: ({parent}) => parent?.verificationStatus !== 'humanVerified',
    }),
    defineField({
      name: 'verifiedBy',
      title: 'Verified by',
      type: 'string',
      hidden: ({parent}) => parent?.verificationStatus !== 'humanVerified',
    }),
    defineField({
      name: 'notes',
      title: 'Provenance notes',
      type: 'text',
      rows: 2,
      validation: (rule) => rule.max(500),
    }),
  ],
  validation: (rule) =>
    rule.custom((value) =>
      validateProvenance(value as Parameters<typeof validateProvenance>[0]),
    ),
  preview: {
    select: {title: 'source', subtitle: 'sourceRecordId', status: 'verificationStatus'},
    prepare: ({title, subtitle, status}) => ({
      title: title || 'Unverified source',
      subtitle: [subtitle, status].filter(Boolean).join(' · '),
    }),
  },
})

/** External taxonomy identifiers (legacy flat shape). */
export const lifeExternalIdentifiers = defineType({
  name: 'lifeExternalIdentifiers',
  title: 'External identifiers (legacy flat)',
  type: 'object',
  description:
    'Deprecated: new and imported records use lifeIdentifierRecord entries so identifiers keep provenance and history.',
  options: {columns: 2, collapsible: true, collapsed: true},
  fields: [
    defineField({
      name: 'pbdbTaxonNo',
      title: 'PBDB taxon number',
      type: 'string',
      validation: (rule) => rule.regex(/^\d+$/).warning('Expected a numeric ID'),
    }),
    defineField({
      name: 'colId',
      title: 'Catalogue of Life ID',
      type: 'string',
    }),
    defineField({
      name: 'gbifTaxonKey',
      title: 'GBIF taxon key',
      type: 'string',
      validation: (rule) => rule.regex(/^\d+$/).warning('Expected a numeric key'),
    }),
    defineField({
      name: 'smithsonianId',
      title: 'Smithsonian Open Access ID',
      type: 'string',
    }),
    defineField({
      name: 'wikidataId',
      title: 'Wikidata ID',
      type: 'string',
      validation: (rule) => rule.regex(/^Q\d+$/).warning('Expected a Q-identifier'),
    }),
    defineField({
      name: 'iucnRedListId',
      title: 'IUCN Red List ID',
      type: 'string',
    }),
  ],
})

/** Editorial workflow metadata. */
export const lifeEditorial = defineType({
  name: 'lifeEditorial',
  title: 'Editorial workflow',
  type: 'object',
  fields: [
    defineField({
      name: 'status',
      title: 'Status',
      type: 'string',
      options: {list: asOptions(EDITORIAL_STATUSES), layout: 'dropdown'},
      initialValue: 'draft',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'reviewers',
      title: 'Scientific reviewers',
      type: 'array',
      of: [{type: 'string'}],
      description: 'Names or authenticated identities of reviewers.',
      validation: (rule) => rule.max(6),
    }),
    defineField({
      name: 'lastReviewedAt',
      title: 'Last reviewed',
      type: 'date',
    }),
    defineField({
      name: 'scientificReviewRequired',
      title: 'Scientific review required',
      type: 'boolean',
      initialValue: true,
    }),
    defineField({
      name: 'reviewScope',
      title: 'Review scope',
      type: 'string',
      description: 'What was reviewed, e.g. taxonomy, stratigraphy, rights.',
      validation: (rule) => rule.max(240),
    }),
    defineField({
      name: 'submittedAt',
      title: 'Submitted at',
      type: 'datetime',
    }),
    defineField({
      name: 'submittedBy',
      title: 'Submitted by',
      type: 'string',
      validation: (rule) => rule.max(120),
    }),
    defineField({
      name: 'approvedAt',
      title: 'Approved at',
      type: 'datetime',
    }),
    defineField({
      name: 'approvedBy',
      title: 'Approved by',
      type: 'string',
      validation: (rule) => rule.max(120),
    }),
    defineField({
      name: 'publishedAt',
      title: 'Published at',
      type: 'datetime',
      description: 'Editorial publication timestamp; distinct from the Sanity document state.',
    }),
    defineField({
      name: 'publishedBy',
      title: 'Published by',
      type: 'string',
      validation: (rule) => rule.max(120),
    }),
    defineField({
      name: 'archivedAt',
      title: 'Archived at',
      type: 'datetime',
    }),
    defineField({
      name: 'archivedBy',
      title: 'Archived by',
      type: 'string',
      validation: (rule) => rule.max(120),
    }),
    defineField({
      name: 'archiveReason',
      title: 'Archive reason',
      type: 'text',
      rows: 2,
      validation: (rule) => rule.max(500),
    }),
    defineField({
      name: 'notes',
      title: 'Editorial notes',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.max(1000),
    }),
  ],
})

/** SEO and social sharing metadata. */
export const lifeSeo = defineType({
  name: 'lifeSeo',
  title: 'SEO & sharing',
  type: 'object',
  options: {collapsible: true, collapsed: true},
  fields: [
    defineField({
      name: 'metaTitle',
      title: 'Meta title',
      type: 'string',
      validation: (rule) => rule.max(60),
    }),
    defineField({
      name: 'metaDescription',
      title: 'Meta description',
      type: 'text',
      rows: 2,
      validation: (rule) => rule.max(160),
    }),
    defineField({
      name: 'shareImage',
      title: 'Share image',
      type: 'image',
      options: {hotspot: true},
    }),
    defineField({
      name: 'shareImageAlt',
      title: 'Share image alt text',
      type: 'string',
      description: 'Required when a social share image is present.',
      validation: (rule) => rule.max(300),
    }),
    defineField({
      name: 'shareImageLicense',
      title: 'Share image license',
      type: 'lifeLicense',
      description: 'Rights for the social share image. Required before publication.',
    }),
  ],
})

/** One Linnaean rank in a species classification path. */
export const lifeClassificationRank = defineType({
  name: 'lifeClassificationRank',
  title: 'Classification rank',
  type: 'object',
  fields: [
    defineField({
      name: 'rank',
      title: 'Rank',
      type: 'string',
      options: {list: asOptions([...TAXON_RANKS, 'species', ...INFRASPECIFIC_RANKS]), layout: 'dropdown'},
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'name',
      title: 'Name',
      type: 'string',
      validation: (rule) => rule.required().max(120),
    }),
    defineField({
      name: 'taxon',
      title: 'Taxon record',
      type: 'reference',
      to: [{type: 'lifeTaxon'}],
    }),
  ],
  preview: {
    select: {title: 'rank', subtitle: 'name'},
  },
})

/**
 * Storage-neutral asset metadata. The CMS stores provider keys and public
 * metadata only; signed URLs and credentials never belong here.
 */
export const lifeStoredAsset = defineType({
  name: 'lifeStoredAsset',
  title: 'Stored asset',
  type: 'object',
  fields: [
    defineField({
      name: 'provider',
      title: 'Storage provider',
      type: 'string',
      options: {list: asOptions(STORAGE_PROVIDERS), layout: 'dropdown'},
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'bucket',
      title: 'Storage bucket',
      type: 'string',
      description: 'Bucket name, e.g. life-explorer-assets.',
      validation: (rule) => rule.max(120),
    }),
    defineField({
      name: 'key',
      title: 'Storage key',
      type: 'string',
      description: 'Opaque object key. Never store a signed URL or credential.',
      validation: (rule) => rule.required().max(400),
    }),
    defineField({
      name: 'mimeType',
      title: 'MIME type',
      type: 'string',
      description: 'IANA media type, e.g. model/gltf-binary.',
      validation: (rule) =>
        rule.regex(/^[a-z0-9][a-z0-9!#$&^_.+-]*\/[a-z0-9][a-z0-9!#$&^_.+-]*$/, {
          name: 'MIME type',
        }),
    }),
    defineField({
      name: 'sizeBytes',
      title: 'Size (bytes)',
      type: 'number',
      validation: (rule) => rule.min(1).integer(),
    }),
    defineField({
      name: 'sha256',
      title: 'SHA-256',
      type: 'string',
      description: 'Lowercase hex checksum used to verify downloads.',
      validation: (rule) => rule.regex(/^[a-f0-9]{64}$/, {name: 'SHA-256'}),
    }),
    defineField({
      name: 'version',
      title: 'Asset version',
      type: 'string',
      validation: (rule) => rule.max(80),
    }),
    defineField({
      name: 'isPublic',
      title: 'Publicly accessible',
      type: 'boolean',
      description: 'False means delivery must go through an authorized service.',
      initialValue: false,
    }),
    defineField({
      name: 'deliveryStatus',
      title: 'Delivery status',
      type: 'string',
      description:
        'Explicit storage/delivery state; never implies a public URL exists.',
      validation: (rule) => rule.max(80),
    }),
    defineField({
      name: 'publicPreviewUrl',
      title: 'Public preview URL',
      type: 'url',
      description: 'Optional low-resolution public preview; never a signed download URL.',
      validation: (rule) => rule.uri({scheme: ['https']}),
    }),
    defineField({
      name: 'notes',
      title: 'Notes',
      type: 'text',
      rows: 2,
      validation: (rule) => rule.max(400),
    }),
  ],
  preview: {
    select: {title: 'key', subtitle: 'provider', size: 'sizeBytes'},
    prepare: ({title, subtitle, size}) => ({
      title: title || 'Unkeyed asset',
      subtitle: [subtitle, size != null ? `${size} bytes` : null].filter(Boolean).join(' · '),
    }),
  },
})

/** Device/format capability metadata for AR placement and fallbacks. */
export const lifeArCapability = defineType({
  name: 'lifeArCapability',
  title: 'AR capability',
  type: 'object',
  options: {collapsible: true, collapsed: true},
  fields: [
    defineField({
      name: 'platforms',
      title: 'Supported platforms',
      type: 'array',
      of: [{type: 'string'}],
      options: {list: asOptions(AR_PLATFORMS), layout: 'tags'},
      validation: (rule) => rule.required().min(1).unique(),
    }),
    defineField({
      name: 'arkit',
      title: 'ARKit supported',
      type: 'boolean',
      initialValue: false,
    }),
    defineField({
      name: 'arcore',
      title: 'ARCore supported',
      type: 'boolean',
      initialValue: false,
    }),
    defineField({
      name: 'minimumOsVersion',
      title: 'Minimum OS version',
      type: 'string',
      validation: (rule) => rule.max(40),
    }),
    defineField({
      name: 'requiredFormat',
      title: 'Required AR format',
      type: 'string',
      options: {list: asOptions(AR_FORMATS), layout: 'dropdown'},
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'scaleMeters',
      title: 'Placement scale (m)',
      type: 'number',
      validation: (rule) => rule.min(0),
    }),
    defineField({
      name: 'animations',
      title: 'Supported animation clips',
      type: 'array',
      of: [{type: 'string'}],
      validation: (rule) => rule.unique().max(20),
    }),
    defineField({
      name: 'hasCollisionMesh',
      title: 'Has collision mesh',
      type: 'boolean',
      initialValue: false,
    }),
    defineField({
      name: 'orientation',
      title: 'Up-axis orientation',
      type: 'string',
      options: {list: asOptions(AR_ORIENTATIONS), layout: 'radio'},
      initialValue: 'yUp',
    }),
    defineField({
      name: 'notes',
      title: 'Fallback notes',
      type: 'text',
      rows: 2,
      validation: (rule) => rule.max(400),
    }),
  ],
  validation: (rule) =>
    rule.custom((value) => {
      const capability = value as {platforms?: string[]; arkit?: boolean; arcore?: boolean}
      if (!capability?.platforms?.length) return 'AR capability requires at least one platform.'
      if (capability.arkit && !capability.platforms.includes('ios')) {
        return 'ARKit requires the iOS platform.'
      }
      if (capability.arcore && !capability.platforms.includes('android')) {
        return 'ARCore requires the Android platform.'
      }
      return true
    }),
  preview: {
    select: {title: 'requiredFormat', subtitle: 'platforms'},
    prepare: ({title, subtitle}) => ({
      title: title ? `AR ${title}` : 'AR capability',
      subtitle: Array.isArray(subtitle) ? subtitle.join(', ') : undefined,
    }),
  },
})

/** Optional compression metadata for model variants. */
export const lifeAssetCompression = defineType({
  name: 'lifeAssetCompression',
  title: 'Compression',
  type: 'object',
  fields: [
    defineField({
      name: 'type',
      title: 'Compression',
      type: 'string',
      options: {list: asOptions(COMPRESSION_TYPES), layout: 'dropdown'},
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'compressedSizeBytes',
      title: 'Compressed size (bytes)',
      type: 'number',
      validation: (rule) => rule.min(0).integer(),
    }),
    defineField({
      name: 'textureCount',
      title: 'Texture count',
      type: 'number',
      validation: (rule) => rule.min(0).integer(),
    }),
    defineField({
      name: 'lod',
      title: 'LOD level',
      type: 'number',
      validation: (rule) => rule.min(0).integer(),
    }),
  ],
})
