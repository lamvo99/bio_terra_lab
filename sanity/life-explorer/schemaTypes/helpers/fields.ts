import {defineArrayMember, defineField, type FieldDefinition} from 'sanity'

import {
  ACCESS_TIERS,
  CONTENT_VERSION_PATTERN,
  PREMIUM_SKU_PATTERN,
} from '../../lib/access'
import {asOptions} from '../../lib/constants'
import {validateGeologicalInterval} from '../../lib/validation/geology'
import {validatePublicationGate} from '../../lib/validation/publication'
import {validateTemporalRange} from '../../lib/validation/temporal'
import type {DocumentValue} from '../../lib/validation/types'

/** Reusable slug field with source wiring. */
export function slugField(source = 'title'): FieldDefinition {
  return defineField({
    name: 'slug',
    title: 'Slug',
    type: 'slug',
    description: 'Stable, URL-safe identifier. Changing it breaks inbound links.',
    options: {source, maxLength: 96},
    validation: (rule) => rule.required(),
  })
}

/**
 * Editorial state shared by every publishable content document.
 *
 * This validator is the Studio-facing publication gate. It inspects the whole
 * document, so it can require references, verified media rights and source
 * provenance together. It is not a security boundary: see
 * docs/RELATIONSHIPS.md for the role/action/query/audit enforcement layers.
 */
export function editorialField(): FieldDefinition {
  return defineField({
    name: 'editorial',
    title: 'Editorial workflow',
    type: 'lifeEditorial',
    validation: (rule) =>
      rule.required().custom((_value, context) =>
        validatePublicationGate(context.document as DocumentValue | undefined),
      ),
  })
}

/** Scientific citations. Every fact-bearing document needs at least one. */
export function referencesField(required = true): FieldDefinition {
  return defineField({
    name: 'references',
    title: 'Scientific references',
    type: 'array',
    of: [defineArrayMember({type: 'reference', to: [{type: 'lifeReference'}]})],
    description: 'Primary literature, datasets or institutional records.',
    validation: (rule) => (required ? rule.required().min(1) : rule.unique()),
  })
}

/** Licensing and provenance for an image, model or audio asset. */
export function licenseField(): FieldDefinition {
  return defineField({
    name: 'license',
    title: 'License & attribution',
    type: 'lifeLicense',
    validation: (rule) => rule.required(),
  })
}

/** Image with mandatory alt text and licensing. */
export function imageField(
  name: string,
  title: string,
  options: {required?: boolean; description?: string} = {},
): FieldDefinition {
  return defineField({
    name,
    title,
    type: 'lifeMedia',
    description: options.description,
    validation: options.required ? (rule) => rule.required() : undefined,
  })
}

/** Portable text with a constrained, accessible block set. */
export function richTextField(
  name: string,
  title: string,
  options: {required?: boolean; description?: string} = {},
): FieldDefinition {
  return defineField({
    name,
    title,
    type: 'array',
    description: options.description,
    of: [
      defineArrayMember({
        type: 'block',
        styles: [
          {title: 'Paragraph', value: 'normal'},
          {title: 'Heading 2', value: 'h2'},
          {title: 'Heading 3', value: 'h3'},
          {title: 'Heading 4', value: 'h4'},
          {title: 'Quote', value: 'blockquote'},
        ],
        lists: [
          {title: 'Bullet', value: 'bullet'},
          {title: 'Numbered', value: 'number'},
        ],
        marks: {
          decorators: [
            {title: 'Strong', value: 'strong'},
            {title: 'Emphasis', value: 'em'},
            {title: 'Code', value: 'code'},
          ],
          annotations: [defineArrayMember({type: 'lifeLink'})],
        },
      }),
      defineArrayMember({type: 'lifeMedia'}),
    ],
    validation: options.required ? (rule) => rule.required() : undefined,
  })
}

/** Geological age range in millions of years before present (Ma). */
export function temporalField(
  name = 'temporal',
  title = 'Temporal range',
  options: {required?: boolean} = {},
): FieldDefinition {
  return defineField({
    name,
    title,
    type: 'lifeTemporalRange',
    validation: options.required
      ? (rule) =>
          rule.required().custom((value) =>
            validateTemporalRange(value as Parameters<typeof validateTemporalRange>[0]),
          )
      : undefined,
  })
}

/**
 * Geological interval field: both bounds are mandatory, and the enclosing
 * document must also provide a time-scale version and stratigraphic source.
 */
export function geologicalTemporalField(
  name = 'temporal',
  title = 'Duration',
): FieldDefinition {
  return defineField({
    name,
    title,
    type: 'lifeTemporalRange',
    description: 'Start and end are required for geological intervals (Ma, older = larger).',
    validation: (rule) => rule.required(),
  })
}

/** Version of the ICS chart or equivalent time scale. */
export function timescaleVersionField(): FieldDefinition {
  return defineField({
    name: 'timescaleVersion',
    title: 'Time-scale version',
    type: 'string',
    description: 'e.g. ICS 2024/12. Required so imported ages are reproducible.',
    validation: (rule) => rule.required().max(80),
  })
}

/** Required provenance record for a geological interval or event. */
export function stratigraphicSourceField(): FieldDefinition {
  return defineField({
    name: 'stratigraphicSource',
    title: 'Stratigraphic source',
    type: 'lifeSourceProvenance',
    description: 'ICS chart, dataset or publication that supplied the ages and boundaries.',
    validation: (rule) =>
      rule.required().custom((value, context) =>
        validateGeologicalInterval({
          temporal: (context.document as {temporal?: unknown} | undefined)?.temporal as never,
          stratigraphicSource: value as never,
          timescaleVersion: (context.document as {timescaleVersion?: string} | undefined)
            ?.timescaleVersion,
        } as Parameters<typeof validateGeologicalInterval>[0]),
      ),
  })
}

/** Provenance field for imported or externally derived records. */
export function sourceProvenanceField(
  name = 'sourceRecord',
  title = 'Source provenance',
  options: {required?: boolean} = {},
): FieldDefinition {
  return defineField({
    name,
    title,
    type: 'lifeSourceProvenance',
    description: 'Source organization, record ID, retrieval date, license and import batch.',
    validation: options.required ? (rule) => rule.required() : undefined,
  })
}

/** Append-only identifier history, replacing the legacy flat identifier object. */
export function identifierRecordsField(): FieldDefinition {
  return defineField({
    name: 'identifiers',
    title: 'External identifier records',
    type: 'array',
    of: [{type: 'lifeIdentifierRecord'}],
    description:
      'Append-only provenance for every external identifier. Supersede records; never overwrite them during an import.',
    validation: (rule) => rule.unique(),
  })
}

/** External identifiers used for taxonomy reconciliation. */
export function externalIdentifiersField(): FieldDefinition {
  return defineField({
    name: 'externalIdentifiers',
    title: 'External identifiers (legacy flat)',
    type: 'lifeExternalIdentifiers',
    description:
      'Deprecated: use the identifier record array below so retrieval dates, licenses and supersession history are preserved.',
  })
}

/** Free/Pro classification for premium-capable content. */
export function accessTierField(): FieldDefinition {
  return defineField({
    name: 'accessTier',
    title: 'Access tier',
    type: 'string',
    description:
      'Pro content is not published to the public dataset in Phase 1A; it must go through the private release pipeline.',
    options: {
      list: asOptions(ACCESS_TIERS, {free: 'Free — public', pro: 'Pro — protected'}),
      layout: 'radio',
    },
    initialValue: 'free',
    validation: (rule) => rule.required(),
  })
}

/** Stable catalog identifier, never a purchase token or secret. */
export function premiumSkuField(): FieldDefinition {
  return defineField({
    name: 'premiumSku',
    title: 'Premium SKU',
    type: 'string',
    description:
      'Stable entitlement/catalog identifier, e.g. pro.learning.deep-time. Never store a receipt or token here.',
    validation: (rule) =>
      rule.max(64).custom((value, context) => {
        const tier = (context.parent as {accessTier?: string} | undefined)?.accessTier
        if (tier === 'pro' && !value) {
          return 'Pro content requires a stable premium SKU.'
        }
        if (tier !== 'pro' && value) {
          return 'Only Pro content may carry a premium SKU.'
        }
        if (value && !PREMIUM_SKU_PATTERN.test(String(value))) {
          return 'Use a stable lowercase SKU such as pro.learning.deep-time.'
        }
        return true
      }),
  })
}

/** Version of the content payload, independent of the app or pack version. */
export function contentVersionField(): FieldDefinition {
  return defineField({
    name: 'contentVersion',
    title: 'Content version',
    type: 'string',
    description: 'Semantic version of this content payload, e.g. 1.0.0.',
    initialValue: '1.0.0',
    validation: (rule) =>
      rule.required().regex(CONTENT_VERSION_PATTERN, {name: 'semantic version'}),
  })
}

/** Shared classification fields for premium-capable documents. */
export function accessClassificationFields(): FieldDefinition[] {
  return [accessTierField(), premiumSkuField(), contentVersionField()]
}

/** SEO fields for public web presentation. */
export function seoField(): FieldDefinition {
  return defineField({
    name: 'seo',
    title: 'SEO & sharing',
    type: 'lifeSeo',
  })
}
