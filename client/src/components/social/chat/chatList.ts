/*
  The Ink chat list's rules (docs/redesign/05 §8.1), kept free of React so
  they can be tested: which filter tabs show, which chats a tab holds, the
  one-line preview of a row and moving between chats from the keyboard.
*/
import type { Conversation } from './types'

/** Unsent drafts by chat id (from lib/useDraft.ts). */
export type Drafts = Record<number, string>

export type ChatFilter = 'all' | 'unread' | 'groups' | 'requests' | 'drafts' | 'archived'

export interface FilterTab {
  id: ChatFilter
  label: string
  n?: number
}

const hasDraft = (c: Conversation, drafts: Drafts) => !!drafts[c.id]?.trim()

/** All · Unread · Groups · Requests, plus Drafts and Archived only while there are some. */
export function filterTabs(convs: Conversation[], drafts: Drafts): FilterTab[] {
  const live = convs.filter((c) => !c.archived)
  const tabs: FilterTab[] = [
    { id: 'all', label: 'All' },
    { id: 'unread', label: 'Unread', n: live.filter((c) => !c.request && c.unread).length },
    { id: 'groups', label: 'Groups' },
    { id: 'requests', label: 'Requests', n: live.filter((c) => c.request).length },
  ]
  const drafted = convs.filter((c) => hasDraft(c, drafts)).length
  if (drafted) tabs.push({ id: 'drafts', label: 'Drafts', n: drafted })
  if (convs.some((c) => c.archived)) tabs.push({ id: 'archived', label: 'Archived' })
  return tabs
}

/** The chats one tab holds, matched by name or member when there is a search. */
export function filterChats(convs: Conversation[], filter: ChatFilter, q: string, title: (c: Conversation) => string, drafts: Drafts): Conversation[] {
  const text = q.trim().toLowerCase()
  return convs.filter((c) => {
    if (filter === 'archived' ? !c.archived : c.archived) return false
    if (filter === 'requests' ? !c.request : c.request && filter !== 'drafts') return false
    if (filter === 'unread' && !c.unread) return false
    if (filter === 'groups' && c.kind !== 'group') return false
    if (filter === 'drafts' && !hasDraft(c, drafts)) return false
    if (text && !title(c).toLowerCase().includes(text) && !c.members.some((m) => m.username.toLowerCase().includes(text))) return false
    return true
  })
}

export interface RowPreview {
  text: string
  tone: 'typing' | 'draft' | 'request' | 'plain'
}

/** One line under a chat's name: who is typing, my draft, a request, or the last message. */
export function rowPreview(p: { c: Conversation; me: string; typing: string[]; draft?: string; last: string; name: (username: string) => string }): RowPreview {
  const { c, draft } = p
  const others = p.typing.filter((u) => u !== p.me)
  if (others.length) return { tone: 'typing', text: c.kind === 'group' ? `${p.name(others[0])} is typing…` : 'typing…' }
  if (draft?.trim()) return { tone: 'draft', text: `Draft: ${draft.trim().replace(/\s+/g, ' ')}` }
  if (c.request) return { tone: 'request', text: c.kind === 'group' ? 'Invited you to the group' : 'Wants to message you' }
  return { tone: 'plain', text: p.last }
}

/** The chat before or after the open one in the list (the first or last when none is open). */
export function stepChat(list: Conversation[], openId: number | null, dir: 1 | -1): number | null {
  if (!list.length) return null
  const at = list.findIndex((c) => c.id === openId)
  if (at < 0) return (dir === 1 ? list[0] : list[list.length - 1]).id
  const next = list[at + dir]
  return next ? next.id : null
}

/** The next chat with unread messages after the open one, wrapping round. */
export function nextUnread(list: Conversation[], openId: number | null): number | null {
  const at = list.findIndex((c) => c.id === openId)
  for (let i = 1; i <= list.length; i++) {
    const c = list[(at + i + list.length) % list.length]
    if (c && c.id !== openId && c.unread && !c.request) return c.id
  }
  return null
}

/** The details panel's Shared tabs (GET /api/chat/conversations/:id/shared?kind=). */
export const SHARED_TABS = [
  { id: 'media', label: 'Media' },
  { id: 'files', label: 'Files' },
  { id: 'links', label: 'Links' },
  { id: 'code', label: 'Code' },
  { id: 'problems', label: 'Problems' },
] as const
export type SharedKind = (typeof SHARED_TABS)[number]['id']
