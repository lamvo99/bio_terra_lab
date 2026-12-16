export interface StudioDocumentLink {
  type: string
  title: string
}

export interface StudioDocumentGroup {
  id: string
  title: string
  types: StudioDocumentLink[]
}

/** Document types represented by fixed singleton entries rather than lists. */
export const STUDIO_SINGLETONS: StudioDocumentLink[] = [
  {type: 'lifeAppConfig', title: 'App configuration'},
]

/** Curated editorial navigation grouped by scientific domain. */
export const STUDIO_DOCUMENT_GROUPS: StudioDocumentGroup[] = [
  {
    id: 'geological-time',
    title: 'Geological Time',
    types: [
      {type: 'lifeEon', title: 'Eons'},
      {type: 'lifeEra', title: 'Eras'},
      {type: 'lifePeriod', title: 'Periods'},
      {type: 'lifeEpoch', title: 'Epochs'},
      {type: 'lifeGeologicalAge', title: 'Ages (stages)'},
      {type: 'lifeGeologicalEvent', title: 'Geological events'},
    ],
  },
  {
    id: 'taxonomy-species',
    title: 'Taxonomy & Species',
    types: [
      {type: 'lifeTaxon', title: 'Taxa'},
      {type: 'lifeSpecies', title: 'Species / infraspecific taxa'},
      {type: 'lifeClade', title: 'Clades'},
      {type: 'lifeEvolutionaryEvent', title: 'Evolutionary events'},
    ],
  },
  {
    id: 'fossils-paleontology',
    title: 'Fossils & Paleontology',
    types: [
      {type: 'lifeGeologicalFormation', title: 'Geological formations'},
      {type: 'lifeFossilSite', title: 'Fossil sites'},
      {type: 'lifeFossilCollection', title: 'Collections & repositories'},
      {type: 'lifeFossil', title: 'Fossil specimens'},
      {type: 'lifeFossilOccurrence', title: 'Fossil occurrences'},
      {type: 'lifeDiscovery', title: 'Discoveries'},
    ],
  },
  {
    id: 'ecosystems-habitats',
    title: 'Ecosystems & Habitats',
    types: [
      {type: 'lifeEcosystem', title: 'Ecosystems'},
      {type: 'lifeHabitat', title: 'Habitats'},
      {type: 'lifeFoodWeb', title: 'Food webs'},
    ],
  },
  {
    id: 'learning',
    title: 'Learning',
    types: [
      {type: 'lifeLearningPath', title: 'Learning paths'},
      {type: 'lifeCourse', title: 'Courses'},
      {type: 'lifeLesson', title: 'Lessons'},
      {type: 'lifeQuiz', title: 'Quizzes'},
      {type: 'lifeQuizQuestion', title: 'Quiz questions'},
      {type: 'lifeFlashcard', title: 'Flashcards'},
    ],
  },
  {
    id: 'engagement',
    title: 'Engagement',
    types: [
      {type: 'lifeChallenge', title: 'Challenges'},
      {type: 'lifeDailyDiscovery', title: 'Daily discoveries'},
    ],
  },
  {
    id: 'museum-assets',
    title: 'Museum & 3D Assets',
    types: [
      {type: 'lifeMuseumCollection', title: 'Museum exhibitions & collections'},
      {type: 'lifeMuseumSpecimen', title: 'Museum specimens'},
      {type: 'lifeMuseumImage', title: 'Museum image assets'},
      {type: 'life3dModel', title: '3D models'},
      {type: 'lifeModelVariant', title: 'Model variants'},
    ],
  },
  {
    id: 'sources-provenance',
    title: 'Sources & Provenance',
    types: [
      {type: 'lifeSource', title: 'Source registry'},
      {type: 'lifeReference', title: 'Scientific references'},
    ],
  },
  {
    id: 'system-configuration',
    title: 'System & Configuration',
    types: [{type: 'lifeContentPack', title: 'Content packs'}],
  },
]

export const STUDIO_GROUPED_TYPES = STUDIO_DOCUMENT_GROUPS.flatMap((group) =>
  group.types.map((entry) => entry.type),
)

export const STUDIO_PUBLISHABLE_TYPES = [...STUDIO_GROUPED_TYPES]
