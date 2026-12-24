import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Popover, PopoverContent, PopoverDescription, PopoverTitle, PopoverTrigger } from '@/components/sc/popover'
import type { Block } from '../../types'
import { WordMarks } from '../../md'
import { wordPlan } from '../../wordPlan'
import type { CourseWord } from '../../content/languages/words'

/**
 * Underlines each word of the course the first time a page uses it (PLAN §10).
 * The other courses share this reader, so the list is downloaded only when `on`.
 */
export function CourseWords({ blocks, plain, on, children }: { blocks: Block[]; plain?: string[]; on: boolean; children: ReactNode }) {
  const [words, setWords] = useState<CourseWord[]>([])
  useEffect(() => {
    if (!on) return
    let here = true
    // Without the list the lesson reads as before, so a failed download needs no message.
    import('../../content/languages/words').then((m) => here && setWords(m.WORDS), () => {})
    return () => {
      here = false
    }
  }, [on])
  const plan = useMemo(() => wordPlan(blocks, words, plain), [blocks, words, plain])
  const mark = useMemo(
    () => (sentence: string, token: number, s: string) => {
      const spots = plan.get(sentence)?.filter((x) => x.token === token)
      if (!spots?.length) return s
      const out: ReactNode[] = []
      let at = 0
      for (const x of spots) {
        out.push(s.slice(at, x.from), <Word key={x.from} word={x.word}>{s.slice(x.from, x.to)}</Word>)
        at = x.to
      }
      return [...out, s.slice(at)]
    },
    [plan],
  )
  return <WordMarks.Provider value={words.length ? mark : null}>{children}</WordMarks.Provider>
}

/** One word: tap it for its meaning. */
function Word({ word, children }: { word: CourseWord; children: string }) {
  return (
    <Popover>
      <PopoverTrigger className="plb-word">{children}</PopoverTrigger>
      <PopoverContent className="plb-meaning" side="top" align="start">
        <PopoverTitle className="plb-meaning-t">{word.term}</PopoverTitle>
        <PopoverDescription className="plb-meaning-d">{word.en}</PopoverDescription>
        <p className="plb-meaning-d" lang="hi">{word.hi}</p>
      </PopoverContent>
    </Popover>
  )
}
