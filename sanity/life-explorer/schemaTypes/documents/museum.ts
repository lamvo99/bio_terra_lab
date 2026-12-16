import {defineField, defineType} from 'sanity'

import {validateMuseumImage, validateMuseumModel} from '../../lib/validation/museum'
import {
  accessClassificationFields,
  editorialField,
  licenseField,
  referencesField,
  richTextField,
  seoField,
  slugField,
} from '../helpers/fields'

export const lifeMuseumCollection = defineType({
  name: 'lifeMuseumCollection',
  title: 'Museum collection',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      validation: (rule) => rule.required().max(160),
    }),
    slugField('title'),
    ...accessClassificationFields(),
    defineField({
      name: 'exhibitionId',
      title: 'Stable exhibition ID',
      type: 'string',
      description: 'Stable slug-like identifier when this collection is a top-level museum exhibition.',
      validation: (rule) => rule.max(120),
    }),
    defineField({
      name: 'theme',
      title: 'Theme',
      type: 'string',
      description: 'e.g. "Giants of the Mesozoic", "Life at the poles".',
      validation: (rule) => rule.required().max(160),
    }),
    defineField({
      name: 'introduction',
      title: 'Exhibition introduction',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.max(1200),
    }),
    defineField({
      name: 'curatorialStatement',
      title: 'Curatorial description',
      type: 'text',
      rows: 4,
      validation: (rule) => rule.max(2400),
    }),
    defineField({
      name: 'summary',
      title: 'Summary',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.required().max(600),
    }),
    defineField({
      name: 'coverImage',
      title: 'Cover image asset',
      type: 'reference',
      to: [{type: 'lifeMuseumImage'}],
      description: 'Canonical image asset document used for exhibition cards.',
    }),
    defineField({
      name: 'heroImageAsset',
      title: 'Hero image asset',
      type: 'reference',
      to: [{type: 'lifeMuseumImage'}],
      description: 'Canonical wide/hero image asset where available.',
    }),
    richTextField('description', 'Curatorial statement'),
    defineField({
      name: 'heroImage',
      title: 'Hero image',
      type: 'lifeMedia',
    }),
    defineField({
      name: 'order',
      title: 'Display order',
      type: 'number',
      initialValue: 10,
      validation: (rule) => rule.min(0).integer(),
    }),
    defineField({
      name: 'parentCollection',
      title: 'Parent collection group',
      type: 'reference',
      to: [{type: 'lifeMuseumCollection'}],
      description: 'Optional higher-level museum collection group.',
    }),
    defineField({
      name: 'periods',
      title: 'Geological periods',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifePeriod'}]}],
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'species',
      title: 'Species',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifeSpecies'}]}],
      validation: (rule) => rule.unique().max(60),
    }),
    defineField({
      name: 'fossils',
      title: 'Fossil specimens',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifeFossil'}]}],
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'specimens',
      title: 'Museum specimens',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifeMuseumSpecimen'}]}],
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'featuredSpecimens',
      title: 'Featured specimen records',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifeMuseumSpecimen'}, {type: 'lifeFossil'}]}],
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'relatedLearning',
      title: 'Related learning content',
      type: 'array',
      of: [
        {
          type: 'reference',
          to: [{type: 'lifeLearningPath'}, {type: 'lifeCourse'}, {type: 'lifeLesson'}],
        },
      ],
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'models',
      title: '3D models',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'life3dModel'}]}],
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'ecosystems',
      title: 'Ecosystems',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifeEcosystem'}]}],
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'isFeatured',
      title: 'Featured',
      type: 'boolean',
      initialValue: false,
    }),
    defineField({
      name: 'containsProContent',
      title: 'Contains Pro members',
      type: 'boolean',
      description: 'True when a free exhibition container includes Pro member records that are individually gated and never publicly delivered.',
      initialValue: false,
    }),
    referencesField(false),
    editorialField(),
    seoField(),
  ],
  preview: {
    select: {title: 'title', subtitle: 'theme'},
  },
})

export const life3dModel = defineType({
  name: 'life3dModel',
  title: '3D model',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      validation: (rule) => rule.required().max(160),
    }),
    slugField('title'),
    ...accessClassificationFields(),
    defineField({
      name: 'assetId',
      title: 'Stable asset ID',
      type: 'string',
      validation: (rule) => rule.max(120),
    }),
    defineField({
      name: 'specimenOrReconstruction',
      title: 'Specimen / reconstruction classification',
      type: 'string',
      options: {
        list: [
          {title: 'Digitized specimen', value: 'digitizedSpecimen'},
          {title: 'Scientific reconstruction', value: 'scientificReconstruction'},
          {title: 'Educational reconstruction', value: 'educationalReconstruction'},
          {title: 'Excavation site scan', value: 'siteScan'},
        ],
      },
    }),
    defineField({
      name: 'species',
      title: 'Species',
      type: 'reference',
      to: [{type: 'lifeSpecies'}],
    }),
    defineField({
      name: 'fossil',
      title: 'Source fossil',
      type: 'reference',
      to: [{type: 'lifeFossil'}],
    }),
    defineField({
      name: 'specimen',
      title: 'Museum specimen',
      type: 'reference',
      to: [{type: 'lifeMuseumSpecimen'}],
    }),
    defineField({
      name: 'ecosystems',
      title: 'Represented ecosystems',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifeEcosystem'}]}],
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'exhibition',
      title: 'Canonical exhibition',
      type: 'reference',
      to: [{type: 'lifeMuseumCollection'}],
      description: 'Canonical exhibition owning the exhibition-specific R2 prefix and primary placement.',
    }),
    defineField({
      name: 'exhibitions',
      title: 'Related exhibitions (cross-links)',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifeMuseumCollection'}]}],
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'previewImage',
      title: 'Preview image asset',
      type: 'reference',
      to: [{type: 'lifeMuseumImage'}],
      description: 'Primary presentation preview image for this model/specimen.',
    }),
    defineField({
      name: 'originalFilename',
      title: 'Original filename',
      type: 'string',
      validation: (rule) => rule.max(300),
    }),
    defineField({
      name: 'processedFilename',
      title: 'Processed filename',
      type: 'string',
      validation: (rule) => rule.max(300),
    }),
    defineField({
      name: 'deliveryClassification',
      title: 'Delivery classification',
      type: 'string',
      options: {
        list: [
          {title: 'Bundled free app asset', value: 'bundledPublicFree'},
          {title: 'Public verified delivery', value: 'publicVerifiedFree'},
          {title: 'Private pending public delivery', value: 'privatePendingPublicFree'},
          {title: 'Private Pro pending authenticated delivery', value: 'privatePendingAuthenticatedPro'},
        ],
      },
    }),
    defineField({
      name: 'validationStatus',
      title: 'Validation status',
      type: 'string',
      description: 'e.g. validated_read_verified.',
      validation: (rule) => rule.max(120),
    }),
    defineField({
      name: 'processingMetadata',
      title: 'Processing metadata',
      type: 'text',
      rows: 2,
      description: 'Preserved derivative/processing notes; never secrets.',
      validation: (rule) => rule.max(800),
    }),
    defineField({
      name: 'deliveryStatus',
      title: 'Asset delivery status',
      type: 'string',
      description:
        'Private R2 objects must remain private until a verified public or authenticated delivery mechanism exists.',
      options: {
        list: [
          {title: 'Bundled free app asset', value: 'bundled_free'},
          {title: 'Public delivery verified', value: 'public_verified'},
          {title: 'Private — pending public delivery', value: 'private_pending_public_delivery'},
          {title: 'Private — pending authenticated worker', value: 'private_pending_authenticated_worker'},
        ],
      },
    }),
    defineField({
      name: 'bundledAssetPath',
      title: 'Bundled public app asset path',
      type: 'string',
      description: 'Relative Flutter asset path for small CC0 free assets only.',
      validation: (rule) => rule.max(200),
    }),
    defineField({
      name: 'format',
      title: 'Primary format',
      type: 'string',
      options: {
        list: [
          {title: 'glTF binary (.glb)', value: 'glb'},
          {title: 'glTF (.gltf)', value: 'gltf'},
          {title: 'USDZ (iOS AR)', value: 'usdz'},
          {title: 'OBJ', value: 'obj'},
          {title: 'FBX', value: 'fbx'},
          {title: 'Point cloud', value: 'pointCloud'},
        ],
        layout: 'dropdown',
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'asset',
      title: 'Asset file (legacy public file)',
      type: 'file',
      options: {accept: '.glb,.gltf,.usdz,.obj,.fbx,.ply'},
      description:
        'Public Sanity file. For private or externally stored assets use storedAsset instead.',
    }),
    defineField({
      name: 'storedAsset',
      title: 'Stored asset',
      type: 'lifeStoredAsset',
      description: 'Provider-neutral storage metadata. Never store credentials or signed URLs.',
    }),
    defineField({
      name: 'arCapability',
      title: 'AR capability',
      type: 'lifeArCapability',
    }),
    defineField({
      name: 'thumbnail',
      title: 'Thumbnail',
      type: 'lifeMedia',
    }),
    defineField({
      name: 'variants',
      title: 'Model variants',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifeModelVariant'}]}],
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'scaleMeters',
      title: 'Real-world scale (m)',
      type: 'number',
      description: 'Longest bounding-box dimension in metres.',
      validation: (rule) => rule.min(0),
    }),
    defineField({
      name: 'polyCount',
      title: 'Triangle count',
      type: 'number',
      validation: (rule) => rule.min(0).integer(),
    }),
    defineField({
      name: 'animations',
      title: 'Animation clips',
      type: 'array',
      of: [{type: 'string'}],
      validation: (rule) => rule.max(20),
    }),
    defineField({
      name: 'arEnabled',
      title: 'AR-ready (legacy flag)',
      type: 'boolean',
      initialValue: false,
    }),
    defineField({
      name: 'attribution',
      title: 'Attribution',
      type: 'text',
      rows: 2,
      validation: (rule) => rule.max(400),
    }),
    defineField({
      name: 'sourceRecord',
      title: 'Source provenance',
      type: 'lifeSourceProvenance',
    }),
    licenseField(),
    referencesField(false),
    editorialField(),
    seoField(),
  ],
  validation: (rule) =>
    rule.custom((value) =>
      validateMuseumModel(value as Parameters<typeof validateMuseumModel>[0]),
    ),
  preview: {
    select: {title: 'title', subtitle: 'format', status: 'editorial.status', media: 'thumbnail.image'},
    prepare: ({title, subtitle, status, media}) => ({
      title: title || 'Untitled model',
      subtitle: [subtitle, status].filter(Boolean).join(' · '),
      media,
    }),
  },
})

export const lifeMuseumSpecimen = defineType({
  name: 'lifeMuseumSpecimen',
  title: 'Museum specimen',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Specimen record title',
      type: 'string',
      validation: (rule) => rule.required().max(200),
    }),
    slugField('title'),
    defineField({
      name: 'specimenId',
      title: 'Stable specimen record ID',
      type: 'string',
      validation: (rule) => rule.required().max(160),
    }),
    ...accessClassificationFields(),
    defineField({
      name: 'specimenCategory',
      title: 'Specimen category',
      type: 'string',
      options: {
        list: [
          {title: 'Fossil specimen', value: 'fossil'},
          {title: 'Skeletal reconstruction', value: 'skeletalReconstruction'},
          {title: 'Trace fossil', value: 'traceFossil'},
          {title: 'Geological specimen', value: 'geologicalSpecimen'},
          {title: 'Scientific illustration', value: 'scientificIllustration'},
          {title: 'Digitized extant organism specimen', value: 'digitizedExtantSpecimen'},
          {title: 'Educational reconstruction', value: 'educationalReconstruction'},
          {title: 'Excavation site scan', value: 'excavationSiteScan'},
        ],
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'institution',
      title: 'Holding institution',
      type: 'string',
      validation: (rule) => rule.required().max(200),
    }),
    defineField({
      name: 'catalogNumber',
      title: 'Catalogue / source identifier',
      type: 'string',
      description: 'Preserve the source identifier; do not guess an institutional catalogue number.',
      validation: (rule) => rule.required().max(160),
    }),
    defineField({
      name: 'scientificName',
      title: 'Scientific identification',
      type: 'string',
      validation: (rule) => rule.max(200),
    }),
    defineField({
      name: 'taxonomicPlacement',
      title: 'Taxonomic placement',
      type: 'text',
      rows: 2,
      validation: (rule) => rule.max(600),
    }),
    defineField({
      name: 'commonNames',
      title: 'Common names',
      type: 'array',
      of: [{type: 'string'}],
      validation: (rule) => rule.unique().max(20),
    }),
    defineField({
      name: 'educationalIntroduction',
      title: 'Educational introduction',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.max(1200),
    }),
    defineField({
      name: 'scientificIdentification',
      title: 'Scientific identification notes',
      type: 'text',
      rows: 2,
      validation: (rule) => rule.max(800),
    }),
    defineField({
      name: 'geographicalContext',
      title: 'Geographic distribution / discovery locality',
      type: 'text',
      rows: 2,
      validation: (rule) => rule.max(800),
    }),
    defineField({
      name: 'primaryExhibition',
      title: 'Primary exhibition',
      type: 'reference',
      to: [{type: 'lifeMuseumCollection'}],
    }),
    defineField({
      name: 'exhibitions',
      title: 'Exhibitions (cross-links)',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifeMuseumCollection'}]}],
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'coverImage',
      title: 'Cover image asset',
      type: 'reference',
      to: [{type: 'lifeMuseumImage'}],
    }),
    defineField({
      name: 'images',
      title: 'Preview and gallery image assets',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifeMuseumImage'}]}],
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'ecosystems',
      title: 'Related ecosystems',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifeEcosystem'}]}],
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'taxa',
      title: 'Taxonomic references',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifeTaxon'}]}],
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'relatedLearning',
      title: 'Related learning content',
      type: 'array',
      of: [
        {
          type: 'reference',
          to: [{type: 'lifeLearningPath'}, {type: 'lifeCourse'}, {type: 'lifeLesson'}],
        },
      ],
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'isFeatured',
      title: 'Featured specimen',
      type: 'boolean',
      initialValue: false,
    }),
    defineField({
      name: 'addedAt',
      title: 'Recently added date',
      type: 'date',
    }),
    defineField({
      name: 'species',
      title: 'Linked species',
      type: 'reference',
      to: [{type: 'lifeSpecies'}],
    }),
    defineField({
      name: 'holdingCollection',
      title: 'Holding collection',
      type: 'reference',
      to: [{type: 'lifeFossilCollection'}],
    }),
    defineField({
      name: 'geologicalPeriod',
      title: 'Geological period',
      type: 'reference',
      to: [{type: 'lifePeriod'}],
    }),
    defineField({
      name: 'geologicalAge',
      title: 'Geological age',
      type: 'reference',
      to: [{type: 'lifeGeologicalAge'}],
    }),
    defineField({
      name: 'geologicalUnit',
      title: 'Geological unit / formation',
      type: 'reference',
      to: [{type: 'lifeGeologicalFormation'}],
    }),
    defineField({
      name: 'fossilSite',
      title: 'Related fossil site',
      type: 'reference',
      to: [{type: 'lifeFossilSite'}],
    }),
    defineField({
      name: 'geologicalAgeText',
      title: 'Geological age (source text)',
      type: 'string',
      validation: (rule) => rule.max(200),
    }),
    defineField({
      name: 'localityText',
      title: 'Locality (source text)',
      type: 'string',
      validation: (rule) => rule.max(300),
    }),
    defineField({
      name: 'formationText',
      title: 'Formation / stratigraphy (source text)',
      type: 'string',
      validation: (rule) => rule.max(300),
    }),
    defineField({
      name: 'discovery',
      title: 'Discovery information',
      type: 'text',
      rows: 2,
      validation: (rule) => rule.max(600),
    }),
    defineField({
      name: 'dimensions',
      title: 'Physical dimensions',
      type: 'text',
      description: 'Leave unknown when source does not provide measurements.',
      validation: (rule) => rule.max(500),
    }),
    defineField({
      name: 'preservationCondition',
      title: 'Preservation condition',
      type: 'text',
      rows: 2,
      validation: (rule) => rule.max(500),
    }),
    defineField({
      name: 'digitizationMethod',
      title: 'Digitization method',
      type: 'string',
      description: 'e.g. structured-light scan, photogrammetry, CT; unknown if not supplied.',
      validation: (rule) => rule.max(300),
    }),
    defineField({
      name: 'modelCreator',
      title: 'Model creator / digitization unit',
      type: 'string',
      validation: (rule) => rule.max(200),
    }),
    defineField({
      name: 'modelSource',
      title: 'Model source and license',
      type: 'text',
      rows: 2,
      validation: (rule) => rule.max(500),
    }),
    licenseField(),
    defineField({
      name: 'attribution',
      title: 'Attribution',
      type: 'text',
      rows: 2,
      validation: (rule) => rule.max(500),
    }),
    defineField({
      name: 'summary',
      title: 'Summary',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.required().max(800),
    }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.max(1600),
    }),
    defineField({
      name: 'models',
      title: '3D models',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'life3dModel'}]}],
      validation: (rule) => rule.unique(),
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
    rule.custom((value) => {
      const specimen = value as {
        specimenCategory?: string
        catalogNumber?: string
        references?: unknown[]
      } | null
      if (!specimen?.specimenCategory) return 'A museum specimen requires a specimen category.'
      if (!specimen.catalogNumber?.trim()) return 'A museum specimen requires a source/catalogue identifier.'
      if (!specimen.references?.length) return 'A museum specimen requires at least one scientific reference.'
      return true
    }),
  preview: {
    select: {title: 'title', subtitle: 'specimenCategory', status: 'editorial.status'},
    prepare: ({title, subtitle, status}) => ({
      title: title || 'Unnamed specimen',
      subtitle: [subtitle, status].filter(Boolean).join(' · '),
    }),
  },
})

export const lifeMuseumImage = defineType({
  name: 'lifeMuseumImage',
  title: 'Museum image asset',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Title / alt text',
      type: 'string',
      validation: (rule) => rule.required().max(240),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'imageId',
      title: 'Stable image ID',
      type: 'string',
      validation: (rule) => rule.required().max(200),
    }),
    defineField({
      name: 'specimen',
      title: 'Specimen',
      type: 'reference',
      to: [{type: 'lifeMuseumSpecimen'}, {type: 'lifeFossil'}],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'exhibition',
      title: 'Canonical exhibition',
      type: 'reference',
      to: [{type: 'lifeMuseumCollection'}],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'role',
      title: 'Image role',
      type: 'string',
      options: {
        list: [
          {title: 'Thumbnail', value: 'thumbnail'},
          {title: 'Preview / card', value: 'preview'},
          {title: 'Detail', value: 'detail'},
          {title: 'Hero', value: 'hero'},
          {title: 'Gallery', value: 'gallery'},
        ],
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'imageSourceKind',
      title: 'Image source classification',
      type: 'string',
      options: {
        list: [
          {title: 'Institutional specimen photograph', value: 'smithsonian_institutional_photograph'},
          {title: '3D model preview render fallback (labeled)', value: 'glb_model_render_fallback'},
          {title: 'Neutral placeholder fallback', value: 'neutral_placeholder_fallback'},
        ],
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'bucket',
      title: 'R2 bucket',
      type: 'string',
      validation: (rule) => rule.required().max(120),
    }),
    defineField({
      name: 'objectKey',
      title: 'R2 object key',
      type: 'string',
      validation: (rule) => rule.required().max(400),
    }),
    defineField({
      name: 'format',
      title: 'Format',
      type: 'string',
      options: {
        list: [
          {title: 'WebP', value: 'webp'},
          {title: 'JPEG', value: 'jpeg'},
          {title: 'PNG', value: 'png'},
        ],
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'width',
      title: 'Width (px)',
      type: 'number',
      validation: (rule) => rule.required().min(1).integer(),
    }),
    defineField({
      name: 'height',
      title: 'Height (px)',
      type: 'number',
      validation: (rule) => rule.required().min(1).integer(),
    }),
    defineField({
      name: 'sizeBytes',
      title: 'File size (bytes)',
      type: 'number',
      validation: (rule) => rule.required().min(1).integer(),
    }),
    defineField({
      name: 'sha256',
      title: 'SHA-256',
      type: 'string',
      validation: (rule) => rule.required().regex(/^[a-f0-9]{64}$/, {name: 'SHA-256'}),
    }),
    defineField({
      name: 'sourceUrl',
      title: 'Original source URL',
      type: 'url',
      validation: (rule) => rule.required().uri({scheme: ['https']}),
    }),
    defineField({
      name: 'sourceOrganization',
      title: 'Source institution / creator',
      type: 'string',
      validation: (rule) => rule.required().max(240),
    }),
    defineField({
      name: 'sourceRecordId',
      title: 'Source record ID',
      type: 'string',
      validation: (rule) => rule.max(200),
    }),
    defineField({
      name: 'bundledAssetPath',
      title: 'Bundled app asset path',
      type: 'string',
      description: 'Relative Flutter asset path used for offline-verified preview delivery.',
      validation: (rule) => rule.max(300),
    }),
    defineField({
      name: 'isPublicPreview',
      title: 'Public preview image',
      type: 'boolean',
      initialValue: true,
      description: 'Preview images are public catalog/presentation derivatives; Pro 3D model files remain private.',
    }),
    defineField({
      name: 'attribution',
      title: 'Attribution',
      type: 'text',
      rows: 2,
      validation: (rule) => rule.required().max(600),
    }),
    licenseField(),
    defineField({
      name: 'sourceRecord',
      title: 'Source provenance',
      type: 'lifeSourceProvenance',
    }),
    referencesField(),
    editorialField(),
  ],
  validation: (rule) =>
    rule.custom((value) =>
      validateMuseumImage(value as Parameters<typeof validateMuseumImage>[0]),
    ),
  preview: {
    select: {title: 'title', subtitle: 'role'},
  },
})

export const lifeModelVariant = defineType({
  name: 'lifeModelVariant',
  title: '3D model variant',
  type: 'document',
  fields: [
    defineField({
      name: 'model',
      title: 'Parent model',
      type: 'reference',
      to: [{type: 'life3dModel'}],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'name',
      title: 'Variant name',
      type: 'string',
      validation: (rule) => rule.required().max(120),
    }),
    ...accessClassificationFields(),
    defineField({
      name: 'quality',
      title: 'Quality tier',
      type: 'string',
      options: {
        list: [
          {title: 'Low (mobile fallback)', value: 'low'},
          {title: 'Medium (default)', value: 'medium'},
          {title: 'High (streaming)', value: 'high'},
        ],
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'format',
      title: 'Format',
      type: 'string',
      options: {
        list: [
          {title: 'glTF binary (.glb)', value: 'glb'},
          {title: 'glTF (.gltf)', value: 'gltf'},
          {title: 'USDZ (iOS AR)', value: 'usdz'},
          {title: 'OBJ', value: 'obj'},
          {title: 'FBX', value: 'fbx'},
          {title: 'Point cloud', value: 'pointCloud'},
        ],
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'asset',
      title: 'Variant asset (legacy public file)',
      type: 'file',
      options: {accept: '.glb,.gltf,.usdz,.obj,.fbx,.ply'},
    }),
    defineField({
      name: 'storedAsset',
      title: 'Stored asset',
      type: 'lifeStoredAsset',
    }),
    defineField({
      name: 'arCapability',
      title: 'AR capability',
      type: 'lifeArCapability',
    }),
    defineField({
      name: 'compression',
      title: 'Compression & LOD',
      type: 'lifeAssetCompression',
    }),
    defineField({
      name: 'sizeBytes',
      title: 'File size (bytes)',
      type: 'number',
      validation: (rule) => rule.min(1).integer(),
    }),
    defineField({
      name: 'platform',
      title: 'Target platform',
      type: 'string',
      options: {
        list: [
          {title: 'All platforms', value: 'all'},
          {title: 'Android', value: 'android'},
          {title: 'iOS', value: 'ios'},
        ],
      },
      initialValue: 'all',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'arEnabled',
      title: 'AR-ready (legacy flag)',
      type: 'boolean',
      initialValue: false,
    }),
    defineField({
      name: 'attribution',
      title: 'Attribution',
      type: 'text',
      rows: 2,
      validation: (rule) => rule.max(400),
    }),
    defineField({
      name: 'notes',
      title: 'Notes',
      type: 'text',
      rows: 2,
      validation: (rule) => rule.max(400),
    }),
    licenseField(),
    editorialField(),
  ],
  validation: (rule) =>
    rule.custom((value) => {
      const variant = value as {asset?: unknown; storedAsset?: unknown}
      if (!variant?.asset && !variant?.storedAsset) {
        return 'A variant requires either a public asset file or stored asset metadata.'
      }
      return true
    }),
  preview: {
    select: {
      title: 'name',
      subtitle: 'quality',
      status: 'editorial.status',
      model: 'model.title',
    },
    prepare: ({title, subtitle, status, model}) => ({
      title: title || 'Untitled variant',
      subtitle: [model, subtitle, status].filter(Boolean).join(' · '),
    }),
  },
})
