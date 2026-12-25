import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'
import type { PlLang } from '../langs'
import { stories } from './stories'

/*
 * if, else and switch: two roads that meet again, a chain of gates, a switch
 * that finds its case (and, in C, C++ and JavaScript, runs on), a value chosen in one line, and
 * one if inside another. The code beside each one is in in/<language>.ts.
 */

const pick = <T,>(xs: T[]): T => xs[rint(0, xs.length - 1)]
const num = (v: unknown, d: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, Math.trunc(typeof v === 'number' && Number.isFinite(v) ? v : d)))

/* ───────────── Two roads ───────────── */

export const gate: Algorithm = {
  id: 'pl-if-gate',
  title: 'Two roads, one is taken',
  blurb: 'An if asks a question. Yes takes one road, no takes the other, and both meet again after it.',
  legend: { active: 'running now', done: 'already run', dim: 'never runs' },
  inputs: [{ name: 'marks', label: 'marks', type: 'number', default: '72', min: 0, max: 100 }],
  random: () => ({ marks: String(pick([72, 40, 39, 12, 95])) }),
  code: {},
  run: (inp) => {
    const marks = num(inp.marks, 72, 0, 100)
    const yes = marks >= 40
    return trace((t) => {
      const g = t.graph(
        'roads',
        [
          { id: 'ask', label: '>= 40?', x: 50, y: 10 },
          { id: 'yes', label: 'pass', x: 36, y: 27 },
          { id: 'no', label: 'fail', x: 64, y: 27 },
          { id: 'after', label: 'done', x: 50, y: 44 },
        ],
        [
          { from: 'ask', to: 'yes', w: 'yes' },
          { from: 'ask', to: 'no', w: 'no' },
          { from: 'yes', to: 'after' },
          { from: 'no', to: 'after' },
        ],
        { label: `marks is ${marks}`, directed: true },
      )
      t.step('start', 'Two blocks, and only one of them will run.', { marks })
      g.role('ask', 'active')
      t.step('ask', `Is ${marks} at least 40? ${yes ? 'Yes' : 'No'}.`, { marks })
      t.ask({ q: 'Which words will be printed?', answer: `${yes ? 'pass' : 'fail'}, done`, wrong: [yes ? 'pass' : 'fail', 'all three'] })
      g.role('ask', 'done')
      g.role(yes ? 'yes' : 'no', 'active')
      g.role(yes ? 'no' : 'yes', 'dim')
      t.print(yes ? 'pass' : 'fail')
      t.step(yes ? 'yes' : 'no', `So the ${yes ? 'first block runs, and the else block' : 'else block runs, and the first block'} is skipped.`, { marks })
      g.role(yes ? 'yes' : 'no', 'done')
      g.role('after', 'active')
      t.print('done')
      t.step('after', 'The roads meet. This line runs whatever the answer was.', { marks })
    })
  },
}

/* ───────────── A chain of gates ───────────── */

const LADDER: [number, string][] = [
  [90, 'A'],
  [75, 'B'],
  [60, 'C'],
  [40, 'D'],
]

export const ladder: Algorithm = {
  id: 'pl-if-ladder',
  title: 'The first yes wins',
  blurb: 'The questions are asked from the top. The first yes gives the answer, and nothing below it is asked.',
  legend: { active: 'asked now', done: 'answered no', dim: 'never asked' },
  inputs: [{ name: 'marks', label: 'marks', type: 'number', default: '68', min: 0, max: 100 }],
  random: () => ({ marks: String(pick([95, 82, 68, 40, 39, 12, 75])) }),
  code: {},
  run: (inp) => {
    const marks = num(inp.marks, 68, 0, 100)
    return trace((t) => {
      const rows = [...LADDER.map(([b, g]) => [`>= ${b}`, '', g]), ['else', '', 'F']]
      const g = t.grid('ladder', rows, { label: `marks is ${marks}`, colLabels: ['question', 'answer', 'grade'], dense: true })
      t.step('start', 'Four questions and a last resort, asked from the top.', { marks })
      const finish = (i: number) => {
        for (let k = 0; k < i; k++) g.role(k, 0, 'done')
        for (let k = i + 1; k < rows.length; k++) for (let c = 0; c < 3; c++) g.role(k, c, 'dim')
        g.role(i, 0, 'done')
        g.role(i, 2, 'active')
      }
      for (let i = 0; i < LADDER.length; i++) {
        const [bound, grade] = LADDER[i]
        const ok = marks >= bound
        g.clear()
        for (let k = 0; k < i; k++) g.role(k, 0, 'done')
        g.set(i, 1, ok ? 'yes' : 'no')
        g.role(i, 0, 'active')
        t.step(`t${i}`, `Is ${marks} at least ${bound}? ${ok ? 'Yes.' : 'No, so on to the next one.'}`, { marks })
        if (!ok) continue
        if (i < LADDER.length - 1) t.ask({ q: `>= ${LADDER[i + 1][0]} would be a yes too. Is it asked?`, answer: 'no', wrong: ['yes', 'yes, and prints'] })
        else t.ask({ q: 'What is printed?', answer: grade, wrong: ['F', `${grade}, then F`] })
        g.clear()
        finish(i)
        t.print(grade)
        t.step(`y${i}`, i < LADDER.length - 1 ? `Grade ${grade}, and out. ${marks} is at least ${LADDER[i + 1][0]} too, but nobody asks any more.` : `Grade ${grade}, and out.`, { marks })
        return
      }
      t.ask({ q: 'Four times no. What is printed?', answer: 'F', wrong: ['nothing', 'D'] })
      g.clear()
      finish(rows.length - 1)
      t.print('F')
      t.step('y4', 'Four times no. else asks nothing: it takes whoever is left.', { marks })
    })
  },
}

/* ───────────── switch: one case ───────────── */

const PLACES = ['gold', 'silver', 'bronze', 'thanks']
/** In these a case runs on into the next one until a break (Java's arrow form doesn't). */
const RUNS_ON: PlLang[] = ['c', 'cpp', 'js']
/** These go straight to the case. The others try the cases from the top (JavaScript's and Go's switch, Python's and Rust's match). */
const JUMPS: PlLang[] = ['c', 'cpp', 'java']

export const jump: Algorithm = {
  id: 'pl-if-jump',
  title: 'One value, several cases',
  blurb: 'The case that fits is where it starts. Watch where it ends, too.',
  legend: { active: 'running now', done: 'already run', dim: 'not run' },
  inputs: [{ name: 'place', label: 'place', type: 'number', default: '2', min: 1, max: 9 }],
  random: () => ({ place: String(rint(1, 5)) }),
  code: {},
  run: (inp, lang = 'python') => {
    const place = num(inp.place, 2, 1, 9)
    const runsOn = RUNS_ON.includes(lang)
    // The second case has lost its break: harmless where a case stops by itself, a bug where it doesn't.
    const ends = runsOn ? ['break', '', 'break', ''] : ['', '', '', '']
    const other = lang === 'python' || lang === 'rust' ? '_' : 'default'
    return trace((t) => {
      const g = t.grid(
        'cases',
        PLACES.map((p, i) => (runsOn ? [i < 3 ? i + 1 : other, p, ends[i]] : [i < 3 ? i + 1 : other, p])),
        { label: `place is ${place}`, colLabels: runsOn ? ['case', 'prints', 'then'] : ['case', 'prints'] },
      )
      t.step('start', runsOn ? 'Four cases. Look at the third column: case 2 has lost its break.' : 'Four cases. The last one takes every other value.', { place })
      const at = place <= 3 ? place - 1 : 3
      const paint = (now: number, col: number) => {
        g.clear()
        for (let r = 0; r < 4; r++) if (r < at) for (let c = 0; c < g.rows[r].length; c++) g.role(r, c, 'dim')
        for (let r = at; r < now; r++) g.role(r, 1, 'done')
        g.role(now, col, 'active')
      }
      if (JUMPS.includes(lang)) {
        paint(at, 0)
        t.step('jump', place <= 3 ? `place is ${place}, so it jumps straight to case ${place}.` : `No case for ${place}, so it goes to ${other}.`, { place })
      } else {
        for (let r = 0; r <= at; r++) {
          g.clear()
          for (let k = 0; k < r; k++) for (let c = 0; c < g.rows[k].length; c++) g.role(k, c, 'dim')
          g.role(r, 0, 'active')
          t.step(`c${r}`, r === 3 ? `Nothing fitted, so ${other} takes it.` : `Is ${place} the same as ${r + 1}? ${r === at ? 'Yes, this case fits.' : 'No, on to the next case.'}`, { place })
        }
      }
      const n = runsOn && at === 1 ? 2 : 1
      t.ask({
        q: 'How many lines will it print?',
        answer: String(n),
        wrong: ['1', '2', String(4 - at)].filter((x) => x !== String(n)),
        why: !runsOn ? 'Only the case that fits runs.' : n > 1 ? 'This case has lost its break.' : at === 3 ? 'It is the last case.' : 'Its break ends the switch.',
      })
      for (let r = at; r < 4; r++) {
        paint(r, 1)
        t.print(PLACES[r])
        const stops = !runsOn || ends[r] === 'break' || r === 3
        t.step(`l${r}`, `${r > at ? 'No break, so this case runs too. ' : ''}It prints ${PLACES[r]}.`, { place })
        if (!stops) continue
        g.clear()
        for (let k = 0; k < 4; k++) for (let c = 0; c < g.rows[k].length; c++) g.role(k, c, k >= at && k <= r ? 'done' : 'dim')
        const n = r - at + 1
        t.step('end', runsOn ? (n > 1 ? `Two lines for one place. That is what a missing break does.` : r === 3 ? 'It was the last case, so the switch is over.' : 'break leaves the switch.') : 'The case is done. It never runs on into the next one.', { place })
        return
      }
    })
  },
}

/* ───────────── Choosing a value ───────────── */

export const choose: Algorithm = {
  id: 'pl-if-choose',
  title: 'One of two values',
  blurb: 'Two values stand ready. The answer picks one, and only that one is used.',
  legend: { active: 'this step', done: 'worked out' },
  inputs: [
    { name: 'a', label: 'a', type: 'number', default: '7', min: -9, max: 99 },
    { name: 'b', label: 'b', type: 'number', default: '12', min: -9, max: 99 },
  ],
  random: () => ({ a: String(rint(1, 20)), b: String(rint(1, 20)) }),
  code: {},
  run: (inp, lang = 'python') => {
    const a = num(inp.a, 7, -9, 99)
    const b = num(inp.b, 12, -9, 99)
    const yes = a > b
    const tf = lang === 'python' ? (yes ? 'True' : 'False') : lang === 'c' ? (yes ? '1' : '0') : String(yes)
    const say = (q: string, x: string | number, y: string | number) => (lang === 'python' ? `${x} if ${q} else ${y}` : lang === 'rust' ? `if ${q} { ${x} } else { ${y} }` : `${q} ? ${x} : ${y}`)
    const lines = lang === 'go' ? ['bigger is b', `${a} > ${b}`, tf, String(yes ? a : b)] : [say('a > b', 'a', 'b'), say(`${a} > ${b}`, a, b), say(tf, a, b), String(yes ? a : b)]
    const labels = lang === 'go' ? ['first', 'asked', 'answer', 'bigger'] : ['written', 'filled in', 'answered', 'bigger']
    const notes =
      lang === 'go'
        ? [`Start with one of the two: bigger is b, ${b}.`, `Then ask: is ${a} above ${b}?`, yes ? 'Yes, so bigger changes to a.' : 'No, so nothing changes.', `bigger is ${yes ? a : b}.`]
        : [`Which is bigger, a or b? One line asks and answers.`, `Put the values in: a is ${a}, b is ${b}.`, `Is ${a} above ${b}? ${tf}, so the ${yes ? 'yes' : 'no'} value is picked.`, `What is left is one value: ${yes ? a : b}.`]
    return trace((t) => {
      // Rust's line is the longest: it has the whole width, and the sentence below says which step it is.
      const g = t.grid('q', lines.map(() => ['']), { label: 'From a question to a value', rowLabels: lang === 'rust' ? undefined : labels, dense: true })
      ;(['start', 'fill', 'answer', 'pick'] as const).forEach((id, i) => {
        if (id === 'answer') t.ask({ q: 'What will bigger be?', answer: String(yes ? a : b), wrong: [String(yes ? b : a), tf] })
        g.clear()
        for (let k = 0; k < i; k++) g.role(k, 0, 'done')
        g.set(i, 0, lines[i])
        g.role(i, 0, 'active')
        t.step(id === 'answer' && lang === 'go' ? (yes ? 'take' : 'leave') : id, notes[i], i === 3 ? { a, b, bigger: yes ? a : b } : { a, b })
      })
    })
  },
}

/* ───────────── One if inside another ───────────── */

export const nested: Algorithm = {
  id: 'pl-if-nested',
  title: 'One if inside another',
  blurb: 'The inner question is only asked when the outer answer is yes.',
  legend: { active: 'this step', done: 'already asked', dim: 'never reached' },
  inputs: [
    { name: 'ticket', label: 'ticket: 1 yes, 0 no', type: 'number', default: '1', min: 0, max: 1 },
    { name: 'age', label: 'age', type: 'number', default: '12', min: 0, max: 99 },
  ],
  random: () => ({ ticket: String(rint(0, 1)), age: String(pick([12, 17, 18, 30])) }),
  code: {},
  run: (inp) => {
    const ticket = num(inp.ticket, 1, 0, 1)
    const age = num(inp.age, 12, 0, 99)
    return trace((t) => {
      const T = t.tree('door', { label: 'At the door', dense: true })
      const q1 = T.node('ticket?')
      const q2 = T.node('18?')
      const enter = T.node('come in')
      const young = T.node('too young')
      const buy = T.node('buy one')
      T.setRoot(q1)
      T.setChild(q1, 0, q2, 'yes')
      T.setChild(q1, 1, buy, 'no')
      T.setChild(q2, 0, enter, 'yes')
      T.setChild(q2, 1, young, 'no')
      const all = [q1, q2, enter, young, buy]
      const end = (at: string, asked: string[]) => {
        for (const id of all) T.role(id, id === at ? 'active' : asked.includes(id) ? 'done' : 'dim')
      }
      t.step('start', 'Two questions, one behind the other, and three ways to end.', { ticket, age })
      T.role(q1, 'active')
      const owner = (e: 'inner' | 'outer' | 'no') => ({ inner: 'the inner', outer: 'the outer', no: 'neither' })[e]
      const askElse = (e: 'inner' | 'outer' | 'no') => t.ask({ q: 'There are two elses. Which one runs?', answer: owner(e), wrong: (['inner', 'outer', 'no'] as const).filter((x) => x !== e).map(owner) })
      t.step('q1', `Is there a ticket? ${ticket ? 'Yes, so the inner question is reached.' : 'No.'}`, { ticket, age })
      if (!ticket) {
        askElse('outer')
        end(buy, [q1])
        t.print('buy a ticket')
        t.step('buy', 'The outer else runs. Nobody asked about the age.', { ticket, age })
        return
      }
      T.role(q1, 'done')
      T.role(q2, 'active')
      const ok = age >= 18
      t.step('q2', `Is ${age} at least 18? ${ok ? 'Yes' : 'No'}.`, { ticket, age })
      askElse(ok ? 'no' : 'inner')
      end(ok ? enter : young, [q1, q2])
      t.print(ok ? 'come in' : 'too young')
      t.step(ok ? 'in' : 'young', ok ? 'Two times yes: come in.' : 'The inner else runs. The outer one belongs to the other question.', { ticket, age })
    })
  },
}

export const algorithms: Algorithm[] = [...stories, gate, ladder, jump, choose, nested]
