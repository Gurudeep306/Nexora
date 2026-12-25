import { trace } from '../../../engine/tracer'
import type { Algorithm, Inputs } from '../../../engine/types'
import { rarr, rint } from '../../../algorithms/util'
import { stories } from './stories'

/*
 * The adapters: brackets on a stack, jobs taking turns in a queue, a heap that
 * mends itself after push and pop, and keeping the k largest with the smallest
 * on top.
 */

const num = (v: unknown, d: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, Math.trunc(typeof v === 'number' && Number.isFinite(v) ? v : d)))
const list = (inp: Inputs, d: number[], max: number) => (Array.isArray(inp.a) && inp.a.length ? (inp.a as number[]).slice(0, max) : d)

/* ───────────── stack: the last one opened is closed first ───────────── */

const OPENS: Record<string, string> = { ')': '(', ']': '[', '}': '{' }

export const brackets: Algorithm = {
  id: 'pl-cpp-ada-stack',
  title: 'The last one in is the first one out',
  blurb: 'Every closing bracket has to fit the one on top, the last that was opened.',
  legend: { active: 'reading this one', dim: 'read', compare: 'on top', removed: 'does not fit' },
  inputs: [{ name: 's', label: 'Brackets', type: 'string', default: '([]{})', hint: 'try ([)]' }],
  random: () => ({ s: ['([]{})', '([)]', '(()', '{[()]}', '())'][rint(0, 4)] }),
  code: {},
  run: (inp) => {
    const s = [...String(inp.s ?? '')].filter((c) => '()[]{}'.includes(c)).slice(0, 8)
    if (!s.length) s.push(...'([]{})')
    return trace((t) => {
      const A = t.array('s', s, { label: 'text', index: false })
      const S = t.stack('st', 'stack')
      let asked = false
      t.step('start', 'Read from left to right. The stack remembers what is still open.')
      for (let i = 0; i < s.length; i++) {
        const c = s[i]
        A.clear()
        S.clear()
        for (let k = 0; k < i; k++) A.role(k, 'dim')
        if (!(c in OPENS)) {
          A.role(i, 'active')
          S.push(c)
          t.step('push', `${c} opens. Put it on top.`)
          continue
        }
        const top = S.peek()?.v
        if (!asked) {
          asked = true
          t.ask({ q: `Next comes ${c}. What must be on top?`, answer: OPENS[c], wrong: ['(', '[', '{'], why: 'The bracket opened last has to be closed first.' })
        }
        if (top === OPENS[c]) {
          A.role(i, 'active')
          S.role(S.length - 1, 'compare')
          t.step('check', `${c} closes, and ${top} is on top. They fit.`)
          S.clear()
          S.pop()
          t.step('pop', `Take ${top} away. ${S.length ? `${S.peek()!.v} is on top again.` : 'Nothing is open now.'}`)
        } else {
          A.role(i, 'removed')
          t.print('no')
          t.step('bad', top === undefined ? `${c} closes, but nothing is open.` : `${c} closes, but ${top} is on top. It does not fit.`)
          return
        }
      }
      A.clear()
      S.clear()
      t.print(S.length ? 'no' : 'yes')
      t.step('after', S.length ? 'The text is over, and something is still open.' : 'The stack is empty: every bracket found its partner.')
    }, { snug: true })
  },
}

/* ───────────── queue: taking turns ───────────── */

export const turns: Algorithm = {
  id: 'pl-cpp-ada-queue',
  title: 'Everybody gets a turn',
  blurb: 'The job at the front works for one second. If it is not finished, it joins the back.',
  legend: { active: 'its turn', done: 'finished' },
  inputs: [{ name: 'a', label: 'Seconds each job needs', type: 'array', default: '2 1 3', maxLen: 4 }],
  random: () => ({ a: rarr(rint(2, 4), 1, 3).join(' ') }),
  code: {},
  run: (inp) => {
    const need = list(inp, [2, 1, 3], 4).map((v) => Math.max(1, Math.min(4, v)))
    const name = (i: number) => 'ABCD'[i]
    return trace((t) => {
      const Q = t.queue('q', 'q (front on the left)')
      const show = (i: number) => `${name(i)}: ${need[i]}`
      const line = need.map((_, i) => i)
      line.forEach((i) => Q.push(show(i)))
      t.step('start', need.length === 1 ? 'One job waits: A. It is at the front.' : `${need.length} jobs wait. ${name(0)} came first, so ${name(0)} is at the front.`)
      let asked = false
      let time = 0
      while (line.length) {
        const i = line[0]
        Q.clear().role(0, 'active')
        t.step('front', `Look at the front: ${name(i)}. It needs ${need[i]} more.`, { time })
        need[i]--
        time++
        if (need[i] && line.length > 1 && !asked) {
          asked = true
          t.ask({ q: `${name(i)} is not finished. Where does it go?`, answer: 'To the back', wrong: ['It stays put', 'One place back'], why: 'A queue lets you add only at the back.' })
        }
        Q.clear()
        Q.pop()
        line.shift()
        if (need[i]) {
          line.push(i)
          Q.push(show(i))
          Q.role(Q.length - 1, 'active')
          t.step('back', `${name(i)} leaves the front and joins the back, with ${need[i]} left.`, { time })
        } else {
          t.print(`${name(i)} at ${time}`)
          t.step('finish', `${name(i)} is finished after ${time} second${time === 1 ? '' : 's'}.`, { time })
        }
      }
      t.step('after', 'The queue is empty. Nobody waited for ever.', { time })
    }, { snug: true })
  },
}

/* ───────────── priority_queue: a heap ───────────── */

export const heap: Algorithm = {
  id: 'pl-cpp-ada-heap',
  title: 'The largest is always on top',
  blurb: 'Inside is a heap: a tree where no item is smaller than the ones below it.',
  legend: { active: 'on the move', compare: 'compared with it' },
  inputs: [{ name: 'x', label: 'push', type: 'number', default: '50', min: 1, max: 99 }],
  random: () => ({ x: String([5, 25, 35, 50, 90][rint(0, 4)]) }),
  code: {},
  run: (inp) => {
    const x = num(inp.x, 50, 1, 99)
    const a = [40, 30, 20, 10, 15]
    return trace((t) => {
      const T = t.tree('h', { binary: true, label: 'pq' })
      const ids = T.fromHeap(a)
      for (const id of ids) T.note(id, null)
      t.step('start', 'Every item is at least as large as the two below it. So the largest is on top.')
      const swap = (i: number, j: number) => {
        ;[a[i], a[j]] = [a[j], a[i]]
        T.set(ids[i], a[i])
        T.set(ids[j], a[j])
      }
      // push: up from the last place
      let i = a.length
      a.push(x)
      ids.push(T.node(x))
      const up = (k: number) => (k - 1) >> 1
      T.setChild(ids[up(i)], (i - 1) % 2, ids[i])
      T.role(ids[i], 'active')
      t.step('push', `${x} takes the next free place at the bottom.`)
      let stop = false
      while (i > 0 && !stop) {
        const p = up(i)
        T.clear().role(ids[i], 'active').role(ids[p], 'compare')
        if (a[p] >= a[i]) {
          t.step('push', `${a[p]} above it is not smaller. ${x} stays here.`)
          stop = true
        } else {
          t.step('push', `${a[p]} above it is smaller, so they trade places.`)
          swap(i, p)
          i = p
          T.clear().role(ids[i], 'active')
          t.step('push', i ? `${x} is one level up.` : `${x} is on top.`)
        }
      }
      T.clear()
      const next = [...a].sort((p, q) => q - p)
      T.role(ids[0], 'active')
      t.print(String(a[0]))
      t.step('top', `top reads the largest: ${a[0]}. Nothing changes.`)
      T.clear()
      t.ask({ q: `pop takes ${a[0]} away. What is on top then?`, answer: String(next[1]), wrong: [String(a[a.length - 1]), String(a[2]), String(a[1])], why: 'The heap mends itself until the largest that is left stands on top.' })
      const last = a.pop()!
      T.remove(ids.pop()!)
      a[0] = last
      T.set(ids[0], last)
      T.role(ids[0], 'active')
      t.step('pop', `The last item, ${last}, fills the hole on top.`)
      i = 0
      for (;;) {
        const l = 2 * i + 1
        if (l >= a.length) break
        const k = l + 1 < a.length && a[l + 1] > a[l] ? l + 1 : l
        T.clear().role(ids[i], 'active').role(ids[k], 'compare')
        if (a[k] <= a[i]) {
          t.step('pop', `Nothing below ${a[i]} is larger. It stays.`)
          break
        }
        t.step('pop', `The larger one below is ${a[k]}. It is larger than ${last}, so they trade.`)
        swap(i, k)
        i = k
      }
      T.clear()
      t.step('after', `${a[0]} is on top. push and pop walk one path only, not the whole tree.`)
    }, { snug: true })
  },
}

/* ───────────── The smallest on top ───────────── */

export const keep: Algorithm = {
  id: 'pl-cpp-ada-keep',
  title: 'The best three of a long line',
  blurb: 'Keep only three marks. To know who has to leave, the smallest must be on top.',
  legend: { active: 'just came in', removed: 'has to leave', dim: 'already seen' },
  inputs: [
    { name: 'a', label: 'Marks', type: 'array', default: '55 40 70 60 35 90', maxLen: 7 },
    { name: 'k', label: 'Keep', type: 'number', default: '3', min: 1, max: 4 },
  ],
  random: () => ({ a: rarr(6, 10, 99).join(' '), k: '3' }),
  code: {},
  run: (inp) => {
    const a = list(inp, [55, 40, 70, 60, 35, 90], 7)
    const k = num(inp.k, 3, 1, 4)
    return trace((t) => {
      const A = t.array('a', a, { label: 'marks', index: false })
      const P = t.array('p', [], { label: 'pq, smallest on top', capacity: k + 1, index: false })
      let asked = false
      t.step('start', `Marks arrive one by one. Only ${k} may stay.`)
      a.forEach((x, i) => {
        A.clear()
        P.clear()
        for (let j = 0; j < i; j++) A.role(j, 'dim')
        A.ptr('x', i)
        const v = P.values() as number[]
        let at = v.findIndex((y) => y > x)
        if (at < 0) at = v.length
        P.insert(at, x)
        P.role(at, 'active').ptr('top', 0)
        t.step('push', `${x} goes in.`)
        if (P.length > k) {
          const out = P.get(0)
          if (!asked) {
            asked = true
            t.ask({ q: `That is one too many. Which one leaves?`, answer: String(out), wrong: [String(x), String(P.get(P.length - 1)), String(P.get(1))], why: 'The smallest of these can never be among the best, and it is on top.' })
          }
          P.clear().role(0, 'removed')
          t.step('pop', `${k + 1} are too many. The smallest, ${out}, is on top and leaves.`)
          P.remove(0)
          P.clear()
        }
      })
      A.clear().ptr('x', null)
      P.clear()
      t.print(String(P.get(0)))
      t.step('after', `Left are the best ${P.length}, and the smallest of them, ${P.get(0)}, is on top.`)
    }, { snug: true })
  },
}

export const algorithms: Algorithm[] = [...stories, brackets, turns, heap, keep]
