/*
  The course as one reader sees it: the shared path, then their language's
  tracks, with what is written and how far they are. Reads the course's own
  registry (learn/content/languages), so a new stop or chapter shows up here
  without an edit.
*/
import { PL_PATH, PL_TRACKS, type PlTopicInfo, type PlUnit } from '@/learn/content/languages/curriculum'
import { findPlTopic } from '@/learn/content/languages/registry'
import type { PlLang } from '@/learn/content/languages/langs'
import { pagesRead, topicState, type TopicStateName } from '../topicProgress'
import { HOME } from './slugs'

export interface Stop {
  id: string
  /** Its number on the path, or in the track. */
  n: number
  title: string
  blurb: string
  to: string
  /** Pages once written; undefined while being written. */
  pages?: number
  read: number
  state: TopicStateName
}
export interface Stage {
  id: string
  title: string
  summary: string
  stops: Stop[]
}
export interface Track {
  id: 'library' | 'types' | 'only'
  title: string
  line: string
  stops: Stop[]
}

export const topicHref = (id: string) => `${HOME}/${id}`
const covers = (t: PlTopicInfo, l: PlLang) => !t.langs?.length || t.langs.includes(l)

function stopOf(t: PlTopicInfo, n: number, done: readonly string[]): Stop {
  const entry = findPlTopic(t.id)
  const pages = entry?.load ? entry.pages : undefined
  const read = pagesRead(done, t.id)
  return { id: t.id, n, title: t.title, blurb: t.blurb, to: topicHref(t.id), pages, read: pages ? Math.min(read, pages) : 0, state: topicState(read, pages) }
}

export function pathFor(lang: PlLang, done: readonly string[]): Stage[] {
  let n = 0
  return PL_PATH.map((u) => ({ id: u.id, title: u.title, summary: u.summary, stops: u.topics.filter((t) => covers(t, lang)).map((t) => stopOf(t, ++n, done)) }))
}

/** A language's own chapters in three groups. A chapter kept in another track that also covers it (pointers, for C++) joins "Only in". */
export function tracksFor(lang: PlLang, label: string, done: readonly string[]): Track[] {
  const own = PL_TRACKS.find((u) => u.lang === lang)
  if (!own) return []
  const shared = PL_TRACKS.filter((u: PlUnit) => u !== own).flatMap((u) => u.topics.filter((t) => t.langs?.includes(lang)))
  const of = (pick: (group: string) => boolean) => own.topics.filter((t) => pick(t.group ?? ''))
  let n = 0
  const track = (id: Track['id'], title: string, line: string, topics: PlTopicInfo[]): Track => ({ id, title, line, stops: topics.map((t) => stopOf(t, ++n, done)) })
  return [
    track('library', 'Library', `What ${label} gives you ready-made.`, of((g) => g === 'Library')),
    track('types', 'Types and OOP', 'Building your own types.', of((g) => g === 'Types and OOP')),
    track('only', `Only in ${label}`, 'The ideas that make it itself.', [...of((g) => g.startsWith('Only in')), ...shared]),
  ].filter((t) => t.stops.length > 0)
}

export const written = (stops: readonly Stop[]) => stops.filter((s) => s.pages)
export const finished = (stops: readonly Stop[]) => stops.filter((s) => s.state === 'done')

/** Where to go on: the stop already started, else the first written one not finished. */
export function upNext(stages: readonly { stops: Stop[] }[]): Stop | undefined {
  const open = stages.flatMap((s) => s.stops).filter((s) => s.pages && s.state !== 'done')
  return open.find((s) => s.state === 'part') ?? open[0]
}

/** The written stop after a topic for this reader: along the path, then into their language's tracks. */
export function nextStop(topic: string, lang: PlLang): { id: string; title: string; to: string } | undefined {
  const all = [...pathFor(lang, []), ...tracksFor(lang, '', [])].flatMap((s) => s.stops)
  const at = all.findIndex((s) => s.id === topic)
  const next = at < 0 ? undefined : all.slice(at + 1).find((s) => s.pages)
  return next && { id: next.id, title: next.title, to: next.to }
}
