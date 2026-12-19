/*
  What a message alert says (docs/redesign/05 §10), free of React so it can
  be tested. Code is never shown in an alert: a code block becomes "Sent
  code (C++, 24 lines)", shared solutions too. Several messages from one chat
  fold into one card that counts them, newest text on top, at most three
  cards.
*/
import type { Message } from './types'

const LANG: Record<string, string> = { cpp: 'C++', 'c++': 'C++', c: 'C', java: 'Java', py: 'Python', python: 'Python', js: 'JavaScript', javascript: 'JavaScript', ts: 'TypeScript', typescript: 'TypeScript', go: 'Go', rust: 'Rust', rs: 'Rust', kotlin: 'Kotlin', kt: 'Kotlin', csharp: 'C#', cs: 'C#', ruby: 'Ruby', php: 'PHP', swift: 'Swift', lua: 'Lua', sql: 'SQL', sh: 'Shell', bash: 'Shell' }
const FENCE = /```([\w+#-]*)[^\n]*\n?([\s\S]*?)(?:```|$)/g
const lines = (n: number) => `${n} ${n === 1 ? 'line' : 'lines'}`

/** "Sent code (C++, 24 lines)" for a fenced block; the language left out when it is not named. */
export function codeLabel(lang: string, code: string): string {
  const name = LANG[lang.toLowerCase()] ?? (lang ? lang : '')
  const n = code.replace(/\n+$/, '').split('\n').length
  return `Sent code (${name ? `${name}, ` : ''}${lines(n)})`
}

type AlertMessage = Pick<Message, 'body' | 'deleted' | 'attachment' | 'share' | 'poll'>

/** One line for an alert. Never contains the code of a message. */
export function alertText(m: AlertMessage): string {
  if (m.deleted) return 'Message deleted'
  if (m.attachment) return m.attachment.kind === 'image' ? 'Photo' : m.attachment.kind === 'audio' ? 'Voice note' : `File: ${m.attachment.name}`
  if (m.share) return m.share.type === 'submission' ? `Shared a solution: ${m.share.title}` : `Shared: ${m.share.title || m.share.type}`
  if (m.poll) return `Poll: ${m.poll.question ?? ''}`.trim()
  const body = String(m.body || '')
  const blocks = [...body.matchAll(FENCE)]
  if (!blocks.length) return body.replace(/`([^`\n]*)`/g, '$1').replace(/\s+/g, ' ').trim()
  const words = body.replace(FENCE, ' ').replace(/`[^`\n]*`/g, ' ').replace(/\s+/g, ' ').trim()
  const label = blocks.length === 1 ? codeLabel(blocks[0][1] ?? '', blocks[0][2] ?? '') : `Sent ${blocks.length} code blocks`
  return words ? `${words} · ${label}` : label
}

export interface AlertCardData {
  key: number
  convId: number
  /** How many new messages this card stands for. */
  count: number
  text: string
}

export const MAX_ALERTS = 3

/**
 * Put a new alert on top. One from a chat that already has a card replaces it
 * and adds to its count ("3 new messages"); the list keeps MAX_ALERTS cards.
 */
export function pushAlert<T extends AlertCardData>(cards: T[], next: T): T[] {
  const before = cards.find((c) => c.convId === next.convId)
  const merged = before ? { ...next, count: before.count + next.count } : next
  return [merged, ...cards.filter((c) => c.convId !== next.convId)].slice(0, MAX_ALERTS)
}

/** The line under the name: the text, or the count once a chat has sent several. */
export const alertLine = (c: Pick<AlertCardData, 'count' | 'text'>) => (c.count > 1 ? `${c.count} new messages · ${c.text}` : c.text)
