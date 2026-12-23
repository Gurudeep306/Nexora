import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'

/*
 * Type hints: who reads them and when, how None gets out of the way, and one
 * letter that stands for the same type everywhere.
 */

const num = (v: unknown, d: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, Math.trunc(typeof v === 'number' && Number.isFinite(v) ? v : d)))
const oneOf = (v: unknown, all: string[], d: string) => {
  const x = String(v ?? '').trim()
  return all.includes(x) ? x : d
}

/* ───────────── Two readers ───────────── */

export const readers: Algorithm = {
  id: 'pl-py-typ-two',
  title: 'Two readers of one line',
  blurb: 'The checker reads the hints and never runs the program. Python runs the program and never reads the hints.',
  legend: { active: 'reads now', found: 'fine', removed: 'complains' },
  inputs: [{ name: 'x', label: 'Call it with', type: 'text', default: '"ab"', hint: '"ab" or 21' }],
  random: () => ({ x: ['"ab"', '21', '7', '"no"'][rint(0, 3)] }),
  code: {},
  run: (inp) => {
    const raw = String(inp.x ?? '').trim()
    const isNum = /^-?\d{1,4}$/.test(raw)
    const x = isNum ? raw : `"${(raw.replace(/[^a-z]/gi, '') || 'ab').slice(0, 4)}"`
    const out = isNum ? String(Number(raw) * 2) : x.slice(1, -1).repeat(2)
    return trace((t) => {
      const G = t.grid('g', [['–', '–'], ['–', '–']], { rowLabels: ['mypy', 'Python'], colLabels: ['n: int', `double(${x})`], label: 'what each one does' })
      t.step('start', 'The function wants an int and says so. Two programs will read this file.')
      G.set(0, 0, 'reads')
      G.role(0, 0, 'active')
      t.step('note', 'First the checker, mypy. It reads the hints, line by line, and runs nothing.')
      G.clear()
      G.set(0, 1, isNum ? 'fine' : 'error')
      G.role(0, 1, isNum ? 'found' : 'removed')
      t.step('check', isNum ? `${x} is an int. Nothing to complain about.` : `${x} is a str, and an int is wanted. It complains, before anything has run.`)
      G.clear()
      G.set(1, 0, 'passes over')
      G.role(1, 0, 'active')
      t.step('skip', 'Now Python. It keeps the hint as a note, and checks nothing.')
      t.ask({ q: `What does Python print for double(${x})?`, answer: out, wrong: isNum ? ['TypeError'] : ['TypeError', 'Nothing'], why: isNum ? 'Two times the number.' : `A text times 2 is allowed, so there is no error: ${out}.` })
      G.clear()
      G.set(1, 1, out)
      G.role(1, 1, 'active')
      t.print(out)
      t.step('run', isNum ? `${out}. Both are content.` : `${out}. No error, only a strange result. The checker would have told you.`)
    })
  },
}

/* ───────────── None gets out of the way ───────────── */

export const narrow: Algorithm = {
  id: 'pl-py-typ-none',
  title: 'What is left after the if',
  blurb: 'The checker follows your ifs and knows on each line which types are still possible.',
  legend: { active: 'line read now', done: 'possible', dim: 'ruled out' },
  inputs: [{ name: 'k', label: 'Look for', type: 'text', default: 'om', hint: 'asha, om or zoya' }],
  random: () => ({ k: ['asha', 'om', 'zoya'][rint(0, 2)] }),
  code: {},
  run: (inp) => {
    const k = oneOf(inp.k, ['asha', 'om', 'zoya'], 'om')
    const age: Record<string, number> = { asha: 19, zoya: 21 }
    return trace((t) => {
      const T = t.array('t', ['int', 'None'], { label: 'the type of a, for the checker', index: false })
      T.role(0, 'done').role(1, 'done')
      t.step('get', 'get gives an int, or None if the key is missing. Its type: int | None.')
      t.ask({ q: 'Would the checker allow a + 1 on the next line?', answer: 'No', wrong: ['Yes'], why: 'a may be None, and None + 1 is an error. It wants you to think of that case.' })
      T.clear().role(0, 'dim').role(1, 'done')
      t.step('inside', 'Inside the if, a can only be None.')
      T.clear().role(0, 'done').role(1, 'dim')
      t.step('left', 'The if ends with return. So below it, None is out, and a is an int.')
      t.step('use', 'Now a + 1 is allowed. No cast, no trick, only an if.')
      T.clear()
      const out = k in age ? String(age[k] + 1) : 'unknown'
      t.print(out)
      t.step('after', `When it runs with ${k}: ${k in age ? `${age[k]} + 1 = ${out}` : 'None, so "unknown"'}. Both cases are taken care of.`)
    })
  },
}

/* ───────────── The same letter, the same type ───────────── */

export const generic: Algorithm = {
  id: 'pl-py-typ-letter',
  title: 'T is filled in at each call',
  blurb: 'T stands for a type that is not known yet. Each call fills it in, everywhere at once.',
  legend: { active: 'filled in now', done: 'follows from it' },
  inputs: [{ name: 'n', label: 'First number', type: 'number', default: '7', min: 0, max: 99 }],
  random: () => ({ n: String(rint(1, 99)) }),
  code: {},
  run: (inp) => {
    const n = num(inp.n, 7, 0, 99)
    return trace((t) => {
      const G = t.grid('g', [['T', 'list[T]', 'T']], { colLabels: ['T is', 'xs', 'gives back'], rowLabels: ['last'], label: 'for the checker' })
      t.step('start', 'last takes a list of something, and gives back one of the same something: T.')
      G.set(0, 0, 'int')
      G.set(0, 1, 'list[int]')
      G.role(0, 0, 'active')
      t.step('fill', `last([${n}, 8]): the list has ints. So T is int, for this call.`)
      G.clear()
      G.set(0, 2, 'int')
      G.role(0, 2, 'done')
      t.step('back', 'So an int comes back, and a + 1 is fine.')
      G.clear()
      G.set(0, 0, 'str')
      G.set(0, 1, 'list[str]')
      G.set(0, 2, 'T')
      G.role(0, 0, 'active')
      t.step('again', 'last(["om"]): now T is str. The same function, another type.')
      t.ask({ q: 'b = last(["om"]). Does the checker allow b + 1?', answer: 'No', wrong: ['Yes'], why: 'T is str for this call, so b is a str, and str + int does not work.' })
      G.clear()
      G.set(0, 2, 'str')
      G.role(0, 2, 'done')
      t.step('str', 'b is a str. The checker allows b.upper(), and refuses b + 1.')
      G.clear()
      t.step('after', 'With list and object instead, this knowledge would be lost at the return.')
    })
  },
}

export const algorithms: Algorithm[] = [readers, narrow, generic]
