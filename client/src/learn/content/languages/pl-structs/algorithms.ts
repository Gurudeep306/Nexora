import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import type { PlLang } from '../langs'
import { stories } from './stories'

/*
 * Records and enums: loose variables become one record, t = s for a record, a
 * scan down a list of records, and a light that can only be one of three. In
 * C, C++, Go and Rust the variable is the record (a card named s around its
 * fields); in Java, Python and JavaScript the frame holds an arrow to it. The code is
 * in in/<language>.ts.
 */

const num = (v: unknown, d: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, Math.trunc(typeof v === 'number' && Number.isFinite(v) ? v : d)))
const home = (lang: PlLang) => (lang === 'python' || lang === 'js' ? 'program' : 'main')
/** A record is a value here: its fields are in the variable itself. */
const inside = (lang: PlLang) => lang === 'c' || lang === 'cpp' || lang === 'go' || lang === 'rust'

/* ───────────── Loose variables become one record ───────────── */

export const snap: Algorithm = {
  id: 'pl-rec-snap',
  title: 'Two become one',
  legend: { active: 'filled or changed now' },
  inputs: [{ name: 'mark', label: 'mark', type: 'number', default: '82', min: 0, max: 95 }],
  random: () => ({ mark: String(rint(40, 95)) }),
  code: {},
  run: (inp, lang = 'python') => {
    const mark = num(inp.mark, 82, 0, 95)
    const val = inside(lang)
    return trace((t) => {
      const S = t.calls('calls', 'Variables')
      S.push(home(lang), { name: 'Asha', mark })
      t.step('loose', 'Two variables about one student. Nothing says they belong together.')
      const fields: [string, string | number][] = [['name', 'Asha'], ['mark', mark]]
      S.clear()
      if (val) {
        S.pop().push('s', { name: '', mark: '' })
      } else {
        for (const [f] of fields) S.forget(f)
        S.object('rec', 'Student', { name: '', mark: '' }).ref('s', 'rec')
      }
      t.step('make', val ? 'A record: one variable, s, with two places inside.' : 'A record: one object with two places. s is the arrow to it.')
      for (const [f, v] of fields) {
        S.clear()
        if (val) S.set(f, v).role(f, 'active')
        else S.put('rec', f, v, 'active')
        t.step('make', `${f} gets its value: ${v}.`)
      }
      S.clear()
      if (lang === 'java') t.ask({ q: 'Where does the new mark go?', answer: 'A new record', wrong: ['This one', 'Nowhere'] })
      else t.ask({ q: 's.mark goes up by 5. What changes?', answer: 'Only mark', wrong: ['Both fields', 'Nothing'] })
      if (lang === 'java') {
        S.object('rec', 'A new Student', { name: 'Asha', mark: mark + 5 }).put('rec', 'mark', mark + 5, 'active')
        t.step('change', 'A Java record never changes. s leads to a new one.')
      } else {
        if (val) S.set('mark', mark + 5).role('mark', 'active')
        else S.put('rec', 'mark', mark + 5, 'active')
        t.step('change', 'The dot goes into the record. Only mark changes.')
      }
      S.clear()
      t.print(`Asha ${mark + 5}`)
      t.step('done', 'One name now carries the whole student: into a function, into a list, out again.')
    })
  },
}

/* ───────────── t = s, for a record ───────────── */

export const copy: Algorithm = {
  id: 'pl-rec-copy',
  title: 't = s, for a record',
  legend: { active: 'new or changed', dim: 'may not be used' },
  inputs: [{ name: 'mark', label: 'new mark for t', type: 'number', default: '95', min: 0, max: 100 }],
  random: () => ({ mark: String(rint(50, 100)) }),
  code: {},
  run: (inp, lang = 'python') => {
    const m = num(inp.mark, 95, 0, 100)
    const val = inside(lang)
    const moves = lang === 'rust'
    return trace((t) => {
      const S = t.calls('calls', 'Variables')
      if (val) S.push('s', { name: 'Asha', mark: 82 }).note('')
      else S.push(home(lang), {}).object('rec', 'Student', { name: 'Asha', mark: 82 }).ref('s', 'rec')
      t.step('start', val ? 's is the record itself, with both fields inside.' : 's is an arrow to a record.')
      S.clear()
      if (val) {
        S.push('t', { name: 'Asha', mark: 82 }).copy('name', 'name').copy('mark', 'mark')
        if (moves) S.set('name', 'moved', 1).set('mark', 'moved', 1).role('name', 'dim', 1).role('mark', 'dim', 1)
      } else S.ref('t', 'rec').role('t', 'active')
      t.ask({ q: 't = s runs. How many students can you use now?', answer: val && !moves ? 'Two' : 'One', wrong: [val && !moves ? 'One' : 'Two', 'None'] })
      t.step('copy', moves ? 'The record moves from s to t. From now on only t may be used.' : val ? 'Every field is copied. t is a second student who looks the same.' : 'Only the arrow is copied. Still one student.')
      S.clear()
      if (moves) S.role('name', 'dim', 1).role('mark', 'dim', 1)
      if (val) S.set('mark', m).role('mark', 'active')
      else S.put('rec', 'mark', m, 'active')
      t.step('change', val ? `t.mark becomes ${m}.${moves ? '' : ' s is a different box and keeps 82.'}` : `The change goes along the arrow of t, into the one record: ${m}.`)
      S.clear()
      if (moves) S.role('name', 'dim', 1).role('mark', 'dim', 1)
      t.print(moves ? String(m) : `${val ? 82 : m} ${m}`)
      t.step('read', moves ? 'Two students need a clone, asked for by name.' : val ? 'Two records, two marks.' : 'Two names, one record, one mark.')
    })
  },
}

/* ───────────── The best of a list of records ───────────── */

const NAMES = ['Asha', 'Ravi', 'Meena', 'Kabir', 'Tara']
export const scan: Algorithm = {
  id: 'pl-rec-scan',
  title: 'The highest mark',
  legend: { compare: 'looked at now' },
  inputs: [{ name: 'marks', label: 'marks', type: 'array', default: '74 91 82', maxLen: 4, min: 0, max: 100 }],
  random: () => ({ marks: Array.from({ length: 3 }, () => rint(40, 99)).join(' ') }),
  code: {},
  run: (inp) => {
    const raw = Array.isArray(inp.marks) ? inp.marks.slice(0, 4) : []
    const marks = raw.length ? raw : [74, 91, 82]
    return trace((t) => {
      const G = t.grid('list', marks.map((m, i) => [NAMES[i], m]), { label: 'students', colLabels: ['name', 'mark'] })
      let best = 0
      /** The word best stands at the row it means; lit, that row is one whole record. */
      const crown = (lit: boolean) => {
        G.opts.rowLabels = marks.map((_, i) => (i === best ? 'best' : String(i)))
        if (lit) G.role(best, 0, 'compare').role(best, 1, 'compare')
      }
      crown(true)
      t.step('start', `Each row is one record. best starts as the first: ${NAMES[0]}.`)
      for (let i = 1; i < marks.length; i++) {
        G.clear()
        G.role(best, 1, 'compare').role(i, 1, 'compare')
        const more = marks[i] > marks[best]
        if (i === marks.length - 1) t.ask({ q: `best is ${NAMES[best]}, ${marks[best]}. Next is ${NAMES[i]}, ${marks[i]}. Who is best now?`, answer: NAMES[more ? i : best], wrong: [NAMES[more ? best : i]] })
        t.step('look', `${NAMES[i]} has ${marks[i]}. ${more ? 'More than' : 'Not more than'} ${marks[best]}.`)
        if (more) {
          best = i
          G.clear()
          crown(true)
          t.step('better', `best is now the whole record of ${NAMES[i]}, not only the mark.`)
        }
      }
      G.clear()
      crown(true)
      t.print(NAMES[best])
      t.step('done', 'Because the mark and the name travel together, the name is right there.')
    })
  },
}

/* ───────────── One of three, and nothing else ───────────── */

const LIGHT = ['red', 'green', 'yellow']
export const light: Algorithm = {
  id: 'pl-enum-light',
  title: 'One of three',
  legend: { active: 'the light now' },
  inputs: [{ name: 'n', label: 'changes', type: 'number', default: '4', min: 1, max: 6 }],
  random: () => ({ n: String(rint(2, 6)) }),
  code: {},
  run: (inp) => {
    const n = num(inp.n, 4, 1, 6)
    return trace((t) => {
      const G = t.graph('g', [{ id: 'red', label: 'red', x: 16, y: 0 }, { id: 'green', label: 'green', x: 32, y: 22 }, { id: 'yellow', label: 'yellow', x: 0, y: 22 }], [{ from: 'red', to: 'green' }, { from: 'green', to: 'yellow' }, { from: 'yellow', to: 'red' }], { directed: true, label: 'light' })
      let at = 0
      G.role(LIGHT[at], 'active')
      t.step('start', 'The light has three possible values, and no fourth.')
      for (let i = 1; i <= n; i++) {
        const from = LIGHT[at]
        at = (at + 1) % 3
        G.clear()
        G.role(LIGHT[at], 'active')
        if (i === n) t.ask({ q: `The light is ${from}. What comes next?`, answer: LIGHT[at], wrong: LIGHT.filter((l) => l !== LIGHT[at]) })
        t.step(LIGHT[at], `After ${from} comes ${LIGHT[at]}.`)
      }
      t.print(LIGHT[at])
      t.step('done', `${n === 1 ? 'One change' : `${n} changes`}, and it is always one of the three.`)
    })
  },
}

export const algorithms: Algorithm[] = [...stories, snap, copy, scan, light]
