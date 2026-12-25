import type { PlLang } from '../langs'
import type { PackSolutions } from '../pack'
import type { Checkpoint, CheckPack } from './shape'

/** The checkpoints, found by folder: nobody edits a list. */
const SHARED = import.meta.glob<{ default: Checkpoint }>('./*/index.ts')
const PACKS = import.meta.glob<{ default: CheckPack }>('./*/in/*.ts')
const SOLUTIONS = import.meta.glob<{ default: PackSolutions }>('./*/solutions/*.ts')

const get = <T>(from: Record<string, () => Promise<{ default: T }>>, path: string): Promise<T> => {
  const load = from[path]
  return load ? load().then((m) => m.default) : Promise.reject(new Error(`No ${path}`))
}
export const checkpointStages = () => Object.keys(SHARED).map((k) => k.split('/')[1])
export const checkpointLangs = (stage: string) => Object.keys(PACKS).filter((k) => k.startsWith(`./${stage}/in/`)).map((k) => k.slice(k.lastIndexOf('/') + 1, -3) as PlLang)
export const loadCheckpoint = (stage: string) => get(SHARED, `./${stage}/index.ts`)
export const loadCheckPack = (stage: string, lang: PlLang) => get(PACKS, `./${stage}/in/${lang}.ts`)
export const loadCheckSolutions = (stage: string, lang: PlLang) => get(SOLUTIONS, `./${stage}/solutions/${lang}.ts`)
