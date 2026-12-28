/*
  Topic progress for the course lists under Ink (03-learn §I1, §J): pages read
  per topic from the learn progress items ("page:<topic>/<page>"), a topic's
  state, the course's reading line and its next topic. Pure: no React and no
  "@/" imports (tests/ink-course-lists.test.js loads it directly).
*/
import { TOPIC_PAGES } from '../../learn/content/pages.gen.ts'

export type TopicStateName = 'none' | 'part' | 'done'

/**
 * Pages read in a topic, from the done progress keys. Only pages the topic still
 * has count: one that was renamed or removed must not make the topic look finished.
 */
export function pagesRead(doneKeys: Iterable<string>, topic: string): number {
  const prefix = `page:${topic}/`
  const pages = TOPIC_PAGES[topic]?.split(' ')
  let n = 0
  for (const k of doneKeys) if (k.startsWith(prefix) && (!pages || pages.includes(k.slice(prefix.length)))) n++
  return n
}

/** The first page not read yet, where Continue goes; the first page when all are read. */
export function firstUnread(doneKeys: Iterable<string>, topic: string, pages: readonly { id: string }[]): string | undefined {
  const done = new Set(doneKeys)
  return (pages.find((p) => !done.has(`page:${topic}/${p.id}`)) ?? pages[0])?.id
}

export function topicState(read: number, pages: number | undefined): TopicStateName {
  if (!pages || read <= 0) return 'none'
  return read >= pages ? 'done' : 'part'
}

export interface ListTopic {
  id: string
  title: string
  /** Pages when written; undefined while being written. */
  pages?: number
  /** False when the topic isn't taught in the chosen language. */
  applies?: boolean
}

/** Done, total (written, applying topics) and the first one not finished. */
export function courseLine(topics: readonly ListTopic[], read: (id: string) => number): { done: number; total: number; next?: ListTopic } {
  const open = topics.filter((t) => t.pages && t.applies !== false)
  let done = 0
  let next: ListTopic | undefined
  for (const t of open) {
    if (topicState(read(t.id), t.pages) === 'done') done++
    else if (!next) next = t
  }
  return { done, total: open.length, next }
}

/** "Needs" shows only the prerequisites not yet finished (§J). */
export function openNeeds(needs: readonly string[], finished: (id: string) => boolean): string[] {
  return needs.filter((id) => !finished(id))
}

/** "01", "12": the course's topic numbers. */
export const two = (n: number) => String(n).padStart(2, '0')

/** Words in a query all appear in the text (case-blind). */
export function matchesAll(text: string, q: string): boolean {
  const hay = text.toLowerCase()
  return q.toLowerCase().split(/\s+/).filter(Boolean).every((w) => hay.includes(w))
}
