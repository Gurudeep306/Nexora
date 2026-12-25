import type { Page } from '../../../types'

/* Merge, quick and counting sort (sorting as a tool), the cheatsheet and the chapter test. */

export const sortingTool: Page = {
  id: 'sorting-tool',
  title: 'Sorting as a tool',
  summary: 'Most interview problems use sorting as a first step: compress big values to ranks, pair values from both ends, sort by a custom key, or sort indices instead of values.',
  minutes: 17,
  blocks: [
    {
      t: 'md',
      md: `In interviews you rarely write a sort; you **use** one. The skill is seeing that a problem becomes easy once its data is in order. This lesson collects the patterns that come up again and again.`,
    },
    {
      t: 'why',
      problem: 'Problems hardly ever say "sort this". They say: pair the students fairly, or find the closest two, or answer for values up to a billion.',
      first: 'Try all combinations directly.',
      hurts: 'That is n² or much worse. And the solution hides **which** pairs matter.',
      idea: 'Ask what would become easy if the data were in order. Often only neighbours, or the two ends, matter then. One sort for n log n, and one simple walk.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Rank', md: 'The place of a value among all the different values, counted from 0.' },
        { term: 'Coordinate compression', md: 'Replacing each value by its rank.' },
        { term: 'Greedy', md: 'Taking the choice that looks best now and never going back. It needs a reason why that is safe.' },
      ],
    },
    { t: 'viz', algo: 'sa-skates', caption: 'Four children and five pairs of skates. First without an order, then with one.' },
    {
      t: 'think',
      items: [
        { ask: 'What makes the direct way slow?', md: 'It tries pairs that can never be the answer.' },
        { ask: 'Which pairs matter?', md: 'Often the ones that are **close** in value, or the two extremes.' },
        { ask: 'In which order are those easy to find?', md: 'Sorted. Close values become neighbours, and extremes stand at the ends.' },
        { ask: 'May I sort at all?', md: 'Yes, unless the original positions matter. Then keep each index beside its value.' },
        { ask: 'So what is the habit?', md: 'Before a double loop, ask: **would order help?**' },
      ],
    },
    {
      t: 'steps',
      title: 'Share four tasks between two people: 7 2 9 4',
      items: [
        { title: 'Goal', md: 'Each person gets two tasks, and the longer total should be as short as possible.' },
        { title: 'Sort', md: '2 4 7 9.' },
        { title: 'Give the longest the shortest partner', md: '9 + 2 = **11**.' },
        { title: 'The other two', md: '7 + 4 = **11**. The longer total is 11.' },
        { title: 'Another way?', md: 'If 9 went with 4, that person alone would have 13. Any other partner for 9 is worse.' },
      ],
    },
    {
      t: 'md',
      md: `**Coordinate compression.** Values like 10⁹ or −5 cannot index an array. But many problems only care about how values **compare**. Replace each value by its rank among the distinct values: the smallest becomes 0, the next 1, and so on. Every comparison gives the same answer, and the values now fit in an array of size n.`,
    },
    {
      t: 'viz',
      algo: 'sa-compress',
      caption: 'Sort, drop repeats, then each value becomes its index in the key list. Pause and predict the next rank.',
      ask: [{ at: 'rank', nth: 2, q: 'sa-q-cmp-rank' }],
    },
    {
      t: 'code',
      title: 'Coordinate compression',
      code: {
        cpp: `vector<int> compress(const vector<long long>& a) {
    vector<long long> keys(a);
    sort(keys.begin(), keys.end());
    keys.erase(unique(keys.begin(), keys.end()), keys.end());
    vector<int> r(a.size());
    for (size_t i = 0; i < a.size(); i++)
        r[i] = lower_bound(keys.begin(), keys.end(), a[i]) - keys.begin();
    return r;
}`,
        java: `static int[] compress(long[] a) {
    long[] keys = Arrays.stream(a).sorted().distinct().toArray();
    int[] r = new int[a.length];
    for (int i = 0; i < a.length; i++) r[i] = Arrays.binarySearch(keys, a[i]);
    return r;
}`,
        python: `def compress(a):
    rank = {v: i for i, v in enumerate(sorted(set(a)))}
    return [rank[x] for x in a]`,
        js: `function compress(a) {
  const keys = [...new Set(a)].sort((x, y) => x - y);
  const rank = new Map(keys.map((v, i) => [v, i]));
  return a.map((x) => rank.get(x));
}`,
        c: `int cmp_ll(const void *p, const void *q) {
    long long x = *(const long long *)p, y = *(const long long *)q;
    return (x > y) - (x < y);
}
void compress(const long long *a, int n, int *r) {
    long long *keys = malloc(n * sizeof(long long));
    memcpy(keys, a, n * sizeof(long long));
    qsort(keys, n, sizeof(long long), cmp_ll);
    int m = 0;
    for (int i = 0; i < n; i++) if (m == 0 || keys[i] != keys[m - 1]) keys[m++] = keys[i];
    for (int i = 0; i < n; i++) {
        int lo = 0, hi = m - 1;
        while (lo < hi) { int mid = (lo + hi) / 2; if (keys[mid] < a[i]) lo = mid + 1; else hi = mid; }
        r[i] = lo;
    }
    free(keys);
}`,
      },
    },
    {
      t: 'md',
      md: `**Pair from both ends.** Split 2n values into pairs so the largest pair sum is as small as possible. The largest value needs the smallest partner, the second largest the second smallest. Sort once, then pair a[i] with a[n − 1 − i].`,
    },
    {
      t: 'viz',
      algo: 'sa-pairing',
      caption: 'After sorting, pairing from both ends balances every pair. Pause and predict the final answer.',
      ask: [{ at: 'pair', nth: 1, q: 'sa-q-pair-best' }],
    },
    {
      t: 'idea',
      md: 'Before you design an algorithm, ask: **would order help?** Sorting costs O(n log n), which is cheap next to almost any O(n²) search it replaces.',
      points: ['ranks: compress, then index arrays', 'extremes: pair or match from both ends', 'neighbours: closest pairs, gaps, merging ranges'],
    },
    {
      t: 'steps',
      title: 'One more: can one person go to all meetings? 13–15, 9–10, 9:30–11',
      items: [
        { title: 'Direct way', md: 'Compare every meeting with every other one.' },
        { title: 'Sort by the start', md: '9–10, 9:30–11, 13–15.' },
        { title: 'Only neighbours', md: '9:30 is before 10, so the first two overlap. The answer is **no**.' },
        { title: 'Why are neighbours enough?', md: 'If a meeting ends before the next one starts, it also ends before all later ones start.' },
      ],
    },
    {
      t: 'md',
      md: `More patterns you will meet:

- **Sort indices, not values**, when the answer needs original positions: sort the numbers 0 to n − 1 by a[i].
- **Sort by a custom key**: "largest number from digits" sorts strings by x + y > y + x.
- **Sort both lists, then walk them together**: assigning cookies to children, boats to people, meetings to rooms.`,
    },
    {
      t: 'callout',
      kind: 'interview',
      title: 'Exchange argument',
      md: 'To prove a sort-then-greedy answer, take any best answer that is not in sorted order and swap two items into order. Show the answer gets no worse. Repeating the swaps reaches the sorted answer, so it is also best.',
    },
    {
      t: 'world',
      items: [
        { place: 'Tournaments', md: 'Seeding pairs the strongest player with the weakest in the first round.' },
        { place: 'Maps with huge coordinates', md: 'Only the order of the points matters, so ranks take the place of the numbers.' },
        { place: 'Scheduling', md: 'Sort by finishing time, by deadline or by length, then decide in one walk.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Small ranks',
          ask: 'Replace 900 15 900 40 by ranks, starting at 0.',
          work: ['Sorted, without repeats: 15 40 900.', 'Ranks: 15 → 0, 40 → 1, 900 → 2.'],
          answer: '2 0 2 1',
        },
        {
          title: 'Largest triangle',
          ask: 'Sticks 2 9 4 6. Which three make a triangle with the largest perimeter?',
          work: ['Sorted: 2 4 6 9.', 'Try the three largest: 4 + 6 = 10 is more than 9. It works.'],
          answer: '4, 6 and 9, perimeter 19',
        },
        {
          title: 'Popular papers',
          ask: 'A researcher\'s papers have 6 1 5 0 3 citations. What is the largest h with h papers of at least h citations?',
          work: ['Sorted from the top: 6 5 3 1 0.', 'The third has 3, which is at least 3. The fourth has 1, less than 4.'],
          answer: '3',
        },
      ],
    },
    { t: 'check', ids: ['sa-q-tool-rank', 'sa-q-tool-indices', 'sa-q-tool-largest', 'sa-q-tool-pair', 'sa-q-tool-exchange'] },
  ],
}

export const cheatsheet: Page = {
  id: 'cheatsheet',
  title: 'Cheatsheet: merge, quick and counting sort',
  summary: 'Every fast sort side by side: how it works, its cost, whether it is stable or in place, and when to choose it.',
  minutes: 5,
  blocks: [
    {
      t: 'md',
      md: `| | Merge | Quick | Counting | Radix |
|---|---|---|---|---|
| idea | split, sort halves, merge | partition, sort sides | count, add up, place | stable pass per digit |
| best | n log n | n log n | n + k | d(n + b) |
| worst | n log n | n² | n + k | d(n + b) |
| memory | O(n) | O(log n) stack | O(n + k) | O(n + b) |
| stable | yes | no | yes | yes |
| compares | yes | yes | no | no |`,
    },
    {
      t: 'complexity',
      title: 'Costs',
      rows: [
        { op: 'merge two sorted lists', time: 'O(n + m)', space: 'O(n + m)' },
        { op: 'merge sort', time: 'O(n log n) always', space: 'O(n)', note: 'stable; linked lists, external data' },
        { op: 'count inversions', time: 'O(n log n)', space: 'O(n)', note: 'count while merging' },
        { op: 'quick sort, random pivot', time: 'O(n log n) average, O(n²) worst', space: 'O(log n)' },
        { op: 'quickselect', time: 'O(n) average, O(n²) worst', space: 'O(1)' },
        { op: 'counting sort, values 0..k', time: 'O(n + k)', space: 'O(n + k)' },
        { op: 'radix sort, d digits, base b', time: 'O(d · (n + b))', space: 'O(n + b)' },
        { op: 'any comparison sort', time: 'Ω(n log n) worst case', space: '—', note: 'log₂ n! comparisons' },
      ],
    },
    {
      t: 'code',
      title: 'Library tools for this chapter',
      code: {
        cpp: `sort(a.begin(), a.end());                       // introsort, not stable
stable_sort(a.begin(), a.end());                // merge sort, stable
nth_element(a.begin(), a.begin() + k, a.end()); // quickselect: a[k] in place
partial_sort(a.begin(), a.begin() + k, a.end()); // k smallest, sorted`,
        java: `Arrays.sort(ints);                 // dual-pivot quick sort
Arrays.sort(objects, cmp);         // Timsort, stable
Collections.sort(list);            // Timsort, stable
// k-th smallest: PriorityQueue of size k, or sort`,
        python: `a.sort()                       # Timsort, stable
b = sorted(a, key=lambda x: (-x[1], x[0]))
import heapq
heapq.nsmallest(k, a)          # k smallest, O(n log k)`,
        js: `a.sort((x, y) => x - y);       // stable since ES2019
const b = a.toSorted((x, y) => x - y); // copy, a unchanged
// no built-in select: sort, or write quickselect`,
        c: `qsort(a, n, sizeof(int), cmp_int);  // not guaranteed stable
// stable: sort (value, index) pairs, or write merge sort`,
      },
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Which sort?',
      md: 'Default: the library sort. Need ties kept in order: a stable sort. Values are small integers: counting sort. Only the k-th value: quickselect or `nth_element`. Count out-of-order pairs: merge sort. Linked list: merge sort.',
    },
  ],
}

export const chapterTest: Page = {
  id: 'chapter-test',
  title: 'Chapter test: merge, quick and counting sort',
  summary: 'Twenty questions across the whole chapter. Answer without looking back, then read every explanation.',
  minutes: 20,
  blocks: [
    { t: 'md', md: 'Twenty questions from every lesson, mixed. Aim for 16 or more before moving on to binary search.' },
    {
      t: 'check',
      title: 'Chapter test',
      ids: [
        'sa-t-merge-trace',
        'sa-t-merge-cmp',
        'sa-t-ms-levels',
        'sa-t-inv',
        'sa-t-inv-cross',
        'sa-t-lomuto',
        'sa-t-qs-worst',
        'sa-t-qs-fix',
        'sa-t-3way',
        'sa-t-select',
        'sa-t-select-cost',
        'sa-t-count-prefix',
        'sa-t-count-right',
        'sa-t-radix',
        'sa-t-radix-msd',
        'sa-t-lb',
        'sa-t-compress',
        'sa-t-stable',
        'sa-t-which',
        'sa-t-match',
      ],
    },
  ],
}
