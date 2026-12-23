/*
  Nexora Motion, regular expressions: Thompson's construction. The expression
  is read from the inside out; each operator joins finished machines with
  ε-arrows. Concatenation shares one state, so a chain stays short.
*/
import { EPS, type Machine } from '../automata/machine.ts'
import type { BuildStep } from '../automata/families.ts'
import { print, type Re } from './regex.ts'

export function thompson(r: Re, alphabet: string[]): { machine: Machine; steps: BuildStep[] } {
  const at: Record<string, [number, number]> = {}
  const delta: Record<string, Record<string, string[]>> = {}
  const steps: BuildStep[] = []
  let n = 0
  const state = (x: number, y: number) => {
    const id = String(++n)
    at[id] = [x, y]
    delta[id] = {}
    return id
  }
  const arrow = (p: string, c: string, q: string) => (delta[p][c] ??= []).push(q)
  /** Rows a machine needs, so that the two sides of a union never touch. */
  const rows = (x: Re): number => (x.k === 'alt' ? x.l.reduce((s, y) => s + rows(y), 0) : x.k === 'cat' ? Math.max(...x.l.map(rows)) : 'x' in x ? rows(x.x) + 0.35 : 1)
  const span = (x: Re): number => (x.k === 'cat' ? x.l.reduce((s, y) => s + span(y), 0) : x.k === 'alt' ? 2 + Math.max(...x.l.map(span)) : 'x' in x ? 2 + span(x.x) : 1)

  /** Draws x with its start at (px, py); `from` is a state that already ends the part before it. */
  const draw = (x: Re, px: number, py: number, from?: string): [string, string] => {
    const fresh = (...ids: string[]) => ids.filter((i) => i !== from)
    if (x.k === 'sym' || x.k === 'eps' || x.k === 'empty') {
      const s = from ?? state(px, py)
      const e = state(px + 1, py)
      const c = x.k === 'sym' ? x.c : EPS
      if (x.k !== 'empty') arrow(s, c, e)
      steps.push({ title: from ? `Then ${c}` : `One symbol: ${c}`, text: from ? `The end of the part before it is also the start of this one, so concatenation adds no extra state.` : 'The smallest machine: a start, an end, and one arrow.', states: fresh(s, e), arcs: x.k === 'empty' ? [] : [[s, c]] })
      return [s, e]
    }
    if (x.k === 'cat') {
      let end = from
      let start = from
      let cx = px
      for (const part of x.l) {
        const [s, e] = draw(part, cx, py, end)
        start ??= s
        end = e
        cx += span(part)
      }
      return [start!, end!]
    }
    if (x.k === 'alt') {
      const all = rows(x)
      let y = py - all / 2
      const widest = Math.max(...x.l.map(span))
      const sides = x.l.map((part) => {
        const h = rows(part)
        const made = draw(part, px + 1 + (widest - span(part)) / 2, y + h / 2)
        y += h
        return made
      })
      const s = from ?? state(px, py)
      const e = state(px + 2 + widest, py)
      for (const [a, b] of sides) {
        arrow(s, EPS, a)
        arrow(b, EPS, e)
      }
      steps.push({ title: `Union: ${print(x)}`, text: 'One start guesses a side with an ε-arrow, and both sides meet in one end. No symbol is read by a guess.', states: fresh(s, e), arcs: [[s, EPS], ...sides.map(([, b]) => [b, EPS] as [string, string])] })
      return [s, e]
    }
    const [a, b] = draw(x.x, px + 1, py)
    const s = from ?? state(px, py)
    const e = state(px + 2 + span(x.x), py)
    arrow(s, EPS, a)
    arrow(b, EPS, e)
    arrow(b, EPS, a)
    if (x.k === 'star') arrow(s, EPS, e)
    steps.push({
      title: `${x.k === 'star' ? 'Star' : 'One or more'}: ${print(x)}`,
      text: x.k === 'star' ? 'Two arrows do the work. The one going back allows another round. The one going past allows no round at all, so ε is accepted.' : 'The arrow going back allows another round. There is no way past, so at least one round is needed.',
      states: fresh(s, e),
      arcs: [[s, EPS], [b, EPS]],
    })
    return [s, e]
  }
  const [start, end] = draw(r, 0, 0)
  steps.push({ title: 'Mark the end as accepting', text: `One start and one accepting state, whatever the expression. This one has ${n} states.`, accept: [end] })
  // Number the states from left to right, so the picture reads in order.
  const order = Object.keys(at).sort((p, q) => at[p][0] - at[q][0] || at[p][1] - at[q][1])
  const label = Object.fromEntries(order.map((id, i) => [id, String(i + 1)]))
  return { machine: { alphabet, start, accept: [end], states: order.map((id) => ({ id, label: label[id], at: at[id] })), delta }, steps }
}
