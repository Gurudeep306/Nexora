import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { list, rarr, rint } from '../../../algorithms/util'

/* Start here, lessons 1–5: the first program, what an algorithm is, dry runs, pseudocode, reading input. */

/* ── 1. The tour: add three numbers ─────────────────────────────────────── */

export const stSum3: Algorithm = {
  id: 'st-sum3',
  title: 'Add three numbers, one step at a time',
  inputs: [{ name: 'nums', label: 'Three numbers', type: 'array', default: '4 9 2', maxLen: 3, min: -999, max: 999 }],
  random: () => ({ nums: list(rarr(3, 1, 50)) }),
  code: {
    pseudo: `
read a, b, c              // @read
total ← 0                 // @start
total ← total + a         // @add
total ← total + b         // @add
total ← total + c         // @add
print total               // @print`,
    cpp: `
int a, b, c;
cin >> a >> b >> c;       // @read
int total = 0;            // @start
total += a;               // @add
total += b;               // @add
total += c;               // @add
cout << total << "\\n";   // @print`,
    java: `
int a = sc.nextInt(), b = sc.nextInt(), c = sc.nextInt();  // @read
int total = 0;                                            // @start
total += a;                                               // @add
total += b;                                               // @add
total += c;                                               // @add
System.out.println(total);                                // @print`,
    python: `
a, b, c = map(int, input().split())   # @read
total = 0                             # @start
total += a                            # @add
total += b                            # @add
total += c                            # @add
print(total)                          # @print`,
    js: `
const [a, b, c] = input.split(/\\s+/).map(Number);  // @read
let total = 0;                                      // @start
total += a;                                         // @add
total += b;                                         // @add
total += c;                                         // @add
console.log(total);                                 // @print`,
    c: `
int a, b, c;
scanf("%d %d %d", &a, &b, &c);   // @read
int total = 0;                   // @start
total += a;                      // @add
total += b;                      // @add
total += c;                      // @add
printf("%d\\n", total);          // @print`,
  },
  run: ({ nums }) =>
    trace((t) => {
      const v = nums as number[]
      if (v.length !== 3) throw new Error('Enter exactly three numbers.')
      t.varsOnStage = true
      const A = t.array('in', v, { label: 'input' })
      t.step('read', `The program reads the three numbers ${v.join(', ')}.`, { a: v[0], b: v[1], c: v[2] })
      t.step('start', 'total starts at 0: nothing added yet.', { a: v[0], b: v[1], c: v[2], total: 0 })
      let total = 0
      const names = ['a', 'b', 'c']
      for (let i = 0; i < 3; i++) {
        A.clear().role(i, 'active')
        total += v[i]
        t.step('add', `Add ${names[i]} = ${v[i]}: total becomes ${total}.`, { a: v[0], b: v[1], c: v[2], total })
      }
      A.clear()
      t.print(String(total))
      t.step('print', `Print ${total}. That line is the whole output.`, { a: v[0], b: v[1], c: v[2], total })
    }),
}

/* ── 2. What an algorithm is: the tallest card ──────────────────────────── */

const MAX_CODE = {
  pseudo: `
best ← a[0]                    // @start
for i ← 1 to n−1               // @look
  if a[i] > best               // @look
    best ← a[i]                // @better
  (else keep best)             // @keep
print best                     // @done`,
  cpp: `
int best = a[0];                          // @start
for (int i = 1; i < n; i++) {             // @look
    if (a[i] > best)                      // @look
        best = a[i];                      // @better
    // else: keep best                    // @keep
}
cout << best << "\\n";                    // @done`,
  java: `
int best = a[0];                          // @start
for (int i = 1; i < n; i++) {             // @look
    if (a[i] > best)                      // @look
        best = a[i];                      // @better
    // else: keep best                    // @keep
}
System.out.println(best);                 // @done`,
  python: `
best = a[0]                 # @start
for x in a[1:]:             # @look
    if x > best:            # @look
        best = x            # @better
    # else: keep best       # @keep
print(best)                 # @done`,
  js: `
let best = a[0];                          // @start
for (let i = 1; i < n; i++) {             // @look
  if (a[i] > best)                        // @look
    best = a[i];                          // @better
  // else: keep best                      // @keep
}
console.log(best);                        // @done`,
  c: `
int best = a[0];                          // @start
for (int i = 1; i < n; i++) {             // @look
    if (a[i] > best)                      // @look
        best = a[i];                      // @better
    // else: keep best                      // @keep
}
printf("%d\\n", best);                    // @done`,
}

export const stTallest: Algorithm = {
  id: 'st-tallest',
  title: 'Find the tallest card',
  blurb: 'Hold the tallest so far; compare each new card with it.',
  inputs: [{ name: 'arr', label: 'Card heights', type: 'array', default: '5 3 8 2 9 4 7', maxLen: 10, min: -99, max: 99 }],
  random: () => ({ arr: list(rarr(rint(5, 9), 1, 20)) }),
  legend: { best: 'tallest so far', active: 'card being looked at' },
  code: MAX_CODE,
  run: ({ arr }) =>
    trace((t) => {
      const a = arr as number[]
      const A = t.array('cards', a, { label: 'cards', bars: true })
      let best = a[0]
      let bi = 0
      A.role(0, 'best')
      t.step('start', `Pick up the first card: ${best} is the tallest so far.`, { best })
      for (let i = 1; i < a.length; i++) {
        A.clear().role(bi, 'best').role(i, 'active').ptr('i', i)
        t.step('look', `Look at card ${i}: is ${a[i]} taller than ${best}?`, { i, best })
        if (a[i] > best) {
          best = a[i]
          bi = i
          A.clear().role(i, 'best').ptr('i', i)
          t.step('better', `Yes. ${a[i]} is the new tallest so far.`, { i, best })
        } else {
          A.clear().role(bi, 'best').role(i, 'dim').ptr('i', i)
          t.step('keep', `No. ${a[i]} ≤ ${best}, so the tallest stays ${best}.`, { i, best })
        }
      }
      A.clear().role(bi, 'found').ptr('i', null)
      t.step('done', `Every card was looked at once. The tallest is ${best}.`, { best })
    }),
}

/** The same loop, with the classic bug: best starts at 0. */
export const stTallestBug: Algorithm = {
  id: 'st-tallest-bug',
  title: 'A bug a dry run catches: starting best at 0',
  inputs: [{ name: 'arr', label: 'Temperatures', type: 'array', default: '-5 -3 -8 -1 -6', maxLen: 10, min: -99, max: 99 }],
  random: () => ({ arr: list(rarr(rint(4, 7), -30, -1)) }),
  legend: { best: 'largest so far' },
  code: {
    pseudo: `
best ← 0                       // @start
for i ← 0 to n−1               // @look
  if a[i] > best               // @look
    best ← a[i]                // @better
  (else keep best)             // @keep
print best                     // @done`,
    cpp: `
int best = 0;                  // bug: 0 may not be in the array  @start
for (int i = 0; i < n; i++)    // @look
    if (a[i] > best)           // @look
        best = a[i];           // @better
    // else keep               // @keep
cout << best;                  // @done`,
    java: `
int best = 0;                  // bug: 0 may not be in the array  @start
for (int i = 0; i < n; i++)    // @look
    if (a[i] > best)           // @look
        best = a[i];           // @better
    // else keep               // @keep
System.out.println(best);      // @done`,
    python: `
best = 0                 # bug: 0 may not be in the list  @start
for x in a:              # @look
    if x > best:         # @look
        best = x         # @better
    # else keep          # @keep
print(best)              # @done`,
    js: `
let best = 0;                  // bug: 0 may not be in the array  @start
for (const x of a)             // @look
  if (x > best)                // @look
    best = x;                  // @better
  // else keep                 // @keep
console.log(best);             // @done`,
    c: `
int best = 0;                  // bug: 0 may not be in the array  @start
for (int i = 0; i < n; i++)    // @look
    if (a[i] > best)           // @look
        best = a[i];           // @better
    // else keep                 // @keep
printf("%d\\n", best);         // @done`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const a = arr as number[]
      t.varsOnStage = true
      const A = t.array('a', a, { label: 'a' })
      let best = 0
      let bi = -1
      t.step('start', 'best starts at 0, a value that may not even be in the array.', { best })
      for (let i = 0; i < a.length; i++) {
        A.clear().role(i, 'active').ptr('i', i)
        if (bi >= 0) A.role(bi, 'best')
        t.step('look', `Is ${a[i]} > ${best}?`, { i, best })
        if (a[i] > best) {
          best = a[i]
          bi = i
          A.clear().role(i, 'best').ptr('i', i)
          t.step('better', `Yes: best becomes ${best}.`, { i, best })
        } else {
          A.clear().role(i, 'dim').ptr('i', i)
          if (bi >= 0) A.role(bi, 'best')
          t.step('keep', `No: best stays ${best}.`, { i, best })
        }
      }
      A.clear().ptr('i', null)
      const right = Math.max(...a)
      if (bi >= 0) A.role(bi, 'found')
      else A.role(a.indexOf(right), 'removed')
      t.step(
        'done',
        best === right ? `It prints ${best}, which happens to be right here. Try all-negative numbers.` : `It prints ${best}, but the real largest is ${right}. Start best at a[0] instead.`,
        { best },
      )
    }),
}

/* ── 2b. Two algorithms for one task: guess my number ──────────────────── */

export const stGuess: Algorithm = {
  id: 'st-guess',
  title: 'Guess my number: one by one, or halve the range',
  blurb: 'Same task, two algorithms. Count the guesses.',
  inputs: [
    { name: 'secret', label: 'Secret number (1–64)', type: 'number', default: '45', min: 1, max: 64 },
  ],
  random: () => ({ secret: String(rint(1, 64)) }),
  legend: { dim: 'ruled out', active: 'this guess', found: 'found' },
  code: {
    pseudo: `
lo ← 1; hi ← 64                       // @start
while true
  guess ← (lo + hi) / 2, rounded down  // @guess
  if guess = secret: stop              // @found
  if guess < secret: lo ← guess + 1    // @higher
  else:              hi ← guess − 1    // @lower`,
    cpp: `
int lo = 1, hi = 64;                          // @start
while (true) {
    int guess = (lo + hi) / 2;                // @guess
    if (guess == secret) break;               // @found
    if (guess < secret) lo = guess + 1;       // @higher
    else hi = guess - 1;                      // @lower
}`,
    java: `
int lo = 1, hi = 64;                          // @start
while (true) {
    int guess = (lo + hi) / 2;                // @guess
    if (guess == secret) break;               // @found
    if (guess < secret) lo = guess + 1;       // @higher
    else hi = guess - 1;                      // @lower
}`,
    python: `
lo, hi = 1, 64                  # @start
while True:
    guess = (lo + hi) // 2      # @guess
    if guess == secret: break   # @found
    if guess < secret:
        lo = guess + 1          # @higher
    else:
        hi = guess - 1          # @lower`,
    js: `
let lo = 1, hi = 64;                          // @start
while (true) {
  const guess = Math.floor((lo + hi) / 2);    // @guess
  if (guess === secret) break;                // @found
  if (guess < secret) lo = guess + 1;         // @higher
  else hi = guess - 1;                        // @lower
}`,
    c: `
int lo = 1, hi = 64;                          // @start
while (1) {
    int guess = (lo + hi) / 2;                // @guess
    if (guess == secret) break;               // @found
    if (guess < secret) lo = guess + 1;       // @higher
    else hi = guess - 1;                      // @lower
}`,
  },
  run: ({ secret }) =>
    trace((t) => {
      const s = secret as number
      const N = 64
      // 1..64 as an 8 × 8 board, so every number stays readable.
      const B = t.grid('nums', Array.from({ length: 8 }, (_, r) => Array.from({ length: 8 }, (_, c) => r * 8 + c + 1)), { label: 'numbers 1 to 64 (dashed ones are ruled out)' })
      let guesses = 0
      let lo = 1
      let hi = N
      const at = (v: number): [number, number] => [Math.floor((v - 1) / 8), (v - 1) % 8]
      const show = () => {
        B.clear()
        for (let v = 1; v <= N; v++) if (v < lo || v > hi) B.role(...at(v), 'dim')
      }
      show()
      t.step('start', `Guessing one by one could take up to 64 tries (${s} for this secret). Halving keeps a range: 1 to 64.`, { lo, hi })
      for (;;) {
        const g = Math.floor((lo + hi) / 2)
        guesses++
        show()
        B.role(...at(g), 'active')
        t.step('guess', `Guess number ${guesses}: the middle of ${lo}..${hi} is ${g}.`, { lo, hi, guess: g, guesses })
        if (g === s) {
          B.clear()
          for (let v = 1; v <= N; v++) B.role(...at(v), 'dim')
          B.role(...at(g), 'found')
          t.step('found', `Found ${s} in ${guesses} guesses. One by one would need ${s}.`, { lo, hi, guess: g, guesses })
          return
        }
        if (g < s) {
          lo = g + 1
          show()
          t.step('higher', `"Higher." Everything up to ${g} is out: the range is now ${lo}..${hi}.`, { lo, hi, guess: g, guesses })
        } else {
          hi = g - 1
          show()
          t.step('lower', `"Lower." Everything from ${g} up is out: the range is now ${lo}..${hi}.`, { lo, hi, guess: g, guesses })
        }
      }
    }),
}

/* ── 3. Dry runs: sum of digits, with variables on the stage ────────────── */

export const stDigitSum: Algorithm = {
  id: 'st-digit-sum',
  title: 'Dry run: the sum of the digits of n',
  inputs: [{ name: 'n', label: 'n', type: 'number', default: '4721', min: 0, max: 999999999 }],
  random: () => ({ n: String(rint(100, 99999)) }),
  code: {
    pseudo: `
s ← 0                      // @init
while n > 0                // @loop
  d ← n mod 10             // @digit
  s ← s + d                // @add
  n ← n div 10             // @cut
print s                    // @done`,
    cpp: `
long long s = 0;           // @init
while (n > 0) {            // @loop
    int d = n % 10;        // @digit
    s += d;                // @add
    n /= 10;               // @cut
}
cout << s << "\\n";        // @done`,
    java: `
long s = 0;                // @init
while (n > 0) {            // @loop
    long d = n % 10;       // @digit
    s += d;                // @add
    n /= 10;               // @cut
}
System.out.println(s);     // @done`,
    python: `
s = 0                # @init
while n > 0:         # @loop
    d = n % 10       # @digit
    s += d           # @add
    n //= 10         # @cut
print(s)             # @done`,
    js: `
let s = 0;                     // @init
while (n > 0) {                // @loop
  const d = n % 10;            // @digit
  s += d;                      // @add
  n = Math.floor(n / 10);      // @cut
}
console.log(s);                // @done`,
    c: `
long long s = 0;           // @init
while (n > 0) {            // @loop
    int d = n % 10;        // @digit
    s += d;                // @add
    n /= 10;               // @cut
}
printf("%lld\\n", s);      // @done`,
  },
  run: ({ n }) =>
    trace((t) => {
      let x = Math.floor(n as number)
      t.varsOnStage = true
      const D = t.array('digits', String(x).split('').map(Number), { label: `digits of ${x}`, dense: true })
      let s = 0
      let left = D.length
      t.step('init', `s starts at 0. We peel digits off the right end of n = ${x}.`, { n: x, s })
      if (x === 0) {
        t.step('loop', 'n is 0, so the loop never runs.', { n: x, s })
      }
      while (x > 0) {
        t.step('loop', `n = ${x} is greater than 0, so there is a digit left.`, { n: x, s })
        const d = x % 10
        left--
        D.clear().role(left, 'active')
        t.step('digit', `${x} mod 10 = ${d}: the last digit.`, { n: x, d, s })
        s += d
        D.clear().role(left, 'done')
        t.step('add', `s = ${s - d} + ${d} = ${s}.`, { n: x, d, s })
        x = Math.floor(x / 10)
        for (let k = left; k < D.length; k++) D.role(k, 'dim')
        t.step('cut', `${x * 10 + d} div 10 = ${x}: the last digit is gone.`, { n: x, d, s })
      }
      t.print(String(s))
      t.step('done', `n reached 0. The sum of the digits is ${s}.`, { n: x, s })
    }),
}

/** A counting loop, traced the way you would on paper. */
export const stLoopTotal: Algorithm = {
  id: 'st-loop-total',
  title: 'Dry run: total = 1 + 2 + … + n',
  inputs: [{ name: 'n', label: 'n', type: 'number', default: '5', min: 1, max: 12 }],
  random: () => ({ n: String(rint(3, 9)) }),
  code: {
    pseudo: `
total ← 0                  // @init
for i ← 1 to n             // @loop
  total ← total + i        // @add
print total                // @done`,
    cpp: `
long long total = 0;            // @init
for (int i = 1; i <= n; i++)    // @loop
    total += i;                 // @add
cout << total;                  // @done`,
    java: `
long total = 0;                 // @init
for (int i = 1; i <= n; i++)    // @loop
    total += i;                 // @add
System.out.println(total);      // @done`,
    python: `
total = 0                 # @init
for i in range(1, n + 1): # @loop
    total += i            # @add
print(total)              # @done`,
    js: `
let total = 0;                  // @init
for (let i = 1; i <= n; i++)    // @loop
  total += i;                   // @add
console.log(total);             // @done`,
    c: `
long long total = 0;            // @init
for (int i = 1; i <= n; i++)    // @loop
    total += i;                 // @add
printf("%lld\\n", total);       // @done`,
  },
  run: ({ n }) =>
    trace((t) => {
      const N = n as number
      t.varsOnStage = true
      const G = t.grid('tbl', [['i', 'total']], { label: 'trace table' })
      let total = 0
      t.step('init', 'total starts at 0. The trace table is what you write on paper.', { n: N, total })
      for (let i = 1; i <= N; i++) {
        t.step('loop', `i = ${i}, and ${i} ≤ ${N}, so the body runs.`, { n: N, i, total })
        total += i
        G.rows.push([i, total])
        G.clear().role(G.rows.length - 1, 1, 'write')
        t.step('add', `total = ${total - i} + ${i} = ${total}.`, { n: N, i, total })
      }
      G.clear()
      t.print(String(total))
      t.step('done', `i would be ${N + 1} > ${N}, so the loop stops. total = ${total} = ${N}·${N + 1}/2.`, { n: N, total })
    }),
}

/* ── 4. Pseudocode: an if / else-if chain ──────────────────────────────── */

const GRADES: [number, string][] = [
  [90, 'A'],
  [75, 'B'],
  [60, 'C'],
  [40, 'D'],
]

export const stGrade: Algorithm = {
  id: 'st-grade',
  title: 'Marks to grade: an if / else-if chain',
  inputs: [{ name: 'marks', label: 'Marks (0–100)', type: 'number', default: '68', min: 0, max: 100 }],
  random: () => ({ marks: String(rint(0, 100)) }),
  legend: { active: 'condition being checked', found: 'first true condition', dim: 'never checked' },
  code: {
    pseudo: `
if marks ≥ 90: grade ← A        // @check
else if marks ≥ 75: grade ← B   // @check
else if marks ≥ 60: grade ← C   // @check
else if marks ≥ 40: grade ← D   // @check
else: grade ← F                 // @else
print grade                     // @done`,
    cpp: `
char g;
if (marks >= 90) g = 'A';        // @check
else if (marks >= 75) g = 'B';   // @check
else if (marks >= 60) g = 'C';   // @check
else if (marks >= 40) g = 'D';   // @check
else g = 'F';                    // @else
cout << g << "\\n";              // @done`,
    java: `
char g;
if (marks >= 90) g = 'A';        // @check
else if (marks >= 75) g = 'B';   // @check
else if (marks >= 60) g = 'C';   // @check
else if (marks >= 40) g = 'D';   // @check
else g = 'F';                    // @else
System.out.println(g);           // @done`,
    python: `
if marks >= 90: g = 'A'       # @check
elif marks >= 75: g = 'B'     # @check
elif marks >= 60: g = 'C'     # @check
elif marks >= 40: g = 'D'     # @check
else: g = 'F'                 # @else
print(g)                      # @done`,
    js: `
let g;
if (marks >= 90) g = 'A';        // @check
else if (marks >= 75) g = 'B';   // @check
else if (marks >= 60) g = 'C';   // @check
else if (marks >= 40) g = 'D';   // @check
else g = 'F';                    // @else
console.log(g);                  // @done`,
    c: `
char g;
if (marks >= 90) g = 'A';        // @check
else if (marks >= 75) g = 'B';   // @check
else if (marks >= 60) g = 'C';   // @check
else if (marks >= 40) g = 'D';   // @check
else g = 'F';                    // @else
printf("%c\\n", g);              // @done`,
  },
  run: ({ marks }) =>
    trace((t) => {
      const m = marks as number
      const A = t.array('conds', GRADES.map(([c, g]) => `≥${c} → ${g}`).concat(['else → F']), { label: 'conditions, top to bottom' })
      A.role(0, 'active')
      t.step('check', `marks = ${m}. Start with the condition at the top.`, { marks: m })
      for (let i = 0; i < GRADES.length; i++) {
        const [c, g] = GRADES[i]
        A.clear().role(i, 'active')
        for (let k = 0; k < i; k++) A.role(k, 'dim')
        if (m >= c) {
          t.step('check', `Is ${m} ≥ ${c}? Yes.`, { marks: m })
          A.clear().role(i, 'found')
          for (let k = i + 1; k <= GRADES.length; k++) A.role(k, 'dim')
          t.print(g)
          t.step('done', `The first true condition wins: grade ${g}. The rest are never checked.`, { marks: m, grade: g })
          return
        }
        t.step('check', `Is ${m} ≥ ${c}? No, try the next one.`, { marks: m })
      }
      A.clear().role(GRADES.length, 'found')
      for (let k = 0; k < GRADES.length; k++) A.role(k, 'dim')
      t.step('else', 'No condition was true, so the else branch runs: grade F.', { marks: m, grade: 'F' })
      t.print('F')
      t.step('done', 'Print F.', { marks: m, grade: 'F' })
    }),
}

/** Counting with a condition inside a loop. */
export const stCountEvens: Algorithm = {
  id: 'st-count-evens',
  title: 'Count the even numbers',
  inputs: [{ name: 'arr', label: 'Numbers', type: 'array', default: '3 8 6 1 4 7 10', maxLen: 10, min: -999, max: 999 }],
  random: () => ({ arr: list(rarr(rint(5, 9), 1, 30)) }),
  legend: { found: 'even (counted)', dim: 'odd (skipped)' },
  code: {
    pseudo: `
count ← 0                     // @init
for each x in a               // @check
  if x mod 2 = 0              // @check
    count ← count + 1         // @count
print count                   // @done`,
    cpp: `
int count = 0;                    // @init
for (int x : a)                   // @check
    if (x % 2 == 0)               // @check
        count++;                  // @count
cout << count << "\\n";           // @done`,
    java: `
int count = 0;                    // @init
for (int x : a)                   // @check
    if (x % 2 == 0)               // @check
        count++;                  // @count
System.out.println(count);        // @done`,
    python: `
count = 0                # @init
for x in a:              # @check
    if x % 2 == 0:       # @check
        count += 1       # @count
print(count)             # @done`,
    js: `
let count = 0;                    // @init
for (const x of a)                // @check
  if (x % 2 === 0)                // @check
    count++;                      // @count
console.log(count);               // @done`,
    c: `
int count = 0;                    // @init
for (int i = 0; i < n; i++)       // @check
    if (a[i] % 2 == 0)            // @check
        count++;                  // @count
printf("%d\\n", count);           // @done`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const a = arr as number[]
      const A = t.array('a', a, { label: 'a' })
      let count = 0
      t.step('init', 'count starts at 0.', { count })
      for (let i = 0; i < a.length; i++) {
        A.role(i, 'active').ptr('x', i)
        t.step('check', `Is ${a[i]} even? ${a[i]} mod 2 = ${((a[i] % 2) + 2) % 2}.`, { count })
        if (a[i] % 2 === 0) {
          count++
          A.role(i, 'found')
          t.step('count', `Yes: count becomes ${count}.`, { count })
        } else A.role(i, 'dim')
      }
      A.ptr('x', null)
      t.print(String(count))
      t.step('done', `${count} of the ${a.length} numbers are even.`, { count })
    }),
}

/* ── 5. Reading a problem: input as a stream of tokens ─────────────────── */

export const stReadInput: Algorithm = {
  id: 'st-read-input',
  title: 'Reading input: the program eats tokens left to right',
  inputs: [{ name: 'arr', label: 'Array to send', type: 'array', default: '3 1 4 1 5', maxLen: 8, min: -999, max: 999 }],
  random: () => ({ arr: list(rarr(rint(3, 7), 1, 9)) }),
  legend: { active: 'token being read', done: 'already read' },
  code: {
    pseudo: `
read n                        // @n
for i ← 0 to n−1              // @item
  read a[i]                   // @item
(all input used)              // @done`,
    cpp: `
int n; cin >> n;                   // @n
vector<long long> a(n);
for (auto& x : a) cin >> x;        // @item
// all input used                  // @done`,
    java: `
int n = in.nextInt();              // @n
long[] a = new long[n];
for (int i = 0; i < n; i++)        // @item
    a[i] = in.nextLong();          // @item
// all input used                  // @done`,
    python: `
data = sys.stdin.read().split()
n = int(data[0])                          # @n
a = list(map(int, data[1:1 + n]))         # @item
# all input used                          # @done`,
    js: `
const data = require('fs').readFileSync(0, 'utf8').split(/\\s+/).filter(Boolean);
const n = Number(data[0]);                 // @n
const a = data.slice(1, 1 + n).map(Number);  // @item
// all input used                          // @done`,
    c: `
int n; scanf("%d", &n);                    // @n
long long a[200000];
for (int i = 0; i < n; i++)                // @item
    scanf("%lld", &a[i]);                  // @item
// all input used                           // @done`,
  },
  run: ({ arr }) =>
    trace((t) => {
      const v = arr as number[]
      const tokens: (number | string)[] = [v.length, ...v]
      const S = t.array('stdin', tokens, { label: 'input tokens (the line break is just a space)' })
      const A = t.array('a', [], { label: 'a (in memory)', capacity: v.length })
      S.role(0, 'active').ptr('next', 0)
      t.step('n', `The first token, ${v.length}, is n: how many numbers follow.`, { n: v.length })
      S.role(0, 'done')
      for (let i = 0; i < v.length; i++) {
        S.role(i + 1, 'compare').ptr('next', i + 1)
        A.push(v[i])
        A.clear().role(i, 'new')
        t.step('item', `Read the next token, ${v[i]}, into a[${i}].`, { n: v.length, i })
        S.role(i + 1, 'done')
      }
      S.ptr('next', null)
      A.clear()
      t.step('done', `All ${v.length + 1} tokens are read; a holds the array.`, { n: v.length })
    }),
}

export const algorithms1 = [stSum3, stTallest, stTallestBug, stGuess, stDigitSum, stLoopTotal, stGrade, stCountEvens, stReadInput]
