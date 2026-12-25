import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rarr, rint } from '../../../algorithms/util'
import { typed, whole, wholes } from '../own'
import { stories } from './stories'

/*
 * HashMap and BTreeMap: what insert and get hand back, counting and grouping
 * through an entry, and a map that is always in order.
 */

const one = (all: string[]) => all[rint(0, all.length - 1)]
const words = (v: unknown, most = 5) => typed(v, new RegExp(`^[a-z]{1,5}( [a-z]{1,5}){2,${most - 1}}$`), `Type 3 to ${most} small words with spaces.`).split(' ')

/* ───────────── What do they hand back? ───────────── */

export const insert: Algorithm = {
  id: 'pl-rust-map-insert',
  title: 'What do they hand back?',
  blurb: 'A map from names to marks. Every question to it has two possible answers.',
  legend: { active: 'changed', compare: 'found' },
  inputs: [
    { name: 'k', label: 'Name', type: 'string', default: 'asha', hint: 'up to 5 letters' },
    { name: 'm', label: 'New mark', type: 'number', default: '85', min: 0, max: 99 },
  ],
  random: () => ({ k: one(['asha', 'tara', 'mina']), m: String(rint(50, 99)) }),
  code: {},
  run: (inp) => {
    const k = typed(inp.k, /^[a-z]{1,5}$/, 'Type a name of 1 to 5 small letters.')
    const m = whole(inp.m, 0, 99)
    if (k === 'ravi' || k === 'om') throw new Error('ravi and om are used already. Type another name.')
    return trace((t) => {
      const M = t.map('m', { label: 'marks' })
      const R = t.array('r', ['None'], { label: 'handed back', index: false })
      M.set(k, 82)
      M.mark(k, 'active')
      t.step('one', `insert puts ${k} in. There was nothing before, so it hands back None.`)
      M.clear()
      M.set('ravi', 91)
      M.mark('ravi', 'active')
      t.step('two', 'ravi is new as well.')
      t.ask({ q: `insert("${k}", ${m}): what comes back?`, answer: 'Some(82)', wrong: ['None', `Some(${m})`], why: 'A key has one value. The old one is pushed out, and you get it.' })
      M.clear()
      M.set(k, m)
      M.mark(k, 'active')
      R.set(0, 'Some(82)')
      R.role(0, null)
      t.step('again', `${k} has ${m} now, and the old mark comes back.`)
      M.clear()
      M.mark(k, 'compare')
      R.set(0, `Some(&${m})`)
      R.role(0, null)
      t.step('get', 'get only looks, so it hands back a &, wrapped in Some.')
      M.clear()
      R.set(0, 'None')
      R.role(0, null)
      t.step('none', 'om is not there. No error, just None.')
      t.step('after', 'So the compiler makes you say what should happen when a key is missing.')
    }, { snug: true })
  },
}

/* ───────────── Counting with entry ───────────── */

export const entry: Algorithm = {
  id: 'pl-rust-map-entry',
  title: 'Counting words',
  blurb: 'entry looks a key up once. or_insert fills the place if it is empty.',
  legend: { active: 'the entry', compare: 'this word', done: 'counted' },
  inputs: [{ name: 'w', label: 'Words', type: 'string', default: 'om tea om rice om', hint: '3 to 5 small words' }],
  random: () => ({ w: one(['om tea om rice om', 'a b b a', 'tea tea milk tea', 'red blue red']) }),
  code: {},
  run: (inp) => {
    const list = words(inp.w)
    const again = list.findIndex((w, i) => list.indexOf(w) < i)
    return trace((t) => {
      const W = t.array('w', list, { index: false })
      const M = t.map('m', { label: 'counts' })
      list.forEach((w, i) => {
        W.clear()
        M.clear()
        for (let j = 0; j < i; j++) W.role(j, 'done')
        W.role(i, 'compare')
        if (i === (again < 0 ? list.length - 1 : again)) t.ask({ q: again < 0 ? `${w} comes for the first time. What does or_insert(0) do?` : `${w} is there already. What does or_insert(0) do?`, answer: again < 0 ? 'Puts a 0 in' : 'Nothing to the count', wrong: again < 0 ? ['Nothing', 'Puts a 1 in'] : ['Sets it back to 0', 'Adds a second one'], why: 'It fills only an empty place, and hands back a &mut to the count either way.' })
        const old = M.get(w) as number | undefined
        if (old === undefined) {
          M.set(w, 0)
          M.mark(w, 'active')
          t.step('entry', `No ${w} yet, so or_insert puts a 0 in.`)
          M.clear()
        }
        M.set(w, (old ?? 0) + 1)
        M.mark(w, 'active')
        t.step('add', `The * goes to the count itself: ${old ?? 0} becomes ${(old ?? 0) + 1}.`)
      })
      W.clear()
      M.clear()
      t.step('after', 'One line for both cases, and each word is looked up only once.')
    }, { snug: true })
  },
}

/* ───────────── Grouping ───────────── */

export const group: Algorithm = {
  id: 'pl-rust-map-group',
  title: 'Grouping words',
  blurb: 'The value of each key is a list. Words go into the list of their first letter.',
  legend: { active: 'the list', compare: 'this word', done: 'filed' },
  inputs: [{ name: 'w', label: 'Words', type: 'string', default: 'tea rice tulsi milk', hint: '3 to 5 small words' }],
  random: () => ({ w: one(['tea rice tulsi milk', 'anu om asha', 'red blue rose bus', 'fig nut fir']) }),
  code: {},
  run: (inp) => {
    const list = words(inp.w)
    return trace((t) => {
      const W = t.array('w', list, { index: false })
      const M = t.map('m', { label: 'groups' })
      const lists: Record<string, string[]> = {}
      list.forEach((w, i) => {
        const k = w[0]
        W.clear()
        M.clear()
        for (let j = 0; j < i; j++) W.role(j, 'done')
        W.role(i, 'compare')
        const fresh = !lists[k]
        if (i === list.length - 1) t.ask({ q: `${w} belongs under ${k}. What happens first?`, answer: fresh ? 'An empty list is made' : 'Its list is found', wrong: fresh ? ['Its list is found', 'An error'] : ['A new list replaces it', 'An error'], why: 'or_default makes an empty list only if the key is not there.' })
        lists[k] = [...(lists[k] ?? []), w]
        M.set(k, `[${lists[k].join(', ')}]`)
        M.mark(k, 'active')
        t.step('file', fresh ? `No list for ${k} yet. or_default makes an empty one, and ${w} goes in.` : `There is a list for ${k}, and ${w} joins it.`)
      })
      W.clear()
      M.clear()
      t.step('after', 'The same line works for the first word of a group and for all others.')
    }, { snug: true })
  },
}

/* ───────────── A map in order ───────────── */

export const order: Algorithm = {
  id: 'pl-rust-map-order',
  title: 'A map in order',
  blurb: 'Bus times go in as they come. A BTreeMap keeps its keys sorted.',
  legend: { active: 'new', window: 'in the range', compare: 'the next bus' },
  inputs: [
    { name: 'a', label: 'Times', type: 'array', default: '14 9 17 11', maxLen: 6 },
    { name: 'x', label: 'Now', type: 'number', default: '12', min: 0, max: 23 },
  ],
  random: () => ({ a: rarr(rint(3, 6), 5, 22).join(' '), x: String(rint(5, 22)) }),
  code: {},
  run: (inp) => {
    const a = wholes(inp.a, 3, 6, 0, 23)
    const x = whole(inp.x, 0, 23)
    return trace((t) => {
      const V = t.array('v', [a[0]], { label: 'keys of the map', index: false })
      V.role(0, 'active')
      t.step('put', `${a[0]} is the first key.`)
      const keys = [a[0]]
      for (const n of a.slice(1)) {
        V.clear()
        if (keys.includes(n)) {
          t.step('put', `${n} is a key already, so there is still one of it.`)
          continue
        }
        keys.push(n)
        keys.sort((p, r) => p - r)
        const at = keys.indexOf(n)
        V.insert(at, n)
        V.role(at, 'active')
        t.step('put', `${n} goes straight to its place in the order.`)
      }
      V.clear()
      t.step('loop', 'A loop over the map always goes from the smallest to the largest key.')
      const from = keys.findIndex((k) => k >= x)
      t.ask({ q: `Now it is ${x}. What does range(${x}..).next() find?`, answer: from < 0 ? 'None' : `The bus at ${keys[from]}`, wrong: from < 0 ? [`The bus at ${keys[keys.length - 1]}`, 'An error'] : [from > 0 ? `The bus at ${keys[0]}` : 'None', `Only a bus at exactly ${x}`], why: 'It walks down to the first key that is not smaller, without looking at the others.' })
      if (from >= 0) {
        V.range([{ from, to: keys.length - 1, role: 'window', label: `from ${x} on` }])
        V.role(from, 'compare')
        t.step('range', `The range begins at ${keys[from]}. That is the next bus.`)
      } else t.step('range', 'No key is that large, so the range is empty.')
      V.clear()
      V.range([])
      t.step('after', 'A HashMap could not answer that without looking at every key.')
    }, { snug: true })
  },
}

export const algorithms: Algorithm[] = [...stories, insert, entry, group, order]
