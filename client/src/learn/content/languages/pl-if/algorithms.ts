import { trace } from '../../../engine/tracer'
import type { Algorithm, Role } from '../../../engine/types'
import { rint } from '../../../algorithms/util'

/*
 * if, else and switch — nested ifs as a decision tree, an else-if chain
 * tested from the top, and a C-style switch with and without break.
 */

const pick = <T,>(xs: T[]): T => xs[rint(0, xs.length - 1)]
const num = (v: unknown, d: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, Math.trunc(typeof v === 'number' && Number.isFinite(v) ? v : d)))

/* ───────────── Nested ifs: the leap-year decision tree ───────────── */

export const decisionTree: Algorithm = {
  id: 'pl-if-tree',
  title: 'Nested ifs as a decision tree',
  blurb: 'Each if asks one question and each answer leads down one branch. A year follows a single path to a single answer.',
  legend: { active: 'the question being asked', done: 'the path taken', found: 'the answer', dim: 'never reached' },
  inputs: [{ name: 'year', label: 'year', type: 'number', default: '1900', min: 1, max: 9999 }],
  random: () => ({ year: String(pick([1900, 2000, 2024, 2023, 2100, 1600, 1997])) }),
  code: {
    pseudo: `
if year % 4 == 0:              // @start,test4
    if year % 100 == 0:        // @test100
        if year % 400 == 0:    // @test400
            leap               // @yes400
        else: not leap         // @no400
    else: leap                 // @no100
else: not leap                 // @no4`,
    c: `
if (year % 4 == 0) {                 // @start,test4
    if (year % 100 == 0) {           // @test100
        if (year % 400 == 0)         // @test400
            puts("leap");            // @yes400
        else puts("not leap");       // @no400
    } else puts("leap");             // @no100
} else puts("not leap");             // @no4`,
    python: `
if year % 4 == 0:                    # @start,test4
    if year % 100 == 0:              # @test100
        if year % 400 == 0:          # @test400
            print("leap")            # @yes400
        else: print("not leap")      # @no400
    else: print("leap")              # @no100
else: print("not leap")              # @no4`,
    js: `
if (year % 4 === 0) {                // @start,test4
  if (year % 100 === 0) {            // @test100
    if (year % 400 === 0)            // @test400
      console.log("leap");           // @yes400
    else console.log("not leap");    // @no400
  } else console.log("leap");        // @no100
} else console.log("not leap");      // @no4`,
  },
  run: (inp) => {
    const year = num(inp.year, 1900, 1, 9999)
    return trace((t) => {
      const T = t.tree('dt', { label: `Is ${year} a leap year?` })
      const q4 = T.node('÷ 4?')
      const q100 = T.node('÷ 100?')
      const q400 = T.node('÷ 400?')
      const a400 = T.node('leap')
      const b400 = T.node('not leap')
      const a100 = T.node('leap')
      const a4 = T.node('not leap')
      T.setRoot(q4)
      T.setChild(q4, 0, q100, 'yes')
      T.setChild(q4, 1, a4, 'no')
      T.setChild(q100, 0, q400, 'yes')
      T.setChild(q100, 1, a100, 'no')
      T.setChild(q400, 0, a400, 'yes')
      T.setChild(q400, 1, b400, 'no')
      t.step('start', 'Three nested ifs make a tree: each question has a yes branch and a no branch. "÷ 4?" means "is the year divisible by 4", that is, is year % 4 equal to 0.', { year })

      // Walk the tree: ask, then follow one edge.
      const path: [string, number, string, string][] = [
        [q4, 4, 'test4', 'no4'],
        [q100, 100, 'test100', 'no100'],
        [q400, 400, 'test400', 'no400'],
      ]
      const leafYes = [q100, q400, a400]
      const leafNo = [a4, a100, b400]
      const all = [q4, q100, q400, a400, b400, a100, a4]
      let at = q4
      for (let i = 0; i < path.length; i++) {
        const [q, d, testId, noId] = path[i]
        const r = year % d
        T.role(q, 'active')
        const yes = r === 0
        t.step(testId, `${year} % ${d} is ${r}, so ${year} ${yes ? 'is' : 'is not'} divisible by ${d}: take the ${yes ? 'yes' : 'no'} branch.`, { year, [`year % ${d}`]: r })
        T.role(q, 'done')
        const next = yes ? leafYes[i] : leafNo[i]
        T.edgeRole(q, next, 'done')
        at = next
        if (!yes) {
          T.role(next, 'found')
          for (const id of all) if (!T.roles[id]) T.role(id, 'dim')
          const leap = i === 1
          t.step(noId, `${year} is ${leap ? '' : 'not '}a leap year. Only one path through the nested ifs ran; the dimmed questions and answers were never reached.`, { year, leap })
          return
        }
      }
      T.role(at, 'found')
      for (const id of all) if (!T.roles[id]) T.role(id, 'dim')
      t.step('yes400', `${year} is divisible by 400, so it is a leap year after all. All three questions were needed to get here.`, { year, leap: true })
    })
  },
}

/* ───────────── An else-if chain, tested from the top ───────────── */

const LADDER: [number, string][] = [
  [90, 'A'],
  [75, 'B'],
  [60, 'C'],
  [40, 'D'],
]

export const ladder: Algorithm = {
  id: 'pl-if-ladder',
  title: 'An else-if chain',
  blurb: 'The tests run from the top. The first one that is true picks the branch, and every test below it is skipped.',
  legend: { compare: 'being tested', removed: 'false: move down', found: 'true: this branch runs', dim: 'never tested' },
  inputs: [{ name: 'marks', label: 'marks', type: 'number', default: '82', min: 0, max: 100 }],
  random: () => ({ marks: String(pick([95, 82, 67, 40, 39, 12, 75])) }),
  code: {
    pseudo: `
if marks >= 90:      grade A     // @start,test
else if marks >= 75: grade B
else if marks >= 60: grade C
else if marks >= 40: grade D
else:                grade F     // @else
// the rest are skipped           @found`,
    c: `
if (marks >= 90) grade = 'A';        // @start,test
else if (marks >= 75) grade = 'B';
else if (marks >= 60) grade = 'C';
else if (marks >= 40) grade = 'D';
else grade = 'F';                    // @else
printf("%c\\n", grade);               // @found`,
    python: `
if marks >= 90: grade = "A"          # @start,test
elif marks >= 75: grade = "B"
elif marks >= 60: grade = "C"
elif marks >= 40: grade = "D"
else: grade = "F"                    # @else
print(grade)                         # @found`,
    java: `
if (marks >= 90) grade = 'A';        // @start,test
else if (marks >= 75) grade = 'B';
else if (marks >= 60) grade = 'C';
else if (marks >= 40) grade = 'D';
else grade = 'F';                    // @else
System.out.println(grade);           // @found`,
  },
  run: (inp) => {
    const marks = num(inp.marks, 82, 0, 100)
    return trace((t) => {
      const rows = [...LADDER.map(([b, g]) => [`marks >= ${b}`, g]), ['else', 'F']]
      const g = t.grid('ladder', rows, { label: `marks = ${marks}`, colLabels: ['test', 'grade'] })
      const paint = (r: number, role: Role) => {
        g.role(r, 0, role)
        g.role(r, 1, role)
      }
      t.step('start', 'Four tests and a final else. They are tried in order, top to bottom.', { marks })
      for (let i = 0; i < LADDER.length; i++) {
        const [bound, grade] = LADDER[i]
        paint(i, 'compare')
        const ok = marks >= bound
        t.step('test', `Test ${i + 1}: is ${marks} >= ${bound}? ${ok ? 'Yes' : 'No'}.`, { marks, test: `marks >= ${bound}`, result: ok })
        if (ok) {
          paint(i, 'found')
          for (let j = i + 1; j < rows.length; j++) paint(j, 'dim')
          t.print(`grade ${grade}`)
          t.step('found', `The first true test wins: the grade is ${grade}. The tests below it are never tried${i < LADDER.length - 1 ? `, even though ${marks} >= 40 is true too` : ''}.`, { marks, grade })
          return
        }
        paint(i, 'removed')
      }
      paint(rows.length - 1, 'found')
      t.print('grade F')
      t.step('else', `No test was true, so the else branch runs: grade F. The else has no test of its own; it catches everything that got past the others.`, { marks, grade: 'F' })
    })
  },
}

/* ───────────── switch: jump to a case, run until break ───────────── */

const CASES: [string, string][] = [
  ['case 1', 'one'],
  ['case 2', 'two'],
  ['case 3', 'three'],
  ['default', 'other'],
]

export const fallthrough: Algorithm = {
  id: 'pl-if-fallthrough',
  title: 'switch and fall-through',
  blurb: 'A C-style switch jumps to the matching case and runs from there until a break. Without break, it carries on into the next case.',
  legend: { active: 'the case it jumps to', write: 'running', done: 'break: leave the switch', dim: 'not run' },
  inputs: [
    { name: 'n', label: 'n (1 to 5)', type: 'number', default: '2', min: 1, max: 5 },
    { name: 'breaks', label: 'breaks: yes / no', type: 'string', default: 'yes' },
  ],
  random: () => ({ n: String(rint(1, 5)), breaks: pick(['yes', 'no']) }),
  code: {
    pseudo: `
jump to case n (else default)     // @start,jump
run its line                      // @run
break? leave the switch           // @break
no break? run the next line too   // @fall
the switch ends                   // @end`,
    c: `
switch (n) {                          // @start,jump
case 1: puts("one");   break;         // @run,break,fall
case 2: puts("two");   break;
case 3: puts("three"); break;
default: puts("other");
}                                     // @end`,
    js: `
switch (n) {                          // @start,jump
  case 1: console.log("one");   break;   // @run,break,fall
  case 2: console.log("two");   break;
  case 3: console.log("three"); break;
  default: console.log("other");
}                                     // @end`,
    java: `
switch (n) {                          // @start,jump
    case 1: System.out.println("one");   break;   // @run,break,fall
    case 2: System.out.println("two");   break;
    case 3: System.out.println("three"); break;
    default: System.out.println("other");
}                                     // @end`,
  },
  run: (inp) => {
    const n = num(inp.n, 2, 1, 5)
    const withBreak = !(typeof inp.breaks === 'string' && inp.breaks.trim().toLowerCase().startsWith('n'))
    return trace((t) => {
      const rows = CASES.map(([label, word], i) => [label, word, withBreak && i < CASES.length - 1 ? 'break' : ''])
      const g = t.grid('sw', rows, { label: `switch (n), n = ${n}${withBreak ? '' : ', breaks left out'}`, colLabels: ['label', 'prints', 'ends with'] })
      const paint = (r: number, role: Role) => {
        for (let c = 0; c < 3; c++) g.role(r, c, role)
      }
      t.step('start', withBreak ? 'Each case ends with break, the usual way to write a switch.' : 'The same switch with every break left out. This compiles: forgetting break is not an error in C, C++, Java or JavaScript.', { n })
      const at = n <= 3 ? n - 1 : CASES.length - 1
      paint(at, 'active')
      t.step('jump', n <= 3 ? `n is ${n}, so the switch jumps straight to case ${n}. The cases above it are not tested one by one: a switch goes directly to its label.` : `No case equals ${n}, so the switch jumps to default.`, { n, to: CASES[at][0] })
      const printed: string[] = []
      for (let r = at; r < CASES.length; r++) {
        paint(r, 'write')
        t.print(CASES[r][1])
        printed.push(CASES[r][1])
        t.step('run', `Run the line under ${CASES[r][0]}: it prints ${CASES[r][1]}.`, { n, printed: printed.join(', ') })
        if (rows[r][2] === 'break') {
          paint(r, 'done')
          for (let j = r + 1; j < CASES.length; j++) paint(j, 'dim')
          for (let j = 0; j < at; j++) paint(j, 'dim')
          t.step('break', `break: leave the switch. One line ran.`, { n, printed: printed.join(', ') })
          return
        }
        paint(r, 'done')
        if (r + 1 < CASES.length) {
          t.step('fall', `No break, so the program does not stop: it falls through into the next line, ${CASES[r + 1][0]}, without testing anything.`, { n, printed: printed.join(', ') })
        }
      }
      for (let j = 0; j < at; j++) paint(j, 'dim')
      t.step('end', printed.length > 1 ? `The switch ends at its closing brace. ${printed.length} lines ran instead of one: ${printed.join(', ')}. That is fall-through.` : `default is the last case, so the switch ends here. Only one line ran.`, { n, printed: printed.join(', ') })
    })
  },
}

export const algorithms: Algorithm[] = [decisionTree, ladder, fallthrough]
