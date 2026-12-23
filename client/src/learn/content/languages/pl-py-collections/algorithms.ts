import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rarr, rint } from '../../../algorithms/util'

/*
 * The collections module: a queue whose front is cheap, a window that forgets,
 * a dict that counts, and a dict that makes its own first value.
 */

const num = (v: unknown, d: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, Math.trunc(typeof v === 'number' && Number.isFinite(v) ? v : d)))
const list = (v: unknown, d: number[], max: number) => (Array.isArray(v) && v.length ? (v as number[]).slice(0, max) : d)
const wordsOf = (v: unknown, d: string, max: number) => {
  const w = String(v ?? '').toLowerCase().split(/[^a-z]+/).filter(Boolean).slice(0, max)
  return w.length ? w : d.split(' ')
}

/* ───────────── The front of a list, the front of a deque ───────────── */

export const front: Algorithm = {
  id: 'pl-py-col-front',
  title: 'Taking the first one',
  blurb: 'A list closes the gap by moving everybody. A deque just starts one place later.',
  legend: { active: 'moves one place', removed: 'taken' },
  inputs: [{ name: 'a', label: 'Waiting', type: 'array', default: '7 3 9 5', maxLen: 6 }],
  random: () => ({ a: rarr(rint(3, 6), 1, 99).join(' ') }),
  code: {},
  run: (inp) => {
    const a = list(inp.a, [7, 3, 9, 5], 6)
    const n = a.length
    return trace((t) => {
      const L = t.array('L', a, { label: 'list', index: false })
      const D = t.array('D', a, { label: 'deque', index: false })
      t.step('start', `The same ${n} people wait twice: in a list and in a deque.`)
      L.role(0, 'removed')
      t.step('pop0', `pop(0) takes ${a[0]} from the list. The first place is empty now.`)
      t.ask({ q: 'How many of the others must move?', answer: String(n - 1), wrong: ['0', '1', String(n)].filter((x) => x !== String(n - 1)), why: 'A list has no gap at the front, so everyone behind it moves up.' })
      L.clear()
      L.set(0, '')
      for (let i = 1; i < n; i++) {
        L.move(i - 1, i)
        L.set(i, '')
        L.clear().role(i - 1, 'active')
        t.step('shift', `${a[i]} moves one place to the front. That makes ${i} move${i === 1 ? '' : 's'}.`)
      }
      L.clear()
      D.role(0, 'removed')
      t.step('left', `popleft() takes ${a[0]} from the deque.`)
      D.clear().set(0, '')
      t.step('after', `Nobody moved. The deque remembers that it starts one place later.`)
    })
  },
}

/* ───────────── A window that forgets ───────────── */

export const windowed: Algorithm = {
  id: 'pl-py-col-window',
  title: 'Only the last few',
  blurb: 'A deque with maxlen has a fixed number of places. When it is full, the oldest one falls out.',
  legend: { active: 'just came', compare: 'read now', dim: 'fell out' },
  inputs: [
    { name: 'a', label: 'Readings', type: 'array', default: '4 8 6 2 9', maxLen: 5 },
    { name: 'k', label: 'Keep the last', type: 'number', default: '3', min: 1, max: 4 },
  ],
  random: () => ({ a: rarr(rint(4, 5), 1, 30).join(' '), k: String(rint(2, 4)) }),
  code: {},
  run: (inp) => {
    const a = list(inp.a, [4, 8, 6, 2, 9], 5)
    const k = num(inp.k, 3, 1, 4)
    return trace((t) => {
      const A = t.array('a', a, { label: 'readings', index: false, dense: true })
      const W = t.array('w', [], { label: `last (maxlen ${k})`, index: false, dense: true, capacity: k })
      t.step('start', `Readings come in one by one. last has room for ${k}.`)
      a.forEach((x, i) => {
        A.clear().role(i, 'compare')
        for (let j = 0; j <= i - k; j++) A.role(j, 'dim')
        W.clear()
        const full = W.length === k
        if (i === k) t.ask({ q: `last is full, and ${x} comes. What happens?`, answer: `${a[i - k]} falls out`, wrong: ['An error', `${x} is refused`, `${a[i - 1]} falls out`].filter((w) => w !== `${a[i - k]} falls out`), why: 'The new one goes in on the right, and the left end makes room.' })
        if (full) W.remove(0)
        W.push(x)
        W.role(W.length - 1, 'active')
        const sum = W.values().reduce((s: number, v) => s + Number(v), 0)
        t.print(String(sum))
        t.step('push', full ? `${a[i - k]} falls out, ${x} comes in. The sum is ${sum}.` : `${x} comes in. The sum is ${sum}.`)
      })
      A.clear()
      W.clear()
      t.step('after', `However many come, last never holds more than ${k}.`)
    })
  },
}

/* ───────────── Counting ───────────── */

export const tally: Algorithm = {
  id: 'pl-py-col-counter',
  title: 'One tally per letter',
  blurb: 'Counter walks over anything and keeps a count for each different item.',
  legend: { active: 'one more', compare: 'read now', pick: 'the most common' },
  inputs: [{ name: 'w', label: 'Word', type: 'string', default: 'banana', hint: 'up to 9 letters' }],
  random: () => ({ w: ['banana', 'pepper', 'mississip', 'kokum', 'pappu', 'level'][rint(0, 5)] }),
  code: {},
  run: (inp) => {
    let w = String(inp.w ?? '').toLowerCase().replace(/[^a-z]/g, '').slice(0, 9)
    if (!w) w = 'banana'
    const kinds = [...new Set(w)]
    const c: Record<string, number> = {}
    return trace((t) => {
      const A = t.array('w', [...w], { label: 'the word', index: false, dense: true })
      const C = t.grid('c', [kinds.map(() => '')], { colLabels: kinds, rowLabels: ['count'] })
      t.step('start', 'Counter gets a word and walks over it.')
      const last = w.length - 1
      ;[...w].forEach((ch, i) => {
        A.clear().role(i, 'compare')
        const k = kinds.indexOf(ch)
        const before = c[ch] ?? 0
        if (i === last && last > 0) t.ask({ q: `One letter is left: ${ch}. What is its count then?`, answer: String(before + 1), wrong: [String(before), '1', String(before + 2)].filter((x) => x !== String(before + 1)), why: `It was ${before} before.` })
        c[ch] = before + 1
        C.clear()
        C.set(0, k, c[ch])
        C.role(0, k, 'active')
        t.step('count', before ? `${ch} again: ${before} becomes ${c[ch]}.` : `${ch} is new. A missing letter counts as 0, so it is 1 now.`)
      })
      A.clear()
      C.clear()
      const top = kinds.reduce((m, x) => (c[x] > c[m] ? x : m))
      C.role(0, kinds.indexOf(top), 'pick')
      t.print(`${top} ${c[top]}`)
      t.step('top', `most_common(1) looks for the largest count: ${top}, ${c[top]} time${c[top] === 1 ? '' : 's'}.`)
    })
  },
}

/* ───────────── A dict that makes the first value itself ───────────── */

export const groups: Algorithm = {
  id: 'pl-py-col-default',
  title: 'The key is not there yet',
  blurb: 'A defaultdict calls its function for a missing key, and keeps what it gets.',
  legend: { active: 'now', dim: 'no such key yet' },
  inputs: [{ name: 'w', label: 'Words', type: 'string', default: 'apple bus ant', hint: 'two to four words' }],
  random: () => ({ w: ['apple bus ant', 'cat dog cow', 'pen pan bat bee', 'sun moon star'][rint(0, 3)] }),
  code: {},
  run: (inp) => {
    const w = wordsOf(inp.w, 'apple bus ant', 4).map((x) => x.slice(0, 6))
    const keys = [...new Set(w.map((x) => x[0]))]
    return trace((t) => {
      const S = t.calls('s')
      S.object('g', 'groups', Object.fromEntries(keys.map((k) => [k, '–'])))
      for (const k of keys) S.put('g', k, '–', 'dim')
      t.step('start', 'groups is empty. It knows one thing: for a missing key, call list.')
      const seen = new Set<string>()
      const quiet = () => {
        S.clear()
        for (const k of keys) if (!seen.has(k)) S.put('g', k, '–', 'dim')
      }
      let asked = false
      for (const x of w) {
        const k = x[0]
        const fresh = !seen.has(k)
        if (seen.size && !asked) {
          asked = true
          t.ask({ q: `Next is ${x}. Is list() called now?`, answer: fresh ? 'Yes' : 'No', wrong: [fresh ? 'No' : 'Yes'], why: fresh ? `There is no key ${k} yet.` : `The key ${k} is there already.` })
        }
        quiet()
        if (fresh) {
          seen.add(k)
          quiet()
          S.object(`l${k}`, `list for ${k}`, []).far(`l${k}`).aim('g', k, `l${k}`, 'active')
          t.step('make', `There is no key ${k}. list() makes an empty list, and groups keeps it under ${k}.`)
        }
        quiet()
        S.append(`l${k}`, x, 'active')
        t.step('add', `${x} goes into the list for ${k}.`)
      }
      quiet()
      t.step('after', `${keys.length} key${keys.length === 1 ? '' : 's'}, and not one line that asks "is it there?".`)
    })
  },
}

export const algorithms: Algorithm[] = [front, windowed, tally, groups]
