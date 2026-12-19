/*
  "Send this page" in the Ink quick chat (docs/redesign/05 §9): the page under
  the panel rides in the composer as a removable chip, and goes with the next
  message. The quick chat provides it; the full Messages screen does not.
*/
import { createContext, useContext } from 'react'

export interface QuickPage {
  title: string
  /** The page's path and query, e.g. /courses/dsa/arrays/intro. */
  path: string
  dismiss: () => void
}

export const QuickPageContext = createContext<QuickPage | null>(null)
export const useQuickPage = () => useContext(QuickPageContext)

/** The message text with the page added: the student's words, then the title and the link. */
export function withPage(body: string, page: { title: string; path: string }, origin: string): string {
  const link = `${page.title}\n${origin}${page.path}`
  return body ? `${body}\n${link}` : link
}

/** Pages that must never be sent: device and one-time pages, and sign-in. */
export const PRIVATE_PAGE = /^\/(pad|snap|reset|live\/d|explain\/pad|auth|login|signin)(\/|$)/
