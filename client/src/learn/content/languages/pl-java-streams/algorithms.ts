import { trace } from '../../../engine/tracer'
import type { Algorithm, Inputs } from '../../../engine/types'
import { rarr, rint } from '../../../algorithms/util'

/*
 * Streams: words dropped into groups, one item at a time through the whole
 * line, small lists poured into one, and an Optional handed along a chain.
 */

const num = (v: unknown, d: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, Math.trunc(typeof v === 'number' && Number.isFinite(v) ? v : d)))
const list = (v: unknown, d: number[], max: number) => (Array.isArray(v) && v.length ? (v as number[]).slice(0, max) : d)
const words = (v: unknown, d: string, max: number) => {
  const w = String(v ?? '').split(/\s+/).filter(Boolean).map((x) => x.slice(0, 6)).slice(0, max)
  return w.length ? w : d.split(' ')
}
const WORDS = ['tea', 'milk', 'egg', 'rice', 'salt', 'fig', 'dal', 'apple']

/* ───────────── groupingBy ───────────── */

export const grouping: Algorithm = {
  id: 'pl-java-st-group',
  title: 'Every word falls into its group',
  blurb: 'groupingBy asks each item one question. The answer is the key of its group.',
  legend: { active: 'just came', dim: 'has gone' },
  inputs: [{ name: 's', label: 'Words', type: 'string', default: 'tea milk egg rice fig' }],
  random: () => ({ s: [...WORDS].sort(() => Math.random() - 0.5).slice(0, 5).join(' ') }),
  code: {},
  run: (inp: Inputs) => {
    const w = words(inp.s, 'tea milk egg rice fig', 5)
    const keys = [...new Set(w.map((x) => x.length))].sort((a, b) => a - b)
    const wide = Math.max(...keys.map((k) => w.filter((x) => x.length === k).length))
    return trace((t) => {
      const G = t.grid('g', keys.map(() => Array.from({ length: Math.max(2, wide) }, () => '')), { label: 'the map: length → words', rowLabels: keys.map(String) })
      const n = keys.map(() => 0)
      t.step('start', `The stream: ${w.join(', ')}. The question: how long are you?`)
      w.forEach((x, i) => {
        const r = keys.indexOf(x.length)
        if (i === Math.min(2, w.length - 1)) t.ask({ q: `Where does "${x}" go?`, answer: n[r] ? `Behind ${w.find((y) => y.length === x.length)}` : 'Into a new group', wrong: [n[r] ? 'Into a new group' : `Behind ${w[0]}`, 'To the end of the map'], why: `Its length is ${x.length}, and that is its key.` })
        G.clear().set(r, n[r], x)
        G.role(r, n[r], 'active')
        n[r]++
        t.step('group', `"${x}" says ${x.length}. ${n[r] > 1 ? 'That group is there.' : 'A new group opens.'}`)
      })
      G.clear()
      t.step('after', `${keys.length} group${keys.length === 1 ? '' : 's'}, in one call. No loop, no if.`)
    })
  },
}

/* ───────────── One item at a time ───────────── */

export const single: Algorithm = {
  id: 'pl-java-st-one',
  title: 'One item walks the whole way',
  blurb: 'A stream does not finish one stage for all, then the next. Only sorted has to wait for everyone.',
  legend: { active: 'works now', removed: 'dropped' },
  inputs: [
    { name: 'a', label: 'Numbers', type: 'array', default: '5 2 8', maxLen: 4 },
    { name: 's', label: 'With sorted()?', type: 'string', default: 'no', hint: 'yes or no' },
  ],
  random: () => ({ a: rarr(3, 1, 9).join(' '), s: rint(0, 1) ? 'yes' : 'no' }),
  code: {},
  run: (inp: Inputs) => {
    const a = list(inp.a, [5, 2, 8], 4)
    const sorted = /y|sort|true/i.test(String(inp.s ?? ''))
    return trace((t) => {
      const G = t.grid('g', [a.map(() => ''), a.map(() => ''), a.map(() => '')], { rowLabels: ['> 3 ?', 'waits', 'print'] })
      let out = 0
      const keep: number[] = []
      t.step('start', `${a.join(', ')} stand ready.${sorted ? ' sorted() is in the line.' : ''}`)
      const firstIn = a.findIndex((x) => x > 3)
      a.forEach((x, i) => {
        const ok = x > 3
        G.clear().set(0, i, x)
        G.role(0, i, ok ? 'active' : 'removed')
        t.step('filter', ok ? `${x} is above 3. It may go on.` : `${x} is not above 3. It ends here.`)
        if (!ok) return
        if (i === firstIn) t.ask({ q: `${x} got through. What happens next?`, answer: sorted ? `${x} has to wait` : `${x} is printed`, wrong: [sorted ? `${x} is printed` : `${x} has to wait`, 'The stream is done'], why: sorted ? 'The smallest may still come. sorted can’t let anyone go before it has seen all.' : 'It walks to the end alone. The others have not even started.' })
        G.clear()
        if (sorted) {
          keep.push(x)
          G.set(1, keep.length - 1, x)
          G.role(1, keep.length - 1, 'active')
          t.step('sorted', `sorted keeps ${x} for now.`)
          return
        }
        G.set(2, out, x)
        G.role(2, out++, 'active')
        t.print(String(x))
        t.step('print', `${x} is printed at once.`)
      })
      if (sorted) {
        keep.sort((p, q) => p - q)
        keep.forEach((x) => {
          G.clear().set(2, out, x)
          G.role(2, out++, 'active')
          t.print(String(x))
          t.step('print', `All are in. ${x} may go on now.`)
        })
      }
      G.clear()
      t.step('after', sorted ? 'sorted is a dam: it holds everything back, then lets it go in order.' : 'So a stream can be endless, as long as someone stops early.')
    })
  },
}

/* ───────────── flatMap ───────────── */

export const flat: Algorithm = {
  id: 'pl-java-st-flat',
  title: 'Many small lists, one stream',
  blurb: 'map gives one thing for each item. flatMap opens each list and pours it out.',
  legend: { done: 'poured out now', dim: 'has gone' },
  inputs: [{ name: 's', label: 'Orders, split by /', type: 'string', default: 'tea egg / milk / fig' }],
  random: () => {
    const w = [...WORDS].filter((x) => x.length < 5).sort(() => Math.random() - 0.5)
    const n = [rint(1, 2), 1, 1]
    let k = 0
    return { s: n.map((c) => w.slice(k, (k += c)).join(' ')).join(' / ') }
  },
  code: {},
  run: (inp: Inputs) => {
    const parsed = String(inp.s ?? '').split('/').map((p) => p.trim().split(/\s+/).filter(Boolean).map((x) => x.slice(0, 4))).slice(0, 3)
    // The stream has room for four.
    let room = 4
    const cut = parsed.map((r) => {
      const kept = r.slice(0, room)
      room -= kept.length
      return kept
    })
    const rows = cut.some((r) => r.length) ? cut : [['tea', 'egg'], ['milk'], ['fig']]
    const total = rows.flat().length
    const cols = Math.max(2, total)
    return trace((t) => {
      const G = t.grid('g', [...rows.map((r) => Array.from({ length: cols }, (_, c) => r[c] ?? '')), Array.from({ length: cols }, () => '')], { rowLabels: [...rows.map((_, i) => String(i + 1)), 'out'] })
      const out = rows.length
      t.step('start', `${rows.length} order${rows.length === 1 ? '' : 's'}, each with a list of its own.`)
      t.ask({ q: 'How many items come out of flatMap?', answer: String(total), wrong: [...new Set([rows.length, total + rows.length, 1])].filter((x) => x !== total).slice(0, 2).map(String), why: 'All the words of all the lists. map would give one per order.' })
      let k = 0
      rows.forEach((r, i) => {
        G.clear()
        r.forEach((x, c) => {
          G.role(i, c, 'dim')
          G.set(out, k, x)
          G.role(out, k++, 'done')
        })
        t.step('flat', r.length ? `Order ${i + 1} is opened: ${r.join(' and ')} ${r.length > 1 ? 'go' : 'goes'} out.` : `Order ${i + 1} is empty. Nothing comes out, and that is fine.`)
      })
      G.clear()
      t.step('after', `One flat stream of ${total}. The borders are gone.`)
    })
  },
}

/* ───────────── Optional ───────────── */

export const maybe: Algorithm = {
  id: 'pl-java-st-maybe',
  title: 'A box that may be empty',
  blurb: 'findFirst can’t promise a result. So it hands over a box, and you say what to do if it is empty.',
  legend: { active: 'looked at', found: 'in the box', removed: 'empty' },
  inputs: [
    { name: 'a', label: 'Prices', type: 'array', default: '40 75 90', maxLen: 4 },
    { name: 'x', label: 'More than', type: 'number', default: '50', min: 0, max: 200 },
  ],
  random: () => ({ a: rarr(3, 10, 99).join(' '), x: String(rint(20, 110)) }),
  code: {},
  run: (inp: Inputs) => {
    const a = list(inp.a, [40, 75, 90], 4)
    const x = num(inp.x, 50, 0, 200)
    const at = a.findIndex((p) => p > x)
    return trace((t) => {
      const A = t.array('a', a, { label: 'prices', index: false })
      const B = t.grid('b', [['', '', '']], { colLabels: ['first', 'half', 'result'] })
      t.step('start', `Half of the first price above ${x}, please. Is there one?`)
      a.forEach((p, i) => {
        if (at >= 0 && i > at) return
        A.clear().role(i, i === at ? 'found' : 'active')
        t.step('look', i === at ? `${p} fits. findFirst stops right here.` : `${p} is not above ${x}.`)
      })
      A.clear()
      B.set(0, 0, at < 0 ? 'empty' : a[at])
      B.role(0, 0, at < 0 ? 'removed' : 'found')
      t.step('box', at < 0 ? 'Nobody fits, so the box is empty. It is a box, though, and not null.' : `The box holds ${a[at]}.`)
      t.ask({ q: 'What will map do with this box?', answer: at < 0 ? 'Nothing' : `Put ${Math.trunc(a[at] / 2)} in it`, wrong: [at < 0 ? 'Throw an exception' : 'Nothing', at < 0 ? 'Give null' : `Leave ${a[at]} in it`], why: at < 0 ? 'On an empty box, map is skipped. No if, no crash.' : 'It opens the box, works on the value, and boxes the result.' })
      B.clear().set(0, 1, at < 0 ? 'empty' : Math.trunc(a[at] / 2))
      B.role(0, 1, at < 0 ? 'removed' : 'found')
      t.step('map', at < 0 ? 'map has nothing to work on. The box stays empty.' : `map makes ${Math.trunc(a[at] / 2)} of it, still in a box.`)
      const r = at < 0 ? 0 : Math.trunc(a[at] / 2)
      B.clear().set(0, 2, r)
      B.role(0, 2, 'active')
      t.print(String(r))
      t.step('or', at < 0 ? 'orElse(0): empty, so take the 0.' : `orElse(0): there is a value, so take ${r}.`)
    })
  },
}

export const algorithms: Algorithm[] = [grouping, single, flat, maybe]
