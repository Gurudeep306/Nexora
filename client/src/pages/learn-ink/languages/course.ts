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
import { checkpointHref, checkpointItem, checkpointKnown, checkpointOf } from './parts'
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
  /** Done when every page is read, or when the reader is known to know it. */
  state: TopicStateName
  /** The stage's checkpoint was proved on the first try. */
  known?: boolean
}
export interface Stage {
  id: string
  title: string
  summary: string
  stops: Stop[]
  /** Build something with the stage, and prove it (part 23); undefined while there is none. */
  check?: { title: string; to: string; done: boolean }
}
export interface Track {
  id: 'library' | 'types' | 'only'
  title: string
  line: string
  stops: Stop[]
}

export const topicHref = (id: string) => `${HOME}/${id}`
const covers = (t: PlTopicInfo, l: PlLang) => !t.langs?.length || t.langs.includes(l)

function stopOf(t: PlTopicInfo, n: number, done: readonly string[], known = false): Stop {
  const entry = findPlTopic(t.id)
  const pages = entry?.load ? entry.pages : undefined
  const read = pagesRead(done, t.id)
  return { id: t.id, n, title: t.title, blurb: t.blurb, to: topicHref(t.id), pages, read: pages ? Math.min(read, pages) : 0, state: known && pages ? 'done' : topicState(read, pages), known }
}

export function pathFor(lang: PlLang, done: readonly string[]): Stage[] {
  let n = 0
  return PL_PATH.map((u) => {
    const check = checkpointOf(u.id, lang)
    const known = !!check && done.includes(checkpointKnown(u.id))
    return {
      id: u.id,
      title: u.title,
      summary: u.summary,
      check: check && { title: check.title, to: checkpointHref(u.id), done: done.includes(checkpointItem(u.id)) },
      stops: u.topics.filter((t) => covers(t, lang)).map((t) => stopOf(t, ++n, done, known)),
    }
  })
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
