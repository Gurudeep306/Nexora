import type { PlLang } from '../langs'
import type { PackSolutions } from '../pack'
import type { PracticePack, PracticeSet } from './shape'

/** The practice sets, found by folder: nobody edits a list. */
const SHARED = import.meta.glob<{ default: PracticeSet }>('./*/index.ts')
const PACKS = import.meta.glob<{ default: PracticePack }>('./*/in/*.ts')
const SOLUTIONS = import.meta.glob<{ default: PackSolutions }>('./*/solutions/*.ts')

const get = <T>(from: Record<string, () => Promise<{ default: T }>>, path: string): Promise<T> => {
  const load = from[path]
  return load ? load().then((m) => m.default) : Promise.reject(new Error(`No ${path}`))
}
export const practiceTopics = () => Object.keys(SHARED).map((k) => k.split('/')[1])
export const practiceLangs = (topic: string) => Object.keys(PACKS).filter((k) => k.startsWith(`./${topic}/in/`)).map((k) => k.slice(k.lastIndexOf('/') + 1, -3) as PlLang)
export const loadPractice = (topic: string) => get(SHARED, `./${topic}/index.ts`)
export const loadPracticePack = (topic: string, lang: PlLang) => get(PACKS, `./${topic}/in/${lang}.ts`)
export const loadPracticeSolutions = (topic: string, lang: PlLang) => get(SOLUTIONS, `./${topic}/solutions/${lang}.ts`)
