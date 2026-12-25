import type { Block } from './types'
import type { CourseWord } from './content/languages/words'
import { inlineTokens } from './mdInline.ts'
import { everydayOf, isStepBlock, sentencesOf } from './ten.ts'

/** Where a course word stands in a sentence: the plain-text token it is in, and its letters there. */
export interface WordSpot {
  token: number
  from: number
  to: number
  word: CourseWord
}

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** The sentences of a page that never change, in reading order. Folds are left out: they open later. */
function sentences(blocks: Block[]): string[] {
  return blocks.flatMap((b) => {
    // Only the ones that are the same in every language: a language's own sentence keeps its words plain.
    if (isStepBlock(b)) {
      const everyday = everydayOf(b)
      return sentencesOf(b).filter((s) => typeof s === 'string' && !everyday.includes(s)) as string[]
    }
    if (b.t === 'viz') return b.caption ? [b.caption] : []
    if (b.t === 'breakit' || b.t === 'move' || b.t === 'project' || b.t === 'door') return typeof b.say === 'string' ? [b.say] : []
    if (b.t === 'arrange') return [b.goal]
    if (b.t === 'make') return [b.task]
    return b.t === 'only' ? sentences(b.blocks) : []
  })
}

/** The first place a page uses each word of the course, by the sentence it is in. `plain`: words that mean something else on this page. */
export function wordPlan(blocks: Block[], all: CourseWord[], plain: string[] = []): Map<string, WordSpot[]> {
  const words = all.filter((w) => !plain.includes(w.term))
  const left = words.map((word) => ({ word, re: new RegExp(`(?<![\\p{L}\\p{N}_-])(?:${[...word.forms].sort((a, b) => b.length - a.length).map(esc).join('|')})(?![\\p{L}\\p{N}_-])`, 'iu') }))
  const plan = new Map<string, WordSpot[]>()
  const read = (text: string) => {
    if (plan.has(text)) return
    const spots: WordSpot[] = []
    plan.set(text, spots)
    inlineTokens(text).forEach((t, token) => {
      // Bold and italic words are drawn as sentences of their own (md.tsx), so they are read the same way.
      if (t.k === 'bold' || t.k === 'italic') return read(t.inner)
      if (t.k !== 'text') return
      for (let i = 0; i < left.length; i++) {
        const m = left[i].re.exec(t.s)
        if (!m) continue
        const [from, to] = [m.index, m.index + m[0].length]
        // Two words that share letters: the one found first keeps them, the other waits for its next sentence.
        if (spots.some((s) => s.token === token && from < s.to && to > s.from)) continue
        spots.push({ token, from, to, word: left[i].word })
        left.splice(i--, 1)
      }
    })
    spots.sort((a, b) => a.token - b.token || a.from - b.from)
  }
  sentences(blocks).forEach(read)
  return plan
}
