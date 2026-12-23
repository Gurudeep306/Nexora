import type { Block, Page } from '../../../types'
import { bigO as oldBigO, growthClasses as oldGrowth, logarithms as oldLogs, loops as oldLoops, whyMeasure as oldWhy } from './pages1'
import { asymptoticProofs, limitsMethod, ramModel } from './pages3'
import { codeFragments, summations } from './pages4'
import { hardProblems } from './pages6'

/*
  Complexity, lesson format 2 (docs/dsa/LESSON-FORMAT.md), lessons 1–4.
  The short visible layer is new; the full derivations of the earlier,
  longer pages live on, folded under "Go deeper".
*/

/** An earlier page's teaching, folded under "Go deeper" (its own checks and practice lists are dropped: the lesson has its own). */
export const fold = (title: string, p: Page): Block => ({
  t: 'deeper',
  title,
  blocks: p.blocks.filter((b) => b.t !== 'check' && b.t !== 'practice'),
})

/* ───────────────────────── 1. Counting steps ───────────────────────── */

export const whyMeasure: Page = {
  id: 'why-measure',
  title: 'Counting steps',
  summary: 'Seconds depend on the machine. Counting basic steps as the input grows does not.',
  minutes: 8,
  blocks: [
    {
      t: 'md',
      md: 'Riya’s program takes 2 seconds and Arjun’s takes 5. Is Riya’s algorithm better? Not necessarily: Arjun used an old phone, Python and a bigger input. We need a measure that ignores the machine.',
    },
    {
      t: 'viz',
      algo: 'cx-count-ops',
      caption: 'Every basic operation adds 1 to the meter. Watch where the total lands.',
      ask: [{ at: 'test', q: 'cx-q-ask-tests' }],
    },
    {
      t: 'md',
      md: 'Count **basic steps** instead of seconds: an assignment, a comparison, an addition, reading `arr[i]`. Each costs 1. Summing 6 numbers took 21 steps; summing n numbers takes $3n + 3$. That count depends only on the algorithm and on $n$, the size of the input.',
    },
    {
      t: 'idea',
      md: '**Judge an algorithm by how its step count grows with the input size n**, not by seconds.',
      points: ['Each basic operation costs 1 step', 'n is the size of the input: a length, a number of digits, rows × columns', 'Double n and see what the count does'],
    },
    {
      t: 'code',
      title: 'The loop we counted',
      code: {
        cpp: `long long total(const vector<int>& a) {
    long long s = 0;                       // 1 step
    for (size_t i = 0; i < a.size(); i++)  // n + 1 tests, n increments
        s += a[i];                         // n additions
    return s;                              // 3n + 3 steps in all
}`,
        java: `static long total(int[] a) {
    long s = 0;                            // 1 step
    for (int i = 0; i < a.length; i++)     // n + 1 tests, n increments
        s += a[i];                         // n additions
    return s;                              // 3n + 3 steps in all
}`,
        python: `def total(a):
    s = 0                    # 1 step
    for x in a:              # n passes
        s += x               # n additions
    return s                 # about 3n + 3 steps`,
        js: `function total(a) {
  let s = 0;                               // 1 step
  for (let i = 0; i < a.length; i++)       // n + 1 tests, n increments
    s += a[i];                             // n additions
  return s;                                // 3n + 3 steps in all
}`,
        c: `long long total(const int *a, int n) {
    long long s = 0;                       // 1 step
    for (int i = 0; i < n; i++)            // n + 1 tests, n increments
        s += a[i];                         // n additions
    return s;                              // 3n + 3 steps in all
}`,
      },
    },
    {
      t: 'callout',
      kind: 'interview',
      md: 'After every solution you will be asked for its time and space. Name the variable: “O(n) time, where n is the length of the array.”',
    },
    { t: 'check', title: 'Check yourself', ids: ['cx-q-why-not-time', 'cx-q-count-test', 'cx-q-fill-count', 'cx-q-input-size', 'cx-q-two-sizes'] },
    fold('Counting in detail: what n is, and the four-step recipe', oldWhy),
    fold('The RAM model: what really costs one step', ramModel),
  ],
}

/* ───────────────────────── 2. The race ───────────────────────── */

export const growthClasses: Page = {
  id: 'growth-classes',
  title: 'The race: O(1) to O(2ⁿ)',
  summary: 'Seven running times every programmer knows, and what happens to each when n doubles.',
  minutes: 8,
  blocks: [
    {
      t: 'md',
      md: 'Six programs do the same job. At n = 8 they all finish at once. At n = 64 one still needs a single step, and another would run for over 5,000 years. Which is which?',
    },
    {
      t: 'viz',
      algo: 'cx-race',
      caption: 'Each row is one algorithm: its steps before and after n doubles. Faded cells are over the 10⁸ steps a computer does in one second.',
      ask: [{ at: 'nlogn', nth: 2, q: 'cx-q-ask-race-sq' }],
    },
    {
      t: 'md',
      md: 'The common running times, fastest first: $O(1)$, $O(\\log n)$, $O(n)$, $O(n \\log n)$, $O(n^2)$, $O(2^n)$, $O(n!)$. The quickest way to tell them apart is to **double n** and see what the step count does:',
    },
    {
      t: 'complexity',
      title: 'When n doubles',
      rows: [
        { op: 'O(1): reading arr[i]', time: 'stays the same' },
        { op: 'O(log n): halving a range', time: 'one more step' },
        { op: 'O(n): one loop', time: '× 2' },
        { op: 'O(n log n): good sorting', time: 'a little over × 2' },
        { op: 'O(n²): all pairs', time: '× 4' },
        { op: 'O(2ⁿ): all subsets', time: 'squared' },
        { op: 'O(n!): all orderings', time: 'far worse than squared' },
      ],
    },
    {
      t: 'idea',
      md: '**How fast the count grows decides what is possible.** A faster computer only multiplies by a constant.',
      points: ['O(n log n) handles a million items in a blink', 'O(n²) is fine up to a few thousand', 'O(2ⁿ) stops being usable near n = 30'],
    },
    {
      t: 'code',
      title: 'One loop of each shape',
      code: {
        cpp: `int x = a[0];                                   // O(1)
for (int k = n; k > 1; k /= 2) steps++;         // O(log n)
for (int i = 0; i < n; i++) steps++;            // O(n)
for (int i = 0; i < n; i++)
    for (int k = n; k > 1; k /= 2) steps++;     // O(n log n)
for (int i = 0; i < n; i++)
    for (int j = 0; j < n; j++) steps++;        // O(n²)
for (int mask = 0; mask < (1 << n); mask++) steps++;   // O(2ⁿ)`,
        java: `int x = a[0];                                   // O(1)
for (int k = n; k > 1; k /= 2) steps++;         // O(log n)
for (int i = 0; i < n; i++) steps++;            // O(n)
for (int i = 0; i < n; i++)
    for (int k = n; k > 1; k /= 2) steps++;     // O(n log n)
for (int i = 0; i < n; i++)
    for (int j = 0; j < n; j++) steps++;        // O(n²)
for (int mask = 0; mask < (1 << n); mask++) steps++;   // O(2ⁿ)`,
        python: `x = a[0]                                  # O(1)
k = n
while k > 1: k //= 2; steps += 1          # O(log n)
for i in range(n): steps += 1             # O(n)
for i in range(n):
    k = n
    while k > 1: k //= 2; steps += 1      # O(n log n)
for i in range(n):
    for j in range(n): steps += 1         # O(n²)
for mask in range(1 << n): steps += 1     # O(2ⁿ)`,
        js: `const x = a[0];                                 // O(1)
for (let k = n; k > 1; k = Math.floor(k / 2)) steps++;   // O(log n)
for (let i = 0; i < n; i++) steps++;            // O(n)
for (let i = 0; i < n; i++)
  for (let k = n; k > 1; k = Math.floor(k / 2)) steps++; // O(n log n)
for (let i = 0; i < n; i++)
  for (let j = 0; j < n; j++) steps++;          // O(n²)
for (let mask = 0; mask < 1 << n; mask++) steps++;      // O(2ⁿ)`,
        c: `int x = a[0];                                   // O(1)
for (int k = n; k > 1; k /= 2) steps++;         // O(log n)
for (int i = 0; i < n; i++) steps++;            // O(n)
for (int i = 0; i < n; i++)
    for (int k = n; k > 1; k /= 2) steps++;     // O(n log n)
for (int i = 0; i < n; i++)
    for (int j = 0; j < n; j++) steps++;        // O(n²)
for (int mask = 0; mask < (1 << n); mask++) steps++;   // O(2ⁿ)`,
      },
    },
    { t: 'check', title: 'Check yourself', ids: ['cx-q-ladder', 'cx-q-double-speed', 'cx-q-ops-estimate', 'cx-q-hp-double', 'cx-q-sqrt-why'] },
    fold('The full ladder, with the table of growth rates', oldGrowth),
    fold('When nothing fast is known: exponential time and NP', hardProblems),
  ],
}

/* ───────────────────────── 3. Big-O, Ω and Θ ───────────────────────── */

export const bigO: Page = {
  id: 'big-o',
  title: 'Big-O, Ω and Θ',
  summary: 'What “grows like n” means exactly: a ceiling, a floor, and both at once.',
  minutes: 9,
  blocks: [
    {
      t: 'md',
      md: 'Is $3n + 5$ “about n”? Your instinct says yes. Big-O turns that instinct into a promise you can check: from some point on, $3n + 5$ never goes above $4n$.',
    },
    {
      t: 'viz',
      algo: 'cx-bound',
      caption: 'Each row compares f(n) with c·n. Watch for the row after which the answer is always yes.',
      ask: [{ at: 'test', nth: 4, q: 'cx-q-ask-n0' }],
    },
    {
      t: 'md',
      md: '$f(n) = O(g(n))$ means: there is a constant $c$ and a starting point $n_0$ with $f(n) \\le c \\cdot g(n)$ for every $n \\ge n_0$. **Big-O is a ceiling.** Small n may break it; only large n matters.',
    },
    {
      t: 'complexity',
      title: 'Three bounds',
      rows: [
        { op: 'f = O(g)', time: 'f ≤ c·g from n₀ on', note: 'a ceiling: grows no faster than g' },
        { op: 'f = Ω(g)', time: 'f ≥ c·g from n₀ on', note: 'a floor: grows at least as fast as g' },
        { op: 'f = Θ(g)', time: 'both', note: 'grows exactly like g' },
      ],
    },
    {
      t: 'md',
      md: 'To simplify, **keep the fastest-growing term and drop its constant**: $3n^2 + 100n + 7 = \\Theta(n^2)$. Log bases do not matter either: $\\log_2 n$ and $\\log_{10} n$ differ only by a constant factor.',
    },
    {
      t: 'idea',
      md: '**O is a ceiling, Ω a floor, Θ both.** Simplify by keeping the biggest term without its constant.',
      points: ['A bound only has to hold from some n₀ on', 'Quote the tight bound: O(n) is also O(n²), but that tells nobody anything'],
    },
    {
      t: 'callout',
      kind: 'pitfall',
      md: 'Exponent bases do matter: $3^n$ is not $O(2^n)$, because $3^n / 2^n = 1.5^n$ grows without limit.',
    },
    { t: 'check', title: 'Check yourself', ids: ['cx-q-bigo-def', 'cx-q-bigo-c', 'cx-q-simplify', 'cx-q-theta', 'cx-q-match-notation', 'cx-q-exp-base'] },
    fold('Big-O, Ω and Θ in full, with the simplification rules', oldBigO),
    fold('Proving the rules: formal definitions, o and ω', asymptoticProofs),
    fold('Comparing growth rates with limits', limitsMethod),
  ],
}

/* ───────────────────────── 4. Loops and logs ───────────────────────── */

export const loops: Page = {
  id: 'loops',
  title: 'Loops and logs',
  summary: 'Read the cost straight off the code: loops in a row add, nested loops multiply, halving gives log n.',
  minutes: 10,
  blocks: [
    {
      t: 'md',
      md: 'One loop counts 1, 2, 3, … up to a billion. Another doubles: 1, 2, 4, 8, … up to a billion. The first runs a billion times. Guess how many times the second one runs.',
    },
    {
      t: 'viz',
      algo: 'cx-halving',
      initial: { n: '1000' },
      caption: 'Each pass throws away half of what is left. Count the passes.',
      ask: [{ at: 'half', q: 'cx-q-ask-halvings' }],
    },
    {
      t: 'md',
      md: 'Halving 1,000 reaches 1 after 9 steps; halving a billion takes 29. That count is $\\log_2 n$: **the number of times you can halve n before reaching 1.** Doubling up to n is the same count backwards. So the doubling loop runs about 30 times, not a billion.',
    },
    { t: 'viz', algo: 'cx-nested', caption: 'A loop inside a loop: n passes of the outer loop, each running the inner loop n times.' },
    {
      t: 'complexity',
      title: 'Loop shapes',
      rows: [
        { op: 'for i in 0..n', time: 'O(n)' },
        { op: 'two loops one after the other', time: 'O(n + m)', note: 'add' },
        { op: 'a loop inside a loop', time: 'O(n · m)', note: 'multiply' },
        { op: 'j from i + 1 to n', time: 'O(n²)', note: 'n(n − 1)/2 pairs' },
        { op: 'i = i * 2 or i = i / 2', time: 'O(log n)' },
        { op: 'outer n, inner halving', time: 'O(n log n)' },
        { op: 'for i: for j = i, 2i, 3i … ≤ n', time: 'O(n log n)', note: 'n/1 + n/2 + n/3 + …' },
        { op: 'i * i ≤ n', time: 'O(√n)' },
      ],
    },
    {
      t: 'idea',
      md: '**Count how often the innermost line runs.**',
      points: ['Loops in a row add; loops inside loops multiply', 'A counter that is multiplied or divided gives log n', 'Watch for hidden loops: `in` on a list, `substr`, copying'],
    },
    {
      t: 'code',
      title: 'The halving loop',
      code: {
        cpp: `int halvings(long long n) {
    int steps = 0;
    while (n > 1) {      // runs ⌊log₂ n⌋ times
        n /= 2;
        steps++;
    }
    return steps;
}`,
        java: `static int halvings(long n) {
    int steps = 0;
    while (n > 1) {      // runs ⌊log₂ n⌋ times
        n /= 2;
        steps++;
    }
    return steps;
}`,
        python: `def halvings(n):
    steps = 0
    while n > 1:         # runs ⌊log₂ n⌋ times
        n //= 2
        steps += 1
    return steps`,
        js: `function halvings(n) {
  let steps = 0;
  while (n > 1) {        // runs ⌊log₂ n⌋ times
    n = Math.floor(n / 2);
    steps++;
  }
  return steps;
}`,
        c: `int halvings(long long n) {
    int steps = 0;
    while (n > 1) {      // runs ⌊log₂ n⌋ times
        n /= 2;
        steps++;
    }
    return steps;
}`,
      },
    },
    { t: 'check', title: 'Check yourself', ids: ['cx-q-seq-loops', 'cx-q-nested-count', 'cx-q-triangle-count', 'cx-q-log-values', 'cx-q-log-nested', 'cx-q-hidden-in'] },
    fold('Analysing loops: single, nested and dependent', oldLoops),
    fold('Where log n comes from: halving, doubling and the harmonic series', oldLogs),
    fold('The sums behind every loop', summations),
    fold('A field guide to tricky code', codeFragments),
  ],
}
