import { trace } from '../../../engine/tracer'
import type { Algorithm, Inputs } from '../../../engine/types'
import { rarr, rint } from '../../../algorithms/util'

/*
 * The STL in one picture: find walking from begin to end, one loop over two
 * containers, an algorithm that asks your function, and an iterator left
 * behind when the vector moves.
 */

const num = (v: unknown, d: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, Math.trunc(typeof v === 'number' && Number.isFinite(v) ? v : d)))
const list = (inp: Inputs, d: number[], max: number) => (Array.isArray(inp.a) && inp.a.length ? (inp.a as number[]).slice(0, max) : d)

/* ───────────── find: container, iterators, algorithm ───────────── */

export const find: Algorithm = {
  id: 'pl-cpp-stl-find',
  title: 'An algorithm walks, a container holds',
  blurb: 'std::find gets two places, begin and end. It never learns that they belong to a vector.',
  legend: { active: 'looking here', found: 'found', done: 'looked at', dim: 'end: no item here' },
  inputs: [
    { name: 'a', label: 'v', type: 'array', default: '7 3 9 4', maxLen: 6 },
    { name: 'x', label: 'Look for', type: 'number', default: '9', min: 0, max: 99 },
  ],
  random: () => {
    const a = rarr(rint(3, 6), 1, 20)
    return { a: a.join(' '), x: String(rint(0, 2) ? a[rint(0, a.length - 1)] : 99) }
  },
  code: {},
  run: (inp) => {
    const a = list(inp, [7, 3, 9, 4], 6)
    const x = num(inp.x, 9, 0, 99)
    return trace((t) => {
      const A = t.array('v', [...a, 'end'], { label: 'v' })
      const paint = (i: number) => {
        A.clear().role(a.length, 'dim')
        for (let k = 0; k < i; k++) A.role(k, 'done')
      }
      paint(0)
      t.step('start', `The container: a vector with ${a.length} item${a.length === 1 ? '' : 's'}. end is the place just after the last one.`)
      let i = 0
      for (; i < a.length; i++) {
        paint(i)
        A.role(i, 'active').ptr('it', i)
        if (a[i] === x) break
        t.step('look', i ? `Next place: ${a[i]}. Not ${x}.` : `find starts at begin. ${a[i]} is not ${x}.`)
      }
      paint(i)
      A.ptr('it', i)
      t.ask({
        q: `What does find hand back for ${x}?`,
        answer: i < a.length ? `the place of the ${x}` : 'the place end',
        wrong: [i < a.length ? 'the place end' : 'the place of the last item', `the number ${x}`, i < a.length ? 'true' : '-1'],
        why: 'find always answers with a place. end is its way to say "not here".',
      })
      if (i < a.length) {
        A.role(i, 'found')
        t.step('look', `${x} is here. find stops and hands back this place.`)
        t.print(`found at ${i}`)
        t.step('hit', `The place is not end, so ${x} was found, ${i} step${i === 1 ? '' : 's'} from begin.`)
      } else {
        t.step('look', `No item is left. find hands back end.`)
        t.print('not there')
        t.step('miss', `The place is end. That means: ${x} is not in v.`)
      }
    })
  },
}

/* ───────────── One loop, two containers ───────────── */

export const walk: Algorithm = {
  id: 'pl-cpp-stl-walk',
  title: 'The same loop over two containers',
  blurb: '++it means "the next item". In a vector that is the next box, in a list the box the arrow leads to.',
  legend: { active: 'it is here', done: 'already added' },
  inputs: [{ name: 'a', label: 'Items', type: 'array', default: '5 8 2', maxLen: 4 }],
  random: () => ({ a: rarr(rint(2, 4), 1, 20).join(' ') }),
  code: {},
  run: (inp) => {
    const a = list(inp, [5, 8, 2], 4)
    return trace((t) => {
      const V = t.array('v', a, { label: 'std::vector' })
      const L = t.list('l', a, { label: 'std::list', showHead: false })
      const ids = L.ids()
      let sum = 0
      t.step('start', 'Two containers with the same items: one row of boxes, and boxes joined by arrows.', { sum })
      a.forEach((x, i) => {
        V.clear()
        L.clear()
        for (let k = 0; k < i; k++) {
          V.role(k, 'done')
          L.role(ids[k], 'done')
        }
        V.ptr('it', i)
        L.ptr('it', ids[i])
        t.step('test', i ? `++it: one box to the right, or along the arrow. Not at end yet.` : 'it starts at begin. It is not at end, so go in.', { sum })
        V.role(i, 'active')
        sum += x
        t.step('body', `*it is the item at this place: ${x}. The sum is ${sum}.`, { sum })
      })
      t.ask({ q: 'Every item is added. Where does one more ++it go?', answer: 'To end, just after the last item', wrong: ['It stays on the last item', 'Back to begin'], why: 'end is a real place to stand on, but there is no item to read there.' })
      V.clear()
      L.clear()
      V.ptr('it', null)
      L.ptr('it', undefined)
      a.forEach((_, k) => {
        V.role(k, 'done')
        L.role(ids[k], 'done')
      })
      t.step('exit', 'it has reached end. Leave the loop.', { sum })
      t.print(String(sum))
      t.step('after', 'Same loop, same answer. The loop never asked which container it was.', { sum })
    })
  },
}

/* ───────────── count_if asks your function ───────────── */

export const countIf: Algorithm = {
  id: 'pl-cpp-stl-count',
  title: 'You bring the question, the algorithm asks it',
  blurb: 'count_if does the walking and the counting. The lambda only answers yes or no for one item.',
  legend: { active: 'asking about this one', done: 'yes', dim: 'no' },
  inputs: [
    { name: 'a', label: 'marks', type: 'array', default: '72 35 90 58', maxLen: 6 },
    { name: 'p', label: 'Pass mark', type: 'number', default: '40', min: 0, max: 100 },
  ],
  random: () => ({ a: rarr(rint(3, 6), 10, 99).join(' '), p: String(rint(3, 7) * 10) }),
  code: {},
  run: (inp) => {
    const a = list(inp, [72, 35, 90, 58], 6)
    const p = num(inp.p, 40, 0, 100)
    return trace((t) => {
      const A = t.array('marks', a, { label: 'marks' })
      const Y = t.array('says', [], { label: 'passed(m) says', capacity: a.length, index: false })
      let n = 0
      t.step('start', 'count_if gets a range and a question: did this mark pass?', { count: n })
      a.forEach((m, i) => {
        A.clear().role(i, 'active')
        Y.clear()
        const yes = m >= p
        t.step('ask', `Is ${m} at least ${p}?`, { count: n })
        if (yes) n++
        Y.push(yes ? 'yes' : 'no')
        A.role(i, yes ? 'done' : 'dim')
        t.step('ask', yes ? `Yes. The count goes up to ${n}.` : `No. The count stays ${n}.`, { count: n })
      })
      A.clear()
      t.ask({ q: 'What will count_if hand back?', answer: String(n), wrong: [String(a.length), String(a.filter((m) => m >= p).reduce((s, m) => s + m, 0)), 'the marks that passed'], why: 'It counts how often your function said yes.' })
      t.print(String(n))
      t.step('after', `${n} yes. You wrote the question, and no loop.`, { count: n })
    })
  },
}

/* ───────────── The vector moves, the iterator does not ───────────── */

export const stale: Algorithm = {
  id: 'pl-cpp-stl-stale',
  title: 'The items move. The iterator stays behind.',
  blurb: 'A full vector makes a bigger block and gives the old one back. An iterator into the old block now points at nothing.',
  legend: { active: 'new now', removed: 'points into memory given back' },
  inputs: [{ name: 'x', label: 'push_back', type: 'number', default: '40', min: 0, max: 99 }],
  random: () => ({ x: String(rint(11, 99)) }),
  code: {},
  run: (inp) => {
    const x = num(inp.x, 40, 0, 99)
    return trace((t) => {
      const S = t.calls('calls', 'Stack')
      S.push('main', {}).object('old', 'Heap: room for 3', [10, 20, 30]).ref('v', 'old')
      t.step('start', 'v owns a block with room for three items, and it is full.')
      S.ref('it', 'old').role('it', 'active')
      t.step('it', 'it is a place inside that block: the first item.')
      S.clear().object('new', 'Heap: room for 6', [10, 20, 30, x]).put('new', 3, x, 'active').ref('v', 'new')
      t.step('push', `No room for ${x}. The vector takes a bigger block, moves the items and adds ${x}.`)
      t.ask({ q: 'v points at the new block now. Where does it point?', answer: 'Still at the old block', wrong: ['At the first item of the new block', 'At end'], why: 'Nobody told it. An iterator is only a place, and does not follow the vector.' })
      S.clear().drop('old').set('it', 'old place').role('it', 'removed')
      t.step('push', 'Then it gives the old block back. it still names a place in it: it is not valid any more.')
      S.clear().ref('it', 'new').role('it', 'active')
      t.step('again', 'The cure: ask for begin() again, after the change.')
      S.clear()
      t.print('10')
      t.step('use', 'Now *it is the first item once more.')
    })
  },
}

export const algorithms: Algorithm[] = [find, walk, countIf, stale]
