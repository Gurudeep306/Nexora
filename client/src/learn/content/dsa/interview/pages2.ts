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
      t: 'why',
      problem: 'Your program for the largest sum of a stretch gives the right answer on the example. Is it right?',
      first: 'Run the example, see that it matches, and submit.',
      hurts: 'An example shows the normal case. In the animation, five tests pass, and the sixth, with the single value −4, gets the wrong answer 0.',
      idea: 'Go looking for failure. Try the **edges** first, where most mistakes live. Then let a slow but sure program check the fast one on many tiny inputs.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Hidden tests', md: 'Inputs you do not see. They decide whether your answer counts.' },
        { term: 'Off by one', md: 'Going one step too far, or stopping one step too early.' },
        { term: 'Overflow', md: 'A number too large for its type. It wraps around and becomes nonsense.' },
        { term: 'Stress test', md: 'Comparing a fast program with a slow, sure one on random inputs.' },
      ],
    },
    { t: 'viz', algo: 'int-edge-table', caption: 'The example is green. Which rows are red, and what do they share?' },
    {
      t: 'think',
      items: [
        { ask: 'Why is the example not enough?', md: 'Whoever wrote the task chose a nice, average case. My program was written with exactly that picture in mind.' },
        { ask: 'Where did my picture come from, and what does it leave out?', md: '"There are several numbers, some positive, all different." So try: one number, none positive, all equal.' },
        { ask: 'How do I know the right answer?', md: 'For tiny inputs I can work it out by hand. That is why test inputs should be small.' },
        { ask: 'What about mistakes that I cannot imagine?', md: 'Let the computer look. Write the slow way, which is surely right, make thousands of small random inputs, and compare.' },
        { ask: 'So what is the method?', md: 'First the example, then the **edges** by hand, then the slow way against the fast one.' },
      ],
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
      t: 'steps',
      title: 'By hand: finding the bug with one small input',
      items: [
        { title: 'The program', md: 'It keeps "best = 0" at the start, and raises it when a stretch has a larger sum.' },
        { title: 'A normal input', md: '4, −3, 1. The best stretch is the 4 alone. The program says 4, which is right.' },
        { title: 'An edge', md: 'One value, and it is negative: −4. The only stretch has the sum −4.' },
        { title: 'Run it by hand', md: '−4 is not larger than 0, so best stays 0. No stretch has that sum, so it is wrong.' },
        { title: 'Mend it', md: 'Start best at the first value. Now −4 gives −4, and the other input still gives 4.' },
      ],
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
      t: 'world',
      items: [
        { place: 'Software teams', md: 'Every fixed bug gets a small test, so that it cannot come back unseen.' },
        { place: 'Fuzzing', md: 'Programs that read files are fed random broken files by the million, to find what makes them crash.' },
        { place: 'What tests cannot do', md: 'They can show that a bug is there. They cannot prove that there is none.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Four tests for one line',
          ask: 'The program returns the average of a list. Which four small inputs would you try?',
          work: [
            'An empty list: is there a division by 0?',
            'One number: 7. The average is 7.',
            '1 and 2: is it 1.5, or does a whole-number division give 1?',
            'Two very large numbers: does the sum still fit?',
          ],
          answer: 'empty, one number, 1 and 2, two huge numbers',
        },
        {
          title: 'Read the bug',
          ask: 'A stress test stops at the input "2 2". The slow way says 1 different value, and the fast one says 2. Where do you look?',
          work: [
            'The input is tiny, so follow it by hand.',
            'Both numbers are equal. That is the special thing here.',
            'Look for the place where a value is compared with the one before it.',
          ],
          answer: 'at the comparison of equal values',
        },
      ],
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
      t: 'why',
      problem: 'The problem says n can be 200,000, with a limit of one second. Is your idea fast enough?',
      first: 'Write it, submit it, and see.',
      hurts: 'You find out after 20 minutes of coding. Two nested loops over 200,000 values are 4·10¹⁰ steps, which is minutes and not one second.',
      idea: 'Count **before** you write. A computer does about 10⁸ simple steps in a second, so n alone tells you which ideas are allowed.',
    },
    {
      t: 'terms',
      items: [
        { term: 'O(n)', md: 'The work grows in step with n: twice the data, twice the work.' },
        { term: 'O(n log n)', md: 'Hardly more than n. For 200,000 values, log n is about 18. Sorting costs this much.' },
        { term: 'O(n²)', md: 'Twice the data, four times the work. Typical of trying all pairs.' },
        { term: 'Extra space', md: 'The memory you use on top of the input.' },
      ],
    },
    { t: 'viz', algo: 'int-guests', caption: 'In the first row all four jobs look harmless. Go down two rows.' },
    {
      t: 'think',
      items: [
        { ask: 'Why not simply try out how fast it is?', md: 'On my small example everything is fast. The slow part shows only with the large input, and then it is too late.' },
        { ask: 'What do I count, then?', md: 'Not seconds. How many simple steps, depending on n? And above all: what happens when n doubles?' },
        { ask: 'When is it fast enough?', md: 'A computer does about 10⁸ simple steps in a second. Put the largest n into the formula, and compare.' },
        { ask: 'Which loops count?', md: 'Loops inside each other multiply. Loops one after the other add up, and the larger one decides.' },
        { ask: 'So what do I do first?', md: 'Read n, before I look for an idea. n tells me which speed I need, and the speed tells me which **methods** are left.' },
      ],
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
      t: 'steps',
      title: 'By hand: n = 200,000 and one second',
      items: [
        { title: 'All pairs', md: '200,000² = 4·10¹⁰ steps. That is 400 times too many, so drop the idea at once.' },
        { title: 'Sort first', md: '200,000 × 18 = 3.6 million steps. That fits easily.' },
        { title: 'So aim for that', md: 'Ask what sorting, a heap or a binary search would give you here.' },
        { title: 'Now say it', md: '"Sorting takes O(n log n), and then one pass takes O(n). Together it is O(n log n)."' },
        { title: 'Add the memory', md: '"And O(n) extra space for the sorted copy."' },
      ],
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
    {
      t: 'world',
      items: [
        { place: 'Growing products', md: 'Code that is fine for 1,000 users can stop working at 100,000. This count tells you before it happens.' },
        { place: 'Cloud bills', md: 'More steps mean more machines. A better method can be cheaper than a bigger server.' },
        { place: 'When not to care', md: 'With 50 values, any of them is instant. Take the simplest.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Fast enough?',
          ask: 'n = 50,000 and one second. Your idea compares all pairs.',
          work: [
            'Pairs: 50,000 × 50,000 / 2 = 1.25 × 10⁹.',
            'That is more than ten times what fits into a second.',
            'n log n would be about 50,000 × 16 = 800,000.',
          ],
          answer: 'no; look for sorting, a map or a window',
        },
        {
          title: 'Two loops, but not n²',
          ask: 'One pointer runs from left to right. A second pointer runs behind it and never goes back. The program has a loop inside a loop. How many steps?',
          work: [
            'The first pointer moves n times.',
            'The second one also moves at most n times **in all**, not for each step of the first.',
            'n + n = 2n.',
          ],
          answer: 'O(n)',
        },
      ],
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
      t: 'why',
      problem: 'You have finished the chapter on sliding windows and solved all its problems. In the interview a stretch of an array comes up. Do you use a window?',
      first: 'Use the pattern that the problem looks like.',
      hurts: 'With 3, 4, −7, 3, 1, 3, 1, −4 and the sum 7, the window finds 2 stretches. There are 3. It looked right, and it was wrong.',
      idea: 'Each pattern has a **condition**. Practise with problems from all chapters mixed, so that naming the pattern and checking its condition become one habit.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Assumption', md: 'What must be true for a method to work.' },
        { term: 'Prefix sum', md: 'The total of everything from the start up to here.' },
        { term: 'Interleaving', md: 'Practising different topics mixed together, not one after the other.' },
        { term: 'Multi-source BFS', md: 'A search that starts from several places at the same time.' },
      ],
    },
    { t: 'viz', algo: 'int-coins-greedy', caption: 'First the habit, then the check. Try the coins 1 2 5: is there an amount where the habit fails?' },
    {
      t: 'think',
      items: [
        { ask: 'Why do I choose the wrong method, although I know the right one?', md: 'Because the problem **looks** like one I solved yesterday. The look decides faster than I think.' },
        { ask: 'What does every method need?', md: 'A condition. A window needs a sum that only grows. Two pointers need order. Taking the largest coin needs coins that fit together.' },
        { ask: 'How do I test the condition quickly?', md: 'Look for a small case that breaks it: a negative number, an unsorted list, the coins 1, 3, 4.' },
        { ask: 'And if it breaks?', md: 'Good, that took one minute. Go back to the clues. The thing that broke it usually points to the right method.' },
        { ask: 'So how do I practise?', md: 'Problems from all chapters mixed, without knowing the chapter. For each: name the method, name its condition, **check it**, and only then write.' },
      ],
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
      t: 'steps',
      title: 'By hand: 3 4 −7 3 1 3 1 −4, stretches with sum 7',
      items: [
        { title: 'Name the pattern', md: '"A stretch with a given sum." That could be a window.' },
        { title: 'Check its condition', md: 'A window needs the sum to grow as it gets longer. The −7 breaks that.' },
        { title: 'Change the plan', md: 'Use running totals: 0, 3, 7, 0, 3, 4, 7, 8, 4.' },
        { title: 'What to look for', md: 'A stretch has the sum 7 when two totals differ by 7. At each total P, count the earlier totals equal to P − 7.' },
        { title: 'Count', md: 'The first 7 finds one 0. The second 7 finds two 0s. That makes 3.' },
      ],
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
    {
      t: 'world',
      items: [
        { place: 'Sports training', md: 'Players practise mixed shots, because a match does not say which one comes next.' },
        { place: 'At work', md: 'A task never arrives with the name of its chapter on it.' },
        { place: 'Real exams', md: 'The questions are mixed. Practise the choosing too, not only the solving.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Does the condition hold?',
          ask: '"Find two numbers with the sum 20 in 3, 17, 5, 9." Your idea: two pointers from both ends.',
          work: [
            'Two pointers need a sorted list. This one is not sorted.',
            'Sort it first (3, 5, 9, 17), or use a map without sorting.',
            'If the **places** are asked for, sorting would lose them.',
          ],
          answer: 'not as it stands; sort first, or use a map',
        },
        {
          title: 'Break it with a small case',
          ask: '"To see the most films, always take the shortest film next." Find a small case where this is wrong.',
          work: [
            'Films: 1 to 5, 4 to 7, and 6 to 10.',
            'The shortest is 4 to 7. It overlaps both of the others, so you see one film.',
            '1 to 5 and 6 to 10 fit together: two films.',
          ],
          answer: 'three films are enough to break it; take the one that ends first',
        },
      ],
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
