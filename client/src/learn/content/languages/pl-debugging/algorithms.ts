import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import { stories } from './stories'

/*
 * Debugging: a crash and the list of calls behind it, a failing list made
 * smaller, a loop frozen to compare its variables with what they should be, a
 * chain of steps searched by halves, and a table of tests over three versions.
 * The code is in in/<language>.ts.
 */

const nums = (v: unknown, d: number[], max = 8) => {
  const xs = Array.isArray(v) ? v.slice(0, max).map(Number).filter(Number.isFinite) : []
  return xs.length ? xs : d
}
const num = (v: unknown, d: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, Math.trunc(typeof v === 'number' && Number.isFinite(v) ? v : d)))

/* ───────────── Where it stopped, and why ───────────── */

const CLASS = [['Asha', 82], ['Ravi', 74], ['Meena', 91]] as const
export const crash: Algorithm = {
  id: 'pl-dbg-crash',
  title: 'Where it stopped, and why',
  legend: { active: 'happening now', removed: 'stopped here' },
  inputs: [{ name: 'name', label: 'name to look up', type: 'string', default: 'Zoya', maxLen: 8 }],
  random: () => ({ name: ['Zoya', 'Ravi', 'Kabir', 'Asha'][rint(0, 3)] }),
  code: {},
  run: (inp, lang, words = {}) => {
    const name = String(inp.name ?? '').trim() || 'Zoya'
    const hit = CLASS.find(([n]) => n === name)
    const none = words.none ?? 'nothing'
    return trace((t) => {
      const S = t.calls('calls', 'Calls')
      S.push('main', {})
      t.step('call', `main asks for a report on ${name}.`)
      S.push('report', { name })
      t.step('find', `find looks through ${CLASS.map(([n]) => n).join(', ')}.`)
      S.set('s', hit ? `${hit[0]} ${hit[1]}` : none).role('s', 'active')
      t.ask({ q: `What does find hand back for ${name}?`, answer: hit ? 'A record' : none, wrong: [hit ? none : 'A record', 'An error'] })
      t.step('back', hit ? `It hands back the record of ${hit[0]}.` : `Nobody has that name, so it hands back ${none}. No error yet.`)
      S.clear()
      if (hit) {
        t.print(String(hit[1]))
        t.step('stop', 'There is a mark to read. Everything is fine.')
        return
      }
      S.role('s', 'removed')
      t.print(words.msg ?? 'error')
      t.step('stop', `The mark of ${none}? The program stops on this line.`)
      S.clear()
      S.role('name', 'active')
      t.step('cause', lang === 'c' || lang === 'cpp' ? 'It stopped at s->mark, but the message names no line. The reason is earlier: a name nobody checked.' : 'The line in the message is where it stopped. The reason is earlier: a name nobody checked.')
    })
  },
}

/* ───────────── Make the failing list small ───────────── */

const largest = (xs: number[]) => xs.slice(0, Math.max(1, xs.length - 1)).reduce((a, b) => Math.max(a, b))
export const shrink: Algorithm = {
  id: 'pl-dbg-shrink',
  title: 'Make the failing list small',
  legend: { active: 'tried now', dim: 'not needed' },
  inputs: [{ name: 'xs', label: 'a list', type: 'array', default: '4 9 2 7 5 8 3 11', maxLen: 8, min: 0, max: 99 }],
  random: () => ({ xs: [...Array.from({ length: 7 }, () => rint(1, 40)), rint(41, 99)].join(' ') }),
  code: {},
  run: (inp) => {
    const xs = nums(inp.xs, [4, 9, 2, 7, 5, 8, 3, 11])
    const bad = (a: number, b: number) => largest(xs.slice(a, b)) !== Math.max(...xs.slice(a, b))
    return trace((t) => {
      const A = t.array('xs', xs, { label: 'the list', index: false, dense: true })
      const paint = (a: number, b: number, now: boolean) => {
        A.clear()
        xs.forEach((_, i) => {
          if (i < a || i >= b) A.role(i, 'dim')
        })
        A.range([{ from: a, to: b - 1, label: now ? 'tried now' : 'still wrong', role: 'window' }])
      }
      let lo = 0
      let hi = xs.length
      if (!bad(lo, hi)) {
        t.step('start', `largest says ${largest(xs)}, and that is right. Put the largest number last and run again.`)
        return
      }
      paint(lo, hi, false)
      t.step('start', `largest says ${largest(xs)}. It should say ${Math.max(...xs)}. Which numbers matter?`)
      let asked = false
      for (;;) {
        const mid = (lo + hi) >> 1
        const tries: [number, number][] = hi - lo > 1 ? [[lo, mid], [mid, hi]] : []
        if (hi - lo > 2) tries.push([lo + 1, hi], [lo, hi - 1])
        let kept = false
        for (const [a, b] of tries) {
          paint(a, b, true)
          const wrong = bad(a, b)
          if (!asked) t.ask({ q: 'Only the first half this time. Will largest still be wrong?', answer: wrong ? 'Yes' : 'No', wrong: [wrong ? 'No' : 'Yes'] })
          asked = true
          t.step('cut', `Only ${xs.slice(a, b).join(', ')}: it says ${largest(xs.slice(a, b))}, ${wrong ? 'still wrong. Keep this part.' : 'which is right. Not this part.'}`)
          if (wrong) {
            lo = a
            hi = b
            kept = true
            break
          }
        }
        if (!kept) break
      }
      paint(lo, hi, false)
      t.step('done', `${xs.slice(lo, hi).join(', ')} is enough to see it: the last number is never looked at.`)
    })
  },
}

/* ───────────── Freeze it and compare ───────────── */

export const freeze: Algorithm = {
  id: 'pl-dbg-freeze',
  title: 'Freeze it and compare',
  legend: { active: 'as it should be', removed: 'the first difference' },
  inputs: [{ name: 'marks', label: 'marks', type: 'array', default: '70 80 60', maxLen: 5, min: 1, max: 99 }],
  random: () => ({ marks: Array.from({ length: rint(3, 5) }, () => rint(40, 99)).join(' ') }),
  code: {},
  run: (inp) => {
    const marks = nums(inp.marks, [70, 80, 60], 5)
    return trace((t) => {
      const G = t.grid('g', marks.map((m) => [m, '', '']), { label: 'after each round', rowLabels: marks.map((_, i) => String(i + 1)), colLabels: ['mark', 'expected', 'total'] })
      t.step('start', 'The sum is wrong. Work out total by hand, then freeze the loop.')
      let want = 0
      for (let i = 0; i < marks.length; i++) {
        want += marks[i]
        G.clear()
        G.set(i, 1, want)
        t.step('hand', `Round ${i + 1}, by hand: ${i ? `${want - marks[i]} + ${marks[i]} = ` : ''}${want}.`)
        G.set(i, 2, marks[i])
        const same = want === marks[i]
        G.role(i, 2, same ? 'active' : 'removed')
        if (i === 1) t.ask({ q: 'Round 2 is done. What does total hold?', answer: String(marks[i]), wrong: [String(want), '0'] })
        t.step('pause', same ? `Frozen: total is ${marks[i]}. As expected, so go on.` : `Frozen: total is ${marks[i]}, not ${want}. The first difference.`)
        if (!same) break
      }
      t.step('done', want === marks[0] ? 'One number hides this mistake. Try two or more.' : 'The old total was thrown away. The line says =, not +=.')
    })
  },
}

/* ───────────── Eight steps, three looks ───────────── */

export const halves: Algorithm = {
  id: 'pl-dbg-halves',
  title: 'Eight steps, three looks',
  legend: { active: 'looked at now', dim: 'cannot be it', removed: 'the broken step' },
  inputs: [{ name: 'bad', label: 'broken step', type: 'number', default: '6', min: 1, max: 8 }],
  random: () => ({ bad: String(rint(1, 8)) }),
  code: {},
  run: (inp) => {
    const bad = num(inp.bad, 6, 1, 8)
    return trace((t) => {
      const A = t.array('steps', [1, 2, 3, 4, 5, 6, 7, 8], { label: 'steps of the program', index: false, dense: true })
      let lo = 0
      let hi = 8
      let looks = 0
      const paint = () => {
        A.clear()
        for (let i = 0; i < 8; i++) if (i < lo || i >= hi) A.role(i, 'dim')
      }
      t.step('start', 'The input is right and the result is wrong. One of eight steps breaks it.')
      while (hi - lo > 1) {
        const mid = (lo + hi) >> 1
        looks++
        paint()
        A.role(mid - 1, 'active')
        const ok = bad > mid
        t.step('look', `Look at the value after step ${mid}: it is ${ok ? 'right' : 'wrong'}.`)
        if (ok) lo = mid
        else hi = mid
        paint()
        if (looks === 1) t.ask({ q: `After step ${mid} the value is ${ok ? 'right' : 'wrong'}. Where is the mistake?`, answer: ok ? `After step ${mid}` : `In steps 1 to ${mid}`, wrong: [ok ? `In steps 1 to ${mid}` : `After step ${mid}`, 'No way to tell'] })
        t.step(ok ? 'right' : 'wrong', ok ? `Steps 1 to ${mid} did their job. The mistake is after them.` : `It is already broken here. Everything after step ${mid} is out.`)
      }
      A.role(lo, 'removed')
      t.step('done', `Step ${lo + 1}, found with ${looks} looks instead of up to 7.`)
    })
  },
}

/* ───────────── One change, every test ───────────── */

const VERSIONS: [string, string, (y: number) => boolean][] = [
  ['first', 'every fourth year', (y) => y % 4 === 0],
  ['second', 'but not full hundreds', (y) => y % 4 === 0 && y % 100 !== 0],
  ['third', 'except every 400 years', (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0],
]
export const table: Algorithm = {
  id: 'pl-dbg-table',
  title: 'One change, every test',
  legend: { removed: 'wrong answer' },
  inputs: [{ name: 'year', label: 'one more year', type: 'number', default: '2024', min: 1600, max: 2400 }],
  random: () => ({ year: String(rint(1990, 2040)) }),
  code: {},
  run: (inp) => {
    const extra = num(inp.year, 2024, 1600, 2400)
    const known = [2023, 1900, 2000]
    const years = known.includes(extra) ? known : [extra, ...known]
    const right = VERSIONS[2][2]
    const yes = (b: boolean) => (b ? 'yes' : 'no')
    return trace((t) => {
      const G = t.grid('g', years.map((y) => [yes(right(y)), '']), { label: 'is it a leap year?', rowLabels: years.map(String), colLabels: ['want', 'got'] })
      t.step('start', `${years.length === 4 ? 'Four' : 'Three'} tests, with the answers written down before the code.`)
      VERSIONS.forEach(([id, rule, f]) => {
        G.clear()
        const wrong = years.filter((y) => f(y) !== right(y))
        years.forEach((y, i) => G.set(i, 1, yes(f(y))))
        if (id === 'second') t.ask({ q: 'Now no full hundred counts. Which test breaks?', answer: '2000', wrong: ['1900', '2023'] })
        for (const y of wrong) G.role(years.indexOf(y), 1, 'removed')
        t.step(id, wrong.length ? `${id[0].toUpperCase()}${id.slice(1)} version, ${rule}: ${wrong.join(' and ')} ${wrong.length > 1 ? 'are' : 'is'} wrong.${id === 'second' ? ' The change broke a test that passed before.' : ''}` : `${id[0].toUpperCase()}${id.slice(1)} version, ${rule}: all right.`)
      })
      t.step('done', 'Without the old tests, nobody would have noticed 2000.')
    })
  },
}

export const algorithms: Algorithm[] = [...stories, crash, shrink, freeze, halves, table]
