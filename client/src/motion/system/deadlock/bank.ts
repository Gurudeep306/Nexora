/* The banker at work on the reader's own tables: a request is tried in pencil, then the rows are gone through, by the figure or by the reader. */
import type { Control, Input } from '../../compiler/view.ts'
import type { TablePanel, Tone } from '../../network/picture.ts'
import { system, type NetLesson, type SharedPanel } from '../picture.ts'
import { fits, need, pretend, readBank, verdict, walk, type Bank } from '../rules/banker.ts'

export interface Vault { banks: { name: string; lines: string[] }[] }
export const controls = (d: Vault): Control[] => [
  { kind: 'lines', key: 'bank', label: 'What is free, then each process: has / at most', max: 400, tries: d.banks },
  { kind: 'tap', key: 'order', label: 'Who ends next', options: [''], value: '' },
]
const stamp = (text: string) => [...text].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7).toString(36)
/** Numbers that stay on one line. */
const v = (a: number[]) => a.join('\u00a0')
const and = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`)

export function bank(_: Vault, input: Input): NetLesson {
  const first = readBank(input.bank)
  const id = stamp(input.bank)
  const m = input.order.match(/^(\w+):(\d*)$/)
  const mine = m && m[1] === id ? [...m[2]].map(Number) : undefined
  const names = first.who.map((w) => w.name)
  const c = system('Can everybody still end')
  const show = (b: Bank, free: number[], o: { order?: number[]; lit?: number; fit?: number[]; tone?: Tone; col?: number; tap?: boolean; ask?: 1 | 2 | 3 } = {}): [TablePanel, SharedPanel] => {
    const order = o.order ?? []
    return [
      {
        id: 'table', kind: 'table', cols: ['', 'has', 'at most', 'still needs', o.order ? 'fits?' : ''],
        rows: b.who.map((w, i) => {
          const gone = order.includes(i)
          const now = i === o.lit
          return {
            id: w.name, cells: [w.name, v(w.has), v(w.most), v(need(w)), !o.order ? '' : gone && !now ? `${order.indexOf(i) + 1}.` : now ? 'ends' : o.fit?.includes(i) ? 'yes' : 'no'],
            tone: now ? ('now' as const) : undefined,
            tones: [undefined, now && o.col === 1 ? o.tone : undefined, undefined, now && o.col === 3 ? o.tone : undefined, undefined],
            tap: o.tap && !gone && o.fit?.includes(i) ? { label: `${w.name} ends next`, set: { key: 'order', value: `${id}:${order.join('')}${i}` } } : undefined,
          }
        }),
      },
      {
        id: 'sum', kind: 'shared', beside: false,
        cells: [
          { id: 'free', name: 'free', v: v(free), tone: o.ask === 2 ? o.tone : undefined },
          ...(first.asks ? [{ id: 'ask', name: `${names[first.asks.who]} asks for`, v: v(first.asks.v), own: true }] : []),
          { id: 'order', name: 'order', v: order.length ? order.map((i) => names[i]).join(' ') : '–', own: true },
        ],
      },
    ]
  }
  let b = first
  const says = first.asks ? verdict(first) : undefined
  if (first.asks) {
    const { who, v: a } = first.asks
    const p = names[who]
    const left = need(first.who[who])
    if (says === 'more than it said') {
      c.step(`${p} asks for ${v(a)}: an error`, `It said it would never need more than ${v(first.who[who].most)}, so it may ask for ${v(left)} at most. This is not a case for waiting: the promise is broken.`, show(first, first.free, { lit: who, col: 3, tone: 'bad' }), { result: 'Refused: more than it said' })
      return c.done()
    }
    c.step(`${p} asks for ${v(a)}: within its promise`, `It may still ask for ${v(left)}. Each number is compared with the one in the same place.`, show(first, first.free, { lit: who, col: 3, tone: 'seen' }))
    if (says === 'not there') {
      c.step('That much is not free', `Free are ${v(first.free)}. ${p} waits, and nothing in the tables changes.`, show(first, first.free, { lit: who, tone: 'bad', ask: 2 }), { result: `${p} waits` })
      return c.done()
    }
    b = pretend(first)
    c.step('In pencil: as if it had been paid', `Free goes down to ${v(b.free)}, and ${p} has ${v(b.who[who].has)}. Nothing is really paid yet: now all rows are gone through.`, show(b, b.free, { lit: who, col: 1, tone: 'seen' }))
  } else c.step('What may each one still ask for?', `“Still needs” is “at most” minus “has”. The question: is there an order in which everybody gets all it needs?`, show(b, b.free))
  const intro = c.done().frames.length
  const w = walk(b, mine)
  const own = mine !== undefined
  for (let i = 0; i < w.order.length; i++) {
    const [p, free] = [w.order[i], w.free[i]]
    const can = w.fit[i]
    const name = names[p]
    const others = can.filter((q) => q !== p).map((q) => names[q])
    const after = w.order.slice(0, i + 1)
    const all = after.length === names.length
    c.step(`${name} can end: ${v(need(b.who[p]))} fits into ${v(free)}`, `${others.length ? `${and(others)} would fit, too; the answer is the same whoever goes first. ` : after.length < names.length ? 'Nobody else fits. ' : ''}${name} ends and gives back the ${v(b.who[p].has)} it had. Free: ${v(w.free[i + 1])}.`, show(b, w.free[i + 1], { order: after, lit: p, fit: b.who.flatMap((q, k) => (!after.includes(k) && fits(need(q), w.free[i + 1]) ? [k] : [])), tap: true }), { result: all ? (first.asks ? `Safe, so ${names[first.asks.who]} gets it` : `Safe: ${after.map((k) => names[k]).join(' → ')}`) : undefined })
  }
  if (w.stuck.length) c.step(`Free are ${v(w.free.at(-1)!)}, and nobody fits`, `${and(w.stuck.map((q) => names[q]))} ${w.stuck.length > 1 ? 'need' : 'needs'} more, and nobody else is left who could give something back. ${first.asks ? `The pencil marks are rubbed out, and ${names[first.asks.who]} waits, although it was all there.` : 'This is not a deadlock yet, but if all ask for the rest, it becomes one.'}`, show(b, w.free.at(-1)!, { order: w.order, fit: [] }), { result: first.asks ? `Unsafe, so ${names[first.asks.who]} waits` : 'Unsafe' })
  const lesson = c.done()
  if (own) lesson.at = Math.min(intro - 1 + w.order.length, lesson.frames.length - 1)
  return lesson
}
