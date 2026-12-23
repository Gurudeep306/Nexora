import { trace } from '../../../engine/tracer'
import type { Algorithm, Inputs } from '../../../engine/types'
import { rarr, rint } from '../../../algorithms/util'

/*
 * ArrayList and LinkedList: items that move over to make room, a walk from
 * node to node, a loop that notices a change behind its back, and a window
 * onto part of a list.
 */

const num = (v: unknown, d: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, Math.trunc(typeof v === 'number' && Number.isFinite(v) ? v : d)))
const list = (inp: Inputs, d: number[], max: number) => (Array.isArray(inp.a) && inp.a.length ? (inp.a as number[]).slice(0, max) : d)
const items = (n: number) => `${n} item${n === 1 ? '' : 's'}`

/* ───────────── add in the middle ───────────── */

export const shift: Algorithm = {
  id: 'pl-java-li-shift',
  title: 'Everyone moves up one place',
  blurb: 'An ArrayList keeps its items side by side. To squeeze one in, all behind it have to move.',
  legend: { active: 'moves now', new: 'the new item', done: 'has moved' },
  inputs: [
    { name: 'a', label: 'List', type: 'array', default: '10 20 30 40 50', maxLen: 6 },
    { name: 'i', label: 'Position', type: 'number', default: '1', min: 0, max: 6 },
  ],
  random: () => ({ a: rarr(5, 1, 99).join(' '), i: String(rint(0, 5)) }),
  code: {},
  run: (inp) => {
    const a = list(inp, [10, 20, 30, 40, 50], 6)
    const n = a.length
    const i = num(inp.i, 1, 0, n)
    return trace((t) => {
      const A = t.array('xs', [...a, null], { label: 'xs' })
      A.ptr('i', i)
      t.step('start', `Put 99 at position ${i}. ${i === n ? 'That is the end, and there is room.' : `But ${a[i]} is there already.`}`)
      t.ask({ q: `How many items have to move?`, answer: String(n - i), wrong: ['0', '1', String(n)], why: 'Every item from position i on goes one place to the right.' })
      for (let k = n; k > i; k--) {
        A.set(k, A.get(k - 1)!)
        A.set(k - 1, null)
        A.clear()
        for (let j = k + 1; j <= n; j++) A.role(j, 'done')
        A.role(k, 'active')
        t.step('move', `${A.get(k)} goes from ${k - 1} to ${k}.${k === n ? ' The last one first, or it would be overwritten.' : ''}`)
      }
      A.clear().set(i, 99)
      A.role(i, 'new')
      t.step('put', `Position ${i} is free. 99 goes in.`)
      A.clear().ptr('i', null)
      t.step('after', `${items(n - i)} moved. At the end it costs nothing, at the front it costs the most.`)
    })
  },
}

/* ───────────── get in a LinkedList ───────────── */

export const walk: Algorithm = {
  id: 'pl-java-li-walk',
  title: 'No shortcut to the middle',
  blurb: 'The nodes lie anywhere in memory. Each knows only its two neighbours, so get(i) has to walk.',
  legend: { active: 'here now', done: 'passed', found: 'the item' },
  inputs: [
    { name: 'a', label: 'List', type: 'array', default: '10 20 30 40 50 60', maxLen: 6 },
    { name: 'i', label: 'get', type: 'number', default: '2', min: 0, max: 5 },
  ],
  random: () => ({ a: rarr(6, 1, 99).join(' '), i: String(rint(0, 5)) }),
  code: {},
  run: (inp) => {
    const a = list(inp, [10, 20, 30, 40, 50, 60], 6)
    const n = a.length
    const i = num(inp.i, 2, 0, n - 1)
    const front = i < n >> 1
    return trace((t) => {
      // Where the nodes ended up in memory: anywhere, since each was made on its own.
      const place = [2, 5, 3, 0, 6, 1].slice(0, n)
      const cells: (number | string)[] = Array.from({ length: 7 }, () => '')
      place.forEach((p, k) => (cells[p] = a[k]))
      const M = t.array('m', cells, { label: 'memory: a node here and there', index: false })
      M.ptr('first', place[0])
      if (n > 1) M.ptr('last', place[n - 1])
      t.step('start', `The list knows its first and its last node. Where is position ${i}? Nobody wrote that down.`)
      const steps = front ? i : n - 1 - i
      t.ask({ q: `How many arrows must it follow to reach position ${i}?`, answer: String(steps), wrong: [String(steps + 1), String(steps + 2)], why: front ? `From the front: ${steps}.` : `The back is nearer: ${steps} from there.` })
      let at = front ? 0 : n - 1
      M.role(place[at], 'active')
      t.step('end', `Position ${i} is nearer to the ${front ? 'front' : 'back'}, so it starts there, at ${a[at]}.`)
      while (at !== i) {
        const from = place[at]
        at += front ? 1 : -1
        M.clear().role(from, 'done').role(place[at], 'active').arrow(from, place[at], front ? 'next' : 'prev')
        t.step('step', `${front ? 'next' : 'prev'} leads to ${a[at]}: position ${at}.`)
      }
      M.clear().role(place[at], 'found')
      t.print(String(a[i]))
      t.step('found', `Here it is: ${a[i]}, after ${steps} arrow${steps === 1 ? '' : 's'}. An ArrayList would have gone there in one step.`)
    })
  },
}

/* ───────────── A change behind the loop's back ───────────── */

export const notice: Algorithm = {
  id: 'pl-java-li-mod',
  title: 'The list counts its changes',
  blurb: 'A for-each loop remembers how many changes the list had. If the number is different later, it stops the program.',
  legend: { active: 'looked at', removed: 'does not match' },
  inputs: [{ name: 'a', label: 'List', type: 'array', default: '1 4 5 7', maxLen: 6, hint: 'the even ones should go' }],
  random: () => ({ a: rarr(rint(3, 6), 1, 9).join(' ') }),
  code: {},
  run: (inp) => {
    const a = list(inp, [1, 4, 5, 7], 6)
    return trace((t) => {
      const cols = Math.max(4, a.length)
      const pad = (xs: (number | string)[]) => Array.from({ length: cols }, (_, c) => xs[c] ?? '')
      const xs = [...a]
      // One picture: the list, and under it the two counts of its changes.
      const G = t.grid('xs', [pad(xs), pad(['list', 0, 'loop', 0])], { rowLabels: ['xs', 'count'] })
      let changes = 0
      let at = 0
      let asked = false
      t.step('start', 'The loop starts, and writes down: 0 changes so far.')
      for (;;) {
        G.clear()
        if (at === xs.length) {
          t.step('after', changes ? 'No error, but by luck: the last item was never looked at.' : 'Nothing was removed, so nothing went wrong.')
          return
        }
        if (changes) {
          G.role(1, 1, 'removed')
          t.step('stop', `List ${changes}, loop 0: ConcurrentModificationException.`)
          return
        }
        G.role(0, at, 'active')
        const x = xs[at]
        const even = x % 2 === 0
        t.step('look', `x is ${x}. ${even ? 'Even, so it should go.' : 'Odd, so it stays.'}`)
        at++
        if (even) {
          const lucky = at === xs.length - 1
          if (!asked) t.ask({ q: `xs.remove(${x}) runs inside the loop. What comes next?`, answer: lucky ? 'The loop just ends' : 'An error', wrong: ['The loop goes on', lucky ? 'An error' : 'The loop just ends'], why: lucky ? 'By chance, the size now equals the number of items it has seen.' : 'The next step of the loop finds that the list was changed.' })
          asked = true
          xs.splice(at - 1, 1)
          pad(xs).forEach((v, c) => G.set(0, c, v))
          G.clear()
          G.set(1, 1, ++changes)
          G.role(1, 1, 'active')
          t.step('remove', `${x} is gone. The list counts a change, the loop does not.`)
        }
      }
    })
  },
}

/* ───────────── subList is a window ───────────── */

export const part: Algorithm = {
  id: 'pl-java-li-sub',
  title: 'A window onto the list',
  blurb: 'subList copies nothing. It shows part of the same list, and what you do to it happens there.',
  legend: { active: 'changed now', window: 'in the window' },
  inputs: [
    { name: 'from', label: 'from', type: 'number', default: '1', min: 0, max: 4 },
    { name: 'to', label: 'to (left out)', type: 'number', default: '3', min: 1, max: 5 },
  ],
  random: () => {
    const from = rint(0, 3)
    return { from: String(from), to: String(from + rint(1, 2)) }
  },
  code: {},
  run: (inp) => {
    const from = num(inp.from, 1, 0, 4)
    const to = num(inp.to, 3, from + 1, 5)
    const size = to - from
    return trace((t) => {
      const A = t.array('xs', [10, 20, 30, 40, 50], { label: 'xs' })
      t.step('start', 'Five items.')
      A.range([{ from, to: to - 1, role: 'window', label: 'part' }])
      t.step('cut', `part shows positions ${from} to ${to - 1}. Position ${to} is left out, as always in Java.`)
      A.set(from, 99)
      A.role(from, 'active')
      t.step('set', `part.set(0, 99): the first place in the window is position ${from} of xs, so xs changes.`)
      A.clear()
      t.ask({ q: 'part.clear() empties the window. What is left of xs?', answer: `${5 - size} items`, wrong: ['5 items', 'Nothing'], why: 'There are no other items than those of xs. What leaves the window leaves the list.' })
      A.range([])
      for (let k = 0; k < size; k++) A.remove(from)
      t.print(String(A.length))
      t.step('clear', `The ${items(size)} left the list itself. xs.size() is ${A.length}.`)
      t.step('after', 'Want a part of your own? new ArrayList<>(xs.subList(from, to)) copies it.')
    })
  },
}

export const algorithms: Algorithm[] = [shift, walk, notice, part]
