import type { Page } from '../../../types'
import { fold } from './lessons1'
import { amortized as oldAmortized, cases as oldCases, hiddenCosts, recurrences as oldRecurrences, space as oldSpace } from './pages2'
import { estimatingRuntime as oldEstimating } from './pages4'
import { amortizedMethods, expectedAnalysis } from './pages5'
import { lowerBounds, recurrenceMethods, recursiveAlgorithms } from './pages6'

/* Complexity, lesson format 2, lessons 5–9, the cheatsheet and the chapter test. */

/* ───────────────────────── 5. Reading constraints ───────────────────────── */

export const estimatingRuntime: Page = {
  id: 'estimating-runtime',
  title: 'Reading constraints',
  summary: 'The input limits tell you which running time will pass, before you write any code.',
  minutes: 8,
  blocks: [
    {
      t: 'md',
      md: 'A problem says $n \\le 2 \\cdot 10^5$. Before you write a line, that number already tells you: an $O(n^2)$ solution will time out and $O(n \\log n)$ will pass. Here is how to read it.',
    },
    {
      t: 'why',
      problem: 'You have 45 minutes for two problems. You think of a method for the first one. Will it be fast enough? You want to know **before** you spend 30 minutes coding it.',
      first: 'Code it, submit it, and see.',
      hurts: '"Time Limit Exceeded" arrives when the time is gone, and it does not tell you how far off you were.',
      idea: 'Do the sum first. Put the largest n into the growth formula and compare with what a computer does in a second: about 10⁸ simple steps.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Time limit', md: 'How long the judge lets your program run, usually 1 or 2 seconds.' },
        { term: 'Budget', md: 'The steps that fit into the time limit. About 10⁸ for one second in C++ or Java.' },
        { term: '10⁵, 10⁸', md: 'One lakh, and ten crore.' },
      ],
    },
    { t: 'viz', algo: 'cx-exam-gate', caption: 'One multiplication tells you which way will be ready in time.' },
    {
      t: 'think',
      items: [
        { ask: 'What do I know before I write any code?', md: 'The largest n, and the time limit. Both stand in the problem.' },
        { ask: 'How many steps do I have?', md: 'A second is about 10⁸ simple steps. So the limit is a **budget**, like money.' },
        { ask: 'What does my idea cost?', md: 'Put n into its formula. All pairs with n = 2·10⁵ is 4·10¹⁰: 400 times the budget. No clever detail will save it.' },
        { ask: 'Can I read it the other way round?', md: 'Yes. n = 2·10⁵ says that the intended method is about n or n log n. So look for one pass, sorting, or halving. **The limit is a hint.**' },
      ],
    },
    {
      t: 'viz',
      algo: 'cx-budget',
      caption: 'For each n, running times are tried from the slowest down until one fits in about 10⁸ steps.',
      ask: [{ at: 'try', nth: 5, q: 'cx-q-ask-budget-5000' }],
    },
    {
      t: 'md',
      md: 'A judge’s one second is roughly **$10^8$ simple steps** in C++ or Java. Put the largest n into your running time and compare with that budget. The table below is the result for the usual limits; learn it by heart.',
    },
    {
      t: 'complexity',
      title: 'The limit tells you the target',
      rows: [
        { op: 'n ≤ 10', time: 'O(n!)', note: 'try every ordering' },
        { op: 'n ≤ 20', time: 'O(2ⁿ)', note: 'try every subset' },
        { op: 'n ≤ 500', time: 'O(n³)' },
        { op: 'n ≤ 5,000', time: 'O(n²)' },
        { op: 'n ≤ 10⁶', time: 'O(n log n)', note: 'sort, binary search, heap' },
        { op: 'n ≤ 10⁸', time: 'O(n)' },
        { op: 'n ≤ 10¹⁸', time: 'O(log n) or O(1)', note: 'a formula, fast power, binary search' },
      ],
    },
    {
      t: 'steps',
      title: 'By hand: n = 2·10⁵, one second',
      items: [
        { title: 'Try all pairs, O(n²)', md: '(2·10⁵)² = 4·10¹⁰ steps. That is 400 times the budget: about 400 seconds.' },
        { title: 'Try sorting, O(n log n)', md: 'log₂ of 2·10⁵ is about 18, so about 3.6·10⁶ steps. Far under the budget.' },
        { title: 'Try one pass, O(n)', md: '2·10⁵ steps. It fits, and leaves room for a constant factor.' },
        { title: 'Decide', md: 'Look for a method that sorts once or passes once. Do not even start coding the pairs.' },
      ],
    },
    {
      t: 'idea',
      md: '**About 10⁸ simple steps run in one second.** The constraint names the running time the setter expects.',
      points: ['Several test cases: use the sum of n over all tests', 'Python manages about 10⁷ simple steps a second, so keep a margin', 'Memory: 10⁷ ints are 40 MB'],
    },
    {
      t: 'callout',
      kind: 'pitfall',
      md: 'A line can hide a loop: `x in list`, `list.pop(0)`, `s = s + c` on strings, `substr` and passing a vector by value are all O(n), not O(1).',
    },
    {
      t: 'examples',
      items: [
        {
          title: 'n ≤ 20',
          ask: 'What does such a small limit tell you?',
          work: ['2²⁰ is about 10⁶, well within the budget.', 'So trying every choice is allowed, and probably meant.'],
          answer: 'O(2ⁿ) passes',
        },
        {
          title: 'n ≤ 5,000',
          ask: 'Is O(n²) all right for one second?',
          work: ['5,000² = 2.5·10⁷.', 'That is a quarter of 10⁸.'],
          answer: 'yes',
        },
        {
          title: 'Many tests',
          ask: 't = 1,000 tests, each with n ≤ 10⁵, and nothing said about the sum of all n. Is O(n) for each test safe?',
          work: ['1,000 · 10⁵ = 10⁸.', 'Just at the limit; with O(n log n) it is about 17 times over.'],
          answer: 'only just; look for a line such as "the sum of n is at most 2·10⁵"',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Online tests', md: 'The limit on n is the strongest hint in the whole statement.' },
        { place: 'Capacity planning', md: 'Requests per second × steps per request tells you if one server is enough.' },
        { place: 'Batch jobs', md: 'A nightly report must end before morning, so its growth is worked out before the data grows.' },
      ],
    },
    { t: 'check', title: 'Check yourself', ids: ['cx-q-constraint-2e5', 'cx-q-constraint-20', 'cx-q-constraint-1e12', 'cx-q-match-constraints', 'cx-q-est-python', 'cx-q-est-sum-n'] },
    fold('From constraints to running time: budgets, languages, test cases and the doubling test', oldEstimating),
    fold('Hidden costs in real code', hiddenCosts),
  ],
}

/* ───────────────────────── 6. Best, worst, average ───────────────────────── */

export const cases: Page = {
  id: 'cases',
  title: 'Best, worst and average case',
  summary: 'One algorithm and one n can cost very different amounts. Which case a bound describes, and which to quote.',
  minutes: 8,
  blocks: [
    {
      t: 'md',
      md: 'You look for a friend’s name in an unsorted class list of 60. Sometimes it is the first name. Sometimes it is not there at all. Same list, same method: how long does it take?',
    },
    {
      t: 'why',
      problem: 'You search for a name in a list of 60. It took 1 look yesterday and 60 today. Somebody asks: "How long does your search take?" There seem to be many answers.',
      first: 'Report the time you happened to see.',
      hurts: 'One lucky run promises too much. The user with the unlucky input waits, and complains.',
      idea: 'Name the case. The **worst case** is a promise for every input, so it is what we quote. The average is useful too, if you say what you assume about the inputs.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Best case', md: 'The luckiest input of that size.' },
        { term: 'Worst case', md: 'The unluckiest input of that size. No input can cost more.' },
        { term: 'Average case', md: 'The mean over all inputs, when you know how likely each one is.' },
        { term: 'Comparison', md: 'One look at a value: "is this the one?"' },
      ],
    },
    { t: 'viz', algo: 'cx-bus-wait', caption: 'One bus, three honest answers.' },
    {
      t: 'think',
      items: [
        { ask: 'The same method took 1 look, then 60. Which one is its cost?', md: 'Both really happened. The input decided. So I must say **which input** I speak of.' },
        { ask: 'What is the luckiest input?', md: 'The name is first. That is the best case, and it promises nothing to anybody.' },
        { ask: 'What is the unluckiest?', md: 'The name is last or missing: n looks. Nobody will ever wait longer than that. This is a promise I can keep.' },
        { ask: 'And in between?', md: 'If each place is equally likely, add all costs and divide: about n/2. But this holds only if the "equally likely" is true.' },
        { ask: 'So what do I say?', md: 'The **worst case**, unless I name another. If I quote an average, I say what I assumed.' },
      ],
    },
    {
      t: 'viz',
      algo: 'cx-three-cases',
      caption: 'The same search runs three times: on the first value, on a middle value, and on a value that is missing.',
      ask: [{ at: 'start', nth: 3, q: 'cx-q-ask-worst' }],
    },
    {
      t: 'md',
      md: 'The **best case** is the luckiest input of size n, the **worst case** the unluckiest. The **average case** assumes how inputs are spread out: if the target is equally likely to be anywhere, linear search makes about $n/2$ comparisons. When nobody says which, **a bound means the worst case**.',
    },
    {
      t: 'complexity',
      title: 'Famous gaps between the cases',
      rows: [
        { op: 'Linear search', time: 'best 1 · worst n' },
        { op: 'Insertion sort', time: 'best O(n) · worst O(n²)', note: 'best when already sorted' },
        { op: 'Quick sort', time: 'average O(n log n) · worst O(n²)', note: 'a random pivot makes the worst case unlikely' },
        { op: 'Hash table lookup', time: 'average O(1) · worst O(n)', note: 'when every key collides' },
      ],
    },
    {
      t: 'idea',
      md: '**Quote the worst case unless told otherwise**: it is a promise for every input.',
      points: ['The best case is rarely useful', 'An average needs an assumption about the inputs', 'Expected time is averaged over the algorithm’s own random choices'],
    },
    {
      t: 'steps',
      title: 'By hand: find a name in Asha, Bilal, Chitra, Dev',
      items: [
        { title: 'Look for Asha', md: 'Found at once: 1 comparison. The best case.' },
        { title: 'Look for Dev', md: 'Asha, Bilal, Chitra, Dev: 4 comparisons.' },
        { title: 'Look for Esha', md: 'Also 4, and the answer is "not here". You must see everyone to be sure. The worst case.' },
        { title: 'The average', md: 'If each of the four is equally likely: (1 + 2 + 3 + 4) / 4 = 2.5 comparisons, about n/2.' },
      ],
    },
    {
      t: 'code',
      title: 'Linear search, counting its comparisons',
      code: {
        cpp: `int search(const vector<int>& a, int x, int& comparisons) {
    for (int i = 0; i < (int)a.size(); i++) {
        comparisons++;
        if (a[i] == x) return i;      // best case: i = 0
    }
    return -1;                        // worst case: n comparisons
}`,
        java: `static int comparisons = 0;
static int search(int[] a, int x) {
    for (int i = 0; i < a.length; i++) {
        comparisons++;
        if (a[i] == x) return i;      // best case: i = 0
    }
    return -1;                        // worst case: n comparisons
}`,
        python: `def search(a, x):
    comparisons = 0
    for i, v in enumerate(a):
        comparisons += 1
        if v == x:
            return i, comparisons     # best case: 1
    return -1, comparisons            # worst case: n`,
        js: `function search(a, x) {
  let comparisons = 0;
  for (let i = 0; i < a.length; i++) {
    comparisons++;
    if (a[i] === x) return [i, comparisons];   // best case: 1
  }
  return [-1, comparisons];                    // worst case: n
}`,
        c: `int search(const int *a, int n, int x, int *comparisons) {
    for (int i = 0; i < n; i++) {
        (*comparisons)++;
        if (a[i] == x) return i;      /* best case: i = 0 */
    }
    return -1;                        /* worst case: n comparisons */
}`,
      },
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Three cases',
          ask: 'A method checks a list from the left until it sees a negative number. Name the best and worst input of length n.',
          work: ['Best: the first number is negative, 1 look.', 'Worst: there is none, n looks.'],
          answer: '1 and n',
        },
        {
          title: 'The average',
          ask: 'Five lockers, the key fits exactly one, each equally likely. How many tries on average?',
          work: ['1, 2, 3, 4 or 5 tries.', '(1 + 2 + 3 + 4 + 5) / 5.'],
          answer: '3',
        },
        {
          title: 'Same in all cases',
          ask: 'Which costs the same in best and worst case: finding a name, or adding up all marks?',
          work: ['The sum needs every mark, always.', 'The search can stop early.'],
          answer: 'adding up: always n steps',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Travel time', md: '"20 minutes at night, 90 in the rush." For a flight you plan with the 90.' },
        { place: 'Car brakes and machines', md: 'Control software must answer in time **every** time. Only the worst case counts.' },
        { place: 'Hash tables', md: 'Quick on average, slow if all keys land together. Both facts belong in the answer.' },
      ],
    },
    { t: 'check', title: 'Check yourself', ids: ['cx-q-case-default', 'cx-q-linear-avg', 'cx-q-insertion-best', 'cx-q-quick-worst', 'cx-q-match-cases'] },
    fold('The cases in full, and why the worst case is the default', oldCases),
    fold('Expected running time and randomised algorithms', expectedAnalysis),
    fold('Lower bounds: proving no algorithm can be faster', lowerBounds),
  ],
}

/* ───────────────────────── 7. Space ───────────────────────── */

export const space: Page = {
  id: 'space',
  title: 'Space',
  summary: 'Memory is a resource too: the extra memory an algorithm needs at its peak, call stack included.',
  minutes: 7,
  blocks: [
    {
      t: 'md',
      md: 'This function creates no array, yet for a million numbers it crashes with a “stack overflow”. Where did the memory go?',
    },
    {
      t: 'why',
      problem: 'A phone has 4 GB of memory and thirty open apps. Your function is fast, and the phone kills it. Time was not the problem.',
      first: 'Count the arrays you created and call that the memory.',
      hurts: 'A function that calls itself creates no array at all. Yet every unfinished call waits somewhere with its variables, and a million waiting calls need a lot of room.',
      idea: 'Count the **extra** memory at its highest point: arrays, maps, and one frame for each call that is still waiting.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Auxiliary space', md: 'Memory beyond the input itself.' },
        { term: 'Call stack', md: 'The pile where the computer keeps the functions that have started and not finished.' },
        { term: 'Stack frame', md: 'One item of that pile: the variables of one call.' },
        { term: 'Peak', md: 'The moment when the most memory is in use. That moment decides.' },
      ],
    },
    { t: 'viz', algo: 'cx-paper', caption: 'The answer is the same. Count the slips on the table.' },
    {
      t: 'think',
      items: [
        { ask: 'What does my method have to remember while it runs?', md: 'Look at one moment in the middle. For a sum it is only the sum so far. The old prices are never needed again.' },
        { ask: 'Which moment do I count?', md: 'The **fullest** one. Memory that is given back can be used again, so it does not add up as time does.' },
        { ask: 'I created no array. Is it free then?', md: 'Not if the function calls itself. Every call that waits keeps its own variables. Count how many wait at the same time.' },
        { ask: 'And the input itself?', md: 'It was there before me, so normally I count only what I add: the **extra space**. A few boxes: O(1). A copy or n waiting calls: O(n).' },
      ],
    },
    {
      t: 'viz',
      algo: 'cx-rec-space',
      initial: { arr: '3 1 4 1 5 9 2 6' },
      caption: 'Every call that is still waiting keeps a frame on the stack. Watch how tall the stack gets.',
      ask: [{ at: 'call', nth: 2, q: 'cx-q-ask-frames' }],
    },
    {
      t: 'md',
      md: '**Space complexity** counts the extra memory an algorithm uses at its peak, as a function of n: new arrays, maps, strings, and **one stack frame for every call that has not returned yet**. The input itself is usually not counted. The recursive sum uses $O(n)$ space; the same sum with a loop uses $O(1)$.',
    },
    {
      t: 'complexity',
      title: 'Typical space costs',
      rows: [
        { op: 'A few variables', time: '', space: 'O(1)' },
        { op: 'A copy of the input, a prefix-sum array, a hash map of n keys', time: '', space: 'O(n)' },
        { op: 'An n × n table', time: '', space: 'O(n²)' },
        { op: 'Recursion of depth d', time: '', space: 'O(d)', note: 'binary search: O(log n); a chain of n calls: O(n)' },
      ],
    },
    {
      t: 'idea',
      md: '**Space is the extra memory at its peak, and the call stack counts.**',
      points: ['Recursion depth d costs O(d) memory', 'Deep recursion (about 10⁵ calls or more) can overflow the stack: use a loop', 'Memory is freed when a call returns, so the peak matters, not the total'],
    },
    {
      t: 'steps',
      title: 'By hand: the sum of 5, 8, 2 in two ways',
      items: [
        { title: 'With a loop', md: 'One box `s`: 0, 5, 13, 15. Whatever the length, it is one box. O(1) extra.' },
        { title: 'With recursion, going down', md: 'sum(5, 8, 2) waits for sum(8, 2), which waits for sum(2), which waits for the empty sum. Four frames are open.' },
        { title: 'Coming back up', md: '0, then 2, then 10, then 15. Each frame closes as its answer comes.' },
        { title: 'Compare', md: 'Same answer, same number of additions. But n values need n + 1 open frames: O(n) extra.' },
      ],
    },
    {
      t: 'code',
      title: 'The same sum: O(n) space and O(1) space',
      code: {
        cpp: `long long sumRec(const vector<int>& a, int i) {   // O(n) stack frames
    if (i == (int)a.size()) return 0;
    return a[i] + sumRec(a, i + 1);
}
long long sumLoop(const vector<int>& a) {          // O(1) extra space
    long long s = 0;
    for (int x : a) s += x;
    return s;
}`,
        java: `static long sumRec(int[] a, int i) {             // O(n) stack frames
    if (i == a.length) return 0;
    return a[i] + sumRec(a, i + 1);
}
static long sumLoop(int[] a) {                    // O(1) extra space
    long s = 0;
    for (int x : a) s += x;
    return s;
}`,
        python: `def sum_rec(a, i=0):          # O(n) stack frames
    if i == len(a):
        return 0
    return a[i] + sum_rec(a, i + 1)

def sum_loop(a):              # O(1) extra space
    s = 0
    for x in a:
        s += x
    return s`,
        js: `function sumRec(a, i = 0) {                      // O(n) stack frames
  if (i === a.length) return 0;
  return a[i] + sumRec(a, i + 1);
}
function sumLoop(a) {                             // O(1) extra space
  let s = 0;
  for (const x of a) s += x;
  return s;
}`,
        c: `long long sum_rec(const int *a, int n, int i) {   /* O(n) stack frames */
    if (i == n) return 0;
    return a[i] + sum_rec(a, n, i + 1);
}
long long sum_loop(const int *a, int n) {          /* O(1) extra space */
    long long s = 0;
    for (int i = 0; i < n; i++) s += a[i];
    return s;
}`,
      },
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Reverse a list',
          ask: 'Way 1 copies it backwards into a new list. Way 2 swaps first and last, and moves inwards. The extra space?',
          work: ['Way 1: a second list of n.', 'Way 2: one box for the swap, two positions.'],
          answer: 'O(n) and O(1)',
        },
        {
          title: 'Halving by recursion',
          ask: 'A search calls itself on one half until 1 item is left. n = 1,024. How many calls wait at the deepest point?',
          work: ['1,024 → 512 → … → 1: ten halvings.', 'Each open call is one frame.'],
          answer: '11 calls: O(log n)',
        },
        {
          title: 'Tallying letters',
          ask: 'Counting the letters of a book with 26 boxes. Is the space O(n)?',
          work: ['The boxes are 26 for a page and for a book.', 'They do not grow with n.'],
          answer: 'O(1)',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'A stack of plates in the sink', md: 'It is the tallest pile that must fit, not the number of plates washed all day.' },
        { place: 'Small devices', md: 'A smart card or a sensor has a few kilobytes. A method that needs a copy of the data cannot run.' },
        { place: 'Trading space for time', md: 'A browser cache uses memory so that pages need not be fetched again.' },
      ],
    },
    { t: 'check', title: 'Check yourself', ids: ['cx-q-aux', 'cx-q-rec-depth', 'cx-q-space-matrix', 'cx-q-tree-depth', 'cx-q-fill-space'] },
    fold('Space in full: input, auxiliary and stack space', oldSpace),
  ],
}

/* ───────────────────────── 8. Amortised cost ───────────────────────── */

export const amortized: Page = {
  id: 'amortized',
  title: 'Amortised cost',
  summary: 'Usually cheap, sometimes expensive: average the cost over a whole sequence. The honest cost of push_back.',
  minutes: 8,
  blocks: [
    {
      t: 'md',
      md: 'A growing array (C++ `vector`, Java `ArrayList`, a Python list) sometimes copies everything it holds into a bigger block. Yet everyone says adding to the end is O(1). Both are true. Watch why.',
    },
    {
      t: 'why',
      problem: 'An array has a fixed size. Your app must store messages, and nobody knows how many will come.',
      first: 'When it is full, make a new array with room for one more and copy everything over.',
      hurts: 'Every single message now causes a full copy. For 1,000 messages that is about 5 lakh copies.',
      idea: 'Move rarely, and to a place **twice as big**. The big moves get rarer and rarer, so spread over all messages each one costs almost nothing.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Capacity', md: 'How many values fit before the array is full.' },
        { term: 'Size', md: 'How many values are in it now.' },
        { term: 'Push', md: 'Add one value at the end.' },
        { term: 'Amortised cost', md: 'The total cost of many operations divided by how many there were.' },
      ],
    },
    { t: 'viz', algo: 'cx-moving', caption: 'Two plans for the same books. Compare how many were carried.' },
    {
      t: 'think',
      items: [
        { ask: 'One push can cost n. Why do people say O(1)?', md: 'Because of how **rarely** that happens. One price tag does not tell what a whole month costs.' },
        { ask: 'When does an expensive one come?', md: 'When the size reaches 1, 2, 4, 8, 16. After each move there is as much free room as there are items.' },
        { ask: 'What do all moves cost together?', md: '1 + 2 + 4 + 8 + … up to n. Each term is one more than all before it together, so the whole sum is less than 2n.' },
        { ask: 'Who pays for it?', md: 'Share it: less than 2 copies for each of n pushes, plus 1 for writing. About 3 each. The cost of a long row, divided by its length, is the **amortised cost**.' },
      ],
    },
    {
      t: 'viz',
      algo: 'cx-amortized',
      caption: 'Each push costs 1, plus a copy of every value when the array is full. Watch the cost per push.',
      ask: [{ at: 'full', nth: 9, q: 'cx-q-ask-copies' }],
    },
    {
      t: 'md',
      md: 'Copies happen only when the size reaches 1, 2, 4, 8, …, so after n pushes the copying adds up to $1 + 2 + 4 + \\dots < 2n$. With the n writes, **the whole sequence costs under 3n**: about 3 per push, even though one push can cost n.',
    },
    {
      t: 'idea',
      md: '**Amortised cost is the total cost of a sequence divided by its length.** Doubling the capacity makes push O(1) amortised.',
      points: ['It is a worst-case promise about any sequence, not a guess about inputs', 'Growing by a fixed +k instead gives O(n²) for n pushes', 'One push can still be slow: not for hard real-time code'],
    },
    {
      t: 'steps',
      title: 'By hand: push 8 values, starting with room for 1',
      items: [
        { title: 'Push 1', md: 'It fits: 1 write.' },
        { title: 'Push 2', md: 'Full. Move to room 2, copy 1 value, write 1.' },
        { title: 'Push 3 and 4', md: 'Full at 3: move to room 4, copy 2, write 1. The fourth simply fits.' },
        { title: 'Push 5 to 8', md: 'Full at 5: move to room 8, copy 4, write 1. The next three simply fit.' },
        { title: 'Add it up', md: '8 writes + (1 + 2 + 4) copies = 15 for 8 pushes. That is less than 2 each, though the fifth push alone cost 5.' },
      ],
    },
    {
      t: 'code',
      title: 'A growing array, doubling when full',
      code: {
        cpp: `struct DynArray {
    int* data = new int[1];
    int size = 0, cap = 1;
    void push(int x) {
        if (size == cap) {                         // full: copy into twice the space
            int* bigger = new int[2 * cap];
            for (int i = 0; i < size; i++) bigger[i] = data[i];
            delete[] data;
            data = bigger;
            cap *= 2;
        }
        data[size++] = x;                          // the usual O(1) case
    }
};`,
        java: `class DynArray {
    int[] data = new int[1];
    int size = 0;
    void push(int x) {
        if (size == data.length) {                 // full: copy into twice the space
            int[] bigger = new int[2 * data.length];
            for (int i = 0; i < size; i++) bigger[i] = data[i];
            data = bigger;
        }
        data[size++] = x;                          // the usual O(1) case
    }
}`,
        python: `class DynArray:
    def __init__(self):
        self.data, self.size = [None], 0
    def push(self, x):
        if self.size == len(self.data):            # full: copy into twice the space
            bigger = [None] * (2 * len(self.data))
            for i in range(self.size):
                bigger[i] = self.data[i]
            self.data = bigger
        self.data[self.size] = x                   # the usual O(1) case
        self.size += 1`,
        js: `class DynArray {
  constructor() { this.data = new Array(1); this.size = 0; }
  push(x) {
    if (this.size === this.data.length) {          // full: copy into twice the space
      const bigger = new Array(2 * this.data.length);
      for (let i = 0; i < this.size; i++) bigger[i] = this.data[i];
      this.data = bigger;
    }
    this.data[this.size++] = x;                    // the usual O(1) case
  }
}`,
        c: `typedef struct { int *data; int size, cap; } DynArray;   /* start: data = malloc(sizeof(int)), cap = 1 */

void push(DynArray *v, int x) {
    if (v->size == v->cap) {                       /* full: copy into twice the space */
        v->cap *= 2;
        v->data = realloc(v->data, v->cap * sizeof(int));
    }
    v->data[v->size++] = x;                        /* the usual O(1) case */
}`,
      },
    },
    {
      t: 'examples',
      items: [
        {
          title: 'A bus pass',
          ask: 'A pass costs ₹600, and you ride 120 times. What does a ride cost, and what did the first day cost?',
          work: ['600 / 120 = 5.', 'On the first day you paid everything.'],
          answer: '₹5 a ride amortised, ₹600 on day one',
        },
        {
          title: 'Room for ten more',
          ask: 'A shelf grows by 10 places each time. How much is carried for 1,000 books?',
          work: ['Moves with 10, 20, 30, …, 990 books.', '10 · (1 + 2 + … + 99) = 10 · 4,950.'],
          answer: '49,500: still like n², only with a smaller factor',
        },
        {
          title: 'A counter',
          ask: 'Counting from 0 to 8 in binary, how many digits flip in all?',
          work: ['The last digit flips 8 times, the next 4, then 2, then 1.', '8 + 4 + 2 + 1.'],
          answer: '15, less than 2 per step',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Moving house', md: `You don't move for every new chair. You take a bigger flat once and live there for years.` },
        { place: 'Lists in every language', md: `\`vector\`, \`ArrayList\` and Python's \`list\` all grow by a factor.` },
        { place: 'A yearly bus pass', md: 'One large payment, spread over hundreds of rides, is a few rupees a ride.' },
      ],
    },
    { t: 'check', title: 'Check yourself', ids: ['cx-q-amort-def', 'cx-q-amort-total', 'cx-q-amort-plus-c', 'cx-q-amort-vs-avg', 'cx-q-am-multipop'] },
    fold('Amortised analysis in full', oldAmortized),
    fold('Three proofs: aggregate, accounting and potential', amortizedMethods),
  ],
}

/* ───────────────────────── 9. Recurrences ───────────────────────── */

export const recurrences: Page = {
  id: 'recurrences',
  title: 'Recurrences and the Master theorem',
  summary: 'A recursive algorithm’s cost is written in terms of itself. Draw the recursion tree and add up its levels.',
  minutes: 10,
  blocks: [
    {
      t: 'md',
      md: 'You must sort 1,000 exam papers. You give half to each of two friends and merge their piles. Each friend does the same with two more friends, and so on, until everyone holds one paper. **How much work is that in total, over all these people?**',
    },
    {
      t: 'why',
      problem: 'Some methods solve a problem by calling themselves on smaller pieces. There is no loop to count, so the rules from the last lessons do not help.',
      first: 'Follow the calls one after another and add their steps.',
      hurts: 'For 1,000 papers there are about 2,000 calls, each waiting for others. You lose track after ten.',
      idea: 'Write the cost in terms of itself: "two halves, plus the merging". Then draw the calls as a tree and add the work **level by level**. Each level is easy.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Recurrence', md: 'A formula that gives the cost for n through the cost for smaller sizes.' },
        { term: 'T(n)', md: 'The time for an input of size n.' },
        { term: 'Recursion tree', md: 'One box for each call, with its smaller calls below it.' },
        { term: 'Base case', md: 'The size that is solved directly, such as one single paper.' },
        { term: 'a, b and k', md: 'a smaller calls, each n/b in size, and nᵏ work to split and join.' },
      ],
    },
    { t: 'viz', algo: 'cx-labels', caption: 'Here the last round costs the most. In merging, each round costs the same.' },
    {
      t: 'think',
      items: [
        { ask: 'There is no loop. What can I count?', md: 'The calls. Each one does some work of its own and hands the rest on. So write exactly that: T(n) = 2 · T(n/2) + n.' },
        { ask: 'T stands on both sides. How do I get rid of it?', md: 'Open it once: two halves, each with n/2 of its own work. Again: four quarters with n/4. **Draw it** and the pattern shows.' },
        { ask: 'How do I add up a whole tree?', md: 'Row by row. Merging papers: row 1 costs n, row 2 costs 2 · n/2 = n, row 3 again n.' },
        { ask: 'How many rows are there?', md: 'As often as n can be halved: log₂ n. All rows are equal, so n · log₂ n.' },
        { ask: 'Is it always like that?', md: 'No. If rows shrink, the top decides. If they grow, the bottom decides. The **Master theorem** only asks which of these three it is.' },
      ],
    },
    {
      t: 'viz',
      algo: 'cx-merge-levels',
      caption: 'Splitting goes down; merging comes back up. Look at how much merging each level does.',
      ask: [{ at: 'base', q: 'cx-q-ask-merge-work' }],
    },
    {
      t: 'md',
      md: 'Draw the **recursion tree**: one box per call, holding the work that call does itself. Then add the work level by level. For merge sort every level adds up to n and there are $\\log_2 n$ levels, so $T(n) = \\Theta(n \\log n)$.',
    },
    { t: 'viz', algo: 'cx-rec-tree', caption: 'The same method for any T(n) = a·T(n/b) + nᵏ: the work per level grows, stays level, or shrinks.' },
    {
      t: 'md',
      md: 'The **Master theorem** reads the answer off $T(n) = a\\,T(n/b) + n^k$. Compare $a$ (how many calls) with $b^k$ (how much smaller the work gets): if $a < b^k$ the top level wins, $\\Theta(n^k)$; if $a = b^k$ every level ties, $\\Theta(n^k \\log n)$; if $a > b^k$ the leaves win, $\\Theta(n^{\\log_b a})$.',
    },
    {
      t: 'complexity',
      title: 'Recurrences to know by heart',
      rows: [
        { op: 'T(n) = T(n/2) + 1', time: 'O(log n)', note: 'binary search' },
        { op: 'T(n) = T(n − 1) + 1', time: 'O(n)', note: 'recursion over a list' },
        { op: 'T(n) = 2T(n/2) + n', time: 'O(n log n)', note: 'merge sort' },
        { op: 'T(n) = T(n − 1) + n', time: 'O(n²)', note: 'selection sort, bad quick sort' },
        { op: 'T(n) = 2T(n/2) + 1', time: 'O(n)', note: 'visiting every node of a tree' },
        { op: 'T(n) = 2T(n − 1) + 1', time: 'O(2ⁿ)', note: 'naive Fibonacci, Tower of Hanoi' },
      ],
    },
    {
      t: 'idea',
      md: '**Draw the recursion tree and add the work level by level.**',
      points: ['Levels × work per level when every level costs the same', 'Halving the input gives log n levels; subtracting 1 gives n levels', 'The Master theorem is a shortcut for T(n) = a·T(n/b) + nᵏ'],
    },
    {
      t: 'steps',
      title: 'By hand: merging 8 papers',
      items: [
        { title: 'The formula', md: 'T(8) = two times T(4), plus 8 steps to merge.' },
        { title: 'Top level', md: 'One merge of 8 papers: 8 steps.' },
        { title: 'Next level', md: 'Two merges of 4: 8 steps again.' },
        { title: 'The level below', md: 'Four merges of 2: 8 steps once more. Below that are single papers, which need no merging.' },
        { title: 'Add it up', md: '3 levels × 8 = 24. And 3 is log₂ 8, so for n papers the total is **n · log₂ n**. For 1,000 papers: about 10,000 steps.' },
      ],
    },
    {
      t: 'code',
      title: 'Binary search, written recursively: T(n) = T(n/2) + 1',
      code: {
        cpp: `int find(const vector<int>& a, int lo, int hi, int x) {   // searches a[lo..hi)
    if (lo >= hi) return -1;                     // empty range: O(1)
    int mid = lo + (hi - lo) / 2;
    if (a[mid] == x) return mid;
    if (a[mid] < x) return find(a, mid + 1, hi, x);   // one call on half the range
    return find(a, lo, mid, x);
}`,
        java: `static int find(int[] a, int lo, int hi, int x) {   // searches a[lo..hi)
    if (lo >= hi) return -1;                     // empty range: O(1)
    int mid = lo + (hi - lo) / 2;
    if (a[mid] == x) return mid;
    if (a[mid] < x) return find(a, mid + 1, hi, x);   // one call on half the range
    return find(a, lo, mid, x);
}`,
        python: `def find(a, lo, hi, x):          # searches a[lo:hi]
    if lo >= hi:
        return -1                    # empty range: O(1)
    mid = (lo + hi) // 2
    if a[mid] == x:
        return mid
    if a[mid] < x:
        return find(a, mid + 1, hi, x)   # one call on half the range
    return find(a, lo, mid, x)`,
        js: `function find(a, lo, hi, x) {                   // searches a[lo..hi)
  if (lo >= hi) return -1;                       // empty range: O(1)
  const mid = (lo + hi) >> 1;
  if (a[mid] === x) return mid;
  if (a[mid] < x) return find(a, mid + 1, hi, x);   // one call on half the range
  return find(a, lo, mid, x);
}`,
        c: `int find(const int *a, int lo, int hi, int x) {  /* searches a[lo..hi) */
    if (lo >= hi) return -1;                     /* empty range: O(1) */
    int mid = lo + (hi - lo) / 2;
    if (a[mid] == x) return mid;
    if (a[mid] < x) return find(a, mid + 1, hi, x);   /* one call on half the range */
    return find(a, lo, mid, x);
}`,
      },
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Halving, one side only',
          ask: 'T(n) = T(n/2) + 1. What is T(1,024), if T(1) = 1?',
          work: ['One call for each halving, each with 1 step.', '1,024 can be halved 10 times.'],
          answer: '11: O(log n)',
        },
        {
          title: 'Top heavy',
          ask: 'T(n) = 2 · T(n/2) + n². Which row decides?',
          work: ['Row 1: n². Row 2: 2 · (n/2)² = n²/2. Row 3: n²/4.', 'The rows halve, so the sum stays under 2n².'],
          answer: 'the top: O(n²)',
        },
        {
          title: 'Three calls',
          ask: 'T(n) = 3 · T(n/2) + n. Do the rows grow or shrink?',
          work: ['Row 2: 3 · n/2 = 1.5 n. Row 3: 2.25 n.', 'They grow, so the bottom decides.'],
          answer: 'they grow: O(n^1.58), as log₂ 3 ≈ 1.58',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'A telephone chain', md: 'Each person calls two others. The news reaches 1,000 people in about ten rounds.' },
        { place: 'Merge sort', md: 'Two halves plus a merge: n log n. Many library sorts are built on it.' },
        { place: 'Big data jobs', md: 'Data is split over many machines and the partial answers are merged, level by level.' },
      ],
    },
    { t: 'check', title: 'Check yourself', ids: ['cx-q-rec-binary', 'cx-q-rec-linear', 'cx-q-rec-merge-levels', 'cx-q-master-case', 'cx-q-rec-2n', 'cx-q-match-recurrence'] },
    fold('Recurrences and the recursion tree in full', oldRecurrences),
    fold('Solving recurrences: substitution, trees and the Master theorem, proved', recurrenceMethods),
    fold('Analysing recursive algorithms: binary search, Karatsuba, quick sort', recursiveAlgorithms),
  ],
}

/* ───────────────────────── Cheatsheet ───────────────────────── */

export const cheatsheet: Page = {
  id: 'cheatsheet',
  title: 'Cheatsheet',
  summary: 'The whole chapter on one page: notation, loop shapes, constraints, cases and recurrences.',
  minutes: 5,
  blocks: [
    { t: 'md', md: 'Everything from this chapter on one page. If a line looks unfamiliar, open its lesson again.' },
    {
      t: 'complexity',
      title: 'Notation',
      rows: [
        { op: 'f = O(g)', time: 'f ≤ c·g for n ≥ n₀', note: 'ceiling' },
        { op: 'f = Ω(g)', time: 'f ≥ c·g for n ≥ n₀', note: 'floor' },
        { op: 'f = Θ(g)', time: 'both', note: 'exact growth' },
        { op: 'Simplify', time: 'biggest term, no constant', note: 'log bases do not matter; exponent bases do' },
      ],
    },
    {
      t: 'complexity',
      title: 'Read the cost off the code',
      rows: [
        { op: 'one loop to n', time: 'O(n)' },
        { op: 'loop, then another loop', time: 'O(n + m)' },
        { op: 'loop inside a loop', time: 'O(n · m)' },
        { op: 'j from i + 1', time: 'O(n²)' },
        { op: 'n /= 2 or i *= 2', time: 'O(log n)' },
        { op: 'j += i for every i', time: 'O(n log n)' },
        { op: 'i * i ≤ n', time: 'O(√n)' },
        { op: 'all subsets / all orderings', time: 'O(2ⁿ) / O(n!)' },
      ],
    },
    {
      t: 'complexity',
      title: 'Constraint → target (about 10⁸ steps a second)',
      rows: [
        { op: 'n ≤ 10 / 20', time: 'O(n!) / O(2ⁿ)' },
        { op: 'n ≤ 500 / 5,000', time: 'O(n³) / O(n²)' },
        { op: 'n ≤ 10⁶', time: 'O(n log n)' },
        { op: 'n ≤ 10⁸', time: 'O(n)' },
        { op: 'n ≤ 10¹⁸', time: 'O(log n) or O(1)' },
      ],
    },
    {
      t: 'complexity',
      title: 'Recurrences',
      rows: [
        { op: 'T(n/2) + 1', time: 'O(log n)' },
        { op: 'T(n − 1) + 1', time: 'O(n)' },
        { op: '2T(n/2) + n', time: 'O(n log n)' },
        { op: 'T(n − 1) + n', time: 'O(n²)' },
        { op: '2T(n − 1) + 1', time: 'O(2ⁿ)' },
        { op: 'a·T(n/b) + nᵏ', time: 'compare a with bᵏ', note: '<: nᵏ · =: nᵏ log n · >: n^(log_b a)' },
      ],
    },
    {
      t: 'steps',
      title: 'If the question says…',
      items: [
        { title: '“What is the complexity?”', md: 'Give time and space, name n, point at the line that dominates.' },
        { title: '“Is this fast enough?”', md: 'Put the largest n into your bound and compare with 10⁸.' },
        { title: '“It is usually fast”', md: 'Ask: average, expected or amortised? Then quote the worst case too.' },
        { title: 'A recursive function', md: 'Write T(n) from the code, draw the tree, add the levels.' },
        { title: 'Hidden costs', md: '`pop(0)`, `in list`, string `+` in a loop, slices and copies are O(n).' },
      ],
    },
    { t: 'check', title: 'Mixed review', ids: ['cx-q-review-1', 'cx-q-review-2', 'cx-q-review-3', 'cx-q-review-4', 'cx-q-review-5', 'cx-q-review-6'] },
  ],
}

/* ───────────────────────── Chapter test ───────────────────────── */

export const chapterTest: Page = {
  id: 'chapter-test',
  title: 'Chapter test',
  summary: 'Twenty mixed questions from the whole chapter. Aim for 16 or more before moving on.',
  minutes: 20,
  blocks: [
    { t: 'md', md: 'Twenty questions from every lesson of this chapter, mixed. Work each one out on paper first. If you score under 16, reopen the lessons where you slipped.' },
    {
      t: 'check',
      title: 'Chapter test',
      ids: [
        'cx-q-count-ops',
        'cx-q-ram-not-o1',
        'cx-q-ladder',
        'cx-q-constraint-2e5',
        'cx-q-loose',
        'cx-q-log-base',
        'cx-q-lim-poly-exp',
        'cx-q-fill-triangle',
        'cx-q-loop-order',
        'cx-q-while-div3',
        'cx-q-frag-sqrt',
        'cx-q-est-budget',
        'cx-q-string-concat',
        'cx-q-case-vs-bound',
        'cx-q-lb-max',
        'cx-q-space-prefix',
        'cx-q-amort-copies',
        'cx-q-fib-calls',
        'cx-q-master-karatsuba',
        'cx-q-rm-match',
      ],
    },
  ],
}
