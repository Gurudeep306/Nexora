import type { PlLang } from './langs'

/*
 * The Programming Languages course (docs/languages/PLAN.md): the shared path,
 * then a track per language. Each stage of the path is a file in path/, each
 * track a file in tracks/; this file only reads those folders, so adding or
 * reordering stops never edits it. Topic ids start with pl-; a topic for some
 * languages only lists them in `langs`.
 */
export interface PlTopicInfo {
  id: string
  title: string
  blurb: string
  langs?: PlLang[]
  /** Tracks: the part of the track it belongs to (Library, Types and OOP, Only in …). */
  group?: string
}
export interface PlUnit {
  id: string
  /** Its place among the stages (or among the tracks). */
  order: number
  title: string
  summary: string
  topics: PlTopicInfo[]
  /** A language's track; absent for a stage of the shared path. */
  lang?: PlLang
}

const units = (found: Record<string, { default: PlUnit }>) =>
  Object.values(found)
    .map((m) => m.default)
    .sort((a, b) => a.order - b.order)

/** The shared path: eight stages every language walks. */
export const PL_PATH: PlUnit[] = units(import.meta.glob<{ default: PlUnit }>('./path/*.ts', { eager: true }))
/** The language tracks, after the path. */
export const PL_TRACKS: PlUnit[] = units(import.meta.glob<{ default: PlUnit }>('./tracks/*.ts', { eager: true }))
export const PL_CURRICULUM: PlUnit[] = [...PL_PATH, ...PL_TRACKS]
