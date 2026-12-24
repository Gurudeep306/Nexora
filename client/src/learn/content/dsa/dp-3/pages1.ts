import type { Page } from '../../../types'

/* Dynamic programming III, lessons 1–5: bitmask DP, subsets of subsets, digit DP, DP on trees, rerooting. */

export const bitmaskDp: Page = {
  id: 'bitmask-dp',
  title: 'Bitmask DP',
  summary: 'When n is about 20, a set of chosen items fits in one integer. The state is "which items are used", and the order inside the set stops mattering.',
  minutes: 19,
  blocks: [
    {
      t: 'md',
      md: 'A delivery van starts at the depot, visits 4 shops and comes back. Trying every order means 3! = 6 tours for 4 cities, but 19! ≈ 10¹⁷ for 20. Yet two tours that have visited the same set and stand at the same shop can finish in exactly the same ways.',
    },
    {
      t: 'why',
      title: 'Why this chapter exists',
      problem: 'So far a state was one or two positions. Now the van must know **which shops** it has already visited, and a set of shops is not a position.',
      first: 'Try every order of the shops and measure each round trip.',
      hurts: '10 shops have over 36 lakh orders. 19 shops have about 10¹⁷, which would take a fast computer years.',
      idea: 'Two vans that visited the same shops and stand at the same shop have the same road ahead. Keep only the **shorter** one for "this set, ending here".',
    },
    {
      t: 'terms',
      items: [
        { term: 'Set', md: 'Which items are used so far, without any order.' },
        { term: 'Bit', md: 'A 0 or 1. Here: is this item used?' },
        { term: 'Mask', md: 'A set written as one whole number, one bit per item.' },
        { term: 'Tour', md: 'A round trip that visits every place once and comes home.' },
      ],
    },
    { t: 'viz', algo: 'dp3-switches', caption: 'Each shop is a switch. Visit the shops in two orders and compare the numbers.' },
    {
      t: 'md',
      md: '**The road through this chapter.** The first lessons are new kinds of **state**: sets, digits of a number, and nodes of a tree or graph. The last three keep an ordinary state and make the **transition** faster. The four steps from DP I never change.',
    },
    {
      t: 'steps',
      title: 'Two vans meet (distances in km)',
      items: [
        { title: 'Van A', md: 'Depot, shop 1, shop 2, shop 3. It has driven 40 km.' },
        { title: 'Van B', md: 'Depot, shop 2, shop 1, shop 3. It has driven 55 km.' },
        { title: 'Compare what is left', md: 'Both have visited {1, 2, 3}, both stand at shop 3, and both must do the same remaining shops.' },
        { title: 'Drop one', md: 'Whatever B does next, A can do too, and stays 15 km ahead. B can never be part of the best tour.' },
      ],
    },
    {
      t: 'viz',
      algo: 'dp3-tsp',
      caption: 'Each row is a set of visited cities (it always holds city 0); each column is where the walk ends.',
      ask: [{ at: 'fill', nth: 9, q: 'dp3-q-tsp-cell' }],
    },
    {
      t: 'md',
      md: 'A set of n items is an **n-bit integer**: bit i is 1 when item i is in. `S | (1 << i)` adds i, `S & (1 << i)` tests it, `S ^ (1 << i)` removes it. So best[S][j] is an ordinary 2D array of size 2ⁿ × n, and a smaller set is always a smaller number, so increasing S is a valid order.',
    },
    {
      t: 'viz',
      algo: 'dp3-assign',
      caption: 'Person |S| − 1 chose last, so the set alone says who is choosing.',
      ask: [{ at: 'try', nth: 11, q: 'dp3-q-assign-last' }],
    },
    {
      t: 'md',
      md: 'Sometimes one fact cuts the choices. When pairing people up, **the lowest person in the set must get a partner**, so try only their partners. That is n choices per set instead of n².',
    },
    {
      t: 'viz',
      algo: 'dp3-pairs',
      caption: 'Only sets with an even count can be paired; the first free person picks a partner.',
      ask: [{ at: 'try', nth: 8, q: 'dp3-q-pairs-best' }],
    },
    {
      t: 'idea',
      md: '**Order does not matter, the set does.** Replace "which permutation" (n!) with "which subset, plus a little more" (2ⁿ · n).',
      points: ['State: a mask of used items, plus where you are or who is next', 'Order: increasing mask', 'Works up to n ≈ 20 (2²⁰ ≈ 10⁶)'],
    },
    {
      t: 'code',
      title: 'Travelling salesman (Held–Karp)',
      code: {
        cpp: `int tsp(const vector<vector<int>>& d) {
    int n = d.size(), FULL = 1 << n;
    vector<vector<int>> best(FULL, vector<int>(n, INT_MAX / 2));
    best[1][0] = 0;                                  // at city 0, visited {0}
    for (int S = 1; S < FULL; S += 2)                // sets that contain 0
        for (int j = 0; j < n; j++) if ((S >> j & 1) && best[S][j] < INT_MAX / 2)
            for (int k = 0; k < n; k++) if (!(S >> k & 1))   // go to a new city k
                best[S | 1 << k][k] = min(best[S | 1 << k][k], best[S][j] + d[j][k]);
    int ans = INT_MAX;
    for (int j = 1; j < n; j++) ans = min(ans, best[FULL - 1][j] + d[j][0]);
    return n == 1 ? 0 : ans;
}`,
        java: `int tsp(int[][] d) {
    int n = d.length, FULL = 1 << n, INF = Integer.MAX_VALUE / 2;
    int[][] best = new int[FULL][n];
    for (int[] r : best) Arrays.fill(r, INF);
    best[1][0] = 0;                                  // at city 0, visited {0}
    for (int S = 1; S < FULL; S += 2)                // sets that contain 0
        for (int j = 0; j < n; j++) if ((S >> j & 1) == 1 && best[S][j] < INF)
            for (int k = 0; k < n; k++) if ((S >> k & 1) == 0)   // go to a new city k
                best[S | 1 << k][k] = Math.min(best[S | 1 << k][k], best[S][j] + d[j][k]);
    int ans = Integer.MAX_VALUE;
    for (int j = 1; j < n; j++) ans = Math.min(ans, best[FULL - 1][j] + d[j][0]);
    return n == 1 ? 0 : ans;
}`,
        python: `def tsp(d):
    n = len(d); FULL = 1 << n; INF = float('inf')
    best = [[INF] * n for _ in range(FULL)]
    best[1][0] = 0                                   # at city 0, visited {0}
    for S in range(1, FULL, 2):                      # sets that contain 0
        for j in range(n):
            if S >> j & 1 and best[S][j] < INF:
                for k in range(n):
                    if not S >> k & 1:               # go to a new city k
                        T = S | 1 << k
                        best[T][k] = min(best[T][k], best[S][j] + d[j][k])
    return 0 if n == 1 else min(best[FULL - 1][j] + d[j][0] for j in range(1, n))`,
        js: `function tsp(d) {
  const n = d.length, FULL = 1 << n;
  const best = Array.from({ length: FULL }, () => new Array(n).fill(Infinity));
  best[1][0] = 0;                                    // at city 0, visited {0}
  for (let S = 1; S < FULL; S += 2)                  // sets that contain 0
    for (let j = 0; j < n; j++) if ((S >> j & 1) && best[S][j] < Infinity)
      for (let k = 0; k < n; k++) if (!(S >> k & 1)) {   // go to a new city k
        const T = S | 1 << k;
        best[T][k] = Math.min(best[T][k], best[S][j] + d[j][k]);
      }
  let ans = Infinity;
  for (let j = 1; j < n; j++) ans = Math.min(ans, best[FULL - 1][j] + d[j][0]);
  return n === 1 ? 0 : ans;
}`,
        c: `#define INF 1000000000
int best[1 << 16][16];
int tsp(int n, int d[16][16]) {
    int FULL = 1 << n;
    for (int S = 0; S < FULL; S++) for (int j = 0; j < n; j++) best[S][j] = INF;
    best[1][0] = 0;                                  /* at city 0, visited {0} */
    for (int S = 1; S < FULL; S += 2)                /* sets that contain 0 */
        for (int j = 0; j < n; j++) if ((S >> j & 1) && best[S][j] < INF)
            for (int k = 0; k < n; k++) if (!(S >> k & 1)) {
                int T = S | 1 << k, c = best[S][j] + d[j][k];
                if (c < best[T][k]) best[T][k] = c;
            }
    if (n == 1) return 0;
    int ans = INF;
    for (int j = 1; j < n; j++) if (best[FULL - 1][j] + d[j][0] < ans) ans = best[FULL - 1][j] + d[j][0];
    return ans;
}`,
      },
    },
    {
      t: 'callout',
      kind: 'pitfall',
      md: 'Write `(S >> j) & 1`, not `S >> j & 1 == 1`: in C, C++ and Java, `==` binds tighter than `&`. And 2ⁿ · n · n is 4 · 10⁸ at n = 20, so keep the inner loop tight.',
    },
    {
      t: 'world',
      items: [
        { place: 'Delivery rounds', md: 'The exact best round for a small number of stops.' },
        { place: 'Giving out jobs', md: 'One person per job, when each pair has its own cost.' },
        { place: 'Building a team', md: 'The fewest people who together have every skill on a list.' },
      ],
    },
    { t: 'check', ids: ['dp3-q-bm-ops', 'dp3-q-bm-size', 'dp3-q-bm-order', 'dp3-q-bm-limit', 'dp3-q-bm-fill'] },
    {
      t: 'deeper',
      title: 'Why the set is enough, and what it costs',
      blocks: [
        {
          t: 'md',
          md: 'The rest of a tour only needs to know which cities are still unvisited and where you stand. Every way of reaching the same (S, j) has the same future, so keeping only the cheapest one is safe: this is optimal substructure over sets. TSP stays NP-hard; Held–Karp (1962) trades n! for O(2ⁿ · n²) time and O(2ⁿ · n) memory. With memory tight, store best[S][j] only for sets of the current size.',
        },
        {
          t: 'complexity',
          rows: [
            { op: 'Travelling salesman', time: 'O(2ⁿ · n²)', space: 'O(2ⁿ · n)', note: 'Held–Karp' },
            { op: 'Assignment (n people, n jobs)', time: 'O(2ⁿ · n)', space: 'O(2ⁿ)', note: 'the Hungarian method is O(n³)' },
            { op: 'Pairing (first free person)', time: 'O(2ⁿ · n)', space: 'O(2ⁿ)', note: 'n even' },
          ],
        },
      ],
    },
  ],
}

export const subsetDp: Page = {
  id: 'subset-dp',
  title: 'Subsets of subsets',
  summary: 'Walk every subset of a mask with one line, and add f over all subsets of every set in n · 2ⁿ steps instead of 3ⁿ.',
  minutes: 16,
  blocks: [
    {
      t: 'md',
      md: 'Four friends are numbered 0 to 3, and friends 0, 1 and 3 want to go in two cars. You need every way to split them. As a mask the group is 1011. How do you list just its subgroups, without testing all 16 numbers?',
    },
    {
      t: 'why',
      problem: 'The last lesson added one item at a time. Some problems must split a set into two **whole groups** at once: best[S] = min over parts T of best[T] + best[S − T].',
      first: 'For each set S, go through all 2ⁿ masks and keep the ones that fit inside S.',
      hurts: 'For 15 people, that is 32,768 × 32,768: over 100 crore tests, and nearly all of them fail.',
      idea: 'Step from one subgroup **straight to the next**, and touch only masks that fit. And if you only need a total over all subgroups, share the additions between sets.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Submask', md: 'A mask that uses only bits which are 1 in the bigger mask.' },
        { term: 'Superset', md: 'The other direction: a set that contains this one.' },
        { term: 'AND, written &', md: 'Keeps a bit only where both numbers have a 1.' },
      ],
    },
    {
      t: 'steps',
      title: 'The subgroups of 101 (friends 2 and 0), by hand',
      items: [
        { title: 'Start with the whole group', md: '101.' },
        { title: 'Subtract 1 and keep the allowed bits', md: '101 − 1 = 100. It fits: 100.' },
        { title: 'Again', md: '100 − 1 = 011. Only bit 0 is allowed, so it becomes 001.' },
        { title: 'Again', md: '001 − 1 = 000: the empty group. Stop.' },
        { title: 'Count', md: '101, 100, 001, 000. Four subgroups in four steps, with no failed test.' },
      ],
    },
    {
      t: 'viz',
      algo: 'dp3-submasks',
      caption: 'Subtracting 1 clears the lowest one-bit and sets the bits under it; AND with the mask keeps only allowed bits.',
      ask: [{ at: 'visit', nth: 3, q: 'dp3-q-sub-next' }],
    },
    {
      t: 'md',
      md: 'Over all masks, the subset loops cost **3ⁿ** in total: each bit is either outside the mask, in the subset, or in the mask but not the subset. At n = 15 that is 1.4 · 10⁷, fine; at n = 20 it is 3.5 · 10⁹, too slow.',
    },
    {
      t: 'md',
      md: 'When you only need a **sum** (or max, or count) over all subsets, go one bit at a time instead. After bit b, F[S] covers the subsets that differ from S only in bits 0…b. Every set that has bit b adds the same set without it.',
    },
    {
      t: 'viz',
      algo: 'dp3-sos',
      caption: 'Three rounds, one per bit; each round only adds a set\'s partner without that bit.',
      ask: [{ at: 'add', nth: 7, q: 'dp3-q-sos-value' }],
    },
    {
      t: 'idea',
      md: '**Two tools for sets inside sets.** Enumerate submasks when each split must be tried (3ⁿ). Use sum over subsets when you only combine values (n · 2ⁿ).',
      points: ['sub = (sub − 1) & mask visits all subsets, largest first', 'Sum over subsets: for each bit, F[S] += F[S without the bit]', 'Reverse it for supersets: F[S] += F[S with the bit]'],
    },
    {
      t: 'code',
      title: 'Sum over subsets',
      code: {
        cpp: `// F[S] = sum of f[T] over every T that is a subset of S
vector<long long> sos(vector<long long> F, int n) {
    for (int b = 0; b < n; b++)
        for (int S = 0; S < (1 << n); S++)
            if (S >> b & 1) F[S] += F[S ^ (1 << b)];
    return F;
}`,
        java: `// F[S] = sum of f[T] over every T that is a subset of S
long[] sos(long[] f, int n) {
    long[] F = f.clone();
    for (int b = 0; b < n; b++)
        for (int S = 0; S < (1 << n); S++)
            if ((S >> b & 1) == 1) F[S] += F[S ^ (1 << b)];
    return F;
}`,
        python: `# F[S] = sum of f[T] over every T that is a subset of S
def sos(f, n):
    F = f[:]
    for b in range(n):
        for S in range(1 << n):
            if S >> b & 1:
                F[S] += F[S ^ (1 << b)]
    return F`,
        js: `// F[S] = sum of f[T] over every T that is a subset of S
function sos(f, n) {
  const F = f.slice();
  for (let b = 0; b < n; b++)
    for (let S = 0; S < 1 << n; S++)
      if (S >> b & 1) F[S] += F[S ^ (1 << b)];
  return F;
}`,
        c: `/* F[S] = sum of f[T] over every T that is a subset of S (in place) */
void sos(long long *F, int n) {
    for (int b = 0; b < n; b++)
        for (int S = 0; S < (1 << n); S++)
            if (S >> b & 1) F[S] += F[S ^ (1 << b)];
}`,
      },
    },
    {
      t: 'callout',
      kind: 'pitfall',
      md: 'The bit loop must be the **outer** loop. With the mask outside, a value can be added twice along two orders of bits, and the sums come out too large.',
    },
    {
      t: 'world',
      items: [
        { place: 'Splitting into teams', md: 'Dividing people into groups when each possible group has its own score.' },
        { place: 'Batches', md: 'Packing tasks into runs, when each run can hold only certain tasks together.' },
        { place: 'Counting matches', md: 'How many records have only features from a given list? One sum over subsets answers it for every list.' },
      ],
    },
    { t: 'check', ids: ['dp3-q-sub-count', 'dp3-q-sub-3n', 'dp3-q-sos-loop', 'dp3-q-sos-super', 'dp3-q-sub-fill'] },
    {
      t: 'deeper',
      title: 'Why each subset is counted exactly once',
      blocks: [
        {
          t: 'md',
          md: 'Write T ⊆ S. Going from S down to T means clearing some bits of S. The bit rounds clear them in a fixed order, lowest bit first, and in round b a value moves from S − {b} to S only once. So each pair (T, S) is joined by exactly one path, and f[T] lands in F[S] once. The same transform is the "zeta transform"; undoing it (subtract instead of add) is the Möbius transform, used for counting by inclusion and exclusion.',
        },
        {
          t: 'complexity',
          rows: [
            { op: 'All submasks of one mask', time: 'O(2^k)', space: 'O(1)', note: 'k = one-bits of the mask' },
            { op: 'All submasks of all masks', time: 'O(3ⁿ)', space: 'O(2ⁿ)', note: 'split DPs' },
            { op: 'Sum over subsets', time: 'O(n · 2ⁿ)', space: 'O(2ⁿ)', note: 'in place' },
          ],
        },
      ],
    },
  ],
}

export const digitDp: Page = {
  id: 'digit-dp',
  title: 'Digit DP',
  summary: 'Count numbers up to N with a digit property. Walk N digit by digit; the moment you go below it, the rest is free and is looked up.',
  minutes: 19,
  blocks: [
    {
      t: 'md',
      md: 'How many numbers from 0 to 10¹⁸ have digit sum 50? Checking each one is impossible. But a number is just a string of digits, and the digits after the first difference from N can be anything.',
    },
    {
      t: 'why',
      problem: 'You must count the numbers up to a limit that follow a rule about their **digits**, and the limit may have 18 digits.',
      first: 'Loop from 0 to the limit and test each number.',
      hurts: 'At a hundred crore numbers a second, 10¹⁸ numbers would take over 30 years.',
      idea: 'Build the numbers digit by digit. The moment a digit is smaller than the limit\'s digit, everything after it is **free**, and a free tail can be counted without listing it.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Limit N', md: 'The largest number we may count.' },
        { term: 'Tight', md: 'So far every digit equals the limit\'s digit, so the next one may not pass it.' },
        { term: 'Free', md: 'The number is already below the limit, so the remaining digits can be anything.' },
        { term: 'Leading zeros', md: 'Zeros in front, so that all numbers have the same length: 7 becomes 007.' },
      ],
    },
    { t: 'viz', algo: 'dp3-digit-boxes', caption: 'Counting 0 to 352 in three blocks. Watch when the later boxes become free.' },
    {
      t: 'md',
      md: 'A rule about the digits fits into the same boxes. Now the digits must add up to 5.',
    },
    {
      t: 'steps',
      title: 'Two-digit practice: numbers up to 42 with digit sum 5',
      items: [
        { title: 'First digit 0, 1, 2 or 3', md: 'All are below 4, so the second digit is free. It must be 5, 4, 3 or 2.' },
        { title: 'Count them', md: '05, 14, 23, 32: one each, so 4 numbers.' },
        { title: 'First digit 4', md: 'Still tight: the second digit may be at most 2. We need 1, which is allowed: 41.' },
        { title: 'Total', md: '5 numbers. We looked at first digits, not at 43 numbers.' },
      ],
    },
    {
      t: 'viz',
      algo: 'dp3-digit-free',
      caption: 'Part 1: strings of k free digits (0–9, leading zeros allowed), counted by digit sum.',
      ask: [{ at: 'fill', nth: 15, q: 'dp3-q-digit-free' }],
    },
    {
      t: 'md',
      md: 'Now the bound. Pad every number to N\'s length. Go left to right while equal to N (**tight**). At each place, a digit d smaller than N\'s makes the number smaller than N for good, so the remaining places are free: add ways[remaining][sum still needed]. Then copy N\'s digit and continue. Finally, N itself.',
    },
    {
      t: 'viz',
      algo: 'dp3-digit-walk',
      caption: 'Part 2: each smaller digit opens a block of free tails; copying N\'s digit stays tight.',
      ask: [{ at: 'copy', nth: 2, q: 'dp3-q-digit-walk' }],
    },
    {
      t: 'md',
      md: 'A rule about neighbouring digits needs one more fact in the state: the **last digit**. Count 1 … N with no two equal neighbours: once below N, each later digit has 9 choices, anything but the one before it.',
    },
    {
      t: 'viz',
      algo: 'dp3-digit-norepeat',
      caption: 'Shorter numbers first, then the walk along N; N\'s own repeated digit stops the walk.',
      ask: [{ at: 'copy', nth: 1, q: 'dp3-q-digit-norepeat' }],
    },
    {
      t: 'idea',
      md: '**State = (place, tight, what the property needs).** Free tails are shared by every number that already dropped below N.',
      points: ['count(a..b) = count(0..b) − count(0..a − 1)', 'Extra state: sum so far, last digit, remainder mod k, started yet', 'Cost: digits × states × 10'],
    },
    {
      t: 'code',
      title: 'Memoised digit DP: numbers in [0, N] with digit sum S',
      code: {
        cpp: `string D; long long memo[20][200]; bool seen[20][200];
// pos = place, sum = sum still needed, tight = still equal to N
long long go(int pos, int sum, bool tight) {
    if (sum < 0) return 0;
    if (pos == (int)D.size()) return sum == 0;
    if (!tight && seen[pos][sum]) return memo[pos][sum];
    int hi = tight ? D[pos] - '0' : 9;
    long long r = 0;
    for (int d = 0; d <= hi; d++) r += go(pos + 1, sum - d, tight && d == hi);
    if (!tight) { seen[pos][sum] = true; memo[pos][sum] = r; }
    return r;
}
long long countUpTo(long long N, int S) { D = to_string(N); memset(seen, 0, sizeof seen); return go(0, S, true); }`,
        java: `String D; long[][] memo = new long[20][200]; boolean[][] seen = new boolean[20][200];
// pos = place, sum = sum still needed, tight = still equal to N
long go(int pos, int sum, boolean tight) {
    if (sum < 0) return 0;
    if (pos == D.length()) return sum == 0 ? 1 : 0;
    if (!tight && seen[pos][sum]) return memo[pos][sum];
    int hi = tight ? D.charAt(pos) - '0' : 9;
    long r = 0;
    for (int d = 0; d <= hi; d++) r += go(pos + 1, sum - d, tight && d == hi);
    if (!tight) { seen[pos][sum] = true; memo[pos][sum] = r; }
    return r;
}
long countUpTo(long N, int S) { D = Long.toString(N); seen = new boolean[20][200]; return go(0, S, true); }`,
        python: `from functools import lru_cache
def count_up_to(N, S):
    D = str(N)
    @lru_cache(None)
    def go(pos, need, tight):              # need = sum still needed
        if need < 0: return 0
        if pos == len(D): return 1 if need == 0 else 0
        hi = int(D[pos]) if tight else 9
        return sum(go(pos + 1, need - d, tight and d == hi) for d in range(hi + 1))
    return go(0, S, True)`,
        js: `function countUpTo(N, S) {
  const D = String(N), memo = new Map();
  // pos = place, need = sum still needed, tight = still equal to N
  function go(pos, need, tight) {
    if (need < 0) return 0;
    if (pos === D.length) return need === 0 ? 1 : 0;
    const key = pos * 1000 + need;
    if (!tight && memo.has(key)) return memo.get(key);
    const hi = tight ? +D[pos] : 9;
    let r = 0;
    for (let d = 0; d <= hi; d++) r += go(pos + 1, need - d, tight && d === hi);
    if (!tight) memo.set(key, r);
    return r;
  }
  return go(0, S, true);
}`,
        c: `char D[24]; int L; long long memo[20][200]; int seen[20][200];
/* pos = place, sum = sum still needed, tight = still equal to N */
long long go(int pos, int sum, int tight) {
    if (sum < 0) return 0;
    if (pos == L) return sum == 0;
    if (!tight && seen[pos][sum]) return memo[pos][sum];
    int hi = tight ? D[pos] - '0' : 9;
    long long r = 0;
    for (int d = 0; d <= hi; d++) r += go(pos + 1, sum - d, tight && d == hi);
    if (!tight) { seen[pos][sum] = 1; memo[pos][sum] = r; }
    return r;
}
long long count_up_to(long long N, int S) {
    sprintf(D, "%lld", N); L = strlen(D); memset(seen, 0, sizeof seen);
    return go(0, S, 1);
}`,
      },
    },
    {
      t: 'callout',
      kind: 'pitfall',
      md: 'Memoise only the **not tight** states, or key the memo by tight too: a tight state allows fewer digits, so sharing its answer with a free one is wrong. And when leading zeros matter (no equal neighbours, "contains a 0"), add a "started" flag.',
    },
    {
      t: 'world',
      items: [
        { place: 'Number plates and PINs', md: 'How many codes in a range avoid a certain pattern?' },
        { place: 'Meter readings', md: 'How many readings up to a value contain a given digit?' },
        { place: 'Contest problems', md: '"How many numbers from A to B…" with a huge B is nearly always this idea.' },
      ],
    },
    { t: 'check', ids: ['dp3-q-digit-tight', 'dp3-q-digit-range', 'dp3-q-digit-state', 'dp3-q-digit-zeros', 'dp3-q-digit-cost'] },
    {
      t: 'deeper',
      title: 'Why only one tight path exists',
      blocks: [
        {
          t: 'md',
          md: 'A number x ≤ N either equals N, or has a first place i where its digit is smaller than N\'s, with all earlier digits equal. That place splits [0, N] into disjoint blocks, one per (i, smaller digit), and inside a block the later digits are completely free. So tight states form a single path along N, and all the work is in the free states, which do not depend on N at all and can be shared between queries.',
        },
        {
          t: 'complexity',
          rows: [
            { op: 'Digit sum = S, up to N', time: 'O(L · S · 10)', space: 'O(L · S)', note: 'L = digits of N' },
            { op: 'Divisible by k', time: 'O(L · k · 10)', space: 'O(L · k)', note: 'state: remainder' },
            { op: 'No equal neighbours', time: 'O(L · 10 · 10)', space: 'O(L · 10)', note: 'state: last digit, started' },
          ],
        },
      ],
    },
  ],
}

export const treeDp: Page = {
  id: 'tree-dp',
  title: 'DP on trees',
  summary: 'Solve every subtree from its children\'s answers. One pass, children first, and each node returns a small tuple of answers.',
  minutes: 18,
  blocks: [
    {
      t: 'md',
      md: 'A company party: each employee has a fun score, but nobody comes if their direct boss comes. Which guests give the most fun? The org chart is a tree, and every subtree is a smaller copy of the same question.',
    },
    {
      t: 'why',
      problem: 'Data often has a boss-and-team shape: companies, folders, family trees. A decision about one person affects the people directly above and below.',
      first: 'Try every guest list, and drop those where a boss and a direct report both come.',
      hurts: '50 employees give over 10¹⁵ guest lists. The director cannot judge them, and neither can a computer.',
      idea: 'Ask each **manager** for the best result of their own team. They ask the people below them the same question, down to those who have no team.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Tree', md: 'Items joined so that each has one parent, except the root at the top.' },
        { term: 'Subtree', md: 'One node together with everything below it.' },
        { term: 'Leaf', md: 'A node with nobody below it.' },
        { term: 'Post-order', md: 'Finishing all the children before their parent.' },
      ],
    },
    {
      t: 'steps',
      title: 'A manager (fun 5) with two reports (fun 4 and 3)',
      items: [
        { title: 'Each report answers first', md: '"4 if I come, 0 if I don\'t." "3 if I come, 0 if I don\'t."' },
        { title: 'The manager comes', md: 'Both reports stay away: 5 + 0 + 0 = 5.' },
        { title: 'The manager stays away', md: 'Each report gives their better number: 4 + 3 = 7.' },
        { title: 'Pass both numbers up', md: 'The boss above needs 5 and 7, because the boss\'s own choice decides which one may be used.' },
      ],
    },
    {
      t: 'viz',
      algo: 'dp3-tree-mis',
      caption: 'Children finish first; each node keeps two numbers for its subtree.',
      ask: [{ at: 'node', nth: 6, q: 'dp3-q-mis-root' }],
    },
    {
      t: 'md',
      md: 'One number per node is not enough: the parent must know whether this node was taken. So each node returns **take** (it is in: children must be out) and **skip** (it is out: each child picks its better answer). That pair is the whole state.',
    },
    {
      t: 'md',
      md: 'The same pattern finds a tree\'s **diameter**. The longest path has one highest node, and there it joins the two deepest branches below. So each node returns its height and offers a + b, its two tallest branches, as a candidate.',
    },
    {
      t: 'viz',
      algo: 'dp3-tree-diameter',
      caption: 'Every path bends at exactly one node; the two compared children are the tallest branches.',
      ask: [{ at: 'node', nth: 7, q: 'dp3-q-diam' }],
    },
    {
      t: 'idea',
      md: '**A subtree is a subproblem.** Decide what a parent needs to know about a child, return exactly that, and combine children in a post-order pass.',
      points: ['State: dp[node][small flag] (taken, coloured, covered…)', 'Order: children before parents (post-order)', 'Answer: at the root, or the best over all nodes'],
    },
    {
      t: 'code',
      title: 'Independent set of greatest value (iterative, no deep recursion)',
      code: {
        cpp: `long long maxIndependent(int n, const vector<int>& val, const vector<vector<int>>& adj) {
    vector<int> order, par(n, -1); order.reserve(n);
    vector<int> st{0}; par[0] = 0;
    while (!st.empty()) {                            // DFS order from root 0
        int u = st.back(); st.pop_back(); order.push_back(u);
        for (int v : adj[u]) if (par[v] == -1) { par[v] = u; st.push_back(v); }
    }
    vector<long long> take(n), skip(n, 0);
    for (int k = n - 1; k >= 0; k--) {               // reversed: children first
        int u = order[k];
        take[u] += val[u];
        if (u != 0) {
            take[par[u]] += skip[u];
            skip[par[u]] += max(take[u], skip[u]);
        }
    }
    return max(take[0], skip[0]);
}`,
        java: `long maxIndependent(int n, int[] val, List<List<Integer>> adj) {
    int[] order = new int[n], par = new int[n];
    Arrays.fill(par, -1); par[0] = 0;
    int[] st = new int[n]; int top = 0, cnt = 0; st[top++] = 0;
    while (top > 0) {                                // DFS order from root 0
        int u = st[--top]; order[cnt++] = u;
        for (int v : adj.get(u)) if (par[v] == -1) { par[v] = u; st[top++] = v; }
    }
    long[] take = new long[n], skip = new long[n];
    for (int k = n - 1; k >= 0; k--) {               // reversed: children first
        int u = order[k];
        take[u] += val[u];
        if (u != 0) {
            take[par[u]] += skip[u];
            skip[par[u]] += Math.max(take[u], skip[u]);
        }
    }
    return Math.max(take[0], skip[0]);
}`,
        python: `def max_independent(n, val, adj):
    par = [-1] * n; par[0] = 0
    order, st = [], [0]
    while st:                                        # DFS order from root 0
        u = st.pop(); order.append(u)
        for v in adj[u]:
            if par[v] == -1:
                par[v] = u; st.append(v)
    take, skip = [0] * n, [0] * n
    for u in reversed(order):                        # children first
        take[u] += val[u]
        if u != 0:
            take[par[u]] += skip[u]
            skip[par[u]] += max(take[u], skip[u])
    return max(take[0], skip[0])`,
        js: `function maxIndependent(n, val, adj) {
  const par = new Array(n).fill(-1); par[0] = 0;
  const order = [], st = [0];
  while (st.length) {                                // DFS order from root 0
    const u = st.pop(); order.push(u);
    for (const v of adj[u]) if (par[v] === -1) { par[v] = u; st.push(v); }
  }
  const take = new Array(n).fill(0), skip = new Array(n).fill(0);
  for (let k = n - 1; k >= 0; k--) {                 // reversed: children first
    const u = order[k];
    take[u] += val[u];
    if (u !== 0) {
      take[par[u]] += skip[u];
      skip[par[u]] += Math.max(take[u], skip[u]);
    }
  }
  return Math.max(take[0], skip[0]);
}`,
        c: `/* adjacency in CSR form: neighbours of u are to[start[u] .. start[u + 1] - 1] */
long long max_independent(int n, const int *val, const int *start, const int *to,
                          int *order, int *par, int *st, long long *take, long long *skip) {
    for (int i = 0; i < n; i++) { par[i] = -1; take[i] = skip[i] = 0; }
    int top = 0, cnt = 0; st[top++] = 0; par[0] = 0;
    while (top) {                                    /* DFS order from root 0 */
        int u = st[--top]; order[cnt++] = u;
        for (int e = start[u]; e < start[u + 1]; e++)
            if (par[to[e]] == -1) { par[to[e]] = u; st[top++] = to[e]; }
    }
    for (int k = n - 1; k >= 0; k--) {               /* reversed: children first */
        int u = order[k];
        take[u] += val[u];
        if (u != 0) {
            take[par[u]] += skip[u];
            skip[par[u]] += take[u] > skip[u] ? take[u] : skip[u];
        }
    }
    return take[0] > skip[0] ? take[0] : skip[0];
}`,
      },
    },
    {
      t: 'callout',
      kind: 'pitfall',
      md: 'A path-shaped tree of 2 · 10⁵ nodes makes recursion 2 · 10⁵ calls deep, which overflows the stack in Java, Python and often C++. Visit nodes in DFS order with your own stack, then process that order backwards, as the code does.',
    },
    {
      t: 'world',
      items: [
        { place: 'Folder sizes', md: 'A folder\'s size is its own files plus the sizes its subfolders report.' },
        { place: 'Company budgets', md: 'Each department adds up its teams before reporting upwards.' },
        { place: 'Network cables', md: 'The longest path in a tree-shaped network shows the worst delay between two machines.' },
      ],
    },
    { t: 'check', ids: ['dp3-q-tree-why2', 'dp3-q-tree-order', 'dp3-q-tree-value', 'dp3-q-tree-diam-rule', 'dp3-q-tree-fill'] },
    {
      t: 'deeper',
      title: 'Merging children, and the subtree knapsack',
      blocks: [
        {
          t: 'md',
          md: 'Some tree DPs keep an array per node, such as dp[u][k] = the best using exactly k nodes of u\'s subtree. Merging a child into its parent is a small knapsack over sizes. Bound each loop by the sizes seen so far, not by n: every pair of nodes is then merged once, at their lowest common ancestor, so the whole DP is O(n²), not O(n³). With a limit K on k, it is O(n · K).',
        },
        {
          t: 'complexity',
          rows: [
            { op: 'Independent set, vertex cover', time: 'O(n)', space: 'O(n)', note: 'take / skip' },
            { op: 'Diameter', time: 'O(n)', space: 'O(n)', note: 'two tallest branches' },
            { op: 'Subtree knapsack', time: 'O(n²) or O(n · K)', space: 'O(n · K)', note: 'loops bounded by sizes' },
          ],
        },
      ],
    },
  ],
}

export const rerooting: Page = {
  id: 'rerooting',
  title: 'Rerooting',
  summary: 'The answer for every node as the root, in O(n): one pass down for the root, one pass across to move the root edge by edge.',
  minutes: 18,
  blocks: [
    {
      t: 'md',
      md: 'Where should a town put its hospital so that the total distance to all houses is smallest? You need the sum of distances from every node, not just one. Running a search from each node is O(n²): 10¹⁰ steps for 10⁵ houses.',
    },
    {
      t: 'why',
      problem: 'A tree DP gives the answer for **one** chosen root. But the town has 10⁵ houses, and you want the best place among all of them.',
      first: 'Take each house in turn as the root and run the whole tree DP again.',
      hurts: '10⁵ runs over 10⁵ houses are 10¹⁰ steps. Yet two neighbouring houses have almost the same answer.',
      idea: 'Work out one house fully. Then walk to the house **next door** and correct only what changed by crossing that one street.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Root', md: 'The node we treat as the top. Any node of a tree can play this part.' },
        { term: 'size[c]', md: 'How many nodes are in the subtree of c, with c itself.' },
        { term: 'Down answer', md: 'What a node knows from its own subtree.' },
        { term: 'Up answer', md: 'What the rest of the tree, outside that subtree, tells it.' },
      ],
    },
    {
      t: 'steps',
      title: 'Four houses in a line: A, B, C, D',
      items: [
        { title: 'Stand at A', md: 'The distances are 1, 2 and 3. Total 6.' },
        { title: 'Walk to B', md: 'B, C and D are each 1 closer: −3.' },
        { title: 'Look behind you', md: 'Only A is now 1 farther: +1.' },
        { title: 'The new total', md: '6 − 3 + 1 = 4. Check from B: 1 + 1 + 2 = 4. No new search was needed.' },
      ],
    },
    {
      t: 'viz',
      algo: 'dp3-reroot',
      caption: 'Pass 1 works upward from the leaves; pass 2 moves the root one edge at a time.',
      ask: [{ at: 'root', nth: 1, q: 'dp3-q-reroot-move' }],
    },
    {
      t: 'md',
      md: 'Moving the root from u to its child c changes only one edge. The size[c] nodes on c\'s side get 1 closer; the other n − size[c] get 1 farther. So **ans[c] = ans[u] − size[c] + (n − size[c])**, in O(1).',
    },
    {
      t: 'md',
      md: 'When the combine is a max, removing c from u\'s answer is not a subtraction. Keep each node\'s **two best** branches: if c gave the best one, use the second. That gives the farthest node from every node.',
    },
    {
      t: 'viz',
      algo: 'dp3-reroot-far',
      caption: 'up[c] is the best way out of c through its parent; d2 covers the case where d1 goes through c.',
      ask: [{ at: 'across', nth: 1, q: 'dp3-q-reroot-up' }],
    },
    {
      t: 'idea',
      md: '**Down answers plus "everything except my subtree".** The second pass hands each child the answer of the rest of the tree.',
      points: ['Pass 1 (post-order): subtree answers', 'Pass 2 (pre-order): up[c] from up[parent] and siblings', 'Sum-like: subtract; max-like: keep the top two, or prefix and suffix'],
    },
    {
      t: 'code',
      title: 'Sum of distances from every node',
      code: {
        cpp: `vector<long long> sumOfDistances(int n, const vector<vector<int>>& adj) {
    vector<int> order, par(n, -1); vector<int> st{0}; par[0] = 0;
    while (!st.empty()) {
        int u = st.back(); st.pop_back(); order.push_back(u);
        for (int v : adj[u]) if (par[v] == -1) { par[v] = u; st.push_back(v); }
    }
    vector<long long> sz(n, 1), down(n, 0), ans(n);
    for (int k = n - 1; k > 0; k--) {                // pass 1: children first
        int u = order[k];
        sz[par[u]] += sz[u];
        down[par[u]] += down[u] + sz[u];
    }
    ans[0] = down[0];
    for (int k = 1; k < n; k++) {                    // pass 2: parents first
        int c = order[k];
        ans[c] = ans[par[c]] - sz[c] + (n - sz[c]);
    }
    return ans;
}`,
        java: `long[] sumOfDistances(int n, List<List<Integer>> adj) {
    int[] order = new int[n], par = new int[n], st = new int[n];
    Arrays.fill(par, -1); par[0] = 0;
    int top = 0, cnt = 0; st[top++] = 0;
    while (top > 0) {
        int u = st[--top]; order[cnt++] = u;
        for (int v : adj.get(u)) if (par[v] == -1) { par[v] = u; st[top++] = v; }
    }
    long[] sz = new long[n], down = new long[n], ans = new long[n];
    Arrays.fill(sz, 1);
    for (int k = n - 1; k > 0; k--) {                // pass 1: children first
        int u = order[k];
        sz[par[u]] += sz[u];
        down[par[u]] += down[u] + sz[u];
    }
    ans[0] = down[0];
    for (int k = 1; k < n; k++) {                    // pass 2: parents first
        int c = order[k];
        ans[c] = ans[par[c]] - sz[c] + (n - sz[c]);
    }
    return ans;
}`,
        python: `def sum_of_distances(n, adj):
    par = [-1] * n; par[0] = 0
    order, st = [], [0]
    while st:
        u = st.pop(); order.append(u)
        for v in adj[u]:
            if par[v] == -1:
                par[v] = u; st.append(v)
    sz, down, ans = [1] * n, [0] * n, [0] * n
    for u in reversed(order[1:]):                    # pass 1: children first
        sz[par[u]] += sz[u]
        down[par[u]] += down[u] + sz[u]
    ans[0] = down[0]
    for c in order[1:]:                              # pass 2: parents first
        ans[c] = ans[par[c]] - sz[c] + (n - sz[c])
    return ans`,
        js: `function sumOfDistances(n, adj) {
  const par = new Array(n).fill(-1); par[0] = 0;
  const order = [], st = [0];
  while (st.length) {
    const u = st.pop(); order.push(u);
    for (const v of adj[u]) if (par[v] === -1) { par[v] = u; st.push(v); }
  }
  const sz = new Array(n).fill(1), down = new Array(n).fill(0), ans = new Array(n).fill(0);
  for (let k = n - 1; k > 0; k--) {                  // pass 1: children first
    const u = order[k];
    sz[par[u]] += sz[u];
    down[par[u]] += down[u] + sz[u];
  }
  ans[0] = down[0];
  for (let k = 1; k < n; k++) {                      // pass 2: parents first
    const c = order[k];
    ans[c] = ans[par[c]] - sz[c] + (n - sz[c]);
  }
  return ans;
}`,
        c: `/* order[] is a DFS order from root 0 and par[] the parents (see the tree DP lesson) */
void sum_of_distances(int n, const int *order, const int *par,
                      long long *sz, long long *down, long long *ans) {
    for (int i = 0; i < n; i++) { sz[i] = 1; down[i] = 0; }
    for (int k = n - 1; k > 0; k--) {                /* pass 1: children first */
        int u = order[k];
        sz[par[u]] += sz[u];
        down[par[u]] += down[u] + sz[u];
    }
    ans[0] = down[0];
    for (int k = 1; k < n; k++) {                    /* pass 2: parents first */
        int c = order[k];
        ans[c] = ans[par[c]] - sz[c] + (n - sz[c]);
    }
}`,
      },
    },
    {
      t: 'callout',
      kind: 'pitfall',
      md: 'Sums of distances reach about n²/2 = 5 · 10⁹ for n = 10⁵, past a 32-bit int. Use 64-bit integers for every sum.',
    },
    {
      t: 'world',
      items: [
        { place: 'Choosing a site', md: 'A hospital, warehouse or server placed so that total travel is smallest.' },
        { place: 'Meeting points', md: 'The house from which even the farthest friend has the shortest trip.' },
        { place: 'Any "for every node" question', md: 'If one root is easy on a tree, all roots are usually possible in the same time.' },
      ],
    },
    { t: 'check', ids: ['dp3-q-rr-why', 'dp3-q-rr-formula', 'dp3-q-rr-top2', 'dp3-q-rr-passes', 'dp3-q-rr-fill'] },
    {
      t: 'deeper',
      title: 'Rerooting any combine',
      blocks: [
        {
          t: 'md',
          md: 'In general, a node\'s answer combines one value per neighbour. For child c, the value coming from the parent side is the combine of up[u] and every sibling except c. Precompute prefix and suffix combines over u\'s children: the "all but c" value is prefix[before c] ⊕ suffix[after c]. This works for any associative combine (max, gcd, products modulo a prime) with no inverse needed, and keeps the whole thing O(n).',
        },
        {
          t: 'complexity',
          rows: [
            { op: 'Sum of distances, all roots', time: 'O(n)', space: 'O(n)', note: 'subtract and add' },
            { op: 'Farthest node, all roots', time: 'O(n)', space: 'O(n)', note: 'top two branches' },
            { op: 'Any associative combine', time: 'O(n)', space: 'O(n)', note: 'prefix and suffix over children' },
          ],
        },
      ],
    },
  ],
}
