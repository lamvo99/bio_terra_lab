import {
  lifeArCapability,
  lifeAssetCompression,
  lifeClassificationRank,
  lifeEditorial,
  lifeExternalIdentifiers,
  lifeLicense,
  lifeLink,
  lifeMedia,
  lifeSeo,
  lifeSourceProvenance,
  lifeStoredAsset,
} from './objects/assets'
import {lifeCompletionCriteria, lifeQuizOption, lifeQuizQuestionRef} from './objects/learning'
import {lifeTrophicLink, lifeTrophicNode} from './objects/ecology'
import {lifeGeologicalBoundary} from './objects/geology'
import {
  lifeClassificationAssertion,
  lifeDistribution,
  lifeIdentifierRecord,
  lifeSynonym,
} from './objects/taxonomy'
import {lifeMeasurement, lifeTemporalRange} from './objects/temporal'

import {
  lifeEon,
  lifeEpoch,
  lifeEra,
  lifeGeologicalAge,
  lifeGeologicalEvent,
  lifePeriod,
} from './documents/geology'
import {lifeClade, lifeEvolutionaryEvent, lifeSpecies, lifeTaxon} from './documents/taxonomy'
import {lifeEcosystem, lifeFoodWeb, lifeHabitat} from './documents/ecosystems'
import {
  lifeDiscovery,
  lifeFossil,
  lifeFossilCollection,
  lifeFossilOccurrence,
  lifeFossilSite,
  lifeGeologicalFormation,
} from './documents/fossils'
import {lifeReference} from './documents/references'
import {lifeSource} from './documents/sources'
import {
  lifeCourse,
  lifeFlashcard,
  lifeLearningPath,
  lifeLesson,
  lifeQuiz,
  lifeQuizQuestion,
} from './documents/learning'
import {lifeChallenge, lifeDailyDiscovery} from './documents/engagement'
import {
  life3dModel,
  lifeModelVariant,
  lifeMuseumCollection,
  lifeMuseumImage,
  lifeMuseumSpecimen,
} from './documents/museum'
import {lifeAppConfig, lifeContentPack} from './documents/system'

/** Object and annotation types (not directly creatable as documents). */
export const objectTypes = [
  lifeLink,
  lifeLicense,
  lifeMedia,
  lifeSourceProvenance,
  lifeExternalIdentifiers,
  lifeEditorial,
  lifeSeo,
  lifeClassificationRank,
  lifeTemporalRange,
  lifeMeasurement,
  lifeQuizOption,
  lifeQuizQuestionRef,
  lifeCompletionCriteria,
  lifeTrophicNode,
  lifeTrophicLink,
  lifeGeologicalBoundary,
  lifeSynonym,
  lifeClassificationAssertion,
  lifeDistribution,
  lifeIdentifierRecord,
  lifeStoredAsset,
  lifeArCapability,
  lifeAssetCompression,
]

/** Publishable document types, ordered by museum domain. */
export const documentTypes = [
  // Deep time
  lifeEon,
  lifeEra,
  lifePeriod,
  lifeEpoch,
  lifeGeologicalAge,
  lifeGeologicalEvent,
  // Life & lineages
  lifeTaxon,
  lifeClade,
  lifeSpecies,
  lifeEvolutionaryEvent,
  // Ecosystems
  lifeEcosystem,
  lifeHabitat,
  lifeFoodWeb,
  // Fossils, stratigraphy & discoveries
  lifeGeologicalFormation,
  lifeFossilSite,
  lifeFossilCollection,
  lifeFossil,
  lifeFossilOccurrence,
  lifeDiscovery,
  // Sources
  lifeReference,
  lifeSource,
  // Learning
  lifeLearningPath,
  lifeCourse,
  lifeLesson,
  lifeQuiz,
  lifeQuizQuestion,
  lifeFlashcard,
  // Engagement
  lifeChallenge,
  lifeDailyDiscovery,
  // Museum
  lifeMuseumCollection,
  lifeMuseumSpecimen,
  lifeMuseumImage,
  life3dModel,
  lifeModelVariant,
  // System
  lifeContentPack,
  lifeAppConfig,
]

export const schemaTypes = [...objectTypes, ...documentTypes]
