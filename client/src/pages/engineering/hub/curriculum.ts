/*
  The hub's data (phase P30, PRESENTATION.md §3 and §5): the course's plan,
  each station of the path with its state for this learner, and the one
  next step ("Continue").

  The plan is content/engineering/curriculum.json, written from
  docs/engineering/CURRICULUM.md by scripts/engineering/build-curriculum.mjs
  (never edit the JSON by hand). It lists every module in study order
  (Module 15 first, then 0 to 11, 16, then 12 to 14) and every planned
  lesson. This file joins it with what is published (lesson.json files,
  player/courseContent.ts) and the learner's progress (CONTRACTS.md C7, from
  the server or the device store), so the same rules serve both.

  Nothing here is drawn or fetched: every function is pure, so the hub,
  module pages and tests read the same answer
  (tests/engineering-curriculum.test.js).
*/
import planJson from '../../../../../content/engineering/curriculum.json' with { type: 'json' }
import type { ProgressAnswer } from '@/engineering/contracts'
import type { Lesson } from '@/engineering/lesson/rules'
import { engineeringHref } from '../href.ts'

export type ShownAs = 'live' | 'recorded' | 'model'

/** A lesson as the curriculum plans it. */
export interface PlannedLesson {
  /** "02-01" */
  id: string
  /** the real situation it opens with */
  question: string
  /** how its main view is shown (Live, Recorded, Model; empty when the curriculum does not say) */
  labels: ShownAs[]
  /** the interview topics its drill covers, or null */
  interview: string | null
}

export interface PlannedModule {
  /** the module's number (15 is studied first) */
  n: number
  /** its address part and content folder: "02-http" */
  id: string
  title: string
  /** the curriculum's note beside the title ("studied first") */
  note?: string
  purpose: string
  /** passing its placement check skips it on the path (Module 15) */
  skippable?: boolean
  lessons: PlannedLesson[]
}

export interface Plan {
  source: string
  /** in study order */
  modules: PlannedModule[]
}

export const PLAN: Plan = planJson as Plan

/**
 * A lesson's state for this learner:
 * coming (not published yet), new, going (started) or done.
 */
export type LessonState = 'coming' | 'new' | 'going' | 'done'

export interface LessonRow extends PlannedLesson {
  state: LessonState
  /** the published lesson, or null while it is coming */
  lesson: Lesson | null
  /** /engineering/<id>-<slug>, or null while it is coming */
  href: string | null
  /** done at an older version of the lesson: worth a look again */
  updated: boolean
}

/**
 * A station's state for this learner:
 * - coming: none of its lessons is published yet;
 * - new: nothing started;
 * - going: something started or done, more published to do;
 * - caught-up: every published lesson done, more still coming;
 * - done: every planned lesson done;
 * - skipped: a skippable module whose placement check was passed, with nothing in it started.
 */
export type StationState = 'coming' | 'new' | 'going' | 'caught-up' | 'done' | 'skipped'

export interface Station {
  module: PlannedModule
  state: StationState
  /** the placement check was passed: its lessons open in their expert form (LESSON-SPEC.md §2) */
  placed: boolean
  lessons: LessonRow[]
  planned: number
  published: number
  done: number
  /** done ÷ planned, 0–1 (the path lights by it) */
  share: number
  /** /engineering/<nn>-<slug> */
  href: string
}

export interface StationOptions {
  /** staff see draft lessons as published (LESSON-SPEC.md §7); everyone else sees them as coming */
  staff?: boolean
}

const NO_PROGRESS: ProgressAnswer = { lessons: {}, placement: {} }

/** Each module of the plan as a station, in study order, with this learner's states. */
export function stationsOf(plan: Plan, published: readonly Lesson[], progress: ProgressAnswer | null | undefined, opts: StationOptions = {}): Station[] {
  const mine = progress ?? NO_PROGRESS
  const open = new Map<string, Lesson>()
  for (const l of published) if (!l.draft || opts.staff) open.set(l.id, l)
  return plan.modules.map((module) => {
    const lessons: LessonRow[] = module.lessons.map((planned) => {
      const lesson = open.get(planned.id) ?? null
      if (!lesson) return { ...planned, state: 'coming', lesson: null, href: null, updated: false }
      const p = mine.lessons[planned.id]
      const state: LessonState = p?.state === 'done' ? 'done' : p ? 'going' : 'new'
      return {
        ...planned,
        state,
        lesson,
        href: engineeringHref({ lesson }),
        updated: state === 'done' && !!p && p.version < lesson.version,
      }
    })
    const planned = lessons.length
    const pub = lessons.filter((l) => l.state !== 'coming').length
    const done = lessons.filter((l) => l.state === 'done').length
    const touched = lessons.some((l) => l.state === 'going' || l.state === 'done')
    const placed = !!mine.placement[module.id]?.passed
    const state: StationState =
      module.skippable && placed && !touched
        ? 'skipped'
        : pub === 0
          ? 'coming'
          : done === planned
            ? 'done'
            : done === pub
              ? 'caught-up'
              : touched
                ? 'going'
                : 'new'
    return {
      module,
      state,
      placed,
      lessons,
      planned,
      published: pub,
      done,
      share: planned ? done / planned : 0,
      href: engineeringHref({ module: module.id }),
    }
  })
}

/**
 * The one next step, for "Continue" on the hub and a module page:
 * - continue: a lesson started and not finished (the first in study order);
 * - start: nothing started anywhere yet; the first published lesson in study order;
 * - next: the first published lesson not started, in study order;
 * - caught-up: every published lesson is done, or left only in a skipped station (`coming` counts the planned lessons still to come);
 * - none: nothing is published yet.
 * A skipped station is passed over (its lessons stay open from the station itself); a lesson
 * started there is still continued.
 */
export type NextStep =
  | { kind: 'continue' | 'start' | 'next'; station: Station; lesson: LessonRow }
  | { kind: 'caught-up'; coming: number }
  | { kind: 'none' }

export function whatNext(stations: readonly Station[]): NextStep {
  const rows = stations.flatMap((station) => station.lessons.map((lesson) => ({ station, lesson })))
  const going = rows.find((r) => r.lesson.state === 'going')
  if (going) return { kind: 'continue', ...going }
  const open = rows.filter((r) => r.lesson.state !== 'coming')
  if (!open.length) return { kind: 'none' }
  const fresh = open.filter((r) => r.lesson.state === 'new' && r.station.state !== 'skipped')
  const started = open.some((r) => r.lesson.state === 'done')
  if (fresh.length) return { kind: started ? 'next' : 'start', ...fresh[0]! }
  return { kind: 'caught-up', coming: rows.length - open.length }
}

/** The station a lesson id belongs to ("02-01" → Module 2's station). */
export function stationOf(stations: readonly Station[], lessonId: string): Station | null {
  return stations.find((s) => s.lessons.some((l) => l.id === lessonId)) ?? null
}

/** A module of the plan by its address part ("02-http") or number. */
export function moduleOf(plan: Plan, key: string | number): PlannedModule | null {
  return plan.modules.find((m) => (typeof key === 'number' ? m.n === key : m.id === key)) ?? null
}
