import type { Block, Page } from './types'
import { isStepBlock, saidIn, sentencesOf } from './ten.ts'

/*
  How long a page takes. A page that gives its own `minutes` keeps them; a
  lesson of the languages course is worked out from what there is to do on it,
  so the number is never a guess that someone typed.
*/

/** Minutes for one of each: watching and answering, tapping, predicting, repairing, reading a project, arranging, writing, looking over what you wrote. */
const EACH: Partial<Record<Block['t'], number>> = { viz: 1, syntax: 0.5, bridge: 1, lab: 0.75, breakit: 1, project: 1, arrange: 1.25, make: 4, worked: 1, review: 1.5, move: 3, compare: 1 }
const PER_QUESTION = 0.4
const WORDS_A_MINUTE = 200

const words = (s = '') => s.split(/\s+/).filter(Boolean).length

function cost(b: Block): number {
  if (b.t === 'deeper') return 0 // a closed fold is for those who want it
  if (b.t === 'only') return blocksMinutes(b.blocks)
  if (b.t === 'check') return b.ids.length * PER_QUESTION
  if (isStepBlock(b)) return (EACH[b.t] ?? 0) + words(sentencesOf(b).map((s) => saidIn(s) || saidIn(Object.values(s)[0] ?? '')).join(' ')) / WORDS_A_MINUTE
  const text = b.t === 'md' || b.t === 'callout' ? b.md : b.t === 'viz' ? b.caption : b.t === 'make' ? b.task : b.t === 'arrange' ? b.goal : b.t === 'breakit' ? (b.say && (saidIn(b.say) || saidIn(Object.values(b.say)[0] ?? ''))) : b.t === 'move' ? b.say : undefined
  return (EACH[b.t] ?? 0) + words(text) / WORDS_A_MINUTE
}

export const blocksMinutes = (blocks: Block[]) => blocks.reduce((n, b) => n + cost(b), 0)

export const pageMinutes = (p: Page) => p.minutes ?? Math.max(1, Math.round(blocksMinutes(p.blocks)))
