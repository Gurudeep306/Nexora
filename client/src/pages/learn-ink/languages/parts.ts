/*
  Places on the course home for pieces other parts build (docs/languages/PARTS.md
  parts 23 and 26). Each is found by folder, so nobody edits a shared list, and
  shows nothing until it is there.

  A stage's checkpoint: learn/content/languages/checkpoints/<stage>/meta.ts,
    export default { ready: true, title: 'Split the bill', langs?: ['python', …] }
  and one page for all of them, checkpoints/CheckpointPage.tsx (default export,
  gets `stage`), at /learn/languages/checkpoint/<stage>. Passing it is the
  progress item `page:checkpoint/<stage>`; proving it on the first try is
  `q:checkpoint/<stage>/known`, and the stage's stops then count as done.

  Keep it: learn/content/languages/keep/KeepIt.tsx (default export, gets
  `lang`). It draws its own card, and nothing when nothing is due.
*/
import type { ComponentType } from 'react'
import type { PlLang } from '@/learn/content/languages/langs'

export interface CheckpointMeta {
  ready: boolean
  /** What is built in it: "Split the bill". */
  title: string
  /** Left out: every language. */
  langs?: PlLang[]
}

const METAS = import.meta.glob<{ default: CheckpointMeta }>('../../../learn/content/languages/checkpoints/*/meta.ts', { eager: true })
const PAGE = import.meta.glob<{ default: ComponentType<{ stage: string }> }>('../../../learn/content/languages/checkpoints/CheckpointPage.tsx')
const KEEP = import.meta.glob<{ default: ComponentType<{ lang: PlLang }> }>('../../../learn/content/languages/keep/KeepIt.tsx')

const DIR = '../../../learn/content/languages/checkpoints/'
/** The one page every checkpoint opens in, once part 23 has written it. */
export const loadCheckpointPage = Object.values(PAGE)[0]
export const loadKeepIt = Object.values(KEEP)[0]

/** A stage's checkpoint, or undefined while it isn't there. */
export function checkpointOf(stage: string, lang?: PlLang): CheckpointMeta | undefined {
  const meta = METAS[`${DIR}${stage}/meta.ts`]?.default
  if (!meta?.ready || !loadCheckpointPage) return undefined
  return !lang || !meta.langs || meta.langs.includes(lang) ? meta : undefined
}
export const checkpointHref = (stage: string) => `/learn/languages/checkpoint/${stage}`
export const checkpointItem = (stage: string) => `page:checkpoint/${stage}`
export const checkpointKnown = (stage: string) => `q:checkpoint/${stage}/known`
