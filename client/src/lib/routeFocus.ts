/*
  Focus after navigation (docs/redesign/02-shell.md §21.4). After a new page
  (PUSH), focus goes to the page's h1 and its title is announced; after Back or
  Forward (POP) focus stays where the browser puts it. A redirect (REPLACE)
  right after a PUSH keeps the wait going, so /learn → /courses still lands on
  the Courses h1. Pattern: React Router's accessibility guidance and Marcy
  Sutton's "What we learned from user testing of accessible client-side
  routing" (Gatsby, 2019): focus the heading, announce the title.

  Pure rules here (tested in tests/route-focus.test.js); the effect lives in
  components/shell/RouteFocus.tsx.
*/

export type NavAction = 'PUSH' | 'REPLACE' | 'POP'

/** Whether the next heading should take focus, given the navigation and whether we were already waiting. */
export function wantsFocus(action: NavAction, waiting: boolean): boolean {
  if (action === 'PUSH') return true
  if (action === 'REPLACE') return waiting
  return false
}

interface FocusLike {
  tagName?: string
  isContentEditable?: boolean
  hasAttribute?: (name: string) => boolean
}

/**
 * True when something already holds focus that the page chose on purpose (a
 * field, an editor, an element with autofocus), so the heading must not take it.
 */
export function focusTakenByPage(el: FocusLike | null | undefined): boolean {
  if (!el) return false
  const tag = (el.tagName || '').toUpperCase()
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true
  if (el.isContentEditable) return true
  return Boolean(el.hasAttribute?.('autofocus') || el.hasAttribute?.('data-autofocus'))
}

/** How long to wait for a page's h1 to appear (data still loading) before giving up. */
export const FOCUS_WAIT_MS = 2500
