import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { typed, whole } from '../own'
import { stories } from './stories'

/*
 * Maps: a lookup that says whether the key was there, a missing key that
 * reads as an empty slice, a walk in no fixed order, and a value that comes
 * out as a copy.
 */

const pick = <T,>(xs: T[]): T => xs[rint(0, xs.length - 1)]

/* ───────────── v, ok ───────────── */

export const ok: Algorithm = {
  id: 'pl-go-mp-ok',
  title: 'Two answers to one question',
  blurb: 'A map never complains about a missing key. It gives back a zero, and says so if you ask.',
  legend: { active: 'the key is there' },
  inputs: [{ name: 'k', label: 'Look up', type: 'string', default: 'water', hint: 'tea, water, or something else' }],
  random: () => ({ k: pick(['tea', 'water', 'cake', 'soup']) }),
  code: {},
  run: (inp) => {
    const k = typed(inp.k, /^\w{1,8}$/, 'Type one word of at most 8 letters.')
    return trace((t) => {
      const M = t.map('price', { label: 'price' }).set('tea', 20).set('water', 0)
      const A = t.grid('r', [['–', '–']], { colLabels: ['v', 'ok'] })
      const hit = M.has(k)
      const v = hit ? Number(M.get(k)) : 0
      t.step('start', 'Tea costs 20. Water is free: its price is 0.')
      if (hit) M.mark(k, 'active')
      t.step('look', hit ? `${k} is one of the keys.` : `${k} is none of the keys. No error, and nothing is added.`)
      t.ask({ q: `What are v and ok for ${k}?`, answer: `${v} ${hit}`, wrong: hit ? [`${v} false`, `${v + 5} true`] : ['0 true', 'an error'], why: hit ? 'ok is about the key, not about the value.' : 'A missing key gives the zero of the type, and ok is false.' })
      A.set(0, 0, v)
      A.set(0, 1, String(hit))
      t.print(`${v} ${hit}`)
      t.step('result', hit ? `v is ${v}, and ok is true: this ${v} really stands in the map.` : 'v is 0, and ok is false: this 0 means nothing.')
      M.clear()
      t.step('after', `${hit ? 'Sold.' : 'Not sold.'} A 0 alone cannot tell free water from missing cake. ok can.`)
    }, { snug: true })
  },
}

/* ───────────── Groups grow out of nothing ───────────── */

export const group: Algorithm = {
  id: 'pl-go-mp-group',
  title: 'Groups that make themselves',
  blurb: 'A missing key reads as an empty slice. append can work with that.',
  legend: { active: 'read now', write: 'put back' },
  inputs: [{ name: 'w', label: 'Words', type: 'string', default: 'tea milk egg rice', hint: '1 to 5 short words' }],
  random: () => ({ w: pick(['tea egg milk', 'red blue tan pink', 'one two three', 'up at noon']) }),
  code: {},
  run: (inp) => {
    const ws = typed(inp.w, /^[a-z]{1,6}(\s+[a-z]{1,6}){0,4}$/, 'Type 1 to 5 words, each of at most 6 small letters.').split(/\s+/)
    return trace((t) => {
      const W = t.array('w', ws, { label: 'words', index: false })
      const M = t.map('g', { label: 'groups, by length' })
      const by = new Map<number, string[]>()
      t.step('start', 'The map is empty. Nobody prepares a slice for any length.')
      ws.forEach((w, i) => {
        const n = w.length
        const had = by.get(n)
        W.clear().role(i, 'active')
        M.clear()
        if (i === 1 || ws.length === 1)
          t.ask({ q: `${w} has ${n}. What does groups[${n}] give now?`, answer: had ? `[${had.join(' ')}]` : 'an empty slice', wrong: [had ? 'an empty slice' : `[${w}]`, 'an error'], why: had ? 'The key is there already, so the old slice comes out.' : 'The key is missing, so the zero of a slice comes out: no items.' })
        t.step('read', had ? `${w}: groups[${n}] is [${had.join(' ')}].` : `${w}: there is no key ${n}. It reads as an empty slice.`)
        const now = [...(had ?? []), w]
        by.set(n, now)
        W.clear()
        M.set(n, now.join(' ')).mark(n, 'write')
        t.step('put', had ? `append makes it longer, and it goes back under ${n}.` : `append adds ${w}, and the slice goes in under ${n}. Now the key exists.`)
      })
      M.clear()
      t.print(`map[${[...by.keys()].sort((a, b) => a - b).map((n) => `${n}:[${by.get(n)!.join(' ')}]`).join(' ')}]`)
      t.step('after', 'One line does it all, with no question whether the key is new.')
    }, { snug: true })
  },
}

/* ───────────── A walk in no order ───────────── */

const AGES: [string, number][] = [['ravi', 12], ['asha', 11], ['mina', 13]]

export const order: Algorithm = {
  id: 'pl-go-mp-order',
  title: 'A walk that starts anywhere',
  blurb: 'range over a map begins at a place picked by chance. Here you pick it.',
  legend: { active: 'visited now', done: 'visited' },
  inputs: [{ name: 's', label: 'Chance says', type: 'number', default: '2', min: 0, max: 2, hint: '0 to 2' }],
  random: () => ({ s: String(rint(0, 2)) }),
  code: {},
  run: (inp) => {
    const s = whole(inp.s, 0, 2)
    return trace((t) => {
      const M = t.map('age', { label: 'age' })
      AGES.forEach(([n, a]) => M.set(n, a))
      const N = t.array('names', [], { label: 'names', capacity: 3, index: false })
      t.step('start', 'Three names in a map. Where will range begin?')
      const seen: string[] = []
      for (let i = 0; i < 3; i++) {
        const [n] = AGES[(s + i) % 3]
        M.clear()
        seen.forEach((x) => M.mark(x, 'done'))
        M.mark(n, 'active')
        seen.push(n)
        N.push(n)
        t.step('walk', i ? `Then ${n}.` : `This time with ${n}. In the next run it may be someone else.`)
      }
      t.ask({ q: 'Now sort names. Who comes first?', answer: 'asha', wrong: AGES.map(([n]) => n).filter((n) => n !== 'asha').slice(0, 2), why: 'Sorting does not care in which order the names arrived.' })
      M.clear()
      const sorted = AGES.map(([n]) => n).sort()
      sorted.forEach((n, i) => {
        const j = N.values().indexOf(n)
        if (j !== i) N.swap(i, j)
      })
      t.step('sort', 'The names are a slice, and a slice can be sorted.')
      sorted.forEach((n) => t.print(`${n} ${M.get(n)}`))
      t.step('print', 'Go through the sorted names, and look up each age. The same output every time.')
    }, { snug: true })
  },
}

/* ───────────── A copy comes out ───────────── */

export const copy: Algorithm = {
  id: 'pl-go-mp-copy',
  title: 'A copy comes out',
  blurb: 'Reading from a map copies the value. A change has to be put back.',
  legend: { active: 'the copy', write: 'put back' },
  inputs: [{ name: 'n', label: 'Stamps of asha', type: 'number', default: '3', min: 0, max: 9 }],
  random: () => ({ n: String(rint(0, 9)) }),
  code: {},
  run: (inp) => {
    const n = whole(inp.n, 0, 9)
    return trace((t) => {
      const S = t.calls('s')
      S.push('main').object('m', 'cards, the map', { asha: n, ravi: 5 })
      t.step('start', 'Each value is a small record with one field, stamps.')
      S.set('c', n).role('c', 'active')
      t.step('get', 'c gets a copy of asha’s card.')
      S.clear().set('c', n + 1).role('c', 'active')
      t.step('change', `c.stamps goes up to ${n + 1}.`)
      t.ask({ q: 'How many stamps does the map hold for asha?', answer: String(n), wrong: [String(n + 1), '0'], why: 'Only the copy has changed.' })
      S.clear()
      t.print(String(n))
      t.step('look', `Still ${n}. The map knows nothing about c.`)
      S.put('m', 'asha', n + 1)
      t.step('put', 'cards["asha"] = c puts the whole card back.')
      S.clear()
      t.print(String(n + 1))
      t.step('after', 'Take it out, change it, put it back.')
    }, { snug: true })
  },
}

export const algorithms: Algorithm[] = [...stories, ok, group, order, copy]
