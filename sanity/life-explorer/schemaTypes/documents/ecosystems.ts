import {defineField, defineType} from 'sanity'

import {
  validateEcosystem,
  validateFoodWeb,
  validateHabitat,
} from '../../lib/validation/ecology'
import {validateDistribution} from '../../lib/validation/taxonomy'
import {
  accessClassificationFields,
  editorialField,
  referencesField,
  richTextField,
  seoField,
  slugField,
  temporalField,
} from '../helpers/fields'

export const lifeEcosystem = defineType({
  name: 'lifeEcosystem',
  title: 'Ecosystem',
  type: 'document',
  fields: [
    defineField({
      name: 'name',
      title: 'Name',
      type: 'string',
      validation: (rule) => rule.required().max(160),
    }),
    slugField('name'),
    ...accessClassificationFields(),
    defineField({
      name: 'parentEcosystem',
      title: 'Parent ecosystem',
      type: 'reference',
      to: [{type: 'lifeEcosystem'}],
      description: 'Optional broader ecosystem category for hierarchical classification.',
    }),
    defineField({
      name: 'type',
      title: 'Ecosystem type',
      type: 'string',
      options: {
        list: [
          {title: 'Terrestrial', value: 'terrestrial'},
          {title: 'Marine', value: 'marine'},
          {title: 'Freshwater', value: 'freshwater'},
          {title: 'Transitional (coastal / estuarine)', value: 'transitional'},
          {title: 'Aerial', value: 'aerial'},
          {title: 'Subsurface / cave', value: 'subsurface'},
          {title: 'Hydrothermal', value: 'hydrothermal'},
        ],
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'biome',
      title: 'Biome',
      type: 'string',
      options: {
        list: [
          {title: 'Tropical rainforest', value: 'tropicalRainforest'},
          {title: 'Temperate forest', value: 'temperateForest'},
          {title: 'Boreal forest', value: 'borealForest'},
          {title: 'Grassland / savanna', value: 'grassland'},
          {title: 'Desert', value: 'desert'},
          {title: 'Tundra', value: 'tundra'},
          {title: 'Wetland', value: 'wetland'},
          {title: 'Coral reef', value: 'reef'},
          {title: 'Open ocean', value: 'openOcean'},
          {title: 'Deep sea', value: 'deepSea'},
          {title: 'Coastal shelf', value: 'shelf'},
          {title: 'River / lake', value: 'riverLake'},
          {title: 'Other', value: 'other'},
        ],
      },
    }),
    temporalField('temporal', 'Temporal range'),
    defineField({
      name: 'climate',
      title: 'Climate',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.max(1200),
    }),
    defineField({
      name: 'geography',
      title: 'Geography (legacy prose)',
      type: 'text',
      rows: 2,
      description: 'Deprecated: use structured distribution for maps and filters.',
      readOnly: true,
      validation: (rule) => rule.max(800),
    }),
    defineField({
      name: 'distribution',
      title: 'Geographic distribution',
      type: 'array',
      of: [{type: 'lifeDistribution'}],
      validation: (rule) =>
        rule.unique().custom((value) => validateDistribution(value as never)),
    }),
    defineField({
      name: 'summary',
      title: 'Summary',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.required().max(600),
    }),
    richTextField('description', 'Description', {required: true}),
    defineField({
      name: 'environmentalConditions',
      title: 'Environmental conditions',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.max(1600),
    }),
    defineField({
      name: 'physicalStructure',
      title: 'Physical structure',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.max(1200),
    }),
    defineField({
      name: 'dominantVegetation',
      title: 'Dominant vegetation and producers',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.max(1200),
    }),
    defineField({
      name: 'adaptations',
      title: 'Characteristic adaptations',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.max(1200),
    }),
    defineField({
      name: 'ecologicalProcesses',
      title: 'Ecological processes',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.max(1200),
    }),
    defineField({
      name: 'threats',
      title: 'Threats',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.max(1200),
    }),
    defineField({
      name: 'conservationContext',
      title: 'Conservation context',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.max(1200),
    }),
    defineField({
      name: 'temperatureRange',
      title: 'Temperature characteristics',
      type: 'text',
      description: 'Qualitative or sourced range; omit exact figures when sources do not support them.',
      validation: (rule) => rule.max(400),
    }),
    defineField({
      name: 'precipitationRange',
      title: 'Precipitation characteristics',
      type: 'text',
      validation: (rule) => rule.max(400),
    }),
    defineField({
      name: 'geologicalContext',
      title: 'Related geological context',
      type: 'text',
      rows: 2,
      validation: (rule) => rule.max(800),
    }),
    defineField({
      name: 'characteristicSpecies',
      title: 'Characteristic species',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifeSpecies'}]}],
      validation: (rule) => rule.unique().max(40),
    }),
    defineField({
      name: 'relatedHabitats',
      title: 'Related habitats',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifeHabitat'}]}],
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'relatedFoodWebs',
      title: 'Related food webs',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifeFoodWeb'}]}],
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'media',
      title: 'Reconstructions',
      type: 'array',
      of: [{type: 'lifeMedia'}],
      validation: (rule) => rule.max(8),
    }),
    defineField({
      name: 'sourceRecord',
      title: 'Source provenance',
      type: 'lifeSourceProvenance',
    }),
    referencesField(),
    editorialField(),
    seoField(),
  ],
  validation: (rule) =>
    rule.custom((value) => validateEcosystem(value as Parameters<typeof validateEcosystem>[0])),
  preview: {
    select: {title: 'name', subtitle: 'type', status: 'editorial.status'},
    prepare: ({title, subtitle, status}) => ({
      title: title || 'Unnamed ecosystem',
      subtitle: [subtitle, status].filter(Boolean).join(' · '),
    }),
  },
})

export const lifeHabitat = defineType({
  name: 'lifeHabitat',
  title: 'Habitat',
  type: 'document',
  fields: [
    defineField({
      name: 'name',
      title: 'Name',
      type: 'string',
      validation: (rule) => rule.required().max(160),
    }),
    slugField('name'),
    ...accessClassificationFields(),
    defineField({
      name: 'ecosystem',
      title: 'Primary ecosystem',
      type: 'reference',
      to: [{type: 'lifeEcosystem'}],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'ecosystems',
      title: 'Associated ecosystems',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifeEcosystem'}]}],
      description: 'A habitat may be associated with multiple ecosystems.',
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'environment',
      title: 'Environment',
      type: 'string',
      options: {
        list: [
          {title: 'Forest', value: 'forest'},
          {title: 'Rainforest', value: 'rainforest'},
          {title: 'Grassland', value: 'grassland'},
          {title: 'Desert', value: 'desert'},
          {title: 'Wetland', value: 'wetland'},
          {title: 'River / lake', value: 'riverLake'},
          {title: 'Reef', value: 'reef'},
          {title: 'Pelagic', value: 'pelagic'},
          {title: 'Benthic', value: 'benthic'},
          {title: 'Deep sea', value: 'deepSea'},
          {title: 'Tundra', value: 'tundra'},
          {title: 'Cave', value: 'cave'},
          {title: 'Coastal', value: 'coastal'},
          {title: 'Other', value: 'other'},
        ],
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'substrate',
      title: 'Substrate',
      type: 'string',
      description: 'e.g. sandstone, volcanic ash, reef limestone, alluvium.',
      validation: (rule) => rule.max(200),
    }),
    defineField({
      name: 'depthMinM',
      title: 'Minimum depth (m)',
      type: 'number',
      validation: (rule) => rule.min(0),
    }),
    defineField({
      name: 'depthMaxM',
      title: 'Maximum depth (m)',
      type: 'number',
      validation: (rule) =>
        rule.min(0).custom((value, context) => {
          const min = (context.parent as {depthMinM?: number} | undefined)?.depthMinM
          if (value != null && min != null && value < min) {
            return 'Maximum depth must be greater than minimum depth.'
          }
          return true
        }),
    }),
    defineField({
      name: 'elevationMinM',
      title: 'Minimum elevation (m)',
      type: 'number',
    }),
    defineField({
      name: 'elevationMaxM',
      title: 'Maximum elevation (m)',
      type: 'number',
    }),
    defineField({
      name: 'physicalEnvironment',
      title: 'Physical environment',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.max(1200),
    }),
    defineField({
      name: 'conditions',
      title: 'Environmental conditions',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.max(1200),
    }),
    defineField({
      name: 'ecologicalFunction',
      title: 'Ecological function',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.max(1200),
    }),
    defineField({
      name: 'adaptations',
      title: 'Characteristic adaptations',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.max(1200),
    }),
    defineField({
      name: 'salinity',
      title: 'Salinity',
      type: 'string',
      options: {
        list: [
          {title: 'Freshwater', value: 'freshwater'},
          {title: 'Brackish', value: 'brackish'},
          {title: 'Marine', value: 'marine'},
          {title: 'Hypersaline', value: 'hypersaline'},
        ],
      },
    }),
    defineField({
      name: 'distribution',
      title: 'Geographic distribution',
      type: 'array',
      of: [{type: 'lifeDistribution'}],
      validation: (rule) =>
        rule.unique().custom((value) => validateDistribution(value as never)),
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
      name: 'species',
      title: 'Species',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifeSpecies'}]}],
      validation: (rule) => rule.unique().max(40),
    }),
    referencesField(),
    editorialField(),
  ],
  validation: (rule) =>
    rule.custom((value) => validateHabitat(value as Parameters<typeof validateHabitat>[0])),
  preview: {
    select: {title: 'name', subtitle: 'environment', status: 'editorial.status'},
    prepare: ({title, subtitle, status}) => ({
      title: title || 'Unnamed habitat',
      subtitle: [subtitle, status].filter(Boolean).join(' · '),
    }),
  },
})

export const lifeFoodWeb = defineType({
  name: 'lifeFoodWeb',
  title: 'Food web',
  type: 'document',
  fields: [
    defineField({
      name: 'name',
      title: 'Name',
      type: 'string',
      validation: (rule) => rule.required().max(160),
    }),
    slugField('name'),
    ...accessClassificationFields(),
    defineField({
      name: 'ecosystem',
      title: 'Ecosystem',
      type: 'reference',
      to: [{type: 'lifeEcosystem'}],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'habitat',
      title: 'Habitat',
      type: 'reference',
      to: [{type: 'lifeHabitat'}],
      description: 'Optional locality-specific habitat for this reconstruction.',
    }),
    defineField({
      name: 'site',
      title: 'Fossil site',
      type: 'reference',
      to: [{type: 'lifeFossilSite'}],
      description: 'The locality from which this food web was reconstructed.',
    }),
    defineField({
      name: 'formation',
      title: 'Geological formation',
      type: 'reference',
      to: [{type: 'lifeGeologicalFormation'}],
    }),
    temporalField('temporal', 'Temporal range'),
    defineField({
      name: 'summary',
      title: 'Summary',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.required().max(600),
    }),
    defineField({
      name: 'nodes',
      title: 'Trophic nodes',
      type: 'array',
      of: [{type: 'lifeTrophicNode'}],
      validation: (rule) =>
        rule
          .required()
          .min(2)
          .custom((value) => {
            const nodes = value as
              | Array<{
                  species?: {_ref?: string}
                  prey?: Array<{_ref?: string}>
                }>
              | undefined
            if (!nodes) return true
            const speciesIds = new Set(nodes.map((node) => node.species?._ref).filter(Boolean))
            const unknownPrey = nodes.flatMap((node) =>
              (node.prey ?? [])
                .map((prey) => prey._ref)
                .filter((ref) => ref && !speciesIds.has(ref)),
            )
            if (unknownPrey.length > 0) {
              return 'Every prey species must also appear as a node in this web.'
            }
            return true
          }),
    }),
    defineField({
      name: 'links',
      title: 'Trophic links',
      type: 'array',
      of: [{type: 'lifeTrophicLink'}],
      description:
        'Evidence-bearing interactions. Predator and prey must both appear as nodes.',
      validation: (rule) =>
        rule.unique().custom((value, context) => {
          const links = (value as Array<{predator?: {_ref?: string}; prey?: {_ref?: string}}>) ?? []
          const nodes = ((context.document as {nodes?: Array<{species?: {_ref?: string}}>})?.nodes ?? [])
          const nodeIds = new Set(nodes.map((node) => node.species?._ref).filter(Boolean))
          const dangling = links.some(
            (link) =>
              (link.predator?._ref && !nodeIds.has(link.predator._ref)) ||
              (link.prey?._ref && !nodeIds.has(link.prey._ref)),
          )
          if (dangling) return 'Every trophic link endpoint must appear as a node in this web.'
          const keys = links.map((link) => `${link.predator?._ref}:${link.prey?._ref}`)
          if (new Set(keys).size !== keys.length) return 'Duplicate trophic links are not allowed.'
          return true
        }),
    }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'text',
      rows: 4,
      validation: (rule) => rule.max(1600),
    }),
    referencesField(),
    editorialField(),
  ],
  validation: (rule) =>
    rule.custom((value) => validateFoodWeb(value as Parameters<typeof validateFoodWeb>[0])),
  preview: {
    select: {title: 'name', subtitle: 'ecosystem.name', status: 'editorial.status'},
    prepare: ({title, subtitle, status}) => ({
      title: title || 'Unnamed food web',
      subtitle: [subtitle, status].filter(Boolean).join(' · '),
    }),
  },
})
