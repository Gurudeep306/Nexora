/* Superkeys, counted on a grid of all sets of attributes. */
import { view, type Views } from '../../compiler/view.ts'
import { db, type AnyPanel, type Tone } from '../picture.ts'
import { attrs, show } from '../rules/fd.ts'
import { subsets } from '../rules/nf.ts'
import { cases, chosen, formula, list, many, raised, tablePanel } from './words.ts'

interface Case { name: string; schema: string; keys: string[] }
const has = (a: string[], b: string[]) => b.every((x) => a.includes(x))
/** All sets on a grid: the last two attributes across, the others down. */
function grid(all: string[], tone: (s: string[]) => Tone | undefined, shown: (s: string[]) => boolean = () => true) {
  const across = subsets(all.slice(-2))
  const down = subsets(all.slice(0, -2))
  return tablePanel('g', ['', ...across.slice(1).map((s) => `+${show(s)}`)], down.map((d, i) => {
    const sets = across.map((x) => [...d, ...x])
    return { id: `r${i}`, cells: sets.map((s) => (shown(s) ? show(s) || '∅' : '·')), tones: sets.map((s) => (shown(s) ? tone(s) : undefined)) }
  }))
}

export const views: Views = {
  /** One key: every other attribute is a switch. */
  switches: view<{ tables: Case[] }>({
    controls: (d) => cases('table', 'Table', d.tables),
    make: (d, input) => {
      const t = chosen(d.tables, input.table)
      const [all, key] = [attrs(t.schema), attrs(t.keys[0])]
      const free = all.filter((a) => !key.includes(a))
      const n = db(`Superkeys with the key ${show(key)}`)
      const at = (k: number, last = false): AnyPanel[] => {
        const on = free.slice(0, k)
        const now = free[k - 1]
        const in_ = (s: string[]) => has(s, key) && s.every((a) => key.includes(a) || on.includes(a))
        return [grid(all, (s) => (last ? (has(s, key) ? 'done' : 'gone') : in_(s) ? (!now || s.includes(now) ? 'now' : 'done') : undefined)), formula(String.raw`${k ? `2^{${k}}` : '1'} = \now{${2 ** k}}`)]
      }
      n.step(`${show(key)} alone`, `The smallest superkey is the key itself. Every other superkey contains ${show(key)} and something more.`, at(0), { result: '1 superkey' })
      free.forEach((a, i) => n.step(`Switch ${a} on or off`, `Each superkey so far exists once without ${a} and once with it. The number doubles.`, at(i + 1), { result: `${2 ** (i + 1)} superkeys` }))
      n.step(`${many(2 ** free.length, 'superkey')} of ${2 ** all.length} sets`, `${free.length ? `${many(free.length, 'attribute')} outside the key, each in or out` : 'The key takes every attribute, so nothing is free'}. A set without all of ${show(key)} is none.`, at(free.length, true), { result: `2${raised(free.length)} = ${2 ** free.length}` })
      return n.done()
    },
  }),
  /** Several keys: what holds two of them was counted twice. */
  overlap: view<{ tables: Case[] }>({
    problems: (d) => d.tables.flatMap((t) => (t.keys.length < 2 || t.keys.length > 3 ? [`${t.name}: two or three keys`] : [])),
    controls: (d) => cases('table', 'Table', d.tables),
    make: (d, input) => {
      const t = chosen(d.tables, input.table)
      const all = attrs(t.schema)
      const ks = t.keys.map(attrs)
      const big = all.length > 5
      const n = db(`Superkeys with the keys ${list(ks.map(show))}`)
      const holding = (some: string[][]) => 2 ** (all.length - new Set(some.flat()).size)
      const terms: { some: string[][]; sign: number }[] = []
      for (let m = 1; m <= ks.length; m++) for (const s of subsets(ks.map((_, i) => String(i))).filter((x) => x.length === m)) terms.push({ some: s.map((i) => ks[Number(i)]), sign: m % 2 ? 1 : -1 })
      const tex = (k: number) => terms.slice(0, k + 1).map((x, i) => `${i ? (x.sign > 0 ? ' + ' : ' - ') : ''}${i === k ? String.raw`\now{${holding(x.some)}}` : holding(x.some)}`).join('')
      const sum = (k: number) => terms.slice(0, k + 1).reduce((s, x) => s + x.sign * holding(x.some), 0)
      const at = (k: number): AnyPanel[] => {
        const now = terms[k]
        return [
          ...(big ? [] : [grid(all, (s) => {
            const n_ = ks.filter((x, i) => i <= k && has(s, x)).length
            return !now ? (ks.some((x) => has(s, x)) ? 'done' : 'gone') : now.some.every((x) => has(s, x)) ? (now.sign > 0 ? 'now' : 'bad') : n_ ? 'done' : undefined
          })]),
          formula(`${now ? tex(k) : tex(terms.length)} = ${sum(Math.min(k, terms.length - 1))}`),
        ]
      }
      terms.forEach((x, k) => {
        const u = all.filter((a) => x.some.some((s) => s.includes(a)))
        const free = all.length - u.length
        const why = `${free ? many(free, 'attribute') : 'No attribute'} ${free < 2 ? 'is' : 'are'} free, so ${2 ** free} ${free ? 'sets contain' : 'set contains'} ${show(u)}.`
        if (x.some.length === 1) n.step(`All sets with ${show(x.some[0])}`, `${why}${k ? ' Some of them were counted before.' : ''}`, at(k))
        else if (x.some.length === 2) n.step(`${show(u)} holds ${list(x.some.map(show))}`, `${why} Counted for both keys, so take that away once.`, at(k))
        else n.step('All three keys at once', `${why} What holds all three came in three times and went out three times. Put it back once.`, at(k))
      })
      const total = subsets(all).filter((s) => ks.some((k) => has(s, k))).length
      n.step(`${total} superkeys`, 'Every set with at least one key inside, each counted once.', at(terms.length), { result: `${total} of ${2 ** all.length} sets` })
      return n.done()
    },
  }),
}
