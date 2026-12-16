import {defineField, defineType} from 'sanity'

import {editorialField} from '../helpers/fields'

/** A citable source: journal article, book, dataset, report or website. */
export const lifeReference = defineType({
  name: 'lifeReference',
  title: 'Scientific reference',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      validation: (rule) => rule.required().max(300),
    }),
    defineField({
      name: 'authors',
      title: 'Authors',
      type: 'array',
      of: [{type: 'string'}],
      description: 'Family name followed by initials, e.g. "Darwin, C."',
      validation: (rule) => rule.required().min(1).max(40),
    }),
    defineField({
      name: 'year',
      title: 'Publication year',
      type: 'number',
      validation: (rule) =>
        rule
          .required()
          .min(1600)
          .max(new Date().getFullYear() + 1)
          .integer(),
    }),
    defineField({
      name: 'type',
      title: 'Reference type',
      type: 'string',
      options: {
        list: [
          {title: 'Journal article', value: 'journalArticle'},
          {title: 'Book', value: 'book'},
          {title: 'Book chapter', value: 'bookChapter'},
          {title: 'Dataset', value: 'dataset'},
          {title: 'Report', value: 'report'},
          {title: 'Thesis', value: 'thesis'},
          {title: 'Website', value: 'website'},
          {title: 'Museum record', value: 'museumRecord'},
        ],
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'containerTitle',
      title: 'Journal / book / publisher',
      type: 'string',
      validation: (rule) => rule.max(300),
    }),
    defineField({
      name: 'volume',
      title: 'Volume',
      type: 'string',
      validation: (rule) => rule.max(40),
    }),
    defineField({
      name: 'issue',
      title: 'Issue',
      type: 'string',
      validation: (rule) => rule.max(40),
    }),
    defineField({
      name: 'pages',
      title: 'Pages',
      type: 'string',
      validation: (rule) => rule.max(60),
    }),
    defineField({
      name: 'doi',
      title: 'DOI',
      type: 'string',
      validation: (rule) =>
        rule.regex(/^10\.\d{4,9}\/\S+$/, {name: 'DOI'}).warning('Check DOI format'),
    }),
    defineField({
      name: 'url',
      title: 'URL',
      type: 'url',
      validation: (rule) => rule.uri({scheme: ['https']}),
    }),
    defineField({
      name: 'accessedAt',
      title: 'Accessed on',
      type: 'date',
    }),
    defineField({
      name: 'license',
      title: 'License',
      type: 'lifeLicense',
    }),
    defineField({
      name: 'abstract',
      title: 'Abstract',
      type: 'text',
      rows: 4,
      validation: (rule) => rule.max(2000),
    }),
    defineField({
      name: 'notes',
      title: 'Curator notes',
      type: 'text',
      rows: 2,
      validation: (rule) => rule.max(800),
    }),
    editorialField(),
  ],
  validation: (rule) =>
    rule.custom((value) => {
      const reference = value as {doi?: string; url?: string} | undefined
      if (reference && !reference.doi && !reference.url) {
        return 'Provide at least a DOI or a stable URL so claims can be checked.'
      }
      return true
    }),
  preview: {
    select: {title: 'title', subtitle: 'year', authors: 'authors', status: 'editorial.status'},
    prepare: ({title, subtitle, authors, status}) => ({
      title: title || 'Untitled reference',
      subtitle: [
        subtitle,
        Array.isArray(authors) ? (authors[0] as string) : undefined,
        status,
      ]
        .filter(Boolean)
        .join(' · '),
    }),
  },
})
