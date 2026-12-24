import type { Page } from '../../../types'

/* Prefix sums: running totals, range sums, prefix sums with a hash map, balances and remainders. */

export const whatIsAPrefixSum: Page = {
  id: 'what-is-a-prefix-sum',
  title: 'What prefix sums are, and why they exist',
  summary: 'Write the total so far beside every item, and the total of any stretch becomes one subtraction. Highway kilometre stones have always worked this way.',
  minutes: 10,
  blocks: [
    {
      t: 'md',
      md: `You are on a long highway and pass a stone that reads **120 km**. Later you pass one that reads **310 km**. How far did you travel between them? You know at once, and you did not measure a single metre of road.`,
    },
    {
      t: 'why',
      problem: 'A bus company has the distance between each town and the next. All day passengers ask: "how far is it from this town to that one?"',
      first: 'Add up the small distances between the two towns, one road piece after another.',
      hurts: 'With 1,000 towns, a long trip needs up to 999 additions. Ten thousand questions a day make about **a crore of additions**, and most of them add the same roads again.',
      idea: 'Walk the route **once** and put a stone at every town, saying how far it is from the start. Then any distance is **far stone − near stone**.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Prefix', md: 'The first part of a list, starting from the front. The prefixes of 4, 6, 3 are: nothing, then 4, then 4 6, then 4 6 3.' },
        { term: 'Prefix sum', md: 'The total of one prefix. This is the number on the stone.' },
        { term: 'Range', md: 'A stretch of neighbouring items, given by its first and last position.' },
        { term: 'Query', md: 'One question about the data, such as "what is the total of this range?"' },
      ],
    },
    {
      t: 'steps',
      title: 'Put up the stones for roads of 4, 6, 3 and 7 km',
      items: [
        { title: 'Town 0', md: 'The start. Its stone says **0**.' },
        { title: 'Towns 1 and 2', md: '0 + 4 = **4**, then 4 + 6 = **10**. Each stone needs only the stone before it.' },
        { title: 'Towns 3 and 4', md: '10 + 3 = **13**, then 13 + 7 = **20**.' },
        { title: 'From town 1 to town 3', md: '13 − 4 = **9** km. Check with the roads: 6 + 3 = 9.' },
      ],
    },
    {
      t: 'viz',
      algo: 'pre-milestones',
      caption: 'Each trip is answered twice: by adding roads, and by two stones. Watch the two counters.',
      ask: [{ at: 'subtract', nth: 2, q: 'pre-q-stone-trip' }],
    },
    {
      t: 'md',
      md: `## Why the subtraction works

The stone at the far town counts **all** the road from the start. That includes the part before your trip began, which you did not travel.

The stone at the near town says exactly how long that part is. Take it away, and only your trip is left.`,
    },
    {
      t: 'idea',
      md: '**Do the adding once, in advance.** Store the total so far at every position, and any range is one total minus another.',
      points: ['One pass builds all the totals', 'Each question costs two lookups and one subtraction', 'Long and short ranges cost the same'],
    },
    {
      t: 'md',
      md: `## When it fits, and when it does not

- **Fits:** the data stays the same, and many questions are asked about it.
- **Does not fit:** the values keep changing. If one road gets longer, every stone after it must be repainted. The Range queries chapter has structures for that.
- **Not worth it:** a single question. Just add the numbers once.`,
    },
    {
      t: 'world',
      items: [
        { place: 'Electricity meter', md: 'It shows only the total used so far. Your bill is this month\'s reading minus last month\'s.' },
        { place: 'Bank statement', md: 'The balance column is a running total. The change over a week is one balance minus another.' },
        { place: 'Cricket scoreboard', md: 'Runs scored in overs 11 to 15 are the total after 15 minus the total after 10.' },
        { place: 'Photo editing', md: 'A blur averages many boxes of pixels, and stored totals give the sum of any box at once.' },
      ],
    },
    {
      t: 'md',
      md: `## The road through this chapter

1. Build the totals, and answer range questions with them.
2. Ask harder questions: **which** stretch adds up to k? A hash map joins in.
3. Run the idea backwards to change whole ranges quickly.
4. Take it to grids, and to operations other than adding.`,
    },
    { t: 'check', ids: ['pre-q-stone-why', 'pre-q-stone-meter', 'pre-q-stone-change', 'pre-q-stone-order'] },
  ],
}

export const runningTotals: Page = {
  id: 'running-totals',
  title: 'Running totals',
  summary: 'Each prefix sum is the one before it plus one value, so one pass builds them all.',
  minutes: 11,
  blocks: [
    {
      t: 'md',
      md: `A cricket scoreboard shows the **total after every over**, not just each over's runs. After over 7 you can read the score at once, without adding seven numbers again. That running total is a **prefix sum**, and it powers this whole chapter.`,
    },
    {
      t: 'why',
      problem: 'A match has 20 overs, and people keep asking for the score after some over.',
      first: 'Add the runs of over 1, over 2, over 3 … up to that over, each time someone asks.',
      hurts: 'After over 20 you add 20 numbers, though 19 of them were already added for over 19. Building every total this way for n values takes about **n²/2** additions.',
      idea: '**Never start again from the beginning.** The new total is the old total plus one number.',
    },
    {
      t: 'terms',
      items: [
        { term: 'a[i]', md: 'The value at position i. Positions are counted from 0.' },
        { term: 'P[i]', md: 'The total of the first i values. P[3] covers a[0], a[1] and a[2].' },
        { term: 'P[0]', md: 'The total before anything has been added, which is 0.' },
      ],
    },
    {
      t: 'steps',
      title: 'Build P for the runs 6, 2, 8, 4',
      items: [
        { title: 'P[0] = 0', md: 'No over has been played yet.' },
        { title: 'P[1] = 0 + 6 = 6', md: 'After the first over.' },
        { title: 'P[2] = 6 + 2 = 8', md: 'Take the last total and add one number.' },
        { title: 'P[3] = 8 + 8 = 16', md: 'Again a single addition.' },
        { title: 'P[4] = 16 + 4 = 20', md: 'The final score. Four values took four additions and gave **five** totals.' },
      ],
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
    {
      t: 'world',
      items: [
        { place: 'A bank passbook', md: 'Every row shows the balance after that entry, worked out from the row above it.' },
        { place: 'A fitness app', md: 'The day\'s rising step line is a running total of the steps in each minute.' },
        { place: 'A spreadsheet', md: 'A "running total" column uses this very formula: the cell above plus the cell to the left.' },
      ],
    },
    { t: 'check', ids: ['pre-q-def', 'pre-q-p0', 'pre-q-size', 'pre-q-build-cost', 'pre-q-overflow', 'pre-q-recover'] },
    {
      t: 'deeper',
      title: 'Two conventions, and getting a back from P',
      blocks: [
        {
          t: 'md',
          md: `**Exclusive vs inclusive.** This course uses P with n + 1 cells, where P[i] excludes a[i]. Some code keeps n cells with S[i] = a[0] + … + a[i] (inclusive). Both work, but the inclusive form needs \`if (l == 0)\` checks in every range formula. Pick one convention and never mix them in one program.

**Going back.** a[i] = P[i + 1] − P[i]. So P holds exactly the same information as a: building prefix sums and taking differences undo each other, the discrete twin of integration and differentiation. The difference arrays lesson uses the opposite direction.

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
  minutes: 13,
  blocks: [
    {
      t: 'md',
      md: `An app shows daily steps for a year. Users ask "how many steps from day 40 to day 300?", thousands of times. Adding 261 numbers per question is slow. With prefix sums, every answer is **one subtraction**.`,
    },
    {
      t: 'why',
      problem: 'A year has 365 daily step counts. The app must answer "how many steps from day l to day r?" for any two days.',
      first: 'Loop from day l to day r and add.',
      hurts: 'A long range takes hundreds of additions. With n = 1,00,000 days and as many questions, that can reach **10 billion** steps.',
      idea: 'Use the kilometre stones. The total up to day r contains too much: everything before day l. **Subtract exactly that part.**',
    },
    {
      t: 'terms',
      items: [
        { term: 'l and r', md: 'The first and last position of the range. Both are included.' },
        { term: 'a[l..r]', md: 'The values from position l to position r.' },
        { term: 'O(1)', md: 'The work does not grow with the size of the input. Here it is always two lookups.' },
      ],
    },
    {
      t: 'steps',
      title: 'Sum of positions 2 to 4 in a = 5 1 4 2 6 3',
      items: [
        { title: 'Build P once', md: 'P = 0, 5, 6, 10, 12, 18, 21.' },
        { title: 'Take everything up to position 4', md: 'That is the first **five** values, so P[5] = 18.' },
        { title: 'What is too much?', md: 'Positions 0 and 1, the first **two** values: P[2] = 6.' },
        { title: 'Subtract', md: '18 − 6 = **12**. Check: 4 + 2 + 6 = 12.' },
      ],
    },
    {
      t: 'md',
      md: `Look at the index: "up to position 4" is five values, because positions start at 0. That is why the formula says **r + 1**.`,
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
      t: 'md',
      md: `## A second use: is the left as heavy as the right?

Think of a plank with weights on it. At which weight can you put the support, so that both sides weigh the same?

You need not add both sides again at every position. If you know the **total** and the **left** sum, then the right side is whatever remains: total − left − the weight you stand on.`,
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
    {
      t: 'world',
      items: [
        { place: 'Sales reports', md: 'Revenue between any two dates is one subtraction when daily totals so far are stored.' },
        { place: 'Text editors', md: 'With widths added up along a line, the space a selected part takes is one total minus another.' },
        { place: 'Games', md: 'Picking a random reward by chance uses running totals of the chances.' },
      ],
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
          result: 'Exact for any integers, including negatives. Only subtraction is needed, which is why the same trick works for XOR (the last lesson before the cheatsheet) but not for maximum.',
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
  minutes: 14,
  blocks: [
    {
      t: 'md',
      md: `"Count the subarrays whose sum is k." Checking every subarray is O(n²). With negative numbers a sliding window fails too. One more idea fixes it: a subarray is the **difference of two prefix sums**, and a hash map finds the matching one in O(1).`,
    },
    {
      t: 'why',
      problem: 'A shop\'s daily profit goes up and down: 3, 4, −7, 1 and so on. The owner asks: **how many** runs of days made exactly ₹7 in total?',
      first: 'Try every start day with every end day. With prefix sums each run costs one subtraction.',
      hurts: '10,000 days have about 5 crore runs. For 1,00,000 days it is 5 billion, so even one step per run is too slow.',
      idea: 'Stand at the end of a run. The total now is known, and the run must add 7. So the total **before the run** must have been now − 7. Ask a map how often that happened.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Subarray', md: 'A run of neighbouring values, with no gaps.' },
        { term: 'Empty prefix', md: 'The total before the first value: 0. It lets a run start at the very beginning.' },
        { term: 'need', md: 'The earlier total you are looking for: P − k.' },
      ],
    },
    {
      t: 'steps',
      title: 'Runs with sum 5 in 2, 3, −1, 1, 5',
      items: [
        { title: 'Start', md: 'Total 0. The map knows that total 0 was seen once.' },
        { title: 'Add 2: total 2', md: 'Need 2 − 5 = −3. Never seen.' },
        { title: 'Add 3: total 5', md: 'Need 0. Seen once, so **one** run ends here: 2 3.' },
        { title: 'Add −1, then 1', md: 'Totals 4 and 5. Needs −1 (never) and **0** (once): the run 2 3 −1 1.' },
        { title: 'Add 5: total 10', md: 'Need 5. Total 5 was seen **twice**, so two runs end here: 5 alone, and −1 1 5. Four in all.' },
      ],
    },
    {
      t: 'md',
      md: `It is the two-sum idea once more: one half is known, so **look up the partner**.`,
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
      t: 'md',
      md: `## Longest instead of how many

For the **longest** run ending here, you want the start as early as possible. So the map stores the **first** position where each total appeared, and a later copy of the same total never replaces it.`,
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
    {
      t: 'world',
      items: [
        { place: 'Finding a time window', md: '"In which stretch did the balance rise by exactly ₹5,000?" is this search on a bank statement.' },
        { place: 'Checking logs', md: 'The memory in use returns to an earlier value. Everything taken in between was given back.' },
      ],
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
  minutes: 14,
  blocks: [
    {
      t: 'md',
      md: `Many problems hide the prefix-map pattern. "Longest stretch with as many 0s as 1s." "Count subarrays whose sum is divisible by 5." Neither mentions a target sum, but one small **recoding** turns each into "find two equal prefixes".`,
    },
    {
      t: 'why',
      problem: 'A coach has a list of matches: win or loss. What is the longest stretch with **as many wins as losses**?',
      first: 'For every stretch, count the wins and the losses and compare the two counts.',
      hurts: 'There are about n²/2 stretches. And the prefix map from the last lesson seems useless, because no target sum is given.',
      idea: '**Change the numbers, not the method.** Let a win be +1 and a loss −1. "As many wins as losses" now simply means **sum 0**.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Recode', md: 'Replace each value by another, so that the question becomes one you can already answer.' },
        { term: 'Balance', md: 'The running total of the +1s and −1s.' },
        { term: 'Remainder', md: 'What is left after dividing. 17 divided by 5 leaves 2.' },
      ],
    },
    {
      t: 'steps',
      title: 'Longest even stretch in L W W L W (loss −1, win +1)',
      items: [
        { title: 'Before the start', md: 'Balance **0**, at position 0.' },
        { title: 'After each match', md: 'L gives −1, W gives 0, W gives 1, L gives 0, W gives 1.' },
        { title: 'Look for equal balances', md: '0 appears before the start, after match 2 and after match 4.' },
        { title: 'Take the two farthest apart', md: 'Before the start and after match 4: matches 1 to 4 hold two wins and two losses. Length **4**.' },
      ],
    },
    {
      t: 'md',
      md: `Think of walking up and down stairs. If you stand on the **same step** at two moments, you went up exactly as often as down in between.`,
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
      t: 'md',
      md: `## The same picture on a clock

"Is this sum divisible by 5?" Imagine a clock with only 5 hours, 0 to 4. Every value moves the hand forward by that much.

If the hand points to the **same hour** at two moments, it went round a whole number of times in between. So the sum between them is a multiple of 5.

The hand's position is the remainder of the running total.`,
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
    {
      t: 'world',
      items: [
        { place: 'DNA', md: 'Biologists look for stretches where G and C letters outweigh the others, by scoring letters +1 and −1.' },
        { place: 'Packing in fives', md: 'Which run of daily deliveries fills boxes of 5 with nothing left over? Equal remainders tell you.' },
        { place: 'Matching brackets', md: 'Count "(" as +1 and ")" as −1. A balanced piece starts and ends at the same height.' },
      ],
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
- **Every letter an even number of times:** keep a 26-bit mask of parities and XOR in each letter; equal masks mean an all-even stretch (the prefix XOR of the lesson Beyond sums).
- **Average equal to t:** subtract t from every value, then look for sum 0.

Each one asks: *which quantity, if equal at two positions, means the stretch between them is good?* That quantity is the map's key.`,
        },
      ],
    },
  ],
}
