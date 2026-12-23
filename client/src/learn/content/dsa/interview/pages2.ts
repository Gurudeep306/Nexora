import type { Page } from '../../../types'

/* Interview playbook, lessons 4–6: testing, talking about cost, mixed sets. */

export const testing: Page = {
  id: 'testing',
  title: 'Testing and edge cases',
  summary: 'Find the bug before the judge does: an edge-case checklist and a stress test that compares against brute force.',
  minutes: 13,
  blocks: [
    {
      t: 'md',
      md: `Your code passes the example. The hidden tests are less kind: an array of one element, all negative values, the largest number allowed. Most wrong answers in interviews fail on one of a handful of edges.`,
    },
    {
      t: 'viz',
      algo: 'int-stress-test',
      caption: 'A slow, surely-right brute force checks a fast solution on tiny random tests until they disagree.',
      ask: [{ at: 'gen', nth: 6, q: 'int-q-predict-fail' }],
    },
    {
      t: 'idea',
      md: '**Test the edges before the judge does.** Then let a brute force hunt for the bugs you did not imagine.',
      points: ['Smallest inputs: empty, one element, two', 'Same or extreme values: all equal, all negative, the maximum', 'Shapes: sorted, reversed, one long run'],
    },
    {
      t: 'md',
      md: `| Edge | What breaks |
|---|---|
| one element | loops that assume a neighbour |
| all negative | a best that starts at 0 |
| all equal | strict vs non-strict comparisons |
| largest values | 32-bit overflow in sums and products |
| first or last index | off-by-one in loops and binary search |
| no answer exists | forgetting to print −1 |`,
    },
    {
      t: 'code',
      title: 'A stress test: brute force against the fast solution',
      code: {
        cpp: `// brute(a) and fast(a) are your two solutions
mt19937 rng(12345);
for (int test = 1; test <= 100000; test++) {
    int n = 1 + rng() % 6;
    vector<long long> a(n);
    for (auto& x : a) x = (long long)(rng() % 11) - 5;   // tiny values find bugs fast
    if (brute(a) != fast(a)) {
        printf("test %d fails:", test);
        for (auto x : a) printf(" %lld", x);
        puts("");
        return 0;
    }
}
puts("all agree");`,
        java: `// brute(a) and fast(a) are your two solutions
Random rng = new Random(12345);
for (int test = 1; test <= 100000; test++) {
    long[] a = new long[1 + rng.nextInt(6)];
    for (int i = 0; i < a.length; i++) a[i] = rng.nextInt(11) - 5;
    if (brute(a) != fast(a)) {
        System.out.println("test " + test + " fails: " + Arrays.toString(a));
        return;
    }
}
System.out.println("all agree");`,
        python: `# brute(a) and fast(a) are your two solutions
import random
random.seed(12345)
for test in range(1, 100001):
    a = [random.randint(-5, 5) for _ in range(random.randint(1, 6))]
    if brute(a) != fast(a):
        print("test", test, "fails:", a)
        break
else:
    print("all agree")`,
        js: `// brute(a) and fast(a) are your two solutions
let seed = 12345;
const rnd = (m) => (seed = (seed * 48271) % 2147483647) % m;
let ok = true;
for (let test = 1; test <= 100000 && ok; test++) {
  const a = Array.from({ length: 1 + rnd(6) }, () => rnd(11) - 5);
  if (brute(a) !== fast(a)) { console.log('test', test, 'fails:', a); ok = false; }
}
if (ok) console.log('all agree');`,
        c: `/* brute(a, n) and fast(a, n) are your two solutions */
srand(12345);
for (int test = 1; test <= 100000; test++) {
    int n = 1 + rand() % 6;
    long long a[6];
    for (int i = 0; i < n; i++) a[i] = rand() % 11 - 5;
    if (brute(a, n) != fast(a, n)) {
        printf("test %d fails:", test);
        for (int i = 0; i < n; i++) printf(" %lld", a[i]);
        puts("");
        return 0;
    }
}
puts("all agree");`,
      },
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Test by hand in the interview',
      md: 'With no compiler, trace one normal example and one edge case through your code line by line, saying the variable values. Interviewers watch for this.',
    },
    { t: 'check', ids: ['int-q-overflow', 'int-q-edge-first', 'int-q-stress-small', 'int-q-equal-values'] },
    {
      t: 'deeper',
      title: 'Overflow, off-by-one, and why tiny tests are enough',
      blocks: [
        {
          t: 'md',
          md: `**Overflow.** A 32-bit \`int\` holds up to $2^{31} - 1 \\approx 2.1 \\times 10^9$. Adding $2 \\times 10^5$ values of $10^9$ gives $2 \\times 10^{14}$: use 64-bit (\`long long\`, \`long\`). In \`mid = (lo + hi) / 2\`, the sum can overflow; \`lo + (hi - lo) / 2\` cannot. Python's integers never overflow, JavaScript's numbers are exact only up to $2^{53}$.

**Off-by-one.** Decide whether a range is $[lo, hi]$ or $[lo, hi)$ and keep it everywhere. Check the loop on $n = 1$: does it run at all?

**Why tiny tests.** A bug usually needs one special shape (a negative, a tie, a single element), not a big input. Arrays of length up to 6 with values in $-5..5$ cover those shapes thousands of times a second, and a failing case that small is easy to trace by hand.`,
        },
        {
          t: 'md',
          md: `**The fix, animated.** Start both the running sum and the best at the first value, so an all-negative array answers with its largest value instead of 0.`,
        },
        { t: 'viz', algo: 'int-kadane', caption: 'Kadane with the right start: extend the run, or start again when the run so far is negative.' },
      ],
    },
  ],
}

export const complexityTalk: Page = {
  id: 'complexity-talk',
  title: 'Talking about cost',
  summary: 'Read the target complexity from the constraints, and state time and space with the reason.',
  minutes: 11,
  blocks: [
    {
      t: 'md',
      md: `"What is the time complexity?" comes up in nearly every round. Better still, read the answer you need from the constraints before writing a line. n tells you how fast your solution must be.`,
    },
    {
      t: 'viz',
      algo: 'int-budget',
      caption: 'Each class against about 10⁸ simple steps per second. Change n and watch the verdicts move.',
      ask: [{ at: 'try', nth: 6, q: 'int-q-n-squared-fits' }],
    },
    {
      t: 'idea',
      md: '**n names the target: about 10⁸ simple steps fit in a second.**',
      points: ['n ≤ 20 → 2ⁿ is fine; n ≤ 5000 → n² is fine', 'n ≤ 10⁶ → n log n; bigger → n or log n', 'Say time and space, each with its reason'],
    },
    {
      t: 'md',
      md: `| n up to | Aim for | Typical idea |
|---|---|---|
| 10 | n! | try every order |
| 20 | 2ⁿ | every subset, bitmask DP |
| 500 | n³ | three nested loops, interval DP |
| 5,000 | n² | all pairs, 2D DP |
| 10⁶ | n log n | sort, heap, binary search |
| 10⁸ and more | n or log n | one pass, math, binary search |`,
    },
    {
      t: 'md',
      md: `**How to say it.** Name the variable, the time, the space, and why: "O(n) time, because each index enters and leaves the window once; O(k) space for the map, k = distinct letters." If you sort first, the log factor comes from the sort: "O(n log n) for sorting, then O(n)."`,
    },
    {
      t: 'code',
      title: 'Trading memory for time: prefix sums answer any range in O(1)',
      code: {
        cpp: `vector<long long> P(n + 1, 0);
for (int i = 0; i < n; i++) P[i + 1] = P[i] + a[i];   // O(n) once
auto rangeSum = [&](int l, int r) { return P[r + 1] - P[l]; };   // O(1) each`,
        java: `long[] P = new long[n + 1];
for (int i = 0; i < n; i++) P[i + 1] = P[i] + a[i];   // O(n) once
// sum of a[l..r] in O(1):
long rangeSum = P[r + 1] - P[l];`,
        python: `P = [0] * (n + 1)
for i in range(n):
    P[i + 1] = P[i] + a[i]          # O(n) once
range_sum = lambda l, r: P[r + 1] - P[l]   # O(1) each`,
        js: `const P = new Array(n + 1).fill(0);
for (let i = 0; i < n; i++) P[i + 1] = P[i] + a[i];   // O(n) once
const rangeSum = (l, r) => P[r + 1] - P[l];            // O(1) each`,
        c: `long long *P = calloc(n + 1, sizeof *P);
for (int i = 0; i < n; i++) P[i + 1] = P[i] + a[i];   /* O(n) once */
/* sum of a[l..r] in O(1): */
long long range_sum = P[r + 1] - P[l];`,
      },
    },
    { t: 'check', ids: ['int-q-constraint-20', 'int-q-say-window', 'int-q-sort-log', 'int-q-space-recursion'] },
    {
      t: 'deeper',
      title: 'Amortised cost, hidden logs and hash map worst cases',
      blocks: [
        {
          t: 'md',
          md: `**Amortised.** A loop inside a loop is not always $O(n^2)$. In a sliding window or a monotonic stack, count how often each element is *touched* overall: each enters once and leaves once, so the total is $O(n)$ whatever one step does.

**Hidden logs.** Sorting is $O(n \\log n)$; each heap, ordered-map or ordered-set operation is $O(\\log n)$; a binary search inside a loop of $n$ is $O(n \\log n)$.

**Hash maps.** Average $O(1)$ per operation, but $O(n)$ in the worst case if many keys collide. Say "expected O(n)". In contests, crafted tests can attack a known hash function, which is why C++ coders sometimes add a random seed.

**Space.** Count the extra memory you allocate, plus the recursion depth: a recursive DFS on a path of $10^5$ nodes uses $10^5$ stack frames, which can overflow the default stack in C++ or Python.`,
        },
      ],
    },
  ],
}

export const mixedSets: Page = {
  id: 'mixed-sets',
  title: 'Mixed sets: choose the pattern yourself',
  summary: 'Problems from every chapter, mixed on purpose, so you practise the hardest part: choosing the idea.',
  minutes: 15,
  blocks: [
    {
      t: 'md',
      md: `Inside a chapter you know the pattern before you read the problem. In an interview you don't. The problems on this page are mixed on purpose, so the first job is always the same: name the pattern, then check its assumption.`,
    },
    {
      t: 'viz',
      algo: 'int-window-vs-prefix',
      caption: 'Subarrays that sum to k. The window looks right, but negative values break it. Prefix sums do not care.',
      ask: [{ at: 'p-look', nth: 6, q: 'int-q-prefix-count' }],
    },
    {
      t: 'idea',
      md: "**Check the pattern's assumption before trusting it.**",
      points: ['A window needs sums that only grow as it widens', 'Greedy needs a reason the local choice is safe', 'Plain BFS needs every step to cost the same'],
    },
    {
      t: 'viz',
      algo: 'int-rotten-bfs',
      caption: 'Rotting fruit: put every starting cell in the queue at once, then let the rot spread one ring per minute.',
    },
    {
      t: 'md',
      md: `**How to work a mixed set**

1. Read the problem and give yourself two minutes to name the pattern.
2. Say the assumption the pattern needs, and check it against the constraints.
3. Only then write code. If the assumption fails, go back to the clue table.

Mixing topics like this (interleaving) feels harder than practising one topic, and it is why it works: you practise choosing.`,
    },
    {
      t: 'code',
      title: 'Count subarrays with sum k (negatives allowed)',
      code: {
        cpp: `long long countSumK(const vector<long long>& a, long long k) {
    unordered_map<long long, long long> seen{{0, 1}};   // prefix sum -> how often
    long long P = 0, count = 0;
    for (long long x : a) {
        P += x;
        auto it = seen.find(P - k);
        if (it != seen.end()) count += it->second;
        seen[P]++;
    }
    return count;
}`,
        java: `static long countSumK(long[] a, long k) {
    Map<Long, Long> seen = new HashMap<>();
    seen.put(0L, 1L);
    long P = 0, count = 0;
    for (long x : a) {
        P += x;
        count += seen.getOrDefault(P - k, 0L);
        seen.merge(P, 1L, Long::sum);
    }
    return count;
}`,
        python: `def count_sum_k(a, k):
    seen, P, count = {0: 1}, 0, 0
    for x in a:
        P += x
        count += seen.get(P - k, 0)
        seen[P] = seen.get(P, 0) + 1
    return count`,
        js: `function countSumK(a, k) {
  const seen = new Map([[0, 1]]);
  let P = 0, count = 0;
  for (const x of a) {
    P += x;
    count += seen.get(P - k) ?? 0;
    seen.set(P, (seen.get(P) ?? 0) + 1);
  }
  return count;
}`,
        c: `/* No hash map in C: sort the n + 1 prefix sums with their positions, then for
   each prefix count earlier equal-to (P - k) values by binary search on a sorted copy.
   Simpler here: O(n^2) on the prefix array, fine for n up to a few thousand. */
long long count_sum_k(const long long *a, int n, long long k) {
    long long *P = malloc((n + 1) * sizeof *P), count = 0;
    P[0] = 0;
    for (int i = 0; i < n; i++) P[i + 1] = P[i] + a[i];
    for (int r = 1; r <= n; r++)
        for (int l = 0; l < r; l++) count += (P[r] - P[l] == k);
    free(P);
    return count;
}`,
      },
    },
    { t: 'check', ids: ['int-q-mixed-name', 'int-q-greedy-coins', 'int-q-multi-source', 'int-q-window-assumption'] },
    {
      t: 'deeper',
      title: 'Two more mixed-set classics, animated',
      blocks: [
        {
          t: 'md',
          md: `**Trapping rain water.** Water above bar $i$ is $\\min(\\text{tallest left}, \\text{tallest right}) - h_i$. With pointers at both ends, if $h[L] < h[R]$ the right side already has a wall at least $h[R] > h[L]$, so the left maximum decides bar $L$ and it can be settled now. Each step settles one bar: $O(n)$ time, $O(1)$ space.`,
        },
        { t: 'viz', algo: 'int-trap', caption: 'The pointer on the lower side moves, settling its bar.' },
        {
          t: 'md',
          md: `**Meeting rooms.** The rooms needed equal the most meetings running at one moment. Turn each meeting into a start (+1) and an end (−1), sort, and sweep with a counter; at equal times put ends first, because a room freed at 11 can host a meeting starting at 11. Sorting costs $O(n \\log n)$.`,
        },
        { t: 'viz', algo: 'int-rooms-sweep', caption: 'The counter rises at starts and falls at ends; its peak is the answer.' },
      ],
    },
  ],
}
