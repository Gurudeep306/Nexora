import type { Page } from '../../../types'

/* Dynamic programming III, lessons 1–5: bitmask DP, subsets of subsets, digit DP, DP on trees, rerooting. */

export const bitmaskDp: Page = {
  id: 'bitmask-dp',
  title: 'Bitmask DP',
  summary: 'When n is about 20, a set of chosen items fits in one integer. The state is "which items are used", and the order inside the set stops mattering.',
  minutes: 23,
  blocks: [
    {
      t: 'md',
      md: 'A delivery van starts at the depot, visits 3 shops and comes back. That is 3! = 6 orders to try, but 19 shops have 19! ≈ 10¹⁷. Yet two tours that have visited the same set and stand at the same shop can finish in exactly the same ways.',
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
      t: 'think',
      items: [
        { ask: 'What is lost if I forget the order of the visits?', md: 'Nothing that matters now. The road ahead depends on where I stand and which shops are left.' },
        { ask: 'So what do I have to remember?', md: 'The set of visited shops, and the last one. For each such pair, only the shortest way there.' },
        { ask: 'How many pairs are there?', md: 'For 19 shops about 1 crore, against 10¹⁷ orders. That is possible.' },
        { ask: 'How can a set be the index of a table?', md: 'Give each shop a switch, 0 or 1. The row of switches is a number.' },
        { ask: 'So what is the method?', md: 'A table with one entry per set and last shop, filled from small sets to large ones. This is **bitmask DP**.' },
      ],
    },
    {
      t: 'md',
      md: 'A set of n items is an **n-bit integer**: bit i is 1 when item i is in. `S | (1 << i)` adds i, `S & (1 << i)` tests it, `S ^ (1 << i)` removes it. So best[S][j] is an ordinary 2D array of size 2ⁿ × n, and a smaller set is always a smaller number, so increasing S is a valid order.',
    },
    {
      t: 'steps',
      title: 'Read and change the set {0, 1, 3}',
      items: [
        { title: 'Write it', md: 'Switches 3, 2, 1, 0 are 1 0 1 1. That is 8 + 2 + 1 = 11.' },
        { title: 'Is 2 in it?', md: 'The switch worth 4 is off. No.' },
        { title: 'Add 2', md: '11 + 4 = 15, or 1 1 1 1.' },
        { title: 'Take 0 out again', md: '15 − 1 = 14, or 1 1 1 0. The set {1, 2, 3} is just the number 14.' },
      ],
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
      t: 'examples',
      items: [
        { title: 'Three people, three jobs', ask: 'Hours for jobs 1, 2, 3: Asha 9, 2, 7. Ravi 6, 4, 3. Meena 5, 8, 1. Each does one job. What is the smallest total?', work: ['Asha takes job 2 for 2 hours. Her other jobs cost 7 or more.', 'Then Ravi 1 and Meena 3: 6 + 1 = 7. Or Ravi 3 and Meena 1: 3 + 5 = 8.', '2 + 7 = 9.'], answer: '9 hours' },
        { title: 'How big is the table?', ask: 'A tour visits 10 places. The table has one entry for each set of places and each last place. How many entries?', work: ['Sets: 2 × 2 × … ten times, which is 1,024.', 'Last places: 10.'], answer: '10,240' },
      ],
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
  minutes: 20,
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
      t: 'viz',
      algo: 'dp3-two-cars',
      caption: 'Half of the tests are for nothing, and it gets worse with more friends.',
    },
    {
      t: 'md',
      md: 'So avoid the groups that do not fit. Here is a way to jump from one good group to the next.',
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
      t: 'think',
      items: [
        { ask: 'How do I list all numbers downwards?', md: 'Subtract 1 each time: 1011, 1010, 1001, 1000, 0111.' },
        { ask: 'What goes wrong at 0111?', md: 'It uses friend 2, who is not in the group. Subtracting 1 turned on a switch that is not allowed.' },
        { ask: 'Can I repair it at once?', md: 'Yes. Switch off everything that is not allowed: 0111 becomes 0011.' },
        { ask: 'Did I jump over a good group?', md: 'No. Between 1000 and 0011, every number has friend 2 in it.' },
        { ask: 'So what is the method?', md: 'Subtract 1, then keep only the allowed bits, until 0. This walks through all **submasks**, largest first.' },
      ],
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
      t: 'steps',
      title: 'Add up over all subgroups of two friends. Values: 00 → 1, 01 → 2, 10 → 3, 11 → 4',
      items: [
        { title: 'Round for friend 0', md: 'Each group with friend 0 adds its partner without friend 0. 01 becomes 2 + 1 = 3, and 11 becomes 4 + 3 = 7.' },
        { title: 'Round for friend 1', md: '10 becomes 3 + 1 = 4. 11 becomes 7 + 3 = 10.' },
        { title: 'Check 11', md: 'Its subgroups are worth 1 + 2 + 3 + 4 = 10. Correct.' },
        { title: 'What we saved', md: '4 additions. Doing each group alone would take 5, and the gap grows fast.' },
      ],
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
      t: 'examples',
      items: [
        { title: 'Subgroups of 110', ask: 'List them with the subtract-and-keep rule.', work: ['110 − 1 = 101. Keep the allowed bits: 100.', '100 − 1 = 011. Keep the allowed bits: 010.', '010 − 1 = 001. Keep the allowed bits: 000.'], answer: '110, 100, 010, 000' },
        { title: 'Two cars', ask: 'Three friends share a red car and a blue car. A car may stay empty. In how many ways can they sit?', work: ['Choose who sits in the red car: any subgroup of the three.', '2 × 2 × 2 = 8. The blue car takes the rest.'], answer: '8' },
      ],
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
  minutes: 23,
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
      t: 'think',
      items: [
        { ask: 'What do I really look at when I check a number?', md: 'Its digits, not its size. So build the numbers digit by digit.' },
        { ask: 'When does the limit matter?', md: 'Only while my digits equal those of the limit. With limit 352, after 34 the last digit is free.' },
        { ask: 'What do 21_, 12_ and 30_ have in common?', md: 'All are below the limit, and all have used digit sum 3. The same last digits fit all of them.' },
        { ask: 'So what must I remember?', md: 'How many places are left, what sum is still missing, and whether I am still level with the limit.' },
        { ask: 'So what is the method?', md: 'Count once for each such state and use it for all numbers that share it. This is **digit DP**.' },
      ],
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
      t: 'steps',
      title: 'How many numbers from 1 to 25 have no two equal neighbours?',
      items: [
        { title: 'One digit', md: '1 to 9: nothing to compare. 9 numbers.' },
        { title: 'First digit 1', md: 'Below 2, so the second digit is free, but not 1: 9 numbers.' },
        { title: 'First digit 2', md: 'Level with the limit. The second digit is 0 to 5, but not 2: 5 numbers.' },
        { title: 'Add up', md: 'That makes 23. Check: only 11 and 22 are missing from the 25.' },
      ],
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
      t: 'examples',
      items: [
        { title: 'Digit sum 3', ask: 'How many numbers from 0 to 99 have digit sum 3?', work: ['Write each with two places. Both are free, because 99 is the largest.', 'The first digit can be 0, 1, 2 or 3, and the second is then fixed.'], answer: '4: 03, 12, 21 and 30' },
        { title: 'From 30 to 60', ask: 'How many numbers from 30 to 60 contain the digit 5?', work: ['Count from 0 and subtract. Up to 60: 5, 15, 25, 35, 45, and 50 to 59. That is 15.', 'Up to 29: 5, 15 and 25. That is 3.'], answer: '12' },
      ],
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
  minutes: 22,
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
      t: 'viz',
      algo: 'dp3-party',
      caption: 'Whole levels are a tempting rule. The best list breaks it.',
    },
    {
      t: 'md',
      md: 'No rule for the whole tree works. So start small, with one manager and two reports.',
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
      t: 'think',
      items: [
        { ask: 'Where can I decide safely?', md: 'At the bottom. Someone without reports has nobody below to think about.' },
        { ask: 'What does a boss need from a whole team?', md: 'Not the guest list. Only how much fun that team can bring.' },
        { ask: 'Is one number enough?', md: 'No. If the boss comes, the report must stay away. So I need the best with the report, and the best without.' },
        { ask: 'Do two teams of one boss disturb each other?', md: 'No, they are connected only through the boss. So their numbers can simply be added.' },
        { ask: 'So what is the method?', md: 'From the leaves up, each person hands two numbers to the boss. This is **tree DP**.' },
      ],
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
      t: 'steps',
      title: 'The longest path in a small tree',
      items: [
        { title: 'The tree', md: 'R has two children, A and B. A has a child C.' },
        { title: 'Heights from below', md: 'C and B are leaves: 0. A is 1 above its deepest leaf.' },
        { title: 'At R', md: 'One branch goes down 2 steps (A, C), the other 1 step (B). A path that bends at R has 2 + 1 = 3 steps.' },
        { title: 'At A', md: 'It has only one branch: 1 step. The longest path is C, A, R, B.' },
      ],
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
      t: 'examples',
      items: [
        { title: 'A chain of bosses', ask: 'Four people in one line of command bring 4, 1, 2 and 9. Nobody comes with their direct boss. What is the most fun?', work: ['From the bottom: 9 with, 0 without.', 'Next: 2 with, 9 without. Then 1 + 9 = 10 with, 9 without.', 'The top: 4 + 9 = 13 with, 10 without.'], answer: '13' },
        { title: 'Three branches', ask: 'Below a node hang branches of 3, 2 and 2 steps. How long is the longest path that bends there?', work: ['A path can use only two branches.', 'Take the two longest: 3 + 2.'], answer: '5 steps' },
      ],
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
  minutes: 22,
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
      t: 'viz',
      algo: 'dp3-hospital',
      caption: 'Look at the change from one row to the next, not only at the totals.',
    },
    {
      t: 'md',
      md: 'Walk along the road once more, and count who comes closer.',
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
      t: 'think',
      items: [
        { ask: 'How different are two neighbouring houses?', md: 'Hardly. When I walk one street, every other house gets exactly 1 closer or 1 farther.' },
        { ask: 'Who gets closer?', md: 'Everybody on the side I walk to. That is the size of that part of the tree.' },
        { ask: 'Who gets farther?', md: 'All the others, so n minus that size.' },
        { ask: 'What must I know before I start walking?', md: 'The full answer for one house, and the size of every part. One pass from the leaves gives both.' },
        { ask: 'So what is the method?', md: 'Solve one root, then move the root street by street and correct the answer. This is **rerooting**.' },
      ],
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
      t: 'steps',
      title: 'The farthest house, on the line A, B, C, D',
      items: [
        { title: 'From A', md: 'D, 3 streets away.' },
        { title: 'From B, looking away from A', md: 'D is 2 streets away.' },
        { title: 'From B, looking back', md: 'A is 1 street away. The larger is 2.' },
        { title: 'What each house needs', md: 'The best below it, and the best through its parent. The second one is handed down in the second pass.' },
      ],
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
      t: 'examples',
      items: [
        { title: 'A village with one square', ask: 'Four houses are each joined to the square and to nothing else. The square counts as a place too. What are the totals from the square and from a house?', work: ['From the square: 1 + 1 + 1 + 1 = 4.', 'Walk to a house: 1 place gets closer, 4 get farther: 4 − 1 + 4 = 7.', 'Check: the square is 1 away and the other three houses 2 each.'], answer: '4 and 7' },
        { title: 'Meeting point', ask: 'Five friends live along one road, one street apart. Who has the shortest way to the farthest friend?', work: ['The farthest friend is 4, 3, 2, 3 and 4 streets away.', 'The smallest is 2.'], answer: 'the one in the middle' },
      ],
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
