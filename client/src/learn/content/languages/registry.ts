import type { SyllabusEntry, Topic, TopicMeta } from '../../types'
import type { PlLang } from './langs'
import { PL_CURRICULUM, type PlTopicInfo, type PlUnit } from './curriculum'
import plConditionsMeta from './pl-conditions/meta'
import plIfMeta from './pl-if/meta'
import plLoopsMeta from './pl-loops/meta'
import plFunctionsMeta from './pl-functions/meta'
import plScopeMeta from './pl-scope/meta'
import plPassingMeta from './pl-passing/meta'
import plRecursionMeta from './pl-recursion/meta'
import plClosuresMeta from './pl-closures/meta'
import plArraysMeta from './pl-arrays/meta'
import plStringsMeta from './pl-strings/meta'
import plMapsSetsMeta from './pl-maps-sets/meta'
import plIterationMeta from './pl-iteration/meta'
import plMemoryMeta from './pl-memory/meta'
import plPointersMeta from './pl-pointers/meta'
import plDynamicMemoryMeta from './pl-dynamic-memory/meta'
import plFirstProgramMeta from './pl-first-program/meta'
import plNumbersMeta from './pl-numbers/meta'
import plInputOutputMeta from './pl-input-output/meta'
import plTextMeta from './pl-text/meta'
import plVariablesMeta from './pl-variables/meta'

/**
 * The Programming Languages course (docs/languages/README.md): every topic of
 * curriculum.ts in teaching order. Written topics lazy-load their pages; the
 * rest are listed and marked "being written", so the whole course is visible.
 */
const WRITTEN: Record<string, { meta: TopicMeta; load: () => Promise<{ default: Topic }> }> = {
  'pl-conditions': { meta: plConditionsMeta, load: () => import('./pl-conditions') },
  'pl-if': { meta: plIfMeta, load: () => import('./pl-if') },
  'pl-loops': { meta: plLoopsMeta, load: () => import('./pl-loops') },
  'pl-functions': { meta: plFunctionsMeta, load: () => import('./pl-functions') },
  'pl-scope': { meta: plScopeMeta, load: () => import('./pl-scope') },
  'pl-passing': { meta: plPassingMeta, load: () => import('./pl-passing') },
  'pl-recursion': { meta: plRecursionMeta, load: () => import('./pl-recursion') },
  'pl-closures': { meta: plClosuresMeta, load: () => import('./pl-closures') },
  'pl-arrays': { meta: plArraysMeta, load: () => import('./pl-arrays') },
  'pl-strings': { meta: plStringsMeta, load: () => import('./pl-strings') },
  'pl-maps-sets': { meta: plMapsSetsMeta, load: () => import('./pl-maps-sets') },
  'pl-iteration': { meta: plIterationMeta, load: () => import('./pl-iteration') },
  'pl-memory': { meta: plMemoryMeta, load: () => import('./pl-memory') },
  'pl-pointers': { meta: plPointersMeta, load: () => import('./pl-pointers') },
  'pl-dynamic-memory': { meta: plDynamicMemoryMeta, load: () => import('./pl-dynamic-memory') },
  'pl-first-program': { meta: plFirstProgramMeta, load: () => import('./pl-first-program') },
  'pl-numbers': { meta: plNumbersMeta, load: () => import('./pl-numbers') },
  'pl-input-output': { meta: plInputOutputMeta, load: () => import('./pl-input-output') },
  'pl-text': { meta: plTextMeta, load: () => import('./pl-text') },
  'pl-variables': { meta: plVariablesMeta, load: () => import('./pl-variables') },
}

const INFO = new Map<string, { info: PlTopicInfo; unit: PlUnit; unitNo: number; topicNo: number }>()
PL_CURRICULUM.forEach((u, i) => u.topics.forEach((t, k) => INFO.set(t.id, { info: t, unit: u, unitNo: i + 1, topicNo: k + 1 })))

export const PL_TOPICS: SyllabusEntry[] = PL_CURRICULUM.flatMap((u) =>
  u.topics.map((t) => {
    const w = WRITTEN[t.id]
    const entry: SyllabusEntry = { id: t.id, unit: u.id, title: t.title, blurb: t.blurb }
    if (w?.meta.ready) {
      entry.pages = w.meta.pages
      entry.load = () => w.load().then((m) => m.default)
    }
    return entry
  }),
)
const BY_ID = new Map(PL_TOPICS.map((t) => [t.id, t]))
export const findPlTopic = (id: string) => BY_ID.get(id)
export const isPlTopic = (id: string) => INFO.has(id)
/** The topic's unit and its place in the course (1-based). */
export const plPlace = (id: string) => INFO.get(id)
/** The languages a topic covers (all of them unless it lists some). */
export const plTopicLangs = (id: string): PlLang[] | null => INFO.get(id)?.info.langs ?? null
