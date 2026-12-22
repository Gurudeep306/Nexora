import type { Page } from '../../../types'

/* Greedy, lessons 5–7, the cheatsheet and the chapter test. */

export const huffman: Page = {
  id: 'huffman',
  title: 'Huffman coding and greedy with a heap',
  summary: 'Join the two lightest, again and again: the best prefix code, cheapest rope joins, and more.',
  minutes: 14,
  blocks: [
    {
      t: 'md',
      md: 'A file has 100 letters: 45 A, 13 B, 12 C, 16 D, 9 E and 5 F. With 3 bits per letter it needs 300 bits. Can frequent letters get shorter codes, and rare ones longer, so the total drops?',
    },
    {
      t: 'viz',
      algo: 'gr-huffman',
      caption: 'The queue is the min-heap, lightest first. Each round joins the two lightest trees.',
      ask: [{ at: 'merge', nth: 1, q: 'gr-q-huffman-next' }],
    },
    {
      t: 'md',
      md: 'Each letter\'s code is its path from the root: left is 0, right is 1. No code is the start of another (a **prefix code**), so a bit string decodes in only one way. Every join adds one bit to every letter below it, so the total bits are the sum of all the join weights.',
    },
    {
      t: 'idea',
      md: '**Join the two lightest trees** until one is left. Rare letters end up deepest.',
      points: ['A min-heap makes each round O(log n)', 'Total cost = sum of every join', 'Same rule: cheapest way to join ropes or files'],
    },
    {
      t: 'code',
      title: 'Total cost of Huffman joins (also: joining ropes)',
      code: {
        cpp: `long long joinCost(const vector<long long>& w) {
    priority_queue<long long, vector<long long>, greater<long long>> pq(w.begin(), w.end());
    long long cost = 0;
    while (pq.size() > 1) {
        long long x = pq.top(); pq.pop();
        long long y = pq.top(); pq.pop();
        cost += x + y;                  // every leaf under this join gets one bit deeper
        pq.push(x + y);
    }
    return cost;
}`,
        java: `static long joinCost(long[] w) {
    PriorityQueue<Long> pq = new PriorityQueue<>();
    for (long x : w) pq.add(x);
    long cost = 0;
    while (pq.size() > 1) {
        long x = pq.poll(), y = pq.poll();
        cost += x + y;                  // every leaf under this join gets one bit deeper
        pq.add(x + y);
    }
    return cost;
}`,
        python: `import heapq

def join_cost(w):
    pq = list(w)
    heapq.heapify(pq)
    cost = 0
    while len(pq) > 1:
        x = heapq.heappop(pq)
        y = heapq.heappop(pq)
        cost += x + y                   # every leaf under this join gets one bit deeper
        heapq.heappush(pq, x + y)
    return cost`,
        js: `function joinCost(w) {
  const h = [];                         // a small binary min-heap
  const push = (x) => {
    h.push(x);
    for (let i = h.length - 1; i > 0; ) {
      const p = (i - 1) >> 1;
      if (h[p] <= h[i]) break;
      [h[p], h[i]] = [h[i], h[p]]; i = p;
    }
  };
  const pop = () => {
    const top = h[0], last = h.pop();
    if (h.length) {
      h[0] = last;
      for (let i = 0; ; ) {
        const l = 2 * i + 1, r = l + 1; let m = i;
        if (l < h.length && h[l] < h[m]) m = l;
        if (r < h.length && h[r] < h[m]) m = r;
        if (m === i) break;
        [h[m], h[i]] = [h[i], h[m]]; i = m;
      }
    }
    return top;
  };
  for (const x of w) push(x);
  let cost = 0;
  while (h.length > 1) {
    const x = pop(), y = pop();
    cost += x + y;
    push(x + y);
  }
  return cost;
}`,
        c: `static long long h[200005]; static int hn = 0;   /* binary min-heap */
static void push(long long x) {
    int i = hn++; h[i] = x;
    while (i > 0 && h[(i - 1) / 2] > h[i]) {
        long long t = h[i]; h[i] = h[(i - 1) / 2]; h[(i - 1) / 2] = t; i = (i - 1) / 2;
    }
}
static long long pop(void) {
    long long top = h[0]; h[0] = h[--hn]; int i = 0;
    for (;;) {
        int l = 2 * i + 1, r = l + 1, m = i;
        if (l < hn && h[l] < h[m]) m = l;
        if (r < hn && h[r] < h[m]) m = r;
        if (m == i) break;
        long long t = h[i]; h[i] = h[m]; h[m] = t; i = m;
    }
    return top;
}
long long join_cost(const long long *w, int n) {
    hn = 0;
    for (int i = 0; i < n; i++) push(w[i]);
    long long cost = 0;
    while (hn > 1) {
        long long x = pop(), y = pop();
        cost += x + y;
        push(x + y);
    }
    return cost;
}`,
      },
    },
    {
      t: 'callout',
      kind: 'tip',
      md: 'A heap turns many greedy ideas into code: "always take the cheapest / richest / earliest-ending thing available **now**". Course deadlines, project capital and refuelling stops all work this way (see the practice problems).',
    },
    { t: 'check', ids: ['gr-q-huffman-total', 'gr-q-prefix-code', 'gr-q-huffman-heap', 'gr-q-rope-order', 'gr-q-huffman-depth'] },
    {
      t: 'deeper',
      title: 'Why Huffman is optimal, and k-ary joins',
      blocks: [
        {
          t: 'md',
          md: 'Cost of a code tree: B(T) = Σ f(c) · depth(c). Two lemmas.\n\n**1. The two rarest letters can be deepest siblings.** In an optimal tree take two sibling leaves a, b at the greatest depth (a full optimal tree always has them). Swap a with the rarest letter x: f(x) ≤ f(a) and depth(x) ≤ depth(a), so the change f(x)·(depth a − depth x) − f(a)·(depth a − depth x) ≤ 0. Do the same for b and the second rarest y.\n\n**2. Merging them reduces the problem.** Replace x and y by one letter z with f(z) = f(x) + f(y). For any tree T′ on the smaller alphabet, splitting z into x and y gives B(T) = B(T′) + f(x) + f(y). The added term is a constant, so an optimal T′ gives an optimal T.\n\nInduction on the number of letters finishes the proof.',
        },
        {
          t: 'md',
          md: '**Joining k at a time** (k-ary codes, merging k files per pass): every join takes k trees, so it only works out when (n − 1) is divisible by (k − 1). Add zero-weight dummy leaves until it is, then always join the k lightest. Forgetting the dummies puts a small join at the top of the tree, where it costs the most.',
        },
        {
          t: 'complexity',
          rows: [
            { op: 'Huffman with a binary heap', time: 'O(n log n)', space: 'O(n)' },
            { op: 'Huffman from sorted weights (two queues)', time: 'O(n)', space: 'O(n)', note: 'joins come out in rising order, so a second queue replaces the heap' },
          ],
        },
      ],
    },
  ],
}

export const greedySweeps: Page = {
  id: 'greedy-sweeps',
  title: 'Greedy scans: candy, cuts and digits',
  summary: 'One pass per rule, cutting as early as allowed, and keeping the smallest digits in front.',
  minutes: 13,
  blocks: [
    {
      t: 'md',
      md: 'Children stand in a line with ratings. Each gets at least one sweet, and a child rated higher than a neighbour must get more than that neighbour. What is the fewest sweets in total?',
    },
    {
      t: 'viz',
      algo: 'gr-candy',
      caption: 'The first pass fixes left neighbours, the second fixes right neighbours.',
      ask: [{ at: 'left', nth: 8, q: 'gr-q-candy-total' }],
    },
    {
      t: 'idea',
      md: 'Many greedy problems are a **scan**: walk once (or once each way), keep one small fact, and fix things the moment a rule needs it.',
      points: ['Two rules, two passes; take the max', 'Cut a piece as early as the rule allows', 'Early digits matter most: drop a bigger digit before a smaller one'],
    },
    {
      t: 'code',
      title: 'Candy in two passes',
      code: {
        cpp: `long long candy(const vector<int>& r) {
    int n = r.size();
    vector<long long> c(n, 1);
    for (int i = 1; i < n; i++)
        if (r[i] > r[i - 1]) c[i] = c[i - 1] + 1;
    for (int i = n - 2; i >= 0; i--)
        if (r[i] > r[i + 1]) c[i] = max(c[i], c[i + 1] + 1);
    return accumulate(c.begin(), c.end(), 0LL);
}`,
        java: `static long candy(int[] r) {
    int n = r.length;
    long[] c = new long[n];
    Arrays.fill(c, 1);
    for (int i = 1; i < n; i++)
        if (r[i] > r[i - 1]) c[i] = c[i - 1] + 1;
    for (int i = n - 2; i >= 0; i--)
        if (r[i] > r[i + 1]) c[i] = Math.max(c[i], c[i + 1] + 1);
    long s = 0;
    for (long x : c) s += x;
    return s;
}`,
        python: `def candy(r):
    n = len(r)
    c = [1] * n
    for i in range(1, n):
        if r[i] > r[i - 1]:
            c[i] = c[i - 1] + 1
    for i in range(n - 2, -1, -1):
        if r[i] > r[i + 1]:
            c[i] = max(c[i], c[i + 1] + 1)
    return sum(c)`,
        js: `function candy(r) {
  const n = r.length, c = new Array(n).fill(1);
  for (let i = 1; i < n; i++)
    if (r[i] > r[i - 1]) c[i] = c[i - 1] + 1;
  for (let i = n - 2; i >= 0; i--)
    if (r[i] > r[i + 1]) c[i] = Math.max(c[i], c[i + 1] + 1);
  return c.reduce((s, x) => s + x, 0);
}`,
        c: `long long candy(const int *r, int n, long long *c) {   /* c has room for n */
    for (int i = 0; i < n; i++) c[i] = 1;
    for (int i = 1; i < n; i++)
        if (r[i] > r[i - 1]) c[i] = c[i - 1] + 1;
    for (int i = n - 2; i >= 0; i--)
        if (r[i] > r[i + 1] && c[i + 1] + 1 > c[i]) c[i] = c[i + 1] + 1;
    long long s = 0;
    for (int i = 0; i < n; i++) s += c[i];
    return s;
}`,
      },
    },
    {
      t: 'md',
      md: '**Cutting a string.** Split a string into as many pieces as possible so that each letter appears in only one piece. Stretch the current piece to the last place any of its letters appears; cut the moment you reach that point.',
    },
    { t: 'viz', algo: 'gr-partition', caption: 'The piece grows to the farthest last-appearance of its letters, then is cut.' },
    {
      t: 'md',
      md: '**Smallest number after removing k digits.** The leftmost digit matters most. Whenever a digit is bigger than the one after it, removing it makes the number smaller. A stack does this in one pass.',
    },
    { t: 'viz', algo: 'gr-remove-digits', caption: 'The stack keeps the digits we hold. A smaller new digit pushes bigger ones out while removals remain.' },
    { t: 'check', ids: ['gr-q-candy-one-pass', 'gr-q-partition-out', 'gr-q-remove-digits', 'gr-q-scan-why-max', 'gr-q-remove-tail'] },
    {
      t: 'deeper',
      title: 'Why each scan is optimal',
      blocks: [
        {
          t: 'md',
          md: '**Candy.** Let L[i] be the length of the strictly rising run ending at i from the left, and R[i] the same from the right. Any valid answer has c[i] ≥ L[i] (walk down the run: each step needs one more) and c[i] ≥ R[i]. The two passes compute exactly max(L[i], R[i]), and that assignment satisfies both rules. So it is the smallest possible, child by child.',
        },
        {
          t: 'md',
          md: '**Partition labels.** A cut after position i is allowed exactly when every letter in s[0..i] has its last appearance ≤ i. The scan cuts at every allowed point, and the pieces between allowed points cannot be split further. Taking every allowed cut gives the most pieces.',
        },
        {
          t: 'md',
          md: '**Remove k digits.** Compare two results of the same length digit by digit: the first difference decides. Removing the first digit that is bigger than its right neighbour makes that position smaller and keeps everything before it, so it gives the smallest result for one removal. Doing it k times is safe, because after one removal the same reasoning applies to the new number. The stack does all k in O(n): each digit is pushed and popped at most once. If the digits left are rising, remove from the end; finally strip leading zeros (an empty result is "0").',
        },
        {
          t: 'complexity',
          rows: [
            { op: 'Candy', time: 'O(n)', space: 'O(n)' },
            { op: 'Partition labels', time: 'O(n)', space: 'O(alphabet)' },
            { op: 'Remove k digits', time: 'O(n)', space: 'O(n)' },
          ],
        },
      ],
    },
  ],
}

export const greedyFails: Page = {
  id: 'greedy-fails',
  title: 'When greedy fails',
  summary: 'Coins 1, 3, 4 and whole-item knapsacks: how to catch a wrong greedy before it costs you.',
  minutes: 12,
  blocks: [
    {
      t: 'md',
      md: 'A country has coins of 1, 3 and 4. You must pay 6. The greedy rule, "largest coin that fits", takes 4, then 1, then 1. Is three coins the best?',
    },
    {
      t: 'viz',
      algo: 'gr-coins-fail',
      caption: 'First greedy pays. Then a table fills the best count for every amount up to 6.',
      ask: [{ at: 'init', q: 'gr-q-coins-best' }],
    },
    {
      t: 'md',
      md: 'Greedy fails when today\'s best choice can **block** a better future. Taking the 4 leaves 2, which only 1 + 1 can pay. The table that tries every last coin is **dynamic programming** (chapters DP I to III).',
    },
    {
      t: 'idea',
      md: 'Before you trust a greedy rule, **try to break it**: small hand examples first, then a brute force compared on many random tests.',
      points: ['No proof yet? Treat greedy as a guess', 'A counterexample usually has 3 to 5 items', 'If greedy breaks, think DP'],
    },
    {
      t: 'md',
      md: 'Knapsacks show the line clearly. If you may **cut** items (rice, petrol), filling by value per kilo is optimal. If items are **whole** (a laptop), the same rule can leave unusable space.',
    },
    { t: 'viz', algo: 'gr-fractional', caption: 'Cutting allowed: pour in the best value per kilo until the bag is full.' },
    { t: 'viz', algo: 'gr-knap-fail', caption: 'Whole items only: greedy\'s choice is compared with every subset.' },
    {
      t: 'code',
      title: 'A stress test: greedy against brute force',
      code: {
        cpp: `// greedy(coins, x) and best(coins, x) are your two solutions
mt19937 rng(1);
for (int test = 0; test < 10000; test++) {
    vector<int> coins = {1};
    for (int k = 0; k < 2; k++) coins.push_back(rng() % 9 + 2);
    int x = rng() % 30 + 1;
    if (greedy(coins, x) != best(coins, x)) {
        printf("coins %d %d %d, amount %d\\n", coins[0], coins[1], coins[2], x);
        break;                          // smallest failing case found
    }
}`,
        java: `// greedy(coins, x) and best(coins, x) are your two solutions
Random rng = new Random(1);
for (int test = 0; test < 10000; test++) {
    int[] coins = {1, rng.nextInt(9) + 2, rng.nextInt(9) + 2};
    int x = rng.nextInt(30) + 1;
    if (greedy(coins, x) != best(coins, x)) {
        System.out.println(Arrays.toString(coins) + " amount " + x);
        break;                          // smallest failing case found
    }
}`,
        python: `import random
# greedy(coins, x) and best(coins, x) are your two solutions
random.seed(1)
for test in range(10000):
    coins = [1] + [random.randint(2, 10) for _ in range(2)]
    x = random.randint(1, 30)
    if greedy(coins, x) != best(coins, x):
        print(coins, 'amount', x)
        break                           # smallest failing case found`,
        js: `// greedy(coins, x) and best(coins, x) are your two solutions
for (let test = 0; test < 10000; test++) {
  const coins = [1, 2 + Math.floor(Math.random() * 9), 2 + Math.floor(Math.random() * 9)];
  const x = 1 + Math.floor(Math.random() * 30);
  if (greedy(coins, x) !== best(coins, x)) {
    console.log(coins, 'amount', x);
    break;                              // smallest failing case found
  }
}`,
        c: `/* greedy(coins, k, x) and best(coins, k, x) are your two solutions */
srand(1);
for (int test = 0; test < 10000; test++) {
    int coins[3] = {1, rand() % 9 + 2, rand() % 9 + 2};
    int x = rand() % 30 + 1;
    if (greedy(coins, 3, x) != best(coins, 3, x)) {
        printf("coins %d %d %d, amount %d\\n", coins[0], coins[1], coins[2], x);
        break;                          /* smallest failing case found */
    }
}`,
      },
    },
    {
      t: 'callout',
      kind: 'interview',
      md: 'If you propose a greedy rule, the interviewer will often reply with a counterexample. Test your rule on 2 or 3 tiny cases **before** you say it out loud.',
    },
    { t: 'check', ids: ['gr-q-which-greedy', 'gr-q-fractional-vs-01', 'gr-q-coin-system', 'gr-q-counterexample', 'gr-q-fail-signal'] },
    {
      t: 'deeper',
      title: 'Where greedy is always right: matroids, and canonical coins',
      blocks: [
        {
          t: 'md',
          md: '**Matroids.** Suppose the allowed sets of items are closed under taking subsets, and whenever an allowed set A is bigger than an allowed set B, some item of A can be added to B keeping it allowed (the *exchange property*). Then "sort by weight, add an item whenever the set stays allowed" finds a maximum-weight allowed set, for every choice of weights. Examples: forests of a graph (Kruskal\'s minimum spanning tree), sets of linearly independent vectors, and job sequencing (sets of jobs that can all meet their deadlines). 0/1 knapsack sets are not a matroid, which is why greedy fails there.',
        },
        {
          t: 'md',
          md: '**Canonical coin systems.** A coin system is *canonical* if greedy is optimal for every amount. A theorem of Kozen and Zaks (1994): if greedy is not optimal, a smallest counterexample lies below c₍ₙ₋₁₎ + cₙ, the sum of the two largest coins. So to test a system, compare greedy with the DP table for every amount below that bound. For {1, 3, 4} the bound is 7, and 6 fails.',
        },
        {
          t: 'md',
          md: '**Fractional knapsack is safe.** Suppose an optimal filling holds less of the best-ratio item than greedy and some of a worse one. Swap a small amount ε of the worse item for ε of the better: the weight is the same and the value grows by ε·(r_best − r_worse) ≥ 0. Repeat until the filling matches greedy. With whole items the swap is not allowed (you cannot move part of a laptop), and the proof breaks exactly there.',
        },
      ],
    },
  ],
}

export const cheatsheet: Page = {
  id: 'cheatsheet',
  title: 'Greedy cheatsheet',
  summary: 'Every greedy pattern of the chapter on one page: the rule, the proof tool and the cost.',
  minutes: 8,
  blocks: [
    {
      t: 'md',
      md: '**Choosing and ordering**\n\n| Problem says… | Greedy rule | Proof tool | Cost |\n|---|---|---|---|\n| fewest notes (canonical coins) | largest note that fits | each note cannot be replaced by smaller ones | O(k) |\n| match people to items by size | sort both, smallest item that works | exchange | O(n log n) |\n| order jobs, least total waiting | shortest first | adjacent swap | O(n log n) |\n| order jobs, least worst lateness | earliest deadline first | inversion swap | O(n log n) |\n| unit jobs, deadlines, profits | richest first, latest free slot | exchange (matroid) | O(n log n) with DSU |',
    },
    {
      t: 'md',
      md: '**Intervals and reach**\n\n| Problem says… | Greedy rule | Proof tool | Cost |\n|---|---|---|---|\n| most non-overlapping intervals | earliest end first | stays ahead | O(n log n) |\n| fewest points hitting all intervals | shoot at earliest end | disjoint lower bound | O(n log n) |\n| cover [0, T] with fewest intervals | farthest reach among those that start inside | stays ahead | O(n log n) |\n| reach the end / fewest jumps | carry farthest reach / windows | prefix argument | O(n) |\n| circular route with fuel | restart after a negative tank | skipped starts fail | O(n) |',
    },
    {
      t: 'md',
      md: '**Heaps, scans and comparators**\n\n| Problem says… | Greedy rule | Proof tool | Cost |\n|---|---|---|---|\n| join things, cost = sum of sizes | join the two smallest (heap) | Huffman lemmas | O(n log n) |\n| two neighbour rules | one pass each way, take max | lower bound per element | O(n) |\n| smallest number after deletions | stack, drop bigger before smaller | first difference decides | O(n) |\n| largest number by joining | sort with a + b > b + a | transitive comparator | O(n log n · len) |',
    },
    {
      t: 'code',
      title: 'The template: sort by the right key, then one pass',
      code: {
        cpp: `sort(items.begin(), items.end(), byTheRightKey);
State s = start;
for (auto& x : items)
    if (canTake(s, x)) s = take(s, x);   // never undone
return answer(s);`,
        java: `items.sort(byTheRightKey);
State s = start;
for (Item x : items)
    if (canTake(s, x)) s = take(s, x);   // never undone
return answer(s);`,
        python: `items.sort(key=the_right_key)
s = start
for x in items:
    if can_take(s, x):
        s = take(s, x)                   # never undone
return answer(s)`,
        js: `items.sort(byTheRightKey);
let s = start;
for (const x of items)
  if (canTake(s, x)) s = take(s, x);     // never undone
return answer(s);`,
        c: `qsort(items, n, sizeof(Item), by_the_right_key);
State s = start;
for (int i = 0; i < n; i++)
    if (can_take(&s, &items[i])) take(&s, &items[i]);   /* never undone */
return answer(&s);`,
      },
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Is it greedy or DP?',
      md: 'Greedy if a swap argument works or the choice can never block a later one. DP if a choice now can block a better one later (coins 1, 3, 4; whole-item knapsack; longest increasing subsequence). When unsure: brute force on tiny inputs and compare.',
    },
    {
      t: 'callout',
      kind: 'pitfall',
      md: 'Wrong sort key; open versus closed ends; ties broken badly; dividing ratios instead of cross-multiplying; forgetting the "impossible" case (−1); 32-bit overflow in sums of products.',
    },
  ],
}

export const chapterTest: Page = {
  id: 'chapter-test',
  title: 'Chapter test: greedy',
  summary: 'Twenty questions from the whole chapter, mixed kinds.',
  minutes: 25,
  blocks: [
    {
      t: 'md',
      md: 'Answer without looking back. Each explanation names the lesson to revisit.',
    },
    {
      t: 'check',
      title: 'Greedy: chapter test',
      ids: [
        'gr-t-match-rule', 'gr-t-spt-wait', 'gr-t-edf', 'gr-t-activity', 'gr-t-arrows', 'gr-t-erase', 'gr-t-jump', 'gr-t-jump-min',
        'gr-t-gas', 'gr-t-huffman', 'gr-t-huffman-code', 'gr-t-candy', 'gr-t-partition', 'gr-t-digits', 'gr-t-coins', 'gr-t-fractional',
        'gr-t-order', 'gr-t-concat', 'gr-t-jobseq', 'gr-t-fill-arrows',
      ],
    },
  ],
}
