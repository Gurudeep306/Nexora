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
      t: 'why',
      title: 'Why this chapter exists',
      problem: 'A bus company must find a passenger by ticket number. Riya and Arjun each write a program. Someone has to say which one to use when a hundred passengers become ten lakh.',
      first: 'Run both and hold a stopwatch.',
      hurts: 'The stopwatch measures the laptop, the language and what else was running. Next year on a new machine the times change, and they say nothing about ten lakh passengers.',
      idea: 'Count the **steps** the method takes, not the seconds. Then ask how that count grows when the input grows. This belongs to the algorithm alone.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Input size, n', md: 'How much data there is: the length of a list, the number of passengers.' },
        { term: 'Basic step', md: 'One small action: read a value, add, compare, store. We charge 1 for each.' },
        { term: 'Step count', md: 'The total number of basic steps for an input of size n, written as a formula in n.' },
        { term: 'Running time', md: 'In this course: the step count, and above all the way it grows.' },
      ],
    },
    { t: 'viz', algo: 'cx-stopwatch', caption: 'The times change from machine to machine. Look for the column that does not.' },
    {
      t: 'think',
      items: [
        { ask: 'Can I compare two programs with a stopwatch?', md: 'Only on the same machine, with the same input, on the same day. Change one of them and the result changes. So seconds describe the whole situation, not the method.' },
        { ask: 'What stays the same on every machine?', md: 'What the program **does**: how often it reads, adds and compares. A bill with 3 items needs 3 additions on a phone and on a server.' },
        { ask: 'Must I count exactly?', md: 'I call each small action 1 step. Some take a little longer than others, but only by a fixed factor, which is the same for 10 items and for 10 lakh.' },
        { ask: 'Which number do I look at then?', md: 'Not the count for one input. Write it with n: 3n + 3. Then ask what happens when n doubles. That is the **step count** of a method.' },
      ],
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
      t: 'steps',
      title: 'By hand: count the steps for the bill 40, 25, 60',
      items: [
        { title: 'Before the loop', md: '`s = 0` is 1 step.' },
        { title: 'Each item', md: 'Move to the next item, read its price, add it. That is 3 steps, for 3 items: 9 steps.' },
        { title: 'After the loop', md: 'One last look finds nothing left, and the total 125 is handed back: 2 steps.' },
        { title: 'The total', md: '1 + 9 + 2 = 12 steps, which is 3·3 + 3.' },
        { title: 'For any n', md: 'The loop part grows with the bill and the rest does not: **3n + 3**. A bill of 1,000 items takes 3,003 steps on every machine.' },
      ],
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
    {
      t: 'examples',
      items: [
        {
          title: 'Two loops in a row',
          ask: 'A loop over n items adds prices, 3 steps per item. A second loop prints them, 2 steps per item. How many steps?',
          work: ['First loop: 3n. Second loop: 2n.', 'One after the other means add: 3n + 2n.'],
          answer: '5n steps',
        },
        {
          title: 'Average of marks',
          ask: 'Read n marks and add them (2 steps each), then divide once and print once. How many steps for n = 60?',
          work: ['2 · 60 = 120.', 'Two more at the end.'],
          answer: '122, or 2n + 2',
        },
        {
          title: 'What is n?',
          ask: 'A program looks at each cell of a photo with r rows and c columns. What is the step count?',
          work: ['Two sizes can change, so both stay in the formula.', 'Each of the r rows has c cells.'],
          answer: 'about r · c steps',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Choosing a library', md: 'Its documentation states the growth of each operation, not the seconds.' },
        { place: 'Planning for a sale day', md: 'If the work grows with the square of the orders, ten times the orders means a hundred times the work.' },
        { place: 'Interviews', md: 'The question after every solution is: "What is its time and space?"' },
      ],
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
      t: 'why',
      problem: 'Your program is instant with 8 users in testing. On launch day there are a million. Will it be a little slower, or will it never finish?',
      first: 'Assume twice the users means twice the time.',
      hurts: 'That holds for some methods only. With others, twice the users costs four times the work. With the worst ones, a single extra user doubles it.',
      idea: 'Methods fall into a few families by how they grow. Know the family, and you can tell what happens at a million without running anything.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Growth', md: 'How the step count changes when n gets bigger.' },
        { term: 'Constant, O(1)', md: 'The same work for any n, like reading the first page of a book.' },
        { term: 'Logarithmic, O(log n)', md: 'One more step each time n doubles, like opening a dictionary in the middle again and again.' },
        { term: 'Linear, O(n)', md: 'Twice the data, twice the work: reading every page.' },
        { term: 'Quadratic, O(n²)', md: 'Everyone with everyone: each guest shakes hands with every other guest.' },
        { term: 'Exponential, O(2ⁿ)', md: 'One more item doubles the work: trying every on/off setting of n switches.' },
      ],
    },
    { t: 'viz', algo: 'cx-rice', caption: 'Offer A leads for a long time. Watch the square where doubling passes it.' },
    {
      t: 'think',
      items: [
        { ask: 'How can I tell families apart without a formula?', md: 'Ask one question: "If I double n, what happens to the work?" The answer is different for each family.' },
        { ask: 'What if nothing happens?', md: 'Opening the door for 8 or for 16 guests is the same single act. The work does not see n: **O(1)**.' },
        { ask: 'What if it grows by just one step?', md: 'Then doubling n was only one more halving. That is **O(log n)**, and why a billion names need 30 looks.' },
        { ask: 'What if it doubles, or becomes four times as much?', md: 'Doubles: one look at each item, **O(n)**. Four times: each item with each other one, **O(n²)**.' },
        { ask: 'And if one more item doubles it?', md: 'Each new item is a yes or no on top of all earlier choices: **O(2ⁿ)**. Now you can name a family from two measurements.' },
      ],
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
      t: 'steps',
      title: 'By hand: a party grows from 8 guests to 16',
      items: [
        { title: 'Open the door once', md: '1 step before, 1 step after. That is O(1).' },
        { title: 'Find a name in a sorted list by halving', md: '3 halvings for 8 names, 4 for 16. O(log n) adds one.' },
        { title: 'Greet every guest', md: '8, then 16. O(n) doubles.' },
        { title: 'Everyone shakes hands', md: '8·7/2 = 28 handshakes, then 16·15/2 = 120. O(n²) grows about four times.' },
        { title: 'Try every possible group photo', md: '2⁸ = 256 groups, then 2¹⁶ = 65,536. O(2ⁿ) is squared.' },
      ],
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
    {
      t: 'examples',
      items: [
        {
          title: 'Name the family',
          ask: 'A program needs 2 s for n = 1,000 and 8 s for n = 2,000. Which family?',
          work: ['n doubled, the time went from 2 to 8.', 'That is four times.'],
          answer: 'O(n²)',
        },
        {
          title: 'Look ahead',
          ask: 'The same program with n = 10,000: how long?',
          work: ['From 1,000 to 10,000 is ten times.', 'For n² the work is 10 · 10 = 100 times as much.'],
          answer: 'about 200 s',
        },
        {
          title: 'One digit more',
          ask: 'A PIN has d digits. How many PINs must a thief try for d = 4 and for d = 5?',
          work: ['10⁴ = 10,000 and 10⁵ = 1,00,000.', 'One more digit makes ten times the work.'],
          answer: '10ᵈ: exponential growth, here on your side',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'A key in a hash table', md: 'About constant: the size of the table hardly matters.' },
        { place: 'A database index', md: 'Logarithmic: a few steps reach one row among crores.' },
        { place: 'Comparing every photo with every other', md: 'Quadratic: fine for an album, hopeless for a whole site.' },
        { place: 'Trying every password', md: 'Exponential in the length. This is why longer passwords are safer.' },
      ],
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
      t: 'why',
      problem: 'One method takes 3n + 5 steps, another 2n + 90. A third takes n² / 100. Which is best for large inputs? Exact formulas hide the answer in details.',
      first: 'Keep every number in the formula and compare them in full.',
      hurts: 'The 5, the 90 and even the 3 depend on what you chose to call one step. Count a little differently and they change. The arguing never ends.',
      idea: 'Keep only what decides for large n: the fastest-growing term, without its constant. Then state it as a promise: "from some size on, it never costs more than this."',
    },
    {
      t: 'terms',
      items: [
        { term: 'Term', md: 'One piece of a sum. In 3n² + 100n + 7 the terms are 3n², 100n and 7.' },
        { term: 'Constant factor', md: 'A fixed multiplier, such as the 3 in 3n².' },
        { term: 'Ceiling, O', md: '"It grows no faster than this."' },
        { term: 'Floor, Ω', md: '"It grows at least this fast."' },
        { term: 'Both, Θ', md: '"It grows just like this." O and Ω together.' },
      ],
    },
    { t: 'viz', algo: 'cx-two-shops', caption: 'Watch what becomes of the fee when the orders get larger.' },
    {
      t: 'think',
      items: [
        { ask: 'I have 3n + 5. Which part matters when n is a million?', md: '3n is 30 lakh and the 5 is still 5. I can drop it, and nobody would notice.' },
        { ask: 'And the 3?', md: 'It depends on what I called one step, and on the machine. It never changes **who wins** against n². At some n, n² passes 3n, 100n and 1,000n as well.' },
        { ask: 'But for small n the dropped part can be larger. Is it still true?', md: 'Say it with care: "from some size on". For 3n + 5 against 4n this begins at n = 5.' },
        { ask: 'How do I turn that into a promise that can be checked?', md: 'Name a multiplier c and a starting point n₀, and show f(n) ≤ c · g(n) from there on. That is the meaning of **f(n) = O(g(n))**.' },
      ],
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
      t: 'steps',
      title: 'By hand: is 3n + 5 really O(n)?',
      items: [
        { title: 'Pick a ceiling', md: 'Try 4n. The multiplier 4 is our choice; a little above 3 leaves room for the 5.' },
        { title: 'Test small n', md: 'n = 1: 8 against 4. The ceiling is broken. n = 4: 17 against 16. Still broken.' },
        { title: 'Find the turning point', md: 'n = 5: 20 against 20. It holds.' },
        { title: 'Go on', md: 'n = 6: 23 against 24. Each further n adds 3 on the left and 4 on the right, so it holds for ever.' },
        { title: 'Say it', md: 'With c = 4 and n₀ = 5 the promise is kept. So 3n + 5 = O(n).' },
      ],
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
    {
      t: 'examples',
      items: [
        {
          title: 'Simplify',
          ask: 'What is 5n² + 200n + 9,000 in Big-O?',
          work: ['The fastest-growing term is 5n².', 'Drop its constant.'],
          answer: 'O(n²)',
        },
        {
          title: 'Find c and n₀',
          ask: 'Show that 2n + 10 is O(n).',
          work: ['Try c = 3: is 2n + 10 ≤ 3n?', 'That means 10 ≤ n.'],
          answer: 'c = 3 and n₀ = 10 work',
        },
        {
          title: 'Is it true?',
          ask: '"n² is O(n), if I take c = 1,000." Right or wrong?',
          work: ['n² ≤ 1,000 n means n ≤ 1,000.', 'For n = 1,001 it breaks, and for each c there is such a point.'],
          answer: 'wrong: no c holds for all large n',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Taxi fares', md: '₹50 to start plus ₹20 a kilometre. On a long trip only the ₹20 a kilometre matters.' },
        { place: 'Library documentation', md: '"Sorting takes O(n log n) comparisons" is this promise in writing.' },
        { place: 'Comparing two designs', md: 'Different families: take the better one. Same family: now the constants matter, so measure.' },
      ],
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
      t: 'why',
      problem: 'You have written a program with three loops. Some stand one after another, some sit inside each other, and one halves its counter. How many steps is that?',
      first: 'Count the loops: "three loops, so n³".',
      hurts: 'Loops in a row do not multiply, and a loop that halves is nearly free. Counting loops gives wrong answers in both directions.',
      idea: 'Ask one question instead: **how many times does the innermost line run?** In a row, add. Inside each other, multiply. Halving, take the logarithm.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Nested loops', md: 'One loop inside another. The inner one starts again for every pass of the outer one.' },
        { term: 'log₂ n', md: 'How many times you can halve n before you reach 1. For 1,000 it is just under 10.' },
        { term: 'Hidden loop', md: 'A single line that loops inside, such as `x in list` or copying a string.' },
      ],
    },
    { t: 'viz', algo: 'cx-knockout', caption: 'Half of the players leave each round. Count the rounds, not the players.' },
    {
      t: 'think',
      items: [
        { ask: 'Do I have to count every line?', md: 'No. Pick the line that runs most often. It is the innermost one, and the others are never more than a few times that.' },
        { ask: 'Two loops stand one after the other. What then?', md: 'First all of loop 1, then all of loop 2. The counts **add**: n + n = 2n, still O(n).' },
        { ask: 'One stands inside the other?', md: 'For each turn of the outer loop, the inner one runs completely. The counts **multiply**: n · n.' },
        { ask: 'The counter does not go up by 1, it doubles?', md: `Don't ask how far it goes, ask how often it can double before it reaches n. For 1,000 that is 10 times: **log₂ n**.` },
        { ask: 'The inner loop is shorter each time?', md: 'Write the turns in a row and add: 1 + 2 + … + n = n(n + 1)/2. Half of n² is still O(n²).' },
      ],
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
      t: 'steps',
      title: 'By hand: fold a strip of 16 stamps',
      items: [
        { title: 'Count them one by one', md: '16 looks. For n stamps, n looks: O(n).' },
        { title: 'Fold it in half until one is left', md: '16 → 8 → 4 → 2 → 1. Four folds, because 2⁴ = 16: O(log n).' },
        { title: 'Compare each stamp with each stamp', md: 'For each of 16, look at 16: 256 looks, O(n²).' },
        { title: 'Do the folding, then the counting', md: '4 + 16 = 20 looks. The bigger part decides: O(n).' },
        { title: 'Fold once for every stamp', md: '16 × 4 = 64 looks: O(n log n).' },
      ],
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
    {
      t: 'examples',
      items: [
        {
          title: 'Which one?',
          ask: '`for i in 1…n` { `for j in 1…5` { print } }. How often does print run?',
          work: ['The inner loop runs 5 times, whatever n is.', 'n · 5.'],
          answer: '5n, so O(n) and not O(n²)',
        },
        {
          title: 'Halving inside',
          ask: 'For each of n items, a counter starts at n and is halved until it is 1. The cost?',
          work: ['Halving: about log₂ n turns.', 'Inside a loop of n: multiply.'],
          answer: 'O(n log n)',
        },
        {
          title: 'i grows by squares',
          ask: '`i = 1; while i * i <= n: i = i + 1`. How many turns for n = 100? In general?',
          work: ['It stops when i is above 10.', 'i runs up to the square root.'],
          answer: '10 turns; O(√n)',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'A knockout tournament', md: '64 teams need only 6 rounds, because half go home each time.' },
        { place: 'A timetable check', md: 'Every class against every class: a loop in a loop.' },
        { place: 'Code review', md: 'An innocent `in list` inside a loop is a common reason for a slow page.' },
      ],
    },
    { t: 'check', title: 'Check yourself', ids: ['cx-q-seq-loops', 'cx-q-nested-count', 'cx-q-triangle-count', 'cx-q-log-values', 'cx-q-log-nested', 'cx-q-hidden-in'] },
    fold('Analysing loops: single, nested and dependent', oldLoops),
    fold('Where log n comes from: halving, doubling and the harmonic series', oldLogs),
    fold('The sums behind every loop', summations),
    fold('A field guide to tricky code', codeFragments),
  ],
}
