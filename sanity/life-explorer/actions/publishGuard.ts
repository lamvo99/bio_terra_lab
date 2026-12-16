import {useDocumentOperation, useFormValue} from 'sanity'
import type {DocumentActionComponent} from 'sanity'

import {getPublishGuardState} from '../lib/validation/publication'
import type {DocumentValue} from '../lib/validation/types'

/**
 * Replaces the built-in publish action with a guard that requires both:
 *
 * 1. an explicit `editorial.status === "published"` transition; and
 * 2. the full publication gate (references, verified licenses, provenance and
 *    publication metadata).
 *
 * This is a Studio safety rail, not a security boundary. Dataset roles and the
 * read-only audit are the enforceable layers. Reference-document status is
 * resolved only by the audit, not by this form-level guard.
 */
const GuardedPublishAction: DocumentActionComponent = (props) => {
  const formDocument = useFormValue([]) as Record<string, unknown> | undefined
  const document = formDocument
    ? ({...formDocument, _id: formDocument._id ?? props.id, _type: formDocument._type ?? props.type} as DocumentValue)
    : undefined
  const {publish} = useDocumentOperation(props.id, props.type)
  const guard = getPublishGuardState(document, Boolean(publish.disabled))

  return {
    label: 'Publish',
    tone: 'positive',
    disabled: !guard.allowed,
    title: guard.message,
    onHandle: () => {
      if (!guard.allowed) return
      publish.execute()
      props.onComplete()
    },
  }
}

GuardedPublishAction.action = 'publish'

export const guardedPublishAction = GuardedPublishAction
