import type {StructureResolver} from 'sanity/structure'

import {
  STUDIO_DOCUMENT_GROUPS,
  STUDIO_SINGLETONS,
  STUDIO_PUBLISHABLE_TYPES,
} from '../lib/studio-structure'

const singleton = (S: Parameters<StructureResolver>[0], type: string, title: string) =>
  S.listItem().id(type).title(title).child(S.document().schemaType(type).documentId(type))

const list = (S: Parameters<StructureResolver>[0], type: string, title: string) =>
  S.listItem().id(type).title(title).child(S.documentTypeList(type).title(title))

/**
 * Curated desk structure. Domains are grouped consistently with the content
 * model; editorial queues surface review/publication states.
 */
export const structure: StructureResolver = (S) =>
  S.list()
    .title('BioTerraLab Life Explorer')
    .items([
      ...STUDIO_SINGLETONS.map((entry) => singleton(S, entry.type, entry.title)),
      S.divider(),
      ...STUDIO_DOCUMENT_GROUPS.map((group) =>
        S.listItem()
          .id(`group-${group.id}`)
          .title(group.title)
          .child(
            S.list()
              .title(group.title)
              .items(group.types.map((entry) => list(S, entry.type, entry.title))),
          ),
      ),
      S.divider(),
      S.listItem()
        .title('Editorial queue')
        .child(
          S.list()
            .title('Editorial queue')
            .items([
              S.listItem()
                .id('editorial-draft')
                .title('Drafts')
                .child(
                  S.documentList()
                    .title('Drafts')
                    .filter('_type in $types && editorial.status == "draft"')
                    .params({types: STUDIO_PUBLISHABLE_TYPES}),
                ),
              S.listItem()
                .id('editorial-in-review')
                .title('In scientific review')
                .child(
                  S.documentList()
                    .title('In scientific review')
                    .filter('_type in $types && editorial.status == "inReview"')
                    .params({types: STUDIO_PUBLISHABLE_TYPES}),
                ),
              S.listItem()
                .id('editorial-approved')
                .title('Approved, awaiting publication')
                .child(
                  S.documentList()
                    .title('Approved, awaiting publication')
                    .filter('_type in $types && editorial.status == "approved"')
                    .params({types: STUDIO_PUBLISHABLE_TYPES}),
                ),
              S.listItem()
                .id('editorial-published')
                .title('Published')
                .child(
                  S.documentList()
                    .title('Published')
                    .filter('_type in $types && editorial.status == "published"')
                    .params({types: STUDIO_PUBLISHABLE_TYPES}),
                ),
              S.listItem()
                .id('editorial-archived')
                .title('Archived')
                .child(
                  S.documentList()
                    .title('Archived')
                    .filter('_type in $types && editorial.status == "archived"')
                    .params({types: STUDIO_PUBLISHABLE_TYPES}),
                ),
              S.listItem()
                .id('provenance-imported')
                .title('Imported records')
                .child(
                  S.documentList()
                    .title('Imported records')
                    .filter('_type in $types && defined(sourceRecord)')
                    .params({types: STUDIO_PUBLISHABLE_TYPES}),
                ),
            ]),
        ),
    ])
