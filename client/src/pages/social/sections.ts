// Community's sections under Nexora Ink (docs/redesign/05 §2). Dependency-free
// so tests/redesign-social-frame.test.js can import it directly.

export interface Section {
  id: string
  label: string
}

/** The section row, in order. Inbox is its own page (/inbox). */
export const SECTIONS: Section[] = [
  { id: 'feed', label: 'Feed' },
  { id: 'inbox', label: 'Inbox' },
  { id: 'messages', label: 'Messages' },
  { id: 'friends', label: 'Friends' },
  { id: 'rooms', label: 'Rooms' },
  { id: 'leaderboard', label: 'Leaderboard' },
]

/** On a phone these three share the People segment. */
export const PEOPLE: Section[] = [
  { id: 'friends', label: 'Friends' },
  { id: 'rooms', label: 'Rooms' },
  { id: 'leaderboard', label: 'Leaderboard' },
]

/** The last section opened on this device, used when /social has no ?tab. */
export const LAST_KEY = 'ink.social.tab'

const IN_PAGE = new Set(['feed', 'messages', 'friends', 'rooms', 'leaderboard', 'search'])

export function sectionHref(id: string): string {
  return id === 'inbox' ? '/inbox' : `/social?tab=${id}`
}

/**
 * The section to show: the address's, else the remembered one, else Feed.
 * A section switched off in the Site map (`on` false) falls back to Feed.
 */
export function pickSection(requested: string | null, remembered: string | null, on: (id: string) => boolean = () => true): string {
  const want = requested ?? remembered ?? 'feed'
  return IN_PAGE.has(want) && on(want) ? want : 'feed'
}

/** Which of the four phone segments a section belongs to. */
export function phoneSegment(id: string): 'feed' | 'inbox' | 'messages' | 'people' {
  if (id === 'messages') return 'messages'
  if (PEOPLE.some((p) => p.id === id)) return 'people'
  return 'feed'
}
