import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rarr, rint } from '../../../algorithms/util'
import { stories } from './stories'

/*
 * Records that point to records: walking a list, a new node in front, taking
 * one out, and a search tree that grows.
 */

const num = (v: unknown, d: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, Math.trunc(typeof v === 'number' && Number.isFinite(v) ? v : d)))
const nums = (v: unknown, d: number[], max: number) => (Array.isArray(v) && v.length ? (v as number[]).slice(0, max).map((x) => Math.trunc(x)) : d)

/* ───────────── Walk ───────────── */

export const walk: Algorithm = {
  id: 'pl-c-lnk-walk',
  title: 'From node to node',
  blurb: 'Each node holds a number and the address of the next node.',
  legend: { active: 'p is here' },
  inputs: [{ name: 'a', label: 'In the list', type: 'array', default: '4 7 2', maxLen: 4 }],
  random: () => ({ a: rarr(rint(2, 4), 1, 20).join(' ') }),
  code: {},
  run: (inp) => {
    const a = nums(inp.a, [4, 7, 2], 4)
    return trace((t) => {
      const L = t.list('l', a)
      const id = L.ids()
      let sum = 0
      t.step('start', `The nodes can lie anywhere in memory. head knows only the first one.`, { sum })
      id.forEach((n, i) => {
        L.clear().ptr('p', n).role(n, 'active')
        sum += a[i]
        t.step('visit', `p points to ${a[i]}. The sum is ${sum}.`, { sum })
        const last = i === id.length - 1
        if (i === 0) t.ask({ q: 'p = p->next. Where is p now?', answer: last ? 'nowhere: NULL' : `at ${a[1]}`, wrong: [last ? 'at the head' : 'nowhere: NULL', `still at ${a[0]}`], why: last ? 'This was the last node, and its next is NULL.' : 'next holds the address of the following node.' })
        L.clear().ptr('p', last ? null : id[i + 1])
        t.step('move', last ? 'next is NULL here, so p is NULL.' : 'p takes the address that is in next.', { sum })
      })
      t.print(String(sum))
      t.step('after', 'p is NULL, so the loop ends. head never moved.', { sum })
    }, { snug: true })
  },
}

/* ───────────── A new one in front ───────────── */

export const push: Algorithm = {
  id: 'pl-c-lnk-push',
  title: 'A new node in front',
  blurb: 'First the new node points into the list, then head points to the new node.',
  legend: { active: 'new', write: 'changed now' },
  inputs: [
    { name: 'a', label: 'In the list', type: 'array', default: '7 2', maxLen: 3 },
    { name: 'x', label: 'New', type: 'number', default: '4', min: -99, max: 99 },
  ],
  random: () => ({ a: rarr(rint(1, 3), 1, 20).join(' '), x: String(rint(1, 20)) }),
  code: {},
  run: (inp) => {
    const a = nums(inp.a, [7, 2], 3)
    const x = num(inp.x, 4, -99, 99)
    return trace((t) => {
      const L = t.list('l', a)
      const h = L.head!
      t.step('start', `${x} should become the first one.`)
      const n = L.add(x, 0)
      L.ptr('n', n).role(n, 'active')
      t.step('make', 'malloc gives room for one node. Nothing points to it from the list.')
      t.ask({ q: 'What must come first?', answer: 'n->next = *head', wrong: ['*head = n', 'free(n)'], why: 'If head moves first, nobody knows any more where the old list is.' })
      L.clear().link(n, h).linkRole(n, 'write')
      t.step('link', `The new node points to ${a[0]}, the old first one.`)
      L.clear().setHead(n).role(n, 'write')
      t.step('head', 'Now head may move to the new node.')
      L.clear().ptr('n', undefined)
      t.step('after', `Two pointers were set, and no node was moved. It costs the same for a million nodes.`)
    }, { snug: true })
  },
}

/* ───────────── Take one out ───────────── */

export const remove: Algorithm = {
  id: 'pl-c-lnk-remove',
  title: 'Take one out',
  blurb: 'The node before it must point past it. Only then may it be freed.',
  legend: { compare: 'looked at', removed: 'leaves', write: 'changed now' },
  inputs: [
    { name: 'a', label: 'In the list', type: 'array', default: '4 7 2', maxLen: 4 },
    { name: 'x', label: 'Remove', type: 'number', default: '7', min: -99, max: 99 },
  ],
  random: () => {
    const a = rarr(rint(2, 4), 1, 20)
    return { a: a.join(' '), x: String(a[rint(0, a.length - 1)]) }
  },
  code: {},
  run: (inp) => {
    const a = nums(inp.a, [4, 7, 2], 4)
    const x = num(inp.x, 7, -99, 99)
    return trace((t) => {
      const L = t.list('l', a, { showHead: false })
      const id = L.ids()
      L.ptr('head', id[0])
      t.step('start', `Find ${x}, and remember the node before.`)
      let asked = false
      for (let i = 0; i < id.length; i++) {
        L.clear().ptr('head', i ? undefined : id[0]).ptr('prev', i ? id[i - 1] : undefined).ptr('p', id[i]).role(id[i], 'compare')
        const hit = a[i] === x
        t.step('look', hit ? `${a[i]} is the one.` : `${a[i]} is not ${x}. Go on.`)
        if (!hit) continue
        const nx = L.next(id[i])
        if (!asked) t.ask({ q: `What must point past ${x}?`, answer: i ? 'prev->next' : 'head', wrong: [i ? 'head' : 'prev->next', 'p->next'], why: i ? 'The node before it holds its address.' : 'It is the first one, so head holds its address.' })
        asked = true
        L.clear().role(id[i], 'removed')
        if (i) L.link(id[i - 1], nx).linkRole(id[i - 1], 'write')
        else L.setHead(nx).ptr('head', nx)
        t.step(i ? 'skip' : 'first', i ? `${a[i - 1]} now points to ${nx ? a[i + 1] : 'nothing, NULL'}. ${x} is out of the list, but still in memory.` : `head moves on. ${x} is out of the list, but still in memory.`)
        L.clear().ptr('p', undefined).ptr('prev', undefined).remove(id[i]).ptr('head', L.head)
        t.step('free', 'free gives its memory back.')
        t.step('after', 'No other node was touched.')
        return
      }
      L.clear().ptr('p', null).ptr('prev', undefined).ptr('head', id[0])
      t.ask({ q: 'p is NULL. What was found?', answer: 'nothing', wrong: ['the last node'], why: 'The whole list was looked at.' })
      t.step('after', `${x} is not in the list. Nothing changes.`)
    }, { snug: true })
  },
}

/* ───────────── A tree ───────────── */

export const tree: Algorithm = {
  id: 'pl-c-lnk-tree',
  title: 'Two pointers make a tree',
  blurb: 'Smaller numbers go left, others go right, until there is a free place.',
  legend: { compare: 'compared with', active: 'new' },
  inputs: [{ name: 'a', label: 'Numbers', type: 'array', default: '5 3 8 4', maxLen: 6 }],
  random: () => ({ a: [...new Set(rarr(rint(4, 6), 1, 20))].join(' ') }),
  code: {},
  run: (inp) => {
    const a = nums(inp.a, [5, 3, 8, 4], 6)
    return trace((t) => {
      const T = t.tree('t', { binary: true })
      const r = T.node(a[0])
      T.setRoot(r).role(r, 'active')
      t.step('new', `The tree is empty, so ${a[0]} becomes the root.`)
      a.slice(1).forEach((x, k) => {
        let at = r
        if (k === 0) t.ask({ q: `Where does ${x} go?`, answer: x < a[0] ? 'to the left' : 'to the right', wrong: [x < a[0] ? 'to the right' : 'to the left', 'above the root'], why: `It is ${x < a[0] ? 'smaller than' : 'not smaller than'} ${a[0]}.` })
        for (;;) {
          const v = Number(T.v(at))
          const left = x < v
          const nx = left ? T.left(at) : T.right(at)
          T.clear().role(at, 'compare')
          t.step(left ? 'left' : 'right', `${x} is ${left ? 'smaller than' : 'not smaller than'} ${v}: go ${left ? 'left' : 'right'}.${nx ? '' : ' That place is free.'}`)
          if (nx) {
            at = nx
            continue
          }
          const n = T.node(x)
          T.setChild(at, left ? 0 : 1, n).clear().role(n, 'active')
          t.step('new', `A new node for ${x}. ${v} keeps its address.`)
          break
        }
      })
      T.clear()
      t.step('after', 'Read from left to right, the numbers are in order.')
    }, { snug: true })
  },
}

export const algorithms: Algorithm[] = [...stories, walk, push, remove, tree]
