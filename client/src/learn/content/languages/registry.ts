import type { SyllabusEntry, Topic, TopicMeta } from '../../types'
import type { PlLang } from './langs'
import type { LangPack, PackSolutions } from './pack'
import { PL_CURRICULUM, type PlTopicInfo, type PlUnit } from './curriculum'

/**
 * The Programming Languages course (docs/languages/PLAN.md): every topic of
 * the path and the tracks in teaching order. A topic is a folder: its meta.ts
 * says it is written, its index.ts holds what every language shares, and (in
 * the seven-beat format) in/<language>.ts holds everything in one language.
 * Folders are found here, so a new topic edits no shared list. Unwritten
 * topics are listed and marked "being written".
 */
const METAS = import.meta.glob<{ default: TopicMeta }>('./pl-*/meta.ts', { eager: true })
const TOPICS = import.meta.glob<{ default: Topic }>('./pl-*/index.ts')
const PACKS = import.meta.glob<{ default: LangPack }>('./pl-*/in/*.ts')
const SOLUTIONS = import.meta.glob<{ default: PackSolutions }>('./pl-*/solutions/*.ts')

const INFO = new Map<string, { info: PlTopicInfo; unit: PlUnit; unitNo: number; topicNo: number }>()
PL_CURRICULUM.forEach((u, i) => u.topics.forEach((t, k) => INFO.set(t.id, { info: t, unit: u, unitNo: i + 1, topicNo: k + 1 })))

export const PL_TOPICS: SyllabusEntry[] = PL_CURRICULUM.flatMap((u) =>
  u.topics.map((t) => {
    const meta = METAS[`./${t.id}/meta.ts`]?.default
    const load = TOPICS[`./${t.id}/index.ts`]
    const entry: SyllabusEntry = { id: t.id, unit: u.id, title: t.title, blurb: t.blurb }
    if (meta?.ready && load) {
      entry.pages = meta.pages
      entry.load = () => load().then((m) => m.default)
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

/** The languages a topic has a pack for ([] for a topic in the old format). */
export const packLangs = (id: string): PlLang[] =>
  Object.keys(PACKS)
    .filter((k) => k.startsWith(`./${id}/in/`))
    .map((k) => k.slice(k.lastIndexOf('/') + 1, -3) as PlLang)
/** Everything a topic says in one language, downloaded on its own. */
export const loadPack = (id: string, lang: PlLang): Promise<LangPack> => {
  const load = PACKS[`./${id}/in/${lang}.ts`]
  return load ? load().then((m) => m.default) : Promise.reject(new Error(`${id} has no ${lang} version`))
}
/** The tasks' solutions: their own download, fetched only when a reader asks to see one. */
export const loadSolutions = (id: string, lang: PlLang): Promise<PackSolutions> => {
  const load = SOLUTIONS[`./${id}/solutions/${lang}.ts`]
  return load ? load().then((m) => m.default) : Promise.reject(new Error(`${id} has no ${lang} solutions`))
}

/** The next written stop for a reader of `lang`: along the path, their own track, then the chapters of other tracks written for them too (pointers, for C++). */
export const nextPlTopic = (id: string, lang: PlLang): SyllabusEntry | undefined => {
  const shared = PL_CURRICULUM.filter((u) => u.lang && u.lang !== lang).flatMap((u) => u.topics.filter((t) => t.langs?.includes(lang)))
  const walk = [...PL_CURRICULUM.filter((u) => !u.lang || u.lang === lang).flatMap((u) => u.topics), ...shared]
  const at = walk.findIndex((t) => t.id === id)
  return walk
    .slice(at + 1)
    .filter((t) => !t.langs || t.langs.includes(lang))
    .map((t) => BY_ID.get(t.id)!)
    .find((t) => at >= 0 && t.load)
}
