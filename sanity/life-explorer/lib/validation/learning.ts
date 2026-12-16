import type {ValidationResult} from './types'

export interface QuizOptionValue {
  key?: string | null
  text?: string | null
  isCorrect?: boolean | null
  feedback?: string | null
}

export interface ReferenceLike {
  _ref?: string | null
}

export interface LearningLinkFields {
  periods?: ReferenceLike[] | null
  geologicalAges?: ReferenceLike[] | null
  species?: ReferenceLike[] | null
  taxa?: ReferenceLike[] | null
  fossils?: ReferenceLike[] | null
  fossilOccurrences?: ReferenceLike[] | null
  fossilSites?: ReferenceLike[] | null
  references?: ReferenceLike[] | null
}

export interface QuizQuestionRefValue {
  question?: ReferenceLike | null
  order?: number | null
  points?: number | null
  isRequired?: boolean | null
}

const QUESTION_TYPES = ['single', 'multiple', 'trueFalse'] as const
const ANCHOR_KEYS = [
  'periods',
  'geologicalAges',
  'species',
  'taxa',
  'fossils',
  'fossilOccurrences',
  'fossilSites',
  'geologicalEvents',
] as const

function refCount(value: unknown): number {
  if (!Array.isArray(value)) return 0
  return value.filter((entry) => {
    if (!entry || typeof entry !== 'object') return false
    const ref = (entry as ReferenceLike)._ref
    return typeof ref === 'string' && ref.trim().length > 0
  }).length
}

/**
 * Validate quiz answer structure without over-constraining future types.
 * True/false must have exactly two options keyed true/false; single has one
 * correct option; multiple has at least one.
 */
export function validateQuizOptions(
  questionType: string | null | undefined,
  options: QuizOptionValue[] | null | undefined,
): ValidationResult {
  if (!questionType) return 'Question type is required.'
  if (!(QUESTION_TYPES as readonly string[]).includes(questionType)) {
    return 'Unsupported question type.'
  }
  if (!options || options.length < 2) {
    return 'A quiz question requires at least two options.'
  }
  if (options.length > 8) return 'A quiz question supports at most eight options.'

  const keys = options.map((option) => option.key ?? '')
  if (keys.some((key) => !key)) return 'Every option requires a stable key.'
  if (new Set(keys).size !== keys.length) return 'Option keys must be unique.'

  const correct = options.filter((option) => option.isCorrect)
  if (questionType === 'trueFalse') {
    if (
      options.length !== 2 ||
      [...keys].sort().join(',') !== 'false,true'
    ) {
      return 'True/false questions require exactly two options keyed "true" and "false".'
    }
    if (correct.length !== 1) {
      return 'True/false questions need exactly one correct option.'
    }
  } else if (questionType === 'single') {
    if (correct.length !== 1) {
      return 'Single-answer questions need exactly one correct option.'
    }
  } else if (questionType === 'multiple' && correct.length < 1) {
    return 'Multiple-answer questions need at least one correct option.'
  }
  return true
}

/** Every factual learning item needs at least one traceable reference. */
export function validateLearningReferences(references: ReferenceLike[] | null | undefined): ValidationResult {
  if (refCount(references) === 0) {
    return 'Every learning item requires at least one traceable scientific reference.'
  }
  const ids = (references ?? [])
    .map((entry) => entry?._ref)
    .filter((ref): ref is string => typeof ref === 'string' && ref.trim().length > 0)
  if (new Set(ids).size !== ids.length) return 'References must be unique.'
  return true
}

/** Lesson-level requirement: periods/ages, species, taxa and fossil records. */
export function validateLessonLinks(fields: LearningLinkFields): ValidationResult {
  const references = validateLearningReferences(fields.references)
  if (references !== true) return references
  if (refCount(fields.periods) === 0 && refCount(fields.geologicalAges) === 0) {
    return 'A lesson must link to at least one geological period or geological age.'
  }
  if (refCount(fields.species) === 0) {
    return 'A lesson must link to at least one species.'
  }
  if (refCount(fields.taxa) === 0) {
    return 'A lesson must link to at least one higher taxon.'
  }
  if (
    refCount(fields.fossils) === 0 &&
    refCount(fields.fossilOccurrences) === 0 &&
    refCount(fields.fossilSites) === 0
  ) {
    return 'A lesson must link to at least one fossil specimen, occurrence or site.'
  }
  return true
}

/** Quiz questions or flashcards must anchor at least one factual concept. */
export function validateQuestionOrCardAnchors(
  fields: LearningLinkFields & {geologicalEvents?: ReferenceLike[] | null},
): ValidationResult {
  const references = validateLearningReferences(fields.references)
  if (references !== true) return references
  const count = ANCHOR_KEYS.reduce((sum, key) => sum + refCount(fields[key]), 0)
  if (count === 0) {
    return 'This learning item must link to at least one species, taxon, geological period/age, event or fossil record.'
  }
  return true
}

/** Ordered quiz membership: at least one unique question with unique positive order. */
export function validateQuizQuestionRefs(
  questionRefs: QuizQuestionRefValue[] | null | undefined,
  legacyQuestions: ReferenceLike[] | null | undefined,
): ValidationResult {
  const refs = questionRefs ?? []
  const legacy = legacyQuestions ?? []
  if (refs.length === 0 && legacy.length === 0) {
    return 'A quiz requires at least one question reference.'
  }
  const ids: string[] = []
  for (const [index, entry] of refs.entries()) {
    const id = entry?.question?._ref
    if (!id) return `Question reference ${index + 1} requires a question.`
    ids.push(id)
    const order = entry.order
    if (typeof order !== 'number' || !Number.isInteger(order) || order < 1) {
      return `Question reference ${index + 1} requires a positive integer order.`
    }
    if (entry.points != null && (typeof entry.points !== 'number' || entry.points < 0)) {
      return `Question reference ${index + 1} points must be zero or positive.`
    }
    if (entry.isRequired != null && typeof entry.isRequired !== 'boolean') {
      return `Question reference ${index + 1} isRequired must be a boolean.`
    }
  }
  if (new Set(ids).size !== ids.length) return 'A quiz cannot reference the same question twice.'
  const orders = refs.map((entry) => entry.order).filter((order): order is number => order != null)
  if (new Set(orders).size !== orders.length) return 'Question order values must be unique.'
  if (new Set(legacy.map((entry) => entry?._ref).filter(Boolean)).size !== legacy.length) {
    return 'Legacy quiz question references must be unique.'
  }
  return true
}

/** Flashcards must link to the lessons that teach their facts and at least one anchor. */
export function validateFlashcardLinks(
  fields: LearningLinkFields & {
    lessons?: ReferenceLike[] | null
    geologicalEvents?: ReferenceLike[] | null
  },
): ValidationResult {
  if (refCount(fields.lessons) === 0) {
    return 'A flashcard must link to at least one lesson.'
  }
  return validateQuestionOrCardAnchors(fields)
}
