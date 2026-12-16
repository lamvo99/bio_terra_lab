import {defineField, defineType} from 'sanity'

import {
  validateFlashcardLinks,
  validateLessonLinks,
  validateQuestionOrCardAnchors,
  validateQuizOptions,
  validateQuizQuestionRefs,
  type LearningLinkFields,
} from '../../lib/validation/learning'
import {
  accessClassificationFields,
  editorialField,
  referencesField,
  richTextField,
  seoField,
  slugField,
} from '../helpers/fields'

export const lifeLearningPath = defineType({
  name: 'lifeLearningPath',
  title: 'Learning path',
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
      name: 'summary',
      title: 'Summary',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.required().max(600),
    }),
    richTextField('description', 'Description'),
    defineField({
      name: 'level',
      title: 'Level',
      type: 'string',
      options: {
        list: [
          {title: 'Beginner', value: 'beginner'},
          {title: 'Intermediate', value: 'intermediate'},
          {title: 'Advanced', value: 'advanced'},
        ],
      },
      initialValue: 'beginner',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'audience',
      title: 'Audience',
      type: 'array',
      of: [{type: 'string'}],
      options: {
        list: [
          {title: 'General visitors', value: 'general'},
          {title: 'Students', value: 'students'},
          {title: 'Educators', value: 'educators'},
          {title: 'Specialists', value: 'specialists'},
          {title: 'Families', value: 'families'},
        ],
      },
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'estimatedMinutes',
      title: 'Estimated minutes',
      type: 'number',
      validation: (rule) => rule.min(1).integer(),
    }),
    defineField({
      name: 'heroImage',
      title: 'Hero image',
      type: 'lifeMedia',
    }),
    defineField({
      name: 'learningObjectives',
      title: 'Learning objectives',
      type: 'array',
      of: [{type: 'string'}],
      validation: (rule) => rule.min(1).max(12),
    }),
    defineField({
      name: 'courses',
      title: 'Courses',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifeCourse'}]}],
      description: 'Ordered from introductory to advanced.',
      validation: (rule) => rule.unique().min(1),
    }),
    defineField({
      name: 'prerequisites',
      title: 'Prerequisite paths',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifeLearningPath'}]}],
      validation: (rule) =>
        rule.unique().custom((value, context) => {
          const paths = value as Array<{_ref?: string}> | undefined
          if (paths?.some((path) => path._ref === context.document?._id)) {
            return 'A learning path cannot require itself.'
          }
          return true
        }),
    }),
    defineField({
      name: 'isFeatured',
      title: 'Featured on home',
      type: 'boolean',
      initialValue: false,
    }),
    referencesField(true),
    editorialField(),
    seoField(),
  ],
  preview: {
    select: {title: 'title', subtitle: 'level'},
  },
})

export const lifeCourse = defineType({
  name: 'lifeCourse',
  title: 'Course',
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
      name: 'summary',
      title: 'Summary',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.required().max(600),
    }),
    richTextField('description', 'Description'),
    defineField({
      name: 'level',
      title: 'Level',
      type: 'string',
      options: {
        list: [
          {title: 'Beginner', value: 'beginner'},
          {title: 'Intermediate', value: 'intermediate'},
          {title: 'Advanced', value: 'advanced'},
        ],
      },
      initialValue: 'beginner',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'estimatedMinutes',
      title: 'Estimated minutes',
      type: 'number',
      validation: (rule) => rule.min(1).integer(),
    }),
    defineField({
      name: 'learningObjectives',
      title: 'Learning objectives',
      type: 'array',
      of: [{type: 'string'}],
      validation: (rule) => rule.min(1).max(12),
    }),
    defineField({
      name: 'heroImage',
      title: 'Hero image',
      type: 'lifeMedia',
    }),
    defineField({
      name: 'lessons',
      title: 'Lessons',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifeLesson'}]}],
      validation: (rule) => rule.unique().min(1),
    }),
    referencesField(true),
    editorialField(),
    seoField(),
  ],
  preview: {
    select: {title: 'title', subtitle: 'level'},
  },
})

export const lifeLesson = defineType({
  name: 'lifeLesson',
  title: 'Lesson',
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
      name: 'summary',
      title: 'Summary',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.required().max(600),
    }),
    defineField({
      name: 'objectives',
      title: 'Lesson objectives',
      type: 'array',
      of: [{type: 'string'}],
      validation: (rule) => rule.max(10),
    }),
    richTextField('content', 'Lesson content', {required: true}),
    defineField({
      name: 'estimatedMinutes',
      title: 'Estimated minutes',
      type: 'number',
      validation: (rule) => rule.min(1).max(240).integer(),
    }),
    defineField({
      name: 'media',
      title: 'Media',
      type: 'array',
      of: [{type: 'lifeMedia'}],
      validation: (rule) => rule.max(12),
    }),
    defineField({
      name: 'quizzes',
      title: 'Quizzes',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifeQuiz'}]}],
      validation: (rule) => rule.unique().min(1),
    }),
    defineField({
      name: 'species',
      title: 'Featured species',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifeSpecies'}]}],
      validation: (rule) =>
        rule
          .unique()
          .custom((_, context) =>
            validateLessonLinks((context.document ?? {}) as LearningLinkFields),
          ),
    }),
    defineField({
      name: 'periods',
      title: 'Related geological periods',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifePeriod'}]}],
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
      name: 'fossils',
      title: 'Related fossil specimens',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifeFossil'}]}],
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'fossilOccurrences',
      title: 'Related fossil occurrences',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifeFossilOccurrence'}]}],
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'fossilSites',
      title: 'Related fossil sites',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifeFossilSite'}]}],
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'geologicalAges',
      title: 'Related geological ages',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifeGeologicalAge'}]}],
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'geologicalEvents',
      title: 'Related geological events',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifeGeologicalEvent'}]}],
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'taxa',
      title: 'Related higher taxa',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifeTaxon'}]}],
      validation: (rule) => rule.unique(),
    }),
    referencesField(true),
    editorialField(),
    seoField(),
  ],
  preview: {
    select: {title: 'title', subtitle: 'estimatedMinutes'},
    prepare: ({title, subtitle}) => ({
      title: title || 'Untitled lesson',
      subtitle: subtitle != null ? `${subtitle} min` : undefined,
    }),
  },
})

export const lifeQuiz = defineType({
  name: 'lifeQuiz',
  title: 'Quiz',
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
      name: 'description',
      title: 'Description',
      type: 'text',
      rows: 2,
      validation: (rule) => rule.max(400),
    }),
    defineField({
      name: 'passingScore',
      title: 'Passing score (%)',
      type: 'number',
      initialValue: 70,
      validation: (rule) => rule.required().min(1).max(100).integer(),
    }),
    defineField({
      name: 'questionRefs',
      title: 'Questions (ordered)',
      type: 'array',
      of: [{type: 'lifeQuizQuestionRef'}],
      description: 'Explicit order, points and required flag. Use this instead of the legacy array.',
      validation: (rule) =>
        rule.custom((value, context) =>
          validateQuizQuestionRefs(
            value as Parameters<typeof validateQuizQuestionRefs>[0],
            (context.document as {questions?: Parameters<typeof validateQuizQuestionRefs>[1]} | undefined)
              ?.questions,
          ),
        ),
    }),
    defineField({
      name: 'questions',
      title: 'Questions (legacy references)',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifeQuizQuestion'}]}],
      description: 'Deprecated: migrate to questionRefs for explicit scoring and ordering.',
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'randomizeQuestions',
      title: 'Randomize question order',
      type: 'boolean',
      initialValue: true,
    }),
    defineField({
      name: 'randomizeOptions',
      title: 'Randomize option order',
      type: 'boolean',
      initialValue: true,
    }),
    referencesField(true),
    editorialField(),
  ],
  preview: {
    select: {title: 'title', subtitle: 'passingScore'},
    prepare: ({title, subtitle}) => ({
      title: title || 'Untitled quiz',
      subtitle: subtitle != null ? `Pass ${subtitle}%` : undefined,
    }),
  },
})

export const lifeQuizQuestion = defineType({
  name: 'lifeQuizQuestion',
  title: 'Quiz question',
  type: 'document',
  fields: [
    ...accessClassificationFields(),
    defineField({
      name: 'question',
      title: 'Question',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.required().max(600),
    }),
    defineField({
      name: 'questionType',
      title: 'Question type',
      type: 'string',
      options: {
        list: [
          {title: 'Single answer', value: 'single'},
          {title: 'Multiple answers', value: 'multiple'},
          {title: 'True / false', value: 'trueFalse'},
        ],
      },
      initialValue: 'single',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'options',
      title: 'Options',
      type: 'array',
      of: [{type: 'lifeQuizOption'}],
      validation: (rule) =>
        rule
          .required()
          .custom((value, context) => {
            const parent = context.parent as {questionType?: string} | undefined
            return validateQuizOptions(
              parent?.questionType,
              value as Parameters<typeof validateQuizOptions>[1],
            )
          }),
    }),
    defineField({
      name: 'explanation',
      title: 'Answer explanation',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.required().max(800),
    }),
    defineField({
      name: 'difficulty',
      title: 'Difficulty',
      type: 'string',
      options: {
        list: [
          {title: 'Easy', value: 'easy'},
          {title: 'Medium', value: 'medium'},
          {title: 'Hard', value: 'hard'},
        ],
      },
      initialValue: 'medium',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'species',
      title: 'Related species',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifeSpecies'}]}],
      validation: (rule) =>
        rule
          .unique()
          .custom((_, context) =>
            validateQuestionOrCardAnchors((context.document ?? {}) as LearningLinkFields),
          ),
    }),
    defineField({
      name: 'periods',
      title: 'Related geological periods',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifePeriod'}]}],
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'geologicalAges',
      title: 'Related geological ages',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifeGeologicalAge'}]}],
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'taxa',
      title: 'Related higher taxa',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifeTaxon'}]}],
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'fossils',
      title: 'Related fossil specimens',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifeFossil'}]}],
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'fossilOccurrences',
      title: 'Related fossil occurrences',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifeFossilOccurrence'}]}],
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'fossilSites',
      title: 'Related fossil sites',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifeFossilSite'}]}],
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'geologicalEvents',
      title: 'Related geological events',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifeGeologicalEvent'}]}],
      validation: (rule) => rule.unique(),
    }),
    referencesField(),
    editorialField(),
  ],
  preview: {
    select: {title: 'question', subtitle: 'questionType'},
  },
})

export const lifeFlashcard = defineType({
  name: 'lifeFlashcard',
  title: 'Flashcard',
  type: 'document',
  fields: [
    ...accessClassificationFields(),
    defineField({
      name: 'front',
      title: 'Front',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.required().max(300),
    }),
    defineField({
      name: 'back',
      title: 'Back',
      type: 'text',
      rows: 4,
      validation: (rule) => rule.required().max(600),
    }),
    defineField({
      name: 'hint',
      title: 'Hint',
      type: 'string',
      validation: (rule) => rule.max(200),
    }),
    defineField({
      name: 'difficulty',
      title: 'Difficulty',
      type: 'string',
      options: {
        list: [
          {title: 'Easy', value: 'easy'},
          {title: 'Medium', value: 'medium'},
          {title: 'Hard', value: 'hard'},
        ],
      },
      initialValue: 'medium',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'tags',
      title: 'Tags',
      type: 'array',
      of: [{type: 'string'}],
      options: {layout: 'tags'},
      validation: (rule) => rule.unique().max(10),
    }),
    defineField({
      name: 'species',
      title: 'Related species',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifeSpecies'}]}],
      validation: (rule) =>
        rule
          .unique()
          .custom((_, context) =>
            validateFlashcardLinks((context.document ?? {}) as LearningLinkFields),
          ),
    }),
    defineField({
      name: 'lessons',
      title: 'Lessons',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifeLesson'}]}],
      validation: (rule) => rule.unique().min(1),
    }),
    defineField({
      name: 'periods',
      title: 'Related geological periods',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifePeriod'}]}],
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'geologicalAges',
      title: 'Related geological ages',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifeGeologicalAge'}]}],
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'taxa',
      title: 'Related higher taxa',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifeTaxon'}]}],
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'fossils',
      title: 'Related fossil specimens',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifeFossil'}]}],
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'fossilOccurrences',
      title: 'Related fossil occurrences',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifeFossilOccurrence'}]}],
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'fossilSites',
      title: 'Related fossil sites',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifeFossilSite'}]}],
      validation: (rule) => rule.unique(),
    }),
    defineField({
      name: 'geologicalEvents',
      title: 'Related geological events',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'lifeGeologicalEvent'}]}],
      validation: (rule) => rule.unique(),
    }),
    referencesField(true),
    editorialField(),
  ],
  preview: {
    select: {title: 'front', subtitle: 'difficulty'},
  },
})
