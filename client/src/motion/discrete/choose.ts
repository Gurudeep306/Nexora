/*
  Nexora Motion, discrete: three small tasks and the tree of choices, shared by
  chapters 3 and 5. `choose` asks for one answer per gap, `tray` lets the reader
  tap the right cards. A wrong answer is told its own reason.
*/
import { view } from '../compiler/view.ts'
import { motion, type Motion } from '../record.ts'
import { Net, type Places } from './net/net.ts'
import { tapped, tapText, type NetTap } from './net/picture.ts'

interface Gap {
  label: string
  options?: string[]
  answer: string
  /** Said when this gap is wrong: the reason, not the answer. */
  why: string
}
interface Choose {
  ask: string
  lines?: string[]
  clue?: string
  gaps: Gap[]
  right: string
}
const plain = (s = '') => s.replace(/\s/g, '').toLowerCase()

export const choose = view<Choose>({
  problems: (d) => d.gaps.filter((g) => !g.why).map((g) => `the gap “${g.label}” needs a why`),
  task: (d) => ({
    ask: d.ask,
    lines: d.lines,
    clue: d.clue,
    gaps: d.gaps.map((g, i) => ({ key: `g${i}`, label: g.label, options: g.options, max: 12 })),
    answer: Object.fromEntries(d.gaps.map((g, i) => [`g${i}`, g.answer])),
    check(given) {
      const bad = d.gaps.find((g, i) => plain(given[`g${i}`]) !== plain(g.answer))
      return bad ? { ok: false, say: `Not yet: ${bad.label}. ${bad.why}` } : { ok: true, say: d.right }
    },
  }),
})

interface Tray {
  ask: string
  clue?: string
  cards: { text: string; yes?: boolean; why: string }[]
  right: string
}
export const tray = view<Tray>({
  problems: (d) => (d.cards.some((c) => c.yes) ? d.cards.filter((c) => c.text.length > 14).map((c) => `the card “${c.text}” is longer than 14 characters`) : ['no card is right']),
  task(d) {
    const ids = d.cards.map((_, i) => 'abcdefghij'[i])
    const at: Places = Object.fromEntries(ids.map((id, i) => [id, [(i % 2) * 1.35, Math.floor(i / 2) * 0.48]]))
    const n = new Net(motion({ id: 'tray', eyebrow: '', title: '' }), at)
    ids.forEach((id, i) => n.label(id, d.cards[i].text))
    const tap: NetTap = { key: 'c', picture: n.picture(), pick: 'nodes' }
    return {
      ask: d.ask,
      clue: d.clue,
      tap,
      gaps: [],
      answer: { c: tapText(new Map(ids.filter((_, i) => d.cards[i].yes).map((id) => [id, 1])), false) },
      check({ c }) {
        const on = tapped(c ?? '')
        const extra = d.cards.find((x, i) => !x.yes && on.has(ids[i]))
        if (extra) return { ok: false, say: `${extra.text} does not belong. ${extra.why}` }
        const left = d.cards.filter((x, i) => x.yes && !on.has(ids[i])).length
        return left ? { ok: false, say: `Everything you chose is right, but ${left} more ${left === 1 ? 'card belongs' : 'cards belong'}.` } : { ok: true, say: d.right }
      },
    }
  },
})

export interface Level {
  /** Who chooses here ("f(1)", "Element 1"). */
  name: string
  why: string
}
/** Most ends a tree of choices may have on a phone. */
export const ENDS = 12

/**
 * A tree of choices that grows sideways, one level a step. `picks` gives what
 * is left to choose after a path; `end` writes a finished path.
 */
export function choiceTree(m: Motion, levels: Level[], picks: (path: string[]) => string[], end: (path: string[]) => string, finish: (ends: string[][]) => [string, string], wide = 0.72) {
  let paths: string[][] = [[]]
  const all = [paths]
  for (let k = 0; k < levels.length; k++) all.push((paths = paths.flatMap((p) => picks(p).map((x) => [...p, x]))))
  if (paths.length > ENDS) throw new Error(`That is ${paths.length} ends; the tree has room for ${ENDS}. Make a number smaller.`)
  if (!paths.length) throw new Error('No path reaches the end: somebody has nothing left to choose.')
  const id = (p: string[]) => `/${p.join('/')}`
  const y = new Map<string, number>()
  paths.forEach((p, i) => y.set(id(p), i * 0.4))
  for (const row of [...all].reverse().slice(1))
    for (const p of row) {
      const kids = picks(p).map((x) => y.get(id([...p, x]))!)
      y.set(id(p), kids.length ? (kids[0] + kids[kids.length - 1]) / 2 : 0)
    }
  const n = new Net(m, { '/': [0, y.get('/')!] })
  n.label('/', '')
  n.step('Nothing is chosen yet', `${levels.length} choices follow, one after the other. Each path to the end is one result.`)
  levels.forEach((l, k) => {
    n.calm(true)
    for (const p of all[k + 1]) {
      n.add(id(p), [(k + 1) * wide, y.get(id(p))!], { label: p[k], tone: 'now' })
      n.join(id(p.slice(0, -1)), id(p))
    }
    const each = [...new Set(all[k].map((p) => picks(p).length))]
    n.step(`${l.name}: ${each.join(' or ')} ${each.length === 1 && each[0] === 1 ? 'choice' : 'choices'} each, ${all[k + 1].length} so far`, l.why)
  })
  n.calm(true)
  for (const p of paths) n.label(id(p), end(p)).mark(id(p), 'on')
  n.step(...finish(paths))
  return n.done()
}

/** A tree of choices written by the author: every item with what it may choose. */
export const picks = view<{ heading: string; items: { name: string; picks: string[]; why: string }[]; join?: string; wide?: number; end: string }>({
  make(d) {
    const m = motion({ id: 'picks', eyebrow: 'Counting', title: d.heading })
    const end = (p: string[]) => p.flatMap((x, i) => (x === 'in' ? [d.items[i].name] : x === 'out' ? [] : [x])).join(d.join ?? '') || '∅'
    const all = d.items.map((i) => i.picks.length)
    return choiceTree(m, d.items, (p) => d.items[p.length].picks, end, (ends) => [`${all.join(' · ')} = ${ends.length}`, d.end], d.wide ?? 0.8)
  },
})
