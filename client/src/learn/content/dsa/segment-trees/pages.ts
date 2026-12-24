import type { Page } from '../../../types'

/* Range queries — eight lessons: why prefix sums stop, sparse table, Fenwick tree, segment tree,
   lazy propagation, segment tree tricks, cheatsheet, chapter test. */

/* ═══════════════ 1. Why prefix sums are not enough ═══════════════ */

export const prefixLimits: Page = {
  id: 'prefix-limits',
  title: 'Why prefix sums are not enough',
  summary: 'Prefix sums answer any range sum in O(1), until the array changes. Then every answer costs O(n) to repair.',
  minutes: 7,
  blocks: [
    {
      t: 'md',
      md: `A range query asks about a slice a[l … r]: its sum, its minimum, its maximum. Asking with a loop costs O(n) each time, and with 10⁵ queries that is too slow. The first fix is one you have met: **prefix sums**.`,
    },
    {
      t: 'why',
      problem: 'A cricket site stores the runs of every over. Fans keep asking: how many runs came from over 5 to over 12? Thousands of such questions arrive each second.',
      first: 'Add up the overs from 5 to 12 each time.',
      hurts: 'For 20 overs that is fine. For a year of sales, with 100,000 entries and 100,000 questions, it is up to 10 billion additions.',
      idea: 'Most of these sums overlap. **Prepare some sums once**, and put every answer together from them. This whole chapter is about which sums to prepare.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Range [l, r]', md: 'All positions from l to r, both included.' },
        { term: 'Range query', md: 'A question about a range: its sum, its smallest or its largest value.' },
        { term: 'Prefix sum', md: 'The total from the start up to some position.' },
        { term: 'Update', md: 'One value of the array changes.' },
      ],
    },
    {
      t: 'viz',
      algo: 'seg-story-overs',
      caption: 'Runs per over, with totals prepared for blocks of 2, 4 and 8 overs. The range is covered by a few ready blocks instead of single overs.',
    },
    {
      t: 'think',
      items: [
        { ask: 'What do two questions have in common?', md: '"Overs 5 to 12" and "overs 5 to 13" add nearly the same numbers. The work is done twice.' },
        { ask: 'Can I store every answer?', md: 'For n overs there are about n² / 2 ranges. For 100,000 that is 5 billion. Too many.' },
        { ask: 'Can a few stored sums give all of them?', md: 'Yes: "up to 12" minus "up to 4" is "5 to 12". So n totals are enough.' },
        { ask: 'What did I rely on?', md: 'Two things: that sums can be subtracted, and that the numbers never change.' },
        { ask: 'So where does this end?', md: 'With a minimum, or with changes. **Prefix sums** are the first tool, and each next lesson repairs one of the two.' },
      ],
    },
    {
      t: 'steps',
      title: 'Runs 6 2 9 4 7. How many in positions 1 to 3?',
      items: [
        { title: 'Prepare once', md: 'Totals from the start: 0, 6, 8, 17, 21, 28.' },
        { title: 'Everything up to position 3', md: '21.' },
        { title: 'Everything before position 1', md: '6.' },
        { title: 'Subtract', md: '21 − 6 = 15. Check: 2 + 9 + 4 = 15.' },
        { title: 'And if position 0 changes?', md: 'Every total after it is wrong, and must be written again. That is the weak point this chapter repairs.' },
      ],
    },
    {
      t: 'viz',
      algo: 'rq-prefix',
      caption: 'Build P once. Every range sum is then one subtraction.',
      ask: [{ at: 'build', nth: 8, q: 'rq-q-which' }],
    },
    {
      t: 'idea',
      md: '**Sum of l…r = P[r + 1] − P[l].** Everything up to r, minus everything before l. This works because sums can be undone by subtraction.',
      points: ['O(n) build, O(1) query', 'needs subtraction (no min, no max)', 'the array must not change'],
    },
    { t: 'check', ids: ['rq-q-prefix-calc', 'rq-q-prefix-min'] },
    {
      t: 'md',
      md: `Now let the array change between queries. One new value breaks every prefix that contains it.`,
    },
    {
      t: 'viz',
      algo: 'rq-prefix-update',
      caption: 'One change to a[1] makes P[2] … P[8] wrong, and each must be fixed.',
      ask: [{ at: 'fix', nth: 2, q: 'rq-q-rewrites' }],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Your turn',
          ask: 'Values 4 1 7 3. Totals from 0? And the sum of positions 2 to 3?',
          work: ['0, 4, 5, 12, 15.', '15 − 5.'],
          answer: '10',
        },
        {
          title: 'After a change',
          ask: 'The 1 becomes 2. How many totals are wrong now?',
          work: ['All that contain position 1: 5, 12, 15.'],
          answer: '3',
        },
        {
          title: 'Which tool?',
          ask: 'A finished exam: 50,000 questions "average mark from roll number a to b". Is a prefix sum enough?',
          work: ['Marks do not change.', 'An average is a sum divided by a count.'],
          answer: 'yes',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Bank statements', md: 'The balance after each entry is a prefix sum. The difference of two balances is what happened in between.' },
        { place: 'Dashboards', md: '"Sales from March to June" must be quick, although today’s sales keep changing.' },
      ],
    },
    {
      t: 'md',
      md: `**The road through this chapter.** Four tools, each for a need the one before cannot meet. Prefix sums: sums that never change. Sparse table: minimum and maximum that never change. Fenwick tree: sums **with** changes. Segment tree: nearly everything, and with lazy tags even changes to whole ranges.`,
    },
    { t: 'check', ids: ['rq-q-mixed', 'rq-q-tool'] },
    {
      t: 'deeper',
      title: 'The square-root compromise',
      blocks: [
        {
          t: 'md',
          md: `Split the array into blocks of about √n values and keep each block's sum. A query adds whole blocks plus at most two partial ones; an update fixes one value and one block sum. Both cost O(√n): about 300 steps for n = 10⁵. That is much better than O(n), but the trees in this chapter do it in about 17.`,
        },
      ],
    },
  ],
}

/* ═══════════════ 2. Sparse table ═══════════════ */

export const sparseTable: Page = {
  id: 'sparse-table',
  title: 'Sparse table',
  summary: 'For an array that never changes: minimums of every power-of-two block, then any range minimum in O(1).',
  minutes: 9,
  blocks: [
    {
      t: 'md',
      md: `Minimum cannot be undone like a sum, so prefix minimums cannot answer a range. Instead, precompute the minimum of every block whose length is a power of two.`,
    },
    {
      t: 'why',
      problem: 'A weather archive holds 100,000 daily temperatures. People ask: what was the coldest day between two dates?',
      first: 'Use the trick from the last lesson: the minimum up to r and the minimum before l.',
      hurts: 'It fails. If the coldest day of all lies before l, both numbers say the same, and you cannot **subtract** it away.',
      idea: 'Prepare the minimum of blocks of 1, 2, 4, 8 … days. Any range is covered by **two such blocks**. If they overlap, nothing goes wrong: a day seen twice is still the same minimum.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Power of two', md: '1, 2, 4, 8, 16 …' },
        { term: 'Block', md: 'A piece of the array with a prepared answer.' },
        { term: 'Overlap', md: 'Positions that lie in both blocks.' },
        { term: 'Static', md: 'The array never changes.' },
      ],
    },
    {
      t: 'viz',
      algo: 'seg-scene-coldest',
      caption: 'The two blocks overlap. For the coldest day that does no harm.',
    },
    {
      t: 'think',
      items: [
        { ask: 'Why does the subtraction trick fail?', md: 'A minimum forgets who it came from. If the coldest day lies outside, I cannot take it out again.' },
        { ask: 'What can I do with minimums?', md: 'Join them: the minimum of two pieces is the smaller of the two. Even if the pieces overlap.' },
        { ask: 'Which pieces should I prepare?', md: 'Lengths 1, 2, 4, 8 …: only about 17 lengths for 100,000 days, and each is made from two of half the length.' },
        { ask: 'Do these cover every range?', md: 'Take the largest length that fits. Two such blocks, one from each end, always meet or overlap.' },
        { ask: 'So what is the method?', md: 'Prepare all blocks of length 2ʲ, answer with two looks: a **sparse table**. It works for min, max and gcd, not for sums.' },
      ],
    },
    {
      t: 'steps',
      title: 'The minimum of positions 1 to 5 in 7 3 8 6 2 9',
      items: [
        { title: 'The length is 5', md: 'The largest power of two that fits is 4.' },
        { title: 'A block of 4 from the left end', md: 'Positions 1 to 4: 3 8 6 2. Prepared minimum: 2.' },
        { title: 'A block of 4 up to the right end', md: 'Positions 2 to 5: 8 6 2 9. Prepared minimum: 2.' },
        { title: 'Join', md: 'min(2, 2) = 2. Positions 2 to 4 were counted twice, and it did not matter.' },
        { title: 'With sums it would matter', md: 'They would be added twice. So this works for min, max and gcd, but not for sums.' },
      ],
    },
    {
      t: 'viz',
      algo: 'rq-sparse-build',
      caption: 'Row k holds blocks of length 2^k. Each entry is the minimum of two entries from the row above.',
      ask: [{ at: 'cell', nth: 7, q: 'rq-q-st-next' }],
    },
    { t: 'check', ids: ['rq-q-st-size', 'rq-q-st-meaning'] },
    {
      t: 'viz',
      algo: 'rq-sparse-query',
      caption: 'Two blocks of the same power-of-two length, one from each end, cover the range.',
      ask: [{ at: 'left', nth: 1, q: 'rq-q-st-right' }],
    },
    {
      t: 'idea',
      md: '**Overlap is fine when an element counted twice changes nothing.** That holds for min, max and gcd, so those queries are O(1). For sums the overlap would be counted twice.',
      points: ['O(n log n) build', 'O(1) min, max, gcd', 'no updates'],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Which blocks?',
          ask: 'The range is positions 3 to 8. Which two blocks do you use?',
          work: ['Length 6, the largest power is 4.', 'From the left: 3 to 6. From the right: 5 to 8.'],
          answer: '3–6 and 5–8',
        },
        {
          title: 'How much is stored?',
          ask: 'n = 8. How many blocks of length 1, 2, 4 and 8 are there?',
          work: ['8, 7, 5 and 1.'],
          answer: '21',
        },
        {
          title: 'Why not for sums?',
          ask: 'Values 1 2 3, blocks 1 2 and 2 3. What sum do you get?',
          work: ['3 + 5 = 8, but 1 + 2 + 3 = 6.'],
          answer: 'the 2 was counted twice',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Trees', md: 'The lowest common ancestor of two nodes can be turned into a range minimum.' },
        { place: 'Text search', md: 'Suffix arrays use range minimums to compare two places in a text.' },
      ],
    },
    { t: 'check', ids: ['rq-q-st-k', 'rq-q-st-sum', 'rq-q-st-ops'] },
    {
      t: 'deeper',
      title: 'Sums with a sparse table, and LCA',
      blocks: [
        {
          t: 'md',
          md: `A sum can still use the table without overlap: split the range into disjoint power-of-two blocks, one per set bit of its length. That is O(log n) per query, like a Fenwick tree but with no updates.

The lowest common ancestor of two tree nodes is a range minimum over the Euler tour (the depths in visiting order), so a sparse table answers LCA in O(1) after O(n log n) work.`,
        },
      ],
    },
  ],
}

/* ═══════════════ 3. Fenwick tree ═══════════════ */

export const fenwick: Page = {
  id: 'fenwick',
  title: 'Fenwick tree',
  summary: 'An array the size of the input whose entries cover power-of-two blocks. Prefix sums and point updates both in O(log n), in five lines of code.',
  minutes: 12,
  blocks: [
    {
      t: 'md',
      md: `A Fenwick tree (binary indexed tree) keeps n numbers, but each covers a block of the array decided by the bits of its index. Number from 1 here; it makes the bit tricks clean.`,
    },
    {
      t: 'why',
      problem: 'A shop writes down its sales per day. All day long, today’s number changes **and** people ask for totals.',
      first: 'Keep prefix sums. A question then costs two looks.',
      hurts: 'Each sale changes one day and all totals after it: up to 100,000 writes. A plain array has the opposite problem: cheap changes, slow questions.',
      idea: 'Find the middle way. Let each cell hold the sum of a **block**, some short and some long. Then both a question and a change touch only about 17 cells.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Fenwick tree', md: 'An array of such block sums. It is also called a binary indexed tree, or BIT.' },
        { term: 'Point update', md: 'Changing one value.' },
        { term: 'Lowest set bit', md: 'The rightmost 1 of a number in binary: 12 = 1100, so it is 4.' },
        { term: 'Inversion', md: 'A pair in the wrong order: the larger value stands before the smaller one.' },
      ],
    },
    {
      t: 'viz',
      algo: 'seg-scene-sales',
      caption: 'One sale, three ways to store. Count the cells that must be written.',
    },
    {
      t: 'think',
      items: [
        { ask: 'Why is a change so expensive with prefix sums?', md: 'One day is contained in up to n totals. In a plain array it is contained in only one, but then a total needs n looks.' },
        { ask: 'Can each day be in only a few sums?', md: 'Yes, if the sums have different lengths: a few long ones, many short ones.' },
        { ask: 'How do I put "the first 13" together?', md: 'As with coins: 8 + 4 + 1. The binary form of 13 names the blocks.' },
        { ask: 'Which cell holds which block?', md: 'Let cell i hold the block that ends at i, as long as the lowest 1 in i. Then 13, 12 and 8 are exactly the three blocks.' },
        { ask: 'So what is the method?', md: 'Question: take the lowest bit away until 0. Change: add the lowest bit until past n. That is a **Fenwick tree**.' },
      ],
    },
    {
      t: 'md',
      md: `## Paying with coins

To pay 13 with coins of 8, 4, 2 and 1 you take 8 + 4 + 1. In the same way, "the first 13 values" are a block of 8, then a block of 4, then a block of 1. **The binary form of 13 tells you the blocks**, and there are never more blocks than bits.`,
    },
    {
      t: 'steps',
      title: 'The sum of the first 6 values',
      items: [
        { title: '6 in binary is 110', md: 'Lowest set bit: 2. Cell 6 holds the last 2 values, numbers 5 and 6.' },
        { title: 'Take that bit away', md: '6 − 2 = 4, in binary 100. Lowest set bit: 4. Cell 4 holds the values 1 to 4.' },
        { title: 'Take that away', md: '4 − 4 = 0. Finished. Two cells instead of six values.' },
        { title: 'A change to value 5', md: 'Which cells contain it? 5, then 5 + 1 = 6, then 6 + 2 = 8. Only those are changed.' },
      ],
    },
    {
      t: 'viz',
      algo: 'fw-cover',
      caption: 'Entry i sums the lowbit(i) values that end at i.',
      ask: [{ at: 'cover', nth: 7, q: 'fw-q-cover8' }],
    },
    {
      t: 'idea',
      md: '**lowbit(i) = i & −i**, the lowest set bit. Query: add tree[i], then i −= lowbit(i). Update: add to tree[i], then i += lowbit(i).',
      points: ['query strips bits: down to 0', 'update adds bits: up past n', 'both O(log n)'],
    },
    { t: 'check', ids: ['fw-q-lowbit', 'fw-q-block'] },
    {
      t: 'viz',
      algo: 'fw-query',
      caption: 'Each jump clears one set bit, so the number of entries added is the number of 1s in i.',
      ask: [{ at: 'add', nth: 2, q: 'fw-q-next-down' }],
    },
    {
      t: 'viz',
      algo: 'fw-update',
      caption: 'Each jump reaches the next bigger block that still contains i.',
      ask: [{ at: 'touch', nth: 2, q: 'fw-q-next-up' }],
    },
    { t: 'check', ids: ['fw-q-range', 'fw-q-path-down', 'fw-q-path-up'] },
    {
      t: 'code',
      title: 'A Fenwick tree for sums',
      code: {
        cpp: `struct Fenwick {
    int n; vector<long long> t;
    Fenwick(int n) : n(n), t(n + 1, 0) {}
    void add(int i, long long d) { for (; i <= n; i += i & -i) t[i] += d; }
    long long prefix(int i) { long long s = 0; for (; i > 0; i -= i & -i) s += t[i]; return s; }
    long long sum(int l, int r) { return prefix(r) - prefix(l - 1); }   // 1-based
};`,
        java: `class Fenwick {
    int n; long[] t;
    Fenwick(int n) { this.n = n; t = new long[n + 1]; }
    void add(int i, long d) { for (; i <= n; i += i & -i) t[i] += d; }
    long prefix(int i) { long s = 0; for (; i > 0; i -= i & -i) s += t[i]; return s; }
    long sum(int l, int r) { return prefix(r) - prefix(l - 1); }   // 1-based
}`,
        python: `class Fenwick:
    def __init__(self, n):
        self.n, self.t = n, [0] * (n + 1)
    def add(self, i, d):
        while i <= self.n:
            self.t[i] += d; i += i & -i
    def prefix(self, i):
        s = 0
        while i > 0:
            s += self.t[i]; i -= i & -i
        return s
    def sum(self, l, r):        # 1-based
        return self.prefix(r) - self.prefix(l - 1)`,
        js: `class Fenwick {
    constructor(n) { this.n = n; this.t = new Array(n + 1).fill(0); }
    add(i, d) { for (; i <= this.n; i += i & -i) this.t[i] += d; }
    prefix(i) { let s = 0; for (; i > 0; i -= i & -i) s += this.t[i]; return s; }
    sum(l, r) { return this.prefix(r) - this.prefix(l - 1); }   // 1-based
}`,
        c: `long long t[MAXN + 1]; int n;
void add(int i, long long d) { for (; i <= n; i += i & -i) t[i] += d; }
long long prefix(int i) { long long s = 0; for (; i > 0; i -= i & -i) s += t[i]; return s; }
long long sum(int l, int r) { return prefix(r) - prefix(l - 1); }   /* 1-based */`,
      },
    },
    {
      t: 'md',
      md: `A Fenwick tree over **values** instead of positions counts things. Walk the array and ask "how many earlier values are bigger than this one?".`,
    },
    {
      t: 'viz',
      algo: 'fw-inversions',
      caption: 'cnt[v] counts earlier values equal to v. A prefix of cnt counts the earlier values ≤ x.',
      ask: [{ at: 'insert', nth: 3, q: 'fw-q-inv-next' }],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Which cells for the first 7?',
          ask: '7 is 111 in binary.',
          work: ['7 → take 1 away: 6 → take 2 away: 4 → take 4 away: 0.'],
          answer: 'cells 7, 6 and 4',
        },
        {
          title: 'Which cells change?',
          ask: 'n = 16. Value 3 changes.',
          work: ['3 + 1 = 4, 4 + 4 = 8, 8 + 8 = 16.'],
          answer: 'cells 3, 4, 8 and 16',
        },
        {
          title: 'A range',
          ask: 'How do you get the sum of positions 4 to 6?',
          work: ['The first 6 minus the first 3.', 'Cells 6, 4 and cells 3, 2.'],
          answer: 'four looks',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Live totals', md: 'Any counter table that is changed and summed all the time.' },
        { place: 'How unsorted is a list?', md: 'Counting inversions compares two rankings, for example two people’s order of favourite films.' },
        { place: 'Data compression', md: 'Arithmetic coding needs running totals of letter counts. The tree was published for this, by Peter Fenwick in 1994.' },
      ],
    },
    { t: 'check', ids: ['fw-q-inv-count', 'fw-q-compress'] },
    {
      t: 'deeper',
      title: 'Range updates, and building in O(n)',
      blocks: [
        {
          t: 'md',
          md: `**Range add, point query.** Store differences: add d at l and −d at r + 1. Then prefix(i) is the current a[i].

**Range add, range sum.** Keep two Fenwick trees B1 and B2. To add d on l…r: B1 gets d at l and −d at r + 1; B2 gets d·(l − 1) at l and −d·r at r + 1. Then prefix(i) = B1.prefix(i)·i − B2.prefix(i).

**O(n) build.** Copy the array into tree, then for i = 1 … n add tree[i] to tree[i + lowbit(i)] if that index exists.`,
        },
      ],
    },
  ],
}

/* ═══════════════ 4. Segment tree ═══════════════ */

export const segmentTree: Page = {
  id: 'segment-tree',
  title: 'Segment tree',
  summary: 'A binary tree of ranges. Any combine that is associative (sum, min, max, gcd, and many more) with point updates and range queries in O(log n).',
  minutes: 14,
  blocks: [
    {
      t: 'md',
      md: `A Fenwick tree needs subtraction to turn prefixes into ranges, so it cannot do range minimum with updates. A **segment tree** can: each node stores the answer for one range, and its two children split that range in half.`,
    },
    {
      t: 'why',
      problem: 'Cloud servers report their load. You want the **highest** load among servers 200 to 700, while the numbers change every second.',
      first: 'A sparse table answers in O(1), and a Fenwick tree allows changes.',
      hurts: 'The sparse table must be built again after a change. The Fenwick tree needs subtraction, and a maximum cannot be subtracted.',
      idea: 'Cut the array in half, each half in half again, and keep **one answer per piece**. A range is then put together from whole pieces, and a change repairs one path.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Segment', md: 'A piece of the array, from l to r.' },
        { term: 'Combine', md: 'Make the parent’s answer from its two children: add them, or take the smaller or larger.' },
        { term: 'Leaf', md: 'A segment with only one value.' },
        { term: 'Covered', md: 'A segment that lies completely inside the question.' },
      ],
    },
    {
      t: 'viz',
      algo: 'seg-scene-servers',
      caption: 'Change one server. Only the matches on its way up are played again.',
    },
    {
      t: 'think',
      items: [
        { ask: 'What do I need that Fenwick cannot give?', md: 'A maximum over a range, with changes. There is no subtraction, so I may only **join** pieces.' },
        { ask: 'Which pieces make every range easy to join?', md: 'Halves, quarters, eighths … Any range is made of few such pieces, at most about two of each size.' },
        { ask: 'How do I prepare them?', md: 'Like a cup: the answer of a piece is joined from its two halves. From the bottom up.' },
        { ask: 'What does a change touch?', md: 'Only the pieces that contain the position: one per size, a single path to the top.' },
        { ask: 'So what is the structure?', md: 'A tree in which each node holds the answer of its piece: a **segment tree**. Question and change take O(log n).' },
      ],
    },
    {
      t: 'steps',
      title: 'Sums over 5 2 7 1. Ask for positions 1 to 3',
      items: [
        { title: 'Build', md: 'Leaves 5, 2, 7, 1. Pairs: 7 and 8. The root: 15.' },
        { title: 'Ask the root, 0 to 3', md: 'Only partly inside. Ask both halves.' },
        { title: 'Left half, 0 to 1', md: 'Partly inside. Position 0 is outside: it gives 0. Position 1 gives 2.' },
        { title: 'Right half, 2 to 3', md: 'Completely inside. Take its 8 and do **not** go deeper.' },
        { title: 'Combine', md: '2 + 8 = 10. Check: 2 + 7 + 1 = 10.' },
        { title: 'Change position 2 to 9', md: 'Repair the leaf, then its pair (10), then the root (17). Three nodes.' },
      ],
    },
    {
      t: 'viz',
      algo: 'seg-build',
      caption: 'Leaves first, then each parent combines its two children.',
      ask: [{ at: 'merge', nth: 2, q: 'seg-q-build-next' }],
    },
    {
      t: 'idea',
      md: '**Node v covers l…r; its children are 2v and 2v + 1, covering l…m and m + 1…r.** Store it in a plain array of size 4n with the root at 1.',
      points: ['2n − 1 nodes', 'height ⌈log₂ n⌉', 'combine must be associative'],
    },
    { t: 'check', ids: ['seg-q-nodes', 'seg-q-children', 'seg-q-size'] },
    {
      t: 'viz',
      algo: 'seg-query',
      caption: 'Three cases at every node: outside, inside, or partly inside.',
      ask: [{ at: 'split', nth: 3, q: 'seg-q-query-leaf0' }],
    },
    { t: 'check', ids: ['seg-q-query-nodes', 'seg-q-query-why'] },
    {
      t: 'viz',
      algo: 'seg-update',
      caption: 'Only the leaf and its ancestors cover index i.',
      ask: [{ at: 'up', nth: 1, q: 'seg-q-update-root' }],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Which nodes answer?',
          ask: '8 values, question 2 to 7. Which pieces are used?',
          work: ['0–7 is only partly inside.', 'Left half 0–3: its right quarter 2–3 is inside.', 'Right half 4–7 is completely inside.'],
          answer: '2–3 and 4–7',
        },
        {
          title: 'A maximum',
          ask: 'Values 3 8 5 1. What does the top say, and after 8 becomes 2?',
          work: ['max(8, 5) = 8.', 'The left pair becomes 3, the right pair is still 5.'],
          answer: '8, then 5',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Monitoring', md: 'The largest or smallest value in any time span, on data that keeps changing.' },
        { place: 'Drawing programs', md: 'How much of a line is covered by rectangles is a known use.' },
        { place: 'Seat booking', md: '"Is any seat from 12 to 18 taken?" is a range maximum over 0 and 1.' },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'One tree, many questions',
      md: 'Only the combine step changes: sum, minimum, maximum, gcd, "how many zeros". If two halves can be joined into the whole, a segment tree can hold it.',
    },
    { t: 'check', ids: ['seg-q-update-count', 'seg-q-fill-query'] },
    {
      t: 'code',
      title: 'A segment tree for sums (swap + for min or max)',
      code: {
        cpp: `struct SegTree {
    int n; vector<long long> t;
    SegTree(const vector<long long>& a) : n(a.size()), t(4 * a.size()) { build(1, 0, n - 1, a); }
    void build(int v, int l, int r, const vector<long long>& a) {
        if (l == r) { t[v] = a[l]; return; }
        int m = (l + r) / 2;
        build(2 * v, l, m, a); build(2 * v + 1, m + 1, r, a);
        t[v] = t[2 * v] + t[2 * v + 1];
    }
    void update(int v, int l, int r, int i, long long x) {
        if (l == r) { t[v] = x; return; }
        int m = (l + r) / 2;
        if (i <= m) update(2 * v, l, m, i, x); else update(2 * v + 1, m + 1, r, i, x);
        t[v] = t[2 * v] + t[2 * v + 1];
    }
    long long query(int v, int l, int r, int ql, int qr) {
        if (qr < l || r < ql) return 0;
        if (ql <= l && r <= qr) return t[v];
        int m = (l + r) / 2;
        return query(2 * v, l, m, ql, qr) + query(2 * v + 1, m + 1, r, ql, qr);
    }
    void set(int i, long long x) { update(1, 0, n - 1, i, x); }
    long long sum(int l, int r) { return query(1, 0, n - 1, l, r); }
};`,
        java: `class SegTree {
    int n; long[] t;
    SegTree(long[] a) { n = a.length; t = new long[4 * n]; build(1, 0, n - 1, a); }
    void build(int v, int l, int r, long[] a) {
        if (l == r) { t[v] = a[l]; return; }
        int m = (l + r) / 2;
        build(2 * v, l, m, a); build(2 * v + 1, m + 1, r, a);
        t[v] = t[2 * v] + t[2 * v + 1];
    }
    void update(int v, int l, int r, int i, long x) {
        if (l == r) { t[v] = x; return; }
        int m = (l + r) / 2;
        if (i <= m) update(2 * v, l, m, i, x); else update(2 * v + 1, m + 1, r, i, x);
        t[v] = t[2 * v] + t[2 * v + 1];
    }
    long query(int v, int l, int r, int ql, int qr) {
        if (qr < l || r < ql) return 0;
        if (ql <= l && r <= qr) return t[v];
        int m = (l + r) / 2;
        return query(2 * v, l, m, ql, qr) + query(2 * v + 1, m + 1, r, ql, qr);
    }
    void set(int i, long x) { update(1, 0, n - 1, i, x); }
    long sum(int l, int r) { return query(1, 0, n - 1, l, r); }
}`,
        python: `class SegTree:
    def __init__(self, a):
        self.n = len(a); self.t = [0] * (4 * self.n)
        self.build(1, 0, self.n - 1, a)
    def build(self, v, l, r, a):
        if l == r:
            self.t[v] = a[l]; return
        m = (l + r) // 2
        self.build(2 * v, l, m, a); self.build(2 * v + 1, m + 1, r, a)
        self.t[v] = self.t[2 * v] + self.t[2 * v + 1]
    def update(self, v, l, r, i, x):
        if l == r:
            self.t[v] = x; return
        m = (l + r) // 2
        if i <= m: self.update(2 * v, l, m, i, x)
        else: self.update(2 * v + 1, m + 1, r, i, x)
        self.t[v] = self.t[2 * v] + self.t[2 * v + 1]
    def query(self, v, l, r, ql, qr):
        if qr < l or r < ql: return 0
        if ql <= l and r <= qr: return self.t[v]
        m = (l + r) // 2
        return self.query(2 * v, l, m, ql, qr) + self.query(2 * v + 1, m + 1, r, ql, qr)`,
        js: `class SegTree {
    constructor(a) { this.n = a.length; this.t = new Array(4 * this.n).fill(0); this.build(1, 0, this.n - 1, a); }
    build(v, l, r, a) {
        if (l === r) { this.t[v] = a[l]; return; }
        const m = (l + r) >> 1;
        this.build(2 * v, l, m, a); this.build(2 * v + 1, m + 1, r, a);
        this.t[v] = this.t[2 * v] + this.t[2 * v + 1];
    }
    update(v, l, r, i, x) {
        if (l === r) { this.t[v] = x; return; }
        const m = (l + r) >> 1;
        if (i <= m) this.update(2 * v, l, m, i, x); else this.update(2 * v + 1, m + 1, r, i, x);
        this.t[v] = this.t[2 * v] + this.t[2 * v + 1];
    }
    query(v, l, r, ql, qr) {
        if (qr < l || r < ql) return 0;
        if (ql <= l && r <= qr) return this.t[v];
        const m = (l + r) >> 1;
        return this.query(2 * v, l, m, ql, qr) + this.query(2 * v + 1, m + 1, r, ql, qr);
    }
}`,
        c: `long long t[4 * MAXN]; int n;
void build(int v, int l, int r, const long long* a) {
    if (l == r) { t[v] = a[l]; return; }
    int m = (l + r) / 2;
    build(2 * v, l, m, a); build(2 * v + 1, m + 1, r, a);
    t[v] = t[2 * v] + t[2 * v + 1];
}
void update(int v, int l, int r, int i, long long x) {
    if (l == r) { t[v] = x; return; }
    int m = (l + r) / 2;
    if (i <= m) update(2 * v, l, m, i, x); else update(2 * v + 1, m + 1, r, i, x);
    t[v] = t[2 * v] + t[2 * v + 1];
}
long long query(int v, int l, int r, int ql, int qr) {
    if (qr < l || r < ql) return 0;
    if (ql <= l && r <= qr) return t[v];
    int m = (l + r) / 2;
    return query(2 * v, l, m, ql, qr) + query(2 * v + 1, m + 1, r, ql, qr);
}`,
      },
    },
    {
      t: 'deeper',
      title: 'Why a query visits O(log n) nodes, and the bottom-up version',
      blocks: [
        {
          t: 'md',
          md: `**The bound.** On any level, the nodes a query splits are the ones containing l or r, so at most two per level are split, and each split creates at most two more visits. That is at most 4 nodes per level, 4⌈log₂ n⌉ in total.

**Bottom-up (iterative).** Put the leaves at t[n … 2n − 1] and parent i at t[i] = t[2i] + t[2i + 1]. A query moves l and r up together, taking a node whenever l is a right child or r is a left child. No recursion, about half the memory, and often twice as fast.`,
        },
      ],
    },
  ],
}

/* ═══════════════ 5. Lazy propagation ═══════════════ */

export const lazy: Page = {
  id: 'lazy',
  title: 'Lazy propagation',
  summary: 'Add to a whole range in O(log n): update the nodes that lie inside it and leave a note for their children.',
  minutes: 12,
  blocks: [
    {
      t: 'md',
      md: `"Add 5 to every value from l to r" touches up to n leaves. But a query only reads the O(log n) nodes it stops at. So update only those nodes now, and leave a **tag** on each: "your children still owe +5".`,
    },
    {
      t: 'why',
      problem: 'A company gives a bonus of 5 to everyone from number 1,000 to number 60,000, and right afterwards asks for the total of some department.',
      first: 'Change each of the 59,001 salaries in the segment tree.',
      hurts: 'Each change repairs a path of 17 nodes: a million steps for one bonus, though perhaps nobody asks about most of those people.',
      idea: 'Write a **note** at the top of each covered piece: "everyone below still gets 5". Pass the note down only when someone needs to look below.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Range update', md: 'The same change for every value from l to r.' },
        { term: 'Lazy tag', md: 'The note on a node: a change its children have not heard of yet.' },
        { term: 'Push', md: 'Hand the note to both children and tear it up.' },
        { term: 'Pull', md: 'Work out a node again from its two children.' },
      ],
    },
    {
      t: 'viz',
      algo: 'seg-scene-notice',
      caption: 'The note stays on the door until somebody asks what is behind it.',
    },
    {
      t: 'think',
      items: [
        { ask: 'Who really needs the new values?', md: 'Only someone who asks. After the bonus, perhaps nobody asks about most people.' },
        { ask: 'What do I know without going down?', md: 'If a piece has 4 people and all get 5, its sum grows by 20. No need to look at them.' },
        { ask: 'But then the values below are wrong?', md: 'Yes, and that is allowed as long as I write it down: "+5 for all below".' },
        { ask: 'When does the note matter?', md: 'When I must go below this node. Then pass it to the two children first, and only then go on.' },
        { ask: 'So what is the method?', md: 'Correct the covered nodes, leave a note, push it down when needed: **lazy propagation**. A whole range changes in O(log n).' },
      ],
    },
    {
      t: 'steps',
      title: 'Sums over 1 2 3 4. Add 5 to all, then ask for position 0 to 1',
      items: [
        { title: 'The root is covered completely', md: 'It has 4 values: 10 + 4 · 5 = 30. Write the note +5 on the root. The children still say 3 and 7.' },
        { title: 'The question goes below the root', md: 'So **push first**. Left: 3 + 2 · 5 = 13, note +5. Right: 7 + 10 = 17, note +5. The root’s note is gone.' },
        { title: 'The left half is what we asked for', md: 'Answer: 13. Check: 6 + 7 = 13.' },
        { title: 'And the leaves?', md: 'Nobody has told them yet. They still say 1, 2, 3, 4, and that is fine until someone asks.' },
      ],
    },
    {
      t: 'viz',
      algo: 'seg-lazy-add',
      caption: 'A node fully inside takes the whole change at once: its sum grows by d × its length.',
      ask: [{ at: 'tag', nth: 1, q: 'lz-q-next-sum' }],
    },
    {
      t: 'idea',
      md: '**Push before you go down.** Any walk that needs to look below a tagged node first hands the tag to both children. Then pull: recompute the node from its children on the way back.',
      points: ['apply: sum += d·len, tag += d', 'push: give tag to both children', 'pull: sum = left + right'],
    },
    { t: 'check', ids: ['lz-q-len', 'lz-q-tagged', 'lz-q-stale'] },
    {
      t: 'viz',
      algo: 'seg-lazy-query',
      caption: 'The earlier add left a tag on 0–3. The query must go below it, so it pushes first.',
      ask: [{ at: 'query', nth: 1, q: 'lz-q-untouched' }],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Two bonuses',
          ask: 'A node with 4 people has the note +5. Now +2 for all arrives. What is the note, and how much does the sum grow?',
          work: ['Notes add up: 5 + 2.', '4 × 2.'],
          answer: 'note +7, the sum grows by 8',
        },
        {
          title: 'Set instead of add',
          ask: 'A note says "+3", then "all become 10" arrives. What must the note say?',
          work: ['Setting makes everything before it meaningless.'],
          answer: 'only "become 10"',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Bookings', md: '"Block all rooms from the 3rd to the 9th", then ask for the fullest night.' },
        { place: 'Games', md: 'Damage or healing for a whole row of units at once.' },
        { place: 'Copying data', md: 'Computers use the same laziness when they copy memory: the real copy is made only when somebody writes.' },
      ],
    },
    { t: 'check', ids: ['lz-q-order', 'lz-q-assign', 'lz-q-fill-push'] },
    {
      t: 'deeper',
      title: 'Composing tags: assign and add together',
      blocks: [
        {
          t: 'md',
          md: `With two kinds of update, a tag must say what happens to a child in one step. Store (set, add): "if set is present, replace every value by set, then add add".

Applying "assign x" on top of any tag gives (x, 0). Applying "add d" gives (set, add + d). The order matters: an add before an assign is wiped out, an add after it is kept.

The general rule: tags must compose (two pending updates become one) and must update a node's stored value without visiting its leaves.`,
        },
      ],
    },
  ],
}

/* ═══════════════ 6. Segment tree tricks ═══════════════ */

export const segTricks: Page = {
  id: 'seg-tricks',
  title: 'Segment tree tricks',
  summary: 'Walk down the tree to find a position in O(log n), and store richer nodes to answer harder questions.',
  minutes: 12,
  blocks: [
    {
      t: 'md',
      md: `"Find the first index where the prefix sum reaches k" could be a binary search over queries, O(log² n). The tree already holds the sums, so walk down it instead.`,
    },
    {
      t: 'why',
      problem: 'A cinema row has free and taken seats. "Give me the 40th free seat." And seats keep changing.',
      first: 'Guess a position, ask the tree how many free seats lie before it, and correct the guess, as in binary search.',
      hurts: 'With 100,000 seats that is 17 guesses with 17 steps each, near 300 steps. And every question starts again at the root.',
      idea: 'The tree knows how many free seats are in each half. So **walk down once**: is the 40th in the left half or in the right?',
    },
    {
      t: 'terms',
      items: [
        { term: 'Descend', md: 'Walk from the root to a leaf, choosing one side at each node.' },
        { term: 'Order statistic', md: 'The k-th item in order.' },
        { term: 'Node record', md: 'Several numbers kept in one node.' },
        { term: 'Best prefix', md: 'The largest sum of a part that begins at the left end.' },
      ],
    },
    {
      t: 'viz',
      algo: 'seg-scene-cinema',
      caption: 'Choose which free seat you want. Three steps down find it.',
    },
    {
      t: 'think',
      items: [
        { ask: 'Why is guessing and asking wasteful?', md: 'Each guess starts at the top and walks nearly the same way as the guess before.' },
        { ask: 'What does the top node already know?', md: 'How many free seats are in its left half. That decides at once on which side the 40th is.' },
        { ask: 'What do I hand down when I go right?', md: 'The number minus the seats I skipped. The question stays the same, with a smaller number.' },
        { ask: 'What else can a node store?', md: 'Anything that can be made from the two answers of its children. For the best run: total, best start, best end, best inside.' },
        { ask: 'So what is the method?', md: '**Walk down once and decide at each node**, and choose what a node stores so that two children give the parent.' },
      ],
    },
    {
      t: 'steps',
      title: 'Free seats 1 0 1 1 | 0 1 1 1. Find the 5th free one',
      items: [
        { title: 'The root', md: 'The left half holds 3 free seats. That is fewer than 5, so go right. We still need 5 − 3 = 2.' },
        { title: 'Right half: 0 1 | 1 1', md: 'Its left pair holds 1. Fewer than 2, so go right. We still need 1.' },
        { title: 'The pair 1 1', md: 'Its left seat is free: 1 is enough. Go left. That is position 6.' },
        { title: 'Check', md: 'The free positions are 0, 2, 3, 5, 6. The 5th of them is 6.' },
      ],
    },
    {
      t: 'viz',
      algo: 'seg-walk',
      caption: 'Left child big enough? Go left. Otherwise take all of it and go right.',
      ask: [{ at: 'right', nth: 1, q: 'tr-q-walk-end' }],
    },
    {
      t: 'viz',
      algo: 'seg-first-ge',
      caption: 'A subtree whose maximum is below x cannot contain an answer, so skip it whole.',
      ask: [{ at: 'skip', nth: 1, q: 'tr-q-first-ge' }],
    },
    {
      t: 'idea',
      md: '**Walk down: decide left or right from the children\'s stored values.** One path, O(log n). Works for k-th one, first value ≥ x, and order statistics on counts.',
      points: ['no binary search around queries', 'kth: counts per node', 'first ≥ x: max per node'],
    },
    { t: 'check', ids: ['tr-q-kth', 'tr-q-walk-cost'] },
    {
      t: 'md',
      md: `A node may store several numbers, as long as two children merge into a parent in O(1). For the best subarray sum, store the total, best prefix, best suffix and best overall.`,
    },
    {
      t: 'viz',
      algo: 'seg-merge',
      caption: 'The best subarray of a range lies in the left half, in the right half, or crosses the middle.',
      ask: [{ at: 'merge', nth: 6, q: 'tr-q-merge-root' }],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Go down',
          ask: 'Leaves 2 0 3 1, sums above. What is the first position where the running total reaches 4?',
          work: ['Left half: 2. Too little, go right with 4 − 2 = 2.', 'Its left leaf has 3, enough.'],
          answer: 'position 2',
        },
        {
          title: 'Join two halves',
          ask: 'Left −1 3, right 2 −5. The best run across the middle?',
          work: ['Best end on the left: 3.', 'Best start on the right: 2.'],
          answer: '5',
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Seat and room booking', md: '"The first free place that is large enough" is one walk down a maximum tree.' },
        { place: 'Random draws', md: 'Pick a ticket number, then walk down the tree of weights to see who holds it.' },
      ],
    },
    { t: 'check', ids: ['tr-q-merge-pre', 'tr-q-merge-fields', 'tr-q-brackets'] },
    {
      t: 'deeper',
      title: 'Merge sort tree, persistence and coordinate compression',
      blocks: [
        {
          t: 'md',
          md: `**Merge sort tree.** Each node keeps its range sorted. "How many values ≤ x in l…r" binary-searches the O(log n) nodes: O(log² n).

**Persistent segment tree.** An update copies only the log n nodes on its path and shares the rest, so every old version stays readable. Version i built over prefix a[0 … i] answers "k-th smallest in l…r".

**Coordinate compression.** Values up to 10⁹ but only n of them? Sort the distinct values and use their ranks as indices.`,
        },
      ],
    },
  ],
}

/* ═══════════════ 7. Cheatsheet ═══════════════ */

export const cheatsheet: Page = {
  id: 'cheatsheet',
  title: 'Range queries cheatsheet',
  summary: 'Which structure for which mix of queries and updates, what each costs, and the usual traps.',
  minutes: 6,
  blocks: [
    {
      t: 'md',
      md: `| Structure | Build | Query | Update | Use it for |
|---|---|---|---|---|
| prefix sums | O(n) | O(1) | O(n) | static sums |
| difference array | O(n) | O(n) once | O(1) range | range adds, read once |
| sparse table | O(n log n) | O(1) | none | static min, max, gcd |
| Fenwick tree | O(n) | O(log n) | O(log n) point | sums, counts, inversions |
| segment tree | O(n) | O(log n) | O(log n) point | any associative combine |
| lazy segment tree | O(n) | O(log n) | O(log n) range | range add or assign + query |`,
    },
    {
      t: 'md',
      md: `| Pattern | Trick |
|---|---|
| count smaller to the left or right | Fenwick over values (compress first) |
| first position with prefix ≥ k | walk down a sum tree |
| first value ≥ x | walk down a max tree |
| k-th smallest present | walk down a count tree |
| best subarray in l…r | node = (sum, pre, suf, best) |
| offline distinct values in l…r | sort by r, Fenwick on last positions |`,
    },
    {
      t: 'idea',
      md: '**Traps:** sizing the tree 2n instead of 4n; overflow when sums pass 2³¹ (use 64-bit); forgetting to push before going down; Fenwick indices from 0 (lowbit(0) = 0 loops forever); a sparse table used for sums.',
      points: ['no updates → prefix sums or sparse table', 'sums + point updates → Fenwick', 'anything else → segment tree'],
    },
    { t: 'check', ids: ['rq-q-cheat-pick', 'rq-q-cheat-trap', 'rq-q-cheat-match'] },
  ],
}

/* ═══════════════ 8. Chapter test ═══════════════ */

export const chapterTest: Page = {
  id: 'chapter-test',
  title: 'Chapter test: range queries',
  summary: 'Twenty mixed questions from the whole chapter. Aim for 16 or more before moving on.',
  minutes: 20,
  blocks: [
    {
      t: 'md',
      md: 'Twenty questions from every lesson, mixed. Work them on paper first; each explanation says which lesson to revisit.',
    },
    {
      t: 'check',
      title: 'Chapter test',
      ids: [
        'rq-t-prefix', 'rq-t-update-cost', 'rq-t-st-entry', 'rq-t-st-query', 'rq-t-idempotent',
        'rq-t-lowbit', 'rq-t-fw-query', 'rq-t-fw-update', 'rq-t-inv', 'rq-t-seg-size',
        'rq-t-seg-query', 'rq-t-seg-update', 'rq-t-assoc', 'rq-t-lazy-sum', 'rq-t-push',
        'rq-t-walk', 'rq-t-merge', 'rq-t-pick-min', 'rq-t-pick-static', 'rq-t-order',
      ],
    },
  ],
}

export const pages = [prefixLimits, sparseTable, fenwick, segmentTree, lazy, segTricks, cheatsheet, chapterTest]
