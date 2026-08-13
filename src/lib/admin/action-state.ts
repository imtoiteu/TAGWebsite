/**
 * The shape every admin server action returns.
 *
 * Actions are consumed with React's `useActionState`, which Next progressively
 * enhances: with JavaScript the result arrives without a navigation, and
 * without it the form posts normally and the page re-renders showing the same
 * message. That is why actions return a value rather than throwing or
 * redirecting on an expected failure — a thrown error becomes an error boundary,
 * which is the right response to a bug and the wrong one to an empty text box.
 *
 * Genuinely exceptional cases (a tampered status value, a missing permission)
 * are NOT modelled here. Those redirect or throw, because there is no message
 * that would help the person and nothing for them to correct.
 */
export type ActionState =
  | { status: 'idle' }
  | { status: 'success'; message: string }
  | { status: 'error'; message: string }

export const idleState: ActionState = { status: 'idle' }

export function actionError(message: string): ActionState {
  return { status: 'error', message }
}

export function actionSuccess(message: string): ActionState {
  return { status: 'success', message }
}
