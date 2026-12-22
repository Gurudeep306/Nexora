import { trace } from '../../../engine/tracer'
import type { Algorithm, Inputs } from '../../../engine/types'
import { rarr, rint } from '../../../algorithms/util'

/*
 * The algorithms: sort splitting around a pivot, a comparison put to work,
 * halving a sorted range, remove_if closing the gaps, and one value made from
 * a whole range.
 */

const num = (v: unknown, d: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, Math.trunc(typeof v === 'number' && Number.isFinite(v) ? v : d)))
const list = (inp: Inputs, d: number[], max: number) => (Array.isArray(inp.a) && inp.a.length ? (inp.a as number[]).slice(0, max) : d)

/* ───────────── sort: split around one item ───────────── */

export const split: Algorithm = {
  id: 'pl-cpp-alg-sort',
  title: 'Why sort is fast',
  blurb: 'Pick one item. Smaller ones go left of it, the others right. Then do the same with each side.',
  legend: { active: 'looked at', pivot: 'the pivot', window: 'this part', done: 'in its final place' },
  inputs: [{ name: 'a', label: 'Vector', type: 'array', default: '50 80 20 70 10 60', maxLen: 7 }],
  random: () => ({ a: rarr(rint(5, 7), 1, 99).join(' ') }),
  code: {},
  run: (inp) => {
    const a = list(inp, [50, 80, 20, 70, 10, 60], 7)
    const n = a.length
    return trace((t) => {
      const A = t.array('v', a, { label: 'v', index: false })
      const M = t.meter('m', 'comparisons', [{ label: 'every pair', value: (n * (n - 1)) / 2 }])
      let made = 0
      M.role = 'done'
      const done = new Set<number>()
      let asked = false
      const paint = () => {
        A.clear()
        done.forEach((i) => A.role(i, 'done'))
      }
      t.step('start', `Comparing every pair would take ${(n * (n - 1)) / 2} comparisons. sort needs fewer.`)
      const go = (lo: number, hi: number) => {
        if (hi - lo < 1) return
        if (hi - lo === 1) {
          done.add(lo)
          paint()
          t.step('one', `${A.get(lo)} is alone, so it is in place.`)
          return
        }
        const p = A.get(lo) as number
        paint()
        A.role(lo, 'pivot')
        t.step('pivot', `${p} is the pivot of this part. Compare the others with it.`)
        let m = lo
        for (let i = lo + 1; i < hi; i++) {
          paint()
          A.role(lo, 'pivot').role(i, 'active')
          M.add()
          made++
          const x = A.get(i) as number
          if (x < p) {
            m++
            if (m !== i) {
              const y = A.get(m)
              A.set(m, x)
                A.set(i, y!)
              A.role(i, null).role(m, 'active')
            }
            t.step('compare', `${x} is smaller than ${p}. It goes to the left part.`)
          } else t.step('compare', `${x} is not smaller than ${p}. It stays on the right.`)
        }
        if (!asked && hi - lo > 2) {
          asked = true
          t.ask({ q: `${m - lo} of these ${hi - lo} are smaller than ${p}. Where does ${p} belong?`, answer: `With ${m - lo} item${m - lo === 1 ? '' : 's'} before it`, wrong: ['At the front', 'In the middle', 'Nobody can say yet'].filter((w) => !(w === 'At the front' && m === lo)), why: 'The smaller ones come before it, the others after it. That is its final place.' })
        }
        const x = A.get(m)!
        if (m !== lo) {
          A.set(m, p)
          A.set(lo, x)
        }
        done.add(m)
        paint()
        t.step('place', `${p} goes between the two parts. It never moves again.`)
        go(lo, m)
        go(m + 1, hi)
      }
      go(0, n)
      paint()
      t.step('after', `Sorted, with ${made} comparisons. The longer the vector, the larger the gain.`)
    })
  },
}

/* ───────────── Your own order ───────────── */

export const byLength: Algorithm = {
  id: 'pl-cpp-alg-order',
  title: 'sort asks, you answer',
  blurb: 'sort does not know your order. It hands your function two items and asks: does the first come before the second?',
  legend: { active: 'looking for its place', compare: 'compared with it', done: 'in order' },
  inputs: [{ name: 's', label: 'Words', type: 'string', default: 'plum kiwi fig banana', hint: 'up to five short words' }],
  random: () => ({ s: ['plum kiwi fig banana', 'to be or not', 'red blue tan pink', 'one three five six'][rint(0, 3)] }),
  code: {},
  run: (inp) => {
    let w = String(inp.s ?? '').trim().split(/\s+/).filter(Boolean).slice(0, 5).map((x) => x.slice(0, 7))
    if (w.length < 2) w = ['plum', 'kiwi', 'fig', 'banana']
    return trace((t) => {
      const A = t.array('v', w, { label: 'words', index: false })
      const C = t.array('c', [''], { label: 'shorter(a, b) says', index: false })
      let asked = false
      const paint = (n: number) => {
        A.clear()
        C.clear()
        for (let k = 0; k < n; k++) A.role(k, 'done')
      }
      paint(1)
      t.step('start', 'Order these words by length. The first word alone is in order.')
      for (let i = 1; i < w.length; i++) {
        let j = i
        const x = String(A.get(i))
        for (; j > 0; j--) {
          const y = String(A.get(j - 1))
          const yes = x.length < y.length
          paint(i)
          A.role(j, 'active').role(j - 1, 'compare')
          C.set(0, String(yes))
          if (!asked && x.length === y.length) {
            asked = true
            t.ask({ q: `${x} and ${y} have the same length. What does shorter("${x}", "${y}") say?`, answer: 'false', wrong: ['true', 'equal'], why: 'Less means strictly less. For equal items the answer is false both ways.' })
          }
          t.step('ask', `Is ${x} shorter than ${y}? ${yes ? 'Yes, so they trade places.' : 'No, so it stays behind.'}`)
          if (!yes) break
          A.set(j - 1, x)
          A.set(j, y)
        }
        paint(i + 1)
        C.set(0, '')
        t.step('placed', `${x} has its place among the first ${i + 1}.`)
      }
      if (!asked) t.ask({ q: 'Two words of the same length: what does shorter(a, b) say?', answer: 'false', wrong: ['true', 'equal'], why: 'Less means strictly less.' })
      t.step('after', 'Shortest first. Words of equal length kept their old order, as stable_sort promises.')
    })
  },
}

/* ───────────── Halving a sorted range ───────────── */

export const bounds: Algorithm = {
  id: 'pl-cpp-alg-bound',
  title: 'lower_bound halves the range',
  blurb: 'One look in the middle throws half of the items away. That works only if they are sorted.',
  legend: { active: 'looked at', window: 'still possible', dim: 'ruled out', found: 'the answer' },
  inputs: [
    { name: 'a', label: 'Vector (gets sorted)', type: 'array', default: '10 20 30 30 30 40 50', maxLen: 8 },
    { name: 'x', label: 'Look for', type: 'number', default: '30', min: 0, max: 99 },
  ],
  random: () => {
    const a = rarr(8, 1, 60)
    return { a: a.join(' '), x: String(a[rint(0, 7)]) }
  },
  code: {},
  run: (inp) => {
    const a = [...list(inp, [10, 20, 30, 30, 30, 40, 50], 8)].sort((p, q) => p - q)
    const x = num(inp.x, 30, 0, 99)
    const n = a.length
    const ans = a.filter((y) => y < x).length
    return trace((t) => {
      const A = t.array('v', [...a, 'end'], { label: 'v, sorted', index: true })
      let lo = 0
      let hi = n
      let looks = 0
      const paint = () => {
        A.clear().ptr('lo', lo).ptr('hi', hi)
        for (let i = 0; i < n; i++) if (i < lo || i >= hi) A.role(i, 'dim')
      }
      paint()
      t.step('start', `Where is the first item that is not less than ${x}? It may be anywhere, even at the end.`)
      while (lo < hi) {
        const mid = (lo + hi) >> 1
        looks++
        paint()
        A.role(mid, 'active')
        const less = a[mid] < x
        if (looks === 1)
          t.ask({
            q: `The middle one is ${a[mid]}. What is ruled out?`,
            answer: less ? 'Everything up to it' : 'Everything after it',
            wrong: [less ? 'Everything after it' : 'Everything up to it', 'Only this one'],
            why: less ? `${a[mid]} is less than ${x}, and all before it are no larger.` : `${a[mid]} is not less than ${x}. It may be the first such item, but none after it can be.`,
          })
        t.step('look', less ? `${a[mid]} is less than ${x}. It and all before it are out.` : `${a[mid]} is not less than ${x}. The answer is here or before.`)
        if (less) lo = mid + 1
        else hi = mid
        paint()
        t.step(less ? 'right' : 'left', lo < hi ? `${hi - lo} place${hi - lo === 1 ? ' is' : 's are'} still possible.` : 'Only one place is left.')
      }
      A.clear().ptr('lo', null).ptr('hi', null).ptr('it', ans).role(ans, 'found')
      t.print(String(ans))
      t.step('after', ans === n ? `Every item is less than ${x}, so the answer is end.` : `The answer is place ${ans}, ${a[ans] === x ? `the first ${x}` : `where ${x} would go`}, after ${looks} looks.`)
    })
  },
}

/* ───────────── remove_if closes the gaps ───────────── */

export const compact: Algorithm = {
  id: 'pl-cpp-alg-remove',
  title: 'remove does not remove',
  blurb: 'It moves the items to keep to the front, and tells you where the leftovers begin.',
  legend: { active: 'looked at', write: 'written', done: 'kept', dim: 'leftovers' },
  inputs: [{ name: 'a', label: 'Vector', type: 'array', default: '4 7 2 9 6 5', maxLen: 7, hint: 'the odd ones go' }],
  random: () => ({ a: rarr(rint(5, 7), 1, 9).join(' ') }),
  code: {},
  run: (inp) => {
    const a = list(inp, [4, 7, 2, 9, 6, 5], 7)
    const odd = (x: number) => Math.abs(x % 2) === 1
    return trace((t) => {
      const A = t.array('v', a, { label: 'v', index: false })
      let to = 0
      A.ptr('to', 0)
      t.step('start', 'Get rid of the odd numbers. `to` marks where the next one we keep will go.')
      a.forEach((x, i) => {
        A.clear().ptr('to', to).ptr('from', i)
        for (let k = 0; k < to; k++) A.role(k, 'done')
        A.role(i, 'active')
        if (odd(x)) {
          t.step('look', `${x} is odd. Skip it; \`to\` waits.`)
          return
        }
        t.step('look', `${x} is even. Keep it.`)
        A.role(i, null)
        A.set(to, x)
        A.role(to, 'write')
        to++
        A.ptr('to', to)
        t.step('keep', i === to - 1 ? `${x} is already where it belongs.` : `${x} is moved to the front part.`)
      })
      A.clear().ptr('from', null).ptr('to', null).ptr('first', to)
      for (let k = 0; k < to; k++) A.role(k, 'done')
      t.ask({ q: 'remove_if has finished. What is v.size() now?', answer: String(a.length), wrong: [String(to), String(a.length - 1), '0'], why: 'An algorithm sees only iterators. It cannot make the vector shorter.' })
      for (let k = to; k < a.length; k++) A.role(k, 'dim')
      t.step('returned', `The vector still has ${a.length} items. From \`first\` on, there are only leftovers.`)
      for (let k = a.length - 1; k >= to; k--) A.remove(k)
      A.clear().ptr('first', null)
      t.step('erase', `erase is a member of the vector, so it can cut them off. ${to} are left.`)
    })
  },
}

/* ───────────── One value from a range ───────────── */

export const fold: Algorithm = {
  id: 'pl-cpp-alg-whole',
  title: 'accumulate rolls a range into one value',
  blurb: 'It starts with your first value and adds the items to it, one after another.',
  legend: { active: 'taken now', write: 'changed', dim: 'done' },
  inputs: [
    { name: 'a', label: 'Vector', type: 'array', default: '5 3 8 2', maxLen: 6 },
    { name: 'x', label: 'Start value', type: 'number', default: '100', min: 0, max: 500 },
  ],
  random: () => ({ a: rarr(rint(3, 6), 1, 20).join(' '), x: String([0, 10, 100][rint(0, 2)]) }),
  code: {},
  run: (inp) => {
    const a = list(inp, [5, 3, 8, 2], 6)
    const s0 = num(inp.x, 100, 0, 500)
    return trace((t) => {
      const A = t.array('v', a, { label: 'v', index: false })
      const S = t.array('s', [s0], { label: 'sum', index: false })
      t.step('start', `The start value is ${s0}, the third argument.`)
      let sum = s0
      a.forEach((x, i) => {
        A.clear().ptr('it', i)
        S.clear()
        for (let k = 0; k < i; k++) A.role(k, 'dim')
        if (i === a.length - 1) t.ask({ q: `sum is ${sum}, and ${x} is the last item. What comes back?`, answer: String(sum + x), wrong: [String(sum + x - s0), String(sum), String(sum + x + 1)], why: 'The start value counts too.' })
        const old = sum
        sum += x
        S.set(0, sum)
        S.role(0, 'write')
        t.step('add', `${old} + ${x} = ${sum}`)
      })
      A.clear().ptr('it', null)
      S.clear()
      t.print(String(sum))
      t.step('after', `accumulate hands back ${sum}. The vector is unchanged.`)
    })
  },
}

export const algorithms: Algorithm[] = [split, byLength, bounds, compact, fold]
