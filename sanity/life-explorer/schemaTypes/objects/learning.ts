import {defineField, defineType} from 'sanity'

/** A single answer option in a quiz question. */
export const lifeQuizOption = defineType({
  name: 'lifeQuizOption',
  title: 'Quiz option',
  type: 'object',
  fields: [
    defineField({
      name: 'key',
      title: 'Option key',
      type: 'string',
      description: 'Stable key used by the app, e.g. "a", "b", "c".',
      validation: (rule) =>
        rule.required().regex(/^[a-z0-9_-]{1,8}$/, {
          name: 'lowercase key',
          invert: false,
        }),
    }),
    defineField({
      name: 'text',
      title: 'Text',
      type: 'string',
      validation: (rule) => rule.required().max(300),
    }),
    defineField({
      name: 'isCorrect',
      title: 'Correct answer',
      type: 'boolean',
      initialValue: false,
    }),
    defineField({
      name: 'feedback',
      title: 'Feedback',
      type: 'text',
      rows: 2,
      validation: (rule) => rule.max(400),
    }),
  ],
  preview: {
    select: {title: 'text', subtitle: 'key', correct: 'isCorrect'},
    prepare: ({title, subtitle, correct}) => ({
      title: title || 'Untitled option',
      subtitle: `${subtitle ?? '?'}${correct ? ' · correct' : ''}`,
    }),
  },
})

/**
 * Explicit quiz membership. Array position is not a contract; the app orders
 * by `order` and then by question ID.
 */
export const lifeQuizQuestionRef = defineType({
  name: 'lifeQuizQuestionRef',
  title: 'Quiz question reference',
  type: 'object',
  fields: [
    defineField({
      name: 'question',
      title: 'Question',
      type: 'reference',
      to: [{type: 'lifeQuizQuestion'}],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'order',
      title: 'Order',
      type: 'number',
      description: 'Stable ordering within the quiz, starting at 1.',
      validation: (rule) => rule.required().min(1).integer(),
    }),
    defineField({
      name: 'points',
      title: 'Points',
      type: 'number',
      initialValue: 1,
      validation: (rule) => rule.required().min(0),
    }),
    defineField({
      name: 'isRequired',
      title: 'Required for completion',
      type: 'boolean',
      initialValue: true,
    }),
  ],
  validation: (rule) =>
    rule.custom((value) => {
      const item = value as {question?: {_ref?: string}; order?: number}
      if (!item?.question?._ref) return 'A quiz question reference requires a question.'
      if (!item.order) return 'A quiz question reference requires an order.'
      return true
    }),
  preview: {
    select: {title: 'question.question', subtitle: 'order', points: 'points'},
    prepare: ({title, subtitle, points}) => ({
      title: title || 'Unresolved question',
      subtitle: [subtitle != null ? `#${subtitle}` : null, points != null ? `${points} pt` : null]
        .filter(Boolean)
        .join(' · '),
    }),
  },
})

/** Machine-readable challenge completion criteria. */
export const lifeCompletionCriteria = defineType({
  name: 'lifeCompletionCriteria',
  title: 'Completion criteria',
  type: 'object',
  fields: [
    defineField({
      name: 'metric',
      title: 'Metric',
      type: 'string',
      options: {
        list: [
          {title: 'Lessons completed', value: 'lessonsCompleted'},
          {title: 'Quiz score', value: 'quizScore'},
          {title: 'Flashcards reviewed', value: 'flashcardsReviewed'},
          {title: 'Species explored', value: 'speciesExplored'},
          {title: 'Consecutive days', value: 'streak'},
          {title: 'Museum exhibits visited', value: 'exhibitsVisited'},
        ],
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'target',
      title: 'Target value',
      type: 'number',
      validation: (rule) => rule.required().min(1),
    }),
    defineField({
      name: 'period',
      title: 'Measurement period',
      type: 'string',
      options: {
        list: [
          {title: 'Single session', value: 'session'},
          {title: 'Daily', value: 'daily'},
          {title: 'Weekly', value: 'weekly'},
          {title: 'Lifetime', value: 'lifetime'},
        ],
      },
      initialValue: 'daily',
      validation: (rule) => rule.required(),
    }),
  ],
})
