/* Sentences of questions, one after the other: the reader taps the chapter that each one belongs to. */
import type { Control, Input } from '../../compiler/view.ts'
import { system, type NetLesson, type PicksPanel } from '../picture.ts'

export interface Signs { chapters: { name: string; about: string }[]; asks: { words: string; chapter: number; because: string }[] }
export const controls = (): Control[] => [{ kind: 'tap', key: 'go', label: 'Chapter', options: [''], value: '' }]
export const problems = (d: Signs) => (d.asks.every((a) => d.chapters[a.chapter]) ? [] : ['each question has one of the chapters'])

/** `go`: the number of every chapter tapped so far. */
export function tell(d: Signs, input: Input): NetLesson {
  const c = system('Which chapter is asked?')
  const go = [...(input.go ?? '')].map(Number).filter((k) => d.chapters[k])
  let [at, first, steps, seen, so, wrong] = [0, 0, 0, 0, '', new Set<number>()]
  const show = (i: number, right?: number): PicksPanel => ({
    id: 'q', kind: 'picks', title: d.asks[i].words,
    rows: d.chapters.map((x, k) => ({ id: `c${k}`, name: x.name, say: x.about, tone: k === right ? 'now' : wrong.has(k) ? 'gone' : undefined, set: right === undefined && !wrong.has(k) ? { key: 'go', value: `${so}${k}` } : undefined })),
  })
  const step = (...x: Parameters<typeof c.step>) => {
    c.step(...x)
    steps++
  }
  const ask = () => step(`Question ${at + 1} of ${d.asks.length}`, 'Which chapter does it belong to? Tap it.', [show(at)])
  ask()
  for (const [i, k] of go.entries()) {
    const a = d.asks[at]
    if (!a) break
    if (i === go.length - 1) seen = steps
    so += k
    if (k !== a.chapter) {
      wrong.add(k)
      step(`Not ${d.chapters[k].name.toLowerCase()}`, `Look again at the words: ${a.words} What is counted here, and what is shared?`, [show(at)])
      continue
    }
    if (!wrong.size) first++
    step(`Right: ${d.chapters[k].name.toLowerCase()}`, a.because, [show(at, k)], at === d.asks.length - 1 ? { result: `All ${d.asks.length} named, ${first} at the first tap` } : {})
    at++
    wrong = new Set()
    if (at < d.asks.length) ask()
  }
  const out = c.done()
  if (go.length) {
    out.at = seen
    out.on = true
  }
  return out
}
