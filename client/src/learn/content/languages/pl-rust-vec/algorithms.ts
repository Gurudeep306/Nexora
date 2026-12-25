import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rarr, rint } from '../../../algorithms/util'
import { whole, wholes } from '../own'
import { stories } from './stories'

/*
 * Vec and slices: room that doubles, a view of a part, what a change in the
 * middle moves, and a sorted list that is searched by halves.
 */

const n = (k: number, word: string) => `${k} ${word}${k === 1 ? '' : 's'}`

/* ───────────── Length and room ───────────── */

export const grow: Algorithm = {
  id: 'pl-rust-vec-grow',
  title: 'Length and room',
  blurb: 'A Vec has some room to spare. What happens when it is used up?',
  legend: { active: 'just added', done: 'moved' },
  inputs: [
    { name: 'a', label: 'Numbers to push', type: 'array', default: '4 7 1 8 3', maxLen: 5 },
  ],
  random: () => ({ a: rarr(rint(3, 5), 1, 99).join(' ') }),
  code: {},
  run: (inp) => {
    const a = wholes(inp.a, 3, 5, -99, 99)
    return trace((t) => {
      let cap = 2
      let id = 'a'
      let asked = false
      const block = (values: number[]) => t.array(id, [...values, ...Array(cap - values.length).fill(' ')], { label: `v, with room for ${cap}`, index: false, dense: true })
      let V = block([])
      const v: number[] = []
      const vars = () => ({ len: v.length, capacity: cap })
      t.step('make', 'Room for two numbers, and none in it yet.', vars())
      for (const x of a) {
        V.clear()
        if (v.length === cap) {
          if (!asked) t.ask({ q: `The room is full. What does push(${x}) do?`, answer: 'Moves all to a bigger place', wrong: ['Fails with an error', 'Puts it right behind the room'], why: 'The place behind may belong to someone else. So a new block, twice as big, is taken.' })
          asked = true
          cap *= 2
          id = id === 'a' ? 'b' : 'a'
          const W = block(v)
          v.forEach((_, k) => W.role(k, 'done'))
          t.drop(V)
          V = W
          t.step('push', `No room for ${x}. A block for ${cap} is taken, and ${n(v.length, 'number')} moved over.`, vars())
          V.clear()
        }
        v.push(x)
        V.set(v.length - 1, x)
        V.role(v.length - 1, 'active')
        t.step('push', `${x} goes into the next free place. Nothing else moves.`, vars())
      }
      V.clear()
      t.print(`${v.length} ${cap}`)
      t.step('after', 'len is what you have, capacity is what fits. Doubling keeps the moves rare.', vars())
    }, { snug: true })
  },
}

/* ───────────── A slice is a view ───────────── */

export const slice: Algorithm = {
  id: 'pl-rust-vec-slice',
  title: 'A view of a part',
  blurb: '&v[1..4] copies nothing. It says where to begin and how many.',
  legend: { window: 'the slice', active: 'read' },
  inputs: [{ name: 'a', label: 'v', type: 'array', default: '5 2 8 6 9 1', maxLen: 6 }],
  random: () => ({ a: rarr(6, 1, 9).join(' ') }),
  code: {},
  run: (inp) => {
    const a = wholes(inp.a, 6, 6, -99, 99)
    return trace((t) => {
      const V = t.array('v', a, { label: 'v', dense: true })
      t.step('make', 'v owns six numbers.')
      V.range([{ from: 1, to: 3, role: 'window', label: 's' }])
      t.step('slice', 's begins at place 1 and has three numbers. The 4 is not part of it.', { 's.len()': 3 })
      t.ask({ q: 'What is s[0]?', answer: String(a[1]), wrong: [...new Set([a[0], a[2], a[3], a[1] + 1])].filter((x) => x !== a[1]).slice(0, 2).map(String), why: 'A slice counts its own places from 0.' })
      V.role(1, 'active')
      t.print(a[1] + '')
      t.step('first', 'Its place 0 is place 1 of v. The same number, seen through the view.')
      V.clear()
      V.range([{ from: 0, to: 1, role: 'window', label: 'left' }])
      t.step('split', 'split_at(2) gives two views at once. This is the first.')
      V.range([{ from: 2, to: 5, role: 'window', label: 'right' }])
      t.step('split', 'And this is the second. No number is in both.')
      for (let k = 0; k < 3; k++) {
        V.range([{ from: 2 * k, to: 2 * k + 1, role: 'window', label: 'c' }])
        t.print(String(a[2 * k] + a[2 * k + 1]))
        t.step('chunks', `chunks(2) hands out pair ${k + 1}, and its sum is ${a[2 * k] + a[2 * k + 1]}.`)
      }
      V.range([])
      t.step('after', 'All that time v stayed where it was, and no number was copied.')
    }, { snug: true })
  },
}

/* ───────────── What does a change move? ───────────── */

export const change: Algorithm = {
  id: 'pl-rust-vec-change',
  title: 'Taking one out',
  blurb: 'Two ways to take a number out of the front part of a list.',
  legend: { active: 'taken out', done: 'has moved' },
  inputs: [
    { name: 'a', label: 'v', type: 'array', default: '7 3 9 5 2', maxLen: 6 },
    { name: 'k', label: 'Place', type: 'number', default: '1', min: 0, max: 3 },
  ],
  random: () => ({ a: rarr(rint(5, 6), 1, 99).join(' '), k: String(rint(0, 2)) }),
  code: {},
  run: (inp) => {
    const a = wholes(inp.a, 4, 6, -99, 99)
    const k = whole(inp.k, 0, a.length - 2)
    const behind = a.length - 1 - k
    return trace((t) => {
      const V = t.array('v', a, { label: 'v', capacity: a.length })
      V.role(k, 'active')
      t.step('start', `${a[k]} at place ${k} is to go.`)
      t.ask({ q: `v.remove(${k}): how many numbers have to move?`, answer: String(behind), wrong: [String(behind === 1 ? 0 : 1), String(a.length)], why: 'Everything behind it moves up, so that no gap is left.' })
      V.clear()
      V.remove(k)
      for (let i = k; i < a.length - 1; i++) V.role(i, 'done')
      t.step('remove', `${n(behind, 'number')} moved up. The order is the same as before.`, { moved: behind })
      t.drop(V)
      const W = t.array('w', a, { label: 'w, the same list again', capacity: a.length })
      W.role(k, 'active')
      t.step('again', 'Now the same with swap_remove.')
      W.clear()
      W.swap(k, a.length - 1)
      W.remove(a.length - 1)
      W.role(k, 'done')
      t.step('swap', `The last one, ${a[a.length - 1]}, takes the free place. One move, however long the list is.`, { moved: 1 })
      W.clear()
      t.step('after', 'So: remove if the order matters, swap_remove if it does not.')
    }, { snug: true })
  },
}

/* ───────────── Sorted lists answer fast ───────────── */

export const sorted: Algorithm = {
  id: 'pl-rust-vec-sorted',
  title: 'A sorted list, and where things belong',
  blurb: 'Once it is sorted, a list can say where a number is, or where it would be.',
  legend: { window: 'can still be here', compare: 'looked at', active: 'new' },
  inputs: [
    { name: 'a', label: 'v', type: 'array', default: '9 3 7 3 5', maxLen: 6 },
    { name: 'x', label: 'x', type: 'number', default: '6', min: -99, max: 99 },
  ],
  random: () => ({ a: rarr(rint(4, 6), 1, 20).join(' '), x: String(rint(1, 20)) }),
  code: {},
  run: (inp) => {
    const a = wholes(inp.a, 3, 6, -99, 99)
    const x = whole(inp.x, -99, 99)
    return trace((t) => {
      const V = t.array('v', a, { label: 'v' })
      t.step('make', 'Some numbers, in any order.')
      for (let i = 1; i < V.length; i++) for (let j = i; j > 0 && (V.get(j - 1) as number) > (V.get(j) as number); j--) V.swap(j - 1, j)
      t.step('sort', 'sort puts them in order, in the same place. Equal ones are now neighbours.')
      const before = V.length
      for (let i = V.length - 1; i > 0; i--) if (V.get(i) === V.get(i - 1)) V.remove(i)
      t.step('dedup', before === V.length ? 'dedup drops equal neighbours. Here there are none.' : 'dedup drops equal neighbours. That is why it wants a sorted list.')
      const v = V.values() as number[]
      let lo = 0
      let hi = v.length - 1
      let hit = -1
      while (lo <= hi && hit < 0) {
        const mid = (lo + hi) >> 1
        V.clear()
        V.range([{ from: lo, to: hi, role: 'window', label: `where is ${x}?` }])
        V.role(mid, 'compare')
        t.step('search', v[mid] === x ? `${v[mid]} is it.` : `${v[mid]} is too ${v[mid] < x ? 'small, so it can only be on the right' : 'large, so it can only be on the left'}.`)
        if (v[mid] === x) hit = mid
        else if (v[mid] < x) lo = mid + 1
        else hi = mid - 1
      }
      V.clear()
      V.range([])
      if (hit >= 0) {
        t.ask({ q: 'What does binary_search hand back?', answer: `Ok(${hit})`, wrong: [`${hit}`, `Ok(${x})`], why: 'The place, wrapped in Ok, because the number was there.' })
        V.role(hit, 'compare')
        t.step('found', `Ok(${hit}): it is at place ${hit}, so nothing is put in.`)
      } else {
        t.ask({ q: `${x} is not there. What does binary_search hand back?`, answer: `Err(${lo})`, wrong: ['Nothing', 'Err(-1)'], why: 'Err carries the place where it would belong.' })
        V.insert(lo, x)
        V.role(lo, 'active')
        t.step('insert', `Err(${lo}) says: not here, but place ${lo} is where it belongs. So it goes there.`)
      }
      V.clear()
      t.step('after', 'The list is still sorted, and ready for the next question.')
    }, { snug: true })
  },
}

export const algorithms: Algorithm[] = [...stories, grow, slice, change, sorted]
