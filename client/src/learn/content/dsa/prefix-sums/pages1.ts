import type { Page } from '../../../types'

/* Prefix sums, lessons 1–4: running totals, range sums, prefix sums with a hash map, balances and remainders. */

export const runningTotals: Page = {
  id: 'running-totals',
  title: 'Running totals',
  summary: 'Each prefix sum is the one before it plus one value, so one pass builds them all.',
  minutes: 8,
  blocks: [
    {
      t: 'md',
      md: `A cricket scoreboard shows the **total after every over**, not just each over's runs. After over 7 you can read the score at once, without adding seven numbers again. That running total is a **prefix sum**, and it powers this whole chapter.`,
    },
    {
      t: 'viz',
      algo: 'pre-running',
      caption: 'P[i + 1] = P[i] + a[i]. Each new cell reuses the one before it. Pause and predict the fourth one.',
      ask: [{ at: 'add', nth: 4, q: 'pre-q-p4' }],
    },
    {
      t: 'md',
      md: `**P[i] is the sum of the first i values**: a[0] + … + a[i − 1]. So P[0] = 0 (no values), and P[n] is the total.

The array P has **n + 1** cells. The extra cell at the front, P[0] = 0, removes every "is this the first element?" special case in the lessons that follow.`,
    },
    {
      t: 'idea',
      md: 'A prefix sum stores the total so far, **so each one costs a single addition on top of the previous one**.',
      points: ['P[0] = 0', 'P[i + 1] = P[i] + a[i]', 'n values → n + 1 prefix sums, built in O(n)'],
    },
    {
      t: 'code',
      title: 'Build the prefix array',
      code: {
        cpp: `vector<long long> P(n + 1, 0);           // long long: sums grow past 2^31
for (int i = 0; i < n; i++) P[i + 1] = P[i] + a[i];`,
        java: `long[] P = new long[n + 1];                // long: sums grow past 2^31
for (int i = 0; i < n; i++) P[i + 1] = P[i] + a[i];`,
        python: `P = [0] * (n + 1)
for i in range(n):
    P[i + 1] = P[i] + a[i]
# or: from itertools import accumulate; P = [0, *accumulate(a)]`,
        js: `const P = new Array(n + 1).fill(0);        // safe up to 2^53
for (let i = 0; i < n; i++) P[i + 1] = P[i] + a[i];`,
        c: `long long *P = calloc(n + 1, sizeof(long long));
for (int i = 0; i < n; i++) P[i + 1] = P[i] + a[i];`,
      },
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'Overflow',
      md: '2·10⁵ values of 10⁹ sum to 2·10¹⁴, far past a 32-bit `int`. Store prefix sums in `long long` / `long` from the start.',
    },
    { t: 'check', ids: ['pre-q-def', 'pre-q-p0', 'pre-q-size', 'pre-q-build-cost', 'pre-q-overflow', 'pre-q-recover'] },
    {
      t: 'deeper',
      title: 'Two conventions, and getting a back from P',
      blocks: [
        {
          t: 'md',
          md: `**Exclusive vs inclusive.** This course uses P with n + 1 cells, where P[i] excludes a[i]. Some code keeps n cells with S[i] = a[0] + … + a[i] (inclusive). Both work, but the inclusive form needs \`if (l == 0)\` checks in every range formula. Pick one convention and never mix them in one program.

**Going back.** a[i] = P[i + 1] − P[i]. So P holds exactly the same information as a: building prefix sums and taking differences undo each other, the discrete twin of integration and differentiation. Lesson 5 uses the opposite direction.

**In place.** If a is not needed afterwards, \`a[i] += a[i − 1]\` for i = 1 … n − 1 turns a into its inclusive prefix sums with no extra memory.`,
        },
      ],
    },
  ],
}

export const rangeSum: Page = {
  id: 'range-sum',
  title: 'Range sum in O(1)',
  summary: 'The sum of a[l..r] is P[r + 1] − P[l]: two lookups instead of a loop, however long the range.',
  minutes: 10,
  blocks: [
    {
      t: 'md',
      md: `An app shows daily steps for a year. Users ask "how many steps from day 40 to day 300?", thousands of times. Adding 261 numbers per question is slow. With prefix sums, every answer is **one subtraction**.`,
    },
    {
      t: 'viz',
      algo: 'pre-range',
      caption: 'The total up to r, minus the total before l. Watch the meters: a loop adds every cell, the prefix array always does 2 lookups.',
      ask: [{ at: 'answer', nth: 2, q: 'pre-q-range-18' }],
    },
    {
      t: 'md',
      md: `P[r + 1] is the sum of a[0..r]. P[l] is the sum of a[0..l − 1], the part **before** the range. Subtract, and only a[l..r] is left:

**sum(a[l..r]) = P[r + 1] − P[l]**

Build once in O(n), then answer each of q queries in O(1): **O(n + q)** in total instead of O(n · q).`,
    },
    {
      t: 'idea',
      md: 'A range is a long prefix minus a short prefix, **so any range sum costs two lookups**.',
      points: ['sum(l..r) = P[r + 1] − P[l]', 'build O(n), query O(1)', 'the array must not change between queries'],
    },
    {
      t: 'viz',
      algo: 'pre-balance',
      caption: 'The balance point: left sum = right sum. With the total known, the right side is total − left − a[i], so each index is checked in O(1).',
    },
    {
      t: 'code',
      title: 'Answer range queries',
      code: {
        cpp: `long long rangeSum(const vector<long long>& P, int l, int r) {
    return P[r + 1] - P[l];          // sum of a[l..r], both ends included
}`,
        java: `static long rangeSum(long[] P, int l, int r) {
    return P[r + 1] - P[l];          // sum of a[l..r], both ends included
}`,
        python: `def range_sum(P, l, r):
    return P[r + 1] - P[l]           # sum of a[l..r], both ends included`,
        js: `const rangeSum = (P, l, r) => P[r + 1] - P[l];   // sum of a[l..r]`,
        c: `long long range_sum(const long long *P, int l, int r) {
    return P[r + 1] - P[l];          /* sum of a[l..r], both ends included */
}`,
      },
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'Off by one',
      md: 'Writing `P[r] − P[l]` drops a[r]; writing `P[r + 1] − P[l − 1]` adds a[l − 1]. Test the formula on a range of length 1: sum(i..i) must equal a[i].',
    },
    { t: 'check', ids: ['pre-q-formula', 'pre-q-len1', 'pre-q-cost', 'pre-q-update', 'pre-q-balance', 'pre-q-avg'] },
    {
      t: 'deeper',
      title: 'Why it is correct, and when the array changes',
      blocks: [
        {
          t: 'derive',
          title: 'sum(a[l..r]) from prefix sums',
          lines: [
            { tex: 'P[r+1] = a_0 + \\dots + a_{l-1} + a_l + \\dots + a_r', why: 'definition of P' },
            { tex: 'P[l] = a_0 + \\dots + a_{l-1}', why: 'definition of P' },
            { tex: 'P[r+1] - P[l] = a_l + \\dots + a_r', why: 'the shared front part cancels' },
          ],
          result: 'Exact for any integers, including negatives. Only subtraction is needed, which is why the same trick works for XOR (lesson 7) but not for maximum.',
        },
        {
          t: 'md',
          md: `**Updates break it.** Changing a[i] changes P[i + 1 … n]: O(n) per update. If values change between queries, use a **Fenwick tree** or **segment tree** (Range queries chapter): O(log n) for both.

**Maximum or minimum** of a range cannot be found this way: you cannot "subtract" a maximum. Those use sparse tables or segment trees.`,
        },
      ],
    },
  ],
}

export const prefixMap: Page = {
  id: 'prefix-map',
  title: 'Prefix sums with a hash map',
  summary: 'A subarray sums to k exactly when two prefix sums differ by k. Store the prefix sums seen so far and look up P − k.',
  minutes: 12,
  blocks: [
    {
      t: 'md',
      md: `"Count the subarrays whose sum is k." Checking every subarray is O(n²). With negative numbers a sliding window fails too. One more idea fixes it: a subarray is the **difference of two prefix sums**, and a hash map finds the matching one in O(1).`,
    },
    {
      t: 'viz',
      algo: 'pre-subarray-k',
      caption: 'At each index, ask the map: how many earlier prefixes equal P − k? Each one is the start of a subarray ending here.',
      ask: [{ at: 'hit', nth: 2, q: 'pre-q-hit-count' }],
    },
    {
      t: 'md',
      md: `sum(a[i..j]) = P[j + 1] − P[i] = k means **P[i] = P[j + 1] − k**.

So walk left to right with the running sum P. The number of subarrays ending here with sum k is **the number of earlier prefixes equal to P − k**. Keep those counts in a map, starting with {0: 1} for the empty prefix.`,
    },
    {
      t: 'idea',
      md: 'Turn "find a subarray with property X" into "find an earlier prefix that pairs with this one", **so one pass with a map replaces the O(n²) search**.',
      points: ['need = P − k', 'count: map of prefix → how many', 'longest: map of prefix → first index', 'start with the empty prefix 0'],
    },
    {
      t: 'viz',
      algo: 'pre-longest-k',
      caption: 'For the longest subarray, store the first index of each prefix and never overwrite it: the earliest start gives the longest length.',
    },
    {
      t: 'code',
      title: 'Count subarrays with sum k',
      code: {
        cpp: `long long countK(const vector<int>& a, long long k) {
    unordered_map<long long, long long> seen{{0, 1}};
    long long P = 0, count = 0;
    for (int x : a) {
        P += x;
        if (auto it = seen.find(P - k); it != seen.end()) count += it->second;
        seen[P]++;                      // after the lookup
    }
    return count;
}`,
        java: `static long countK(int[] a, long k) {
    Map<Long, Long> seen = new HashMap<>();
    seen.put(0L, 1L);
    long P = 0, count = 0;
    for (int x : a) {
        P += x;
        count += seen.getOrDefault(P - k, 0L);
        seen.merge(P, 1L, Long::sum);   // after the lookup
    }
    return count;
}`,
        python: `def count_k(a, k):
    seen, P, count = {0: 1}, 0, 0
    for x in a:
        P += x
        count += seen.get(P - k, 0)
        seen[P] = seen.get(P, 0) + 1    # after the lookup
    return count`,
        js: `function countK(a, k) {
  const seen = new Map([[0, 1]]);
  let P = 0, count = 0;
  for (const x of a) {
    P += x;
    count += seen.get(P - k) ?? 0;
    seen.set(P, (seen.get(P) ?? 0) + 1);   // after the lookup
  }
  return count;
}`,
        c: `/* C has no map: sort the n + 1 prefix sums with their indices, or
   use an open-addressing table (see the Hashing chapter). With small
   values, an offset array works: seen[P + OFFSET]. */
long long count_k(const int *a, int n, int k, long long *seen, int OFFSET) {
    seen[OFFSET] = 1;
    long long P = 0, count = 0;
    for (int i = 0; i < n; i++) {
        P += a[i];
        long long need = P - k + OFFSET;
        if (need >= 0 && need <= 2 * OFFSET) count += seen[need];
        seen[P + OFFSET]++;
    }
    return count;
}`,
      },
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'Forgetting {0: 1}',
      md: 'Without the empty prefix, subarrays that start at index 0 are never counted. For a = [7], k = 7 the answer is 1, and it only comes from P − k = 0.',
    },
    { t: 'check', ids: ['pre-q-need', 'pre-q-empty', 'pre-q-negatives', 'pre-q-order', 'pre-q-longest-first', 'pre-q-count-small'] },
    {
      t: 'deeper',
      title: 'Why a sliding window fails, and the costs',
      blocks: [
        {
          t: 'md',
          md: `**Sliding windows need monotonic sums.** With positive values only, growing a window raises its sum and shrinking lowers it, so two pointers work in O(n) and O(1) memory (Sliding window chapter). One negative value breaks this: a longer window can have a smaller sum, and no pointer move is safe. Prefix sums with a map do not care about signs.

**Cost.** O(n) expected time and O(n) memory for the map. Under adversarial tests use a seeded hash (Hashing chapter), or sort the prefix sums and binary search for O(n log n).

**Order matters.** Look up P − k *before* inserting P. Otherwise, for k = 0, every position would count the empty subarray ending at itself.`,
        },
      ],
    },
  ],
}

export const balanceRemainder: Page = {
  id: 'balance-remainder',
  title: 'Balances and remainders',
  summary: 'Recode the values, then look for equal prefixes: equal 0s and 1s become sum 0, and divisible by k becomes equal remainders.',
  minutes: 11,
  blocks: [
    {
      t: 'md',
      md: `Many problems hide the prefix-map pattern. "Longest stretch with as many 0s as 1s." "Count subarrays whose sum is divisible by 5." Neither mentions a target sum, but one small **recoding** turns each into "find two equal prefixes".`,
    },
    {
      t: 'viz',
      algo: 'pre-zero-one',
      caption: 'Count a 1 as +1 and a 0 as −1. A stretch with equal 0s and 1s adds up to 0, so it sits between two equal balances.',
      ask: [{ at: 'hit', nth: 5, q: 'pre-q-zo-len' }],
    },
    {
      t: 'md',
      md: `**Balance.** With 0 → −1, "equal counts" means "sum 0", and a sum of 0 between i and j means **P[i] = P[j + 1]**. For the longest stretch, keep the **first** index of each balance.

**Remainders.** P[j + 1] − P[i] is divisible by k exactly when **P[j + 1] mod k = P[i] mod k**. Count each remainder; there are only k of them, so an array works.`,
    },
    {
      t: 'idea',
      md: 'Recode the values so the condition becomes "two prefixes are equal", **then count or locate equal prefixes with a map**.',
      points: ['0/1 balance → treat 0 as −1', 'divisible by k → equal remainders', 'a remainder group of size c gives c(c − 1)/2 pairs'],
    },
    {
      t: 'viz',
      algo: 'pre-mod-k',
      caption: 'Prefix remainders mod k. Each earlier prefix with the same remainder starts a subarray, ending here, whose sum is divisible by k.',
    },
    {
      t: 'code',
      title: 'Subarray sums divisible by k',
      code: {
        cpp: `long long divisible(const vector<int>& a, int k) {
    vector<long long> cnt(k, 0);
    cnt[0] = 1;                                  // the empty prefix
    long long P = 0, total = 0;
    for (int x : a) {
        P += x;
        int r = ((P % k) + k) % k;               // never negative
        total += cnt[r]++;
    }
    return total;
}`,
        java: `static long divisible(int[] a, int k) {
    long[] cnt = new long[k];
    cnt[0] = 1;
    long P = 0, total = 0;
    for (int x : a) {
        P += x;
        int r = (int) Math.floorMod(P, (long) k);
        total += cnt[r]++;
    }
    return total;
}`,
        python: `def divisible(a, k):
    cnt = [0] * k; cnt[0] = 1
    P = total = 0
    for x in a:
        P += x
        r = P % k                 # already non-negative in Python
        total += cnt[r]; cnt[r] += 1
    return total`,
        js: `function divisible(a, k) {
  const cnt = new Array(k).fill(0);
  cnt[0] = 1;
  let P = 0, total = 0;
  for (const x of a) {
    P += x;
    const r = ((P % k) + k) % k;
    total += cnt[r]++;
  }
  return total;
}`,
        c: `long long divisible(const int *a, int n, int k, long long *cnt /* k zeros */) {
    cnt[0] = 1;
    long long P = 0, total = 0;
    for (int i = 0; i < n; i++) {
        P += a[i];
        int r = (int)(((P % k) + k) % k);
        total += cnt[r]++;
    }
    return total;
}`,
      },
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'Negative remainders',
      md: 'In C++, Java, JavaScript and C, `-3 % 5` is `-3`. Then −3 and 2, which are the same remainder, land in different buckets. Always use `((P % k) + k) % k`.',
    },
    { t: 'check', ids: ['pre-q-recode', 'pre-q-zo-first', 'pre-q-mod-equal', 'pre-q-mod-neg', 'pre-q-mod-pairs', 'pre-q-recode-match'] },
    {
      t: 'deeper',
      title: 'More recodings',
      blocks: [
        {
          t: 'md',
          md: `- **More vowels than consonants:** vowel → +1, consonant → −1; look for sum > 0.
- **Equal counts of three letters a, b, c:** the key is the pair (count_a − count_b, count_b − count_c); equal keys mean equal growth of all three.
- **Every letter an even number of times:** keep a 26-bit mask of parities and XOR in each letter; equal masks mean an all-even stretch (the prefix XOR of lesson 7).
- **Average equal to t:** subtract t from every value, then look for sum 0.

Each one asks: *which quantity, if equal at two positions, means the stretch between them is good?* That quantity is the map's key.`,
        },
      ],
    },
  ],
}
