import type { Page } from '../../../types'

/* Elementary sorts, lessons 1–4: why sort, bubble sort, selection sort, insertion sort. */

export const whySort: Page = {
  id: 'why-sort',
  title: 'Why sort?',
  summary: 'Sorted data puts equal values together, puts close values next to each other and lets you search by halving. Many problems become one pass after a sort.',
  minutes: 7,
  blocks: [
    {
      t: 'md',
      md: `A class register lists 60 roll numbers in the order students arrived. Is anyone listed twice? Unsorted, you compare every pair: 1,770 checks. Sort the list first and every repeat sits **right next to** its twin, so one pass of 59 checks finds them all.`,
    },
    {
      t: 'viz',
      algo: 'sb-dupes',
      caption: 'Sort once, then each value only needs a look at its left neighbour.',
    },
    {
      t: 'md',
      md: `Sorting buys three things at once:

1. **Equal values are together**: duplicates, counting distinct values, grouping.
2. **Close values are neighbours**: the closest pair, the smallest gap, merging ranges.
3. **Order is known**: binary search, the median at index n / 2, two pointers from both ends.

A good sort costs O(n log n), so "sort, then one O(n) pass" beats any O(n²) pairwise check.`,
    },
    {
      t: 'idea',
      md: 'When a problem compares **pairs** of values, ask first: would sorting put the pairs that matter next to each other?',
      points: ['sort: O(n log n)', 'then one pass: O(n)', 'beats checking all n(n − 1)/2 pairs'],
    },
    {
      t: 'viz',
      algo: 'sb-is-sorted',
      caption: 'Sorted means every value is at most the next one: n − 1 neighbour checks. Pause and find where this check stops.',
      ask: [{ at: 'descent', nth: 1, q: 'sb-q-sorted-stop' }],
    },
    {
      t: 'code',
      title: 'Smallest gap between any two values',
      code: {
        cpp: `int smallestGap(vector<int> a) {
    sort(a.begin(), a.end());
    int best = INT_MAX;
    for (int i = 1; i < (int)a.size(); i++)
        best = min(best, a[i] - a[i - 1]);   // the closest pair is adjacent
    return best;
}`,
        java: `static int smallestGap(int[] a) {
    Arrays.sort(a);
    int best = Integer.MAX_VALUE;
    for (int i = 1; i < a.length; i++)
        best = Math.min(best, a[i] - a[i - 1]);
    return best;
}`,
        python: `def smallest_gap(a):
    a = sorted(a)
    return min(a[i] - a[i - 1] for i in range(1, len(a)))`,
        js: `function smallestGap(a) {
  a = [...a].sort((x, y) => x - y);   // numbers need a comparator
  let best = Infinity;
  for (let i = 1; i < a.length; i++) best = Math.min(best, a[i] - a[i - 1]);
  return best;
}`,
        c: `int cmp_int(const void *p, const void *q) {
    int x = *(const int *)p, y = *(const int *)q;
    return (x > y) - (x < y);
}
int smallest_gap(int *a, int n) {
    qsort(a, n, sizeof(int), cmp_int);
    int best = INT_MAX;
    for (int i = 1; i < n; i++)
        if (a[i] - a[i - 1] < best) best = a[i] - a[i - 1];
    return best;
}`,
      },
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'JavaScript sorts numbers as text by default',
      md: '`[10, 9, 1].sort()` gives `[1, 10, 9]`, because it compares "10" with "9" as strings. Always pass `(x, y) => x - y` for numbers.',
    },
    { t: 'check', ids: ['sb-q-why-dupes', 'sb-q-why-ops', 'sb-q-why-pairs', 'sb-q-why-closest', 'sb-q-sorted-nondec', 'sb-q-why-median'] },
    {
      t: 'deeper',
      title: 'Which sort do real libraries use?',
      blocks: [
        {
          t: 'md',
          md: `None of the three sorts in this chapter. C++ \`std::sort\` is introsort (quick sort that falls back to heapsort); Python's \`sorted\` and Java's object sort are Timsort (merge sort with runs); Java sorts primitive arrays with dual-pivot quick sort. All are O(n log n), and the next chapter builds them.

But every one of them uses **insertion sort** for small pieces, about 16 to 32 values, because on tiny or nearly sorted inputs it beats them all. That is why this chapter still matters: the elementary sorts are building blocks, interview staples, and the cleanest place to learn invariants, stability and comparators.`,
        },
      ],
    },
  ],
}

export const bubbleSort: Page = {
  id: 'bubble-sort',
  title: 'Bubble sort',
  summary: 'Swap neighbours that are out of order. Each pass carries the largest remaining value to the end. Stop when a pass makes no swap.',
  minutes: 9,
  blocks: [
    {
      t: 'md',
      md: `Line up students by height using one rule: if two **neighbours** are in the wrong order, they swap. Walk down the line doing this and the tallest student ends up at the far end, swapped along at every step. Repeat, and the line sorts itself. That is **bubble sort**.`,
    },
    {
      t: 'viz',
      algo: 'sb-bubble-pass',
      caption: 'One pass: the largest value is swapped along until it reaches the last cell. Pause and predict the array after the pass.',
      ask: [{ at: 'swap', nth: 2, q: 'sb-q-bubble-pass' }],
    },
    {
      t: 'md',
      md: `After pass 1 the largest value is final; after pass 2 the two largest are; after pass k the last k cells are done. So:

- Pass i only needs to compare up to index n − 2 − i.
- If a pass makes **no swap**, every neighbour pair is in order and the array is sorted: stop.`,
    },
    {
      t: 'idea',
      md: 'Invariant: after pass k, the **last k cells** hold the k largest values in their final order.',
      points: ['n − 1 passes at most', 'stop early if a pass makes no swap', 'swaps only neighbours'],
    },
    {
      t: 'viz',
      algo: 'sb-bubble',
      caption: 'The whole sort. Finished cells settle on the right; the run stops after the first pass with no swap.',
    },
    {
      t: 'code',
      title: 'Bubble sort with the early exit',
      code: {
        cpp: `void bubbleSort(vector<int>& a) {
    int n = a.size();
    for (int i = 0; i + 1 < n; i++) {
        bool swapped = false;
        for (int j = 0; j + 1 < n - i; j++)
            if (a[j] > a[j + 1]) { swap(a[j], a[j + 1]); swapped = true; }
        if (!swapped) break;
    }
}`,
        java: `static void bubbleSort(int[] a) {
    int n = a.length;
    for (int i = 0; i + 1 < n; i++) {
        boolean swapped = false;
        for (int j = 0; j + 1 < n - i; j++)
            if (a[j] > a[j + 1]) { int t = a[j]; a[j] = a[j + 1]; a[j + 1] = t; swapped = true; }
        if (!swapped) break;
    }
}`,
        python: `def bubble_sort(a):
    n = len(a)
    for i in range(n - 1):
        swapped = False
        for j in range(n - 1 - i):
            if a[j] > a[j + 1]:
                a[j], a[j + 1] = a[j + 1], a[j]
                swapped = True
        if not swapped:
            break`,
        js: `function bubbleSort(a) {
  const n = a.length;
  for (let i = 0; i + 1 < n; i++) {
    let swapped = false;
    for (let j = 0; j + 1 < n - i; j++)
      if (a[j] > a[j + 1]) { [a[j], a[j + 1]] = [a[j + 1], a[j]]; swapped = true; }
    if (!swapped) break;
  }
}`,
        c: `void bubble_sort(int *a, int n) {
    for (int i = 0; i + 1 < n; i++) {
        int swapped = 0;
        for (int j = 0; j + 1 < n - i; j++)
            if (a[j] > a[j + 1]) { int t = a[j]; a[j] = a[j + 1]; a[j + 1] = t; swapped = 1; }
        if (!swapped) break;
    }
}`,
      },
    },
    {
      t: 'derive',
      title: 'Worst-case comparisons',
      lines: [
        { tex: '(n-1) + (n-2) + \\dots + 1', why: 'pass i compares n − 1 − i pairs, and reversed input needs every pass' },
        { tex: '= \\frac{n(n-1)}{2}', why: 'the sum of 1 to n − 1' },
        { tex: '\\in O(n^2)', why: 'the leading term is n² / 2' },
      ],
      result: 'Already sorted input: one pass of n − 1 comparisons and no swaps, so O(n) with the early exit.',
    },
    {
      t: 'viz',
      algo: 'sb-inversions',
      caption: 'Why the swap count is predictable: each neighbour swap fixes exactly one pair that was in the wrong order.',
    },
    {
      t: 'callout',
      kind: 'insight',
      title: 'Rabbits and turtles',
      md: 'A big value near the start races right in one pass (a rabbit). A small value near the end moves left only one cell per pass (a turtle). 5 1 2 3 4 sorts in one pass plus the check; 2 3 4 5 1 needs four.',
    },
    { t: 'check', ids: ['sb-q-bubble-max', 'sb-q-bubble-worst', 'sb-q-bubble-best', 'sb-q-bubble-swaps', 'sb-q-bubble-fill', 'sb-q-bubble-turtle'] },
  ],
}

export const selectionSort: Page = {
  id: 'selection-sort',
  title: 'Selection sort',
  summary: 'Find the smallest value of the unsorted part and swap it to the front. Always n(n − 1)/2 comparisons, but at most n − 1 swaps.',
  minutes: 8,
  blocks: [
    {
      t: 'md',
      md: `Picking a cricket team in batting order: scan everyone left, choose the best, send them to the next slot, repeat. **Selection sort** does exactly that. It scans the unsorted part for its smallest value and swaps it into the first unsorted cell.`,
    },
    {
      t: 'viz',
      algo: 'sb-selection',
      caption: 'Scan for the minimum, then one swap. The sorted prefix grows by one cell per round. Pause and predict the array after two rounds.',
      ask: [{ at: 'swap', nth: 2, q: 'sb-q-sel-round2' }],
    },
    {
      t: 'md',
      md: `Each round has two parts:

1. **Select**: scan a[i..n − 1] and remember the index m of the smallest value.
2. **Swap** a[i] with a[m]: one swap per round, at most n − 1 in total.

The scan never stops early, so selection sort does n(n − 1)/2 comparisons even on sorted input. It is **not adaptive**.`,
    },
    {
      t: 'idea',
      md: 'Invariant: after round i, a[0..i] holds the **i + 1 smallest values**, in order, and never changes again.',
      points: ['n(n − 1)/2 comparisons, always', 'at most n − 1 swaps', 'not adaptive, not stable'],
    },
    {
      t: 'code',
      title: 'Selection sort',
      code: {
        cpp: `void selectionSort(vector<int>& a) {
    int n = a.size();
    for (int i = 0; i + 1 < n; i++) {
        int m = i;
        for (int j = i + 1; j < n; j++)
            if (a[j] < a[m]) m = j;
        swap(a[i], a[m]);
    }
}`,
        java: `static void selectionSort(int[] a) {
    int n = a.length;
    for (int i = 0; i + 1 < n; i++) {
        int m = i;
        for (int j = i + 1; j < n; j++)
            if (a[j] < a[m]) m = j;
        int t = a[i]; a[i] = a[m]; a[m] = t;
    }
}`,
        python: `def selection_sort(a):
    n = len(a)
    for i in range(n - 1):
        m = i
        for j in range(i + 1, n):
            if a[j] < a[m]:
                m = j
        a[i], a[m] = a[m], a[i]`,
        js: `function selectionSort(a) {
  const n = a.length;
  for (let i = 0; i + 1 < n; i++) {
    let m = i;
    for (let j = i + 1; j < n; j++) if (a[j] < a[m]) m = j;
    [a[i], a[m]] = [a[m], a[i]];
  }
}`,
        c: `void selection_sort(int *a, int n) {
    for (int i = 0; i + 1 < n; i++) {
        int m = i;
        for (int j = i + 1; j < n; j++)
            if (a[j] < a[m]) m = j;
        int t = a[i]; a[i] = a[m]; a[m] = t;
    }
}`,
      },
    },
    {
      t: 'viz',
      algo: 'sb-select-k',
      caption: 'Need only the k smallest? Stop after k rounds: O(n · k) instead of a full sort.',
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'When few writes matter',
      md: 'Selection sort writes at most n − 1 swaps, the fewest of any simple sort. When writing is expensive (flash memory, moving heavy items) and n is small, that can outweigh its many comparisons.',
    },
    { t: 'check', ids: ['sb-q-sel-comparisons', 'sb-q-sel-swaps', 'sb-q-sel-sorted', 'sb-q-sel-invariant', 'sb-q-sel-k', 'sb-q-sel-fill'] },
  ],
}

export const insertionSort: Page = {
  id: 'insertion-sort',
  title: 'Insertion sort',
  summary: 'Grow a sorted prefix: lift the next value, slide every bigger value one cell right, and drop the value into the gap. The work equals n plus the number of inversions.',
  minutes: 10,
  blocks: [
    {
      t: 'md',
      md: `Sorting a hand of cards: pick up one card at a time and slide it left past every bigger card until it fits. The cards already in your hand are always sorted. That is **insertion sort**, and it is the elementary sort real libraries still use for small inputs.`,
    },
    {
      t: 'viz',
      algo: 'sb-insertion',
      caption: 'Lift the key, shift bigger values right, drop the key into the gap. Shifts are moves, not swaps.',
      ask: [{ at: 'place', nth: 3, q: 'sb-q-ins-shifts' }],
    },
    {
      t: 'md',
      md: `For each i from 1 to n − 1:

1. **Lift**: key = a[i]; its cell is now a gap.
2. **Shift**: while the value left of the gap is bigger than key, move it right one cell.
3. **Drop**: put key into the gap.

Each shift fixes exactly one inversion, so the total work is about n + (number of inversions).`,
    },
    {
      t: 'idea',
      md: 'Invariant: before step i, **a[0..i − 1] is sorted** (but not final: later keys can still slide in).',
      points: ['sorted input: n − 1 comparisons, O(n)', 'reversed input: n(n − 1)/2 shifts, O(n²)', 'stable, in place, works on data as it arrives'],
    },
    {
      t: 'code',
      title: 'Insertion sort',
      code: {
        cpp: `void insertionSort(vector<int>& a) {
    for (int i = 1; i < (int)a.size(); i++) {
        int key = a[i], j = i - 1;
        while (j >= 0 && a[j] > key) { a[j + 1] = a[j]; j--; }
        a[j + 1] = key;
    }
}`,
        java: `static void insertionSort(int[] a) {
    for (int i = 1; i < a.length; i++) {
        int key = a[i], j = i - 1;
        while (j >= 0 && a[j] > key) { a[j + 1] = a[j]; j--; }
        a[j + 1] = key;
    }
}`,
        python: `def insertion_sort(a):
    for i in range(1, len(a)):
        key, j = a[i], i - 1
        while j >= 0 and a[j] > key:
            a[j + 1] = a[j]
            j -= 1
        a[j + 1] = key`,
        js: `function insertionSort(a) {
  for (let i = 1; i < a.length; i++) {
    const key = a[i];
    let j = i - 1;
    while (j >= 0 && a[j] > key) { a[j + 1] = a[j]; j--; }
    a[j + 1] = key;
  }
}`,
        c: `void insertion_sort(int *a, int n) {
    for (int i = 1; i < n; i++) {
        int key = a[i], j = i - 1;
        while (j >= 0 && a[j] > key) { a[j + 1] = a[j]; j--; }
        a[j + 1] = key;
    }
}`,
      },
    },
    {
      t: 'viz',
      algo: 'sb-adaptive',
      caption: 'One input, three sorts, their comparison counts side by side. Try a reversed input and an already sorted one.',
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'Check j ≥ 0 first',
      md: 'Write `j >= 0 && a[j] > key`, in that order. The other order reads a[−1] when the key is the smallest so far: an out-of-bounds read in C and C++, an exception in Java, and a silent wrong read of the last element in Python.',
    },
    { t: 'check', ids: ['sb-q-ins-trace', 'sb-q-ins-best', 'sb-q-ins-worst', 'sb-q-ins-fill', 'sb-q-ins-online', 'sb-q-ins-adaptive'] },
    {
      t: 'deeper',
      title: 'Binary insertion and Shell sort',
      blocks: [
        {
          t: 'md',
          md: `**Binary insertion sort** finds the key's place in the sorted prefix by binary search: O(log i) comparisons per key. The shifts are still O(i), so it stays O(n²), but it helps when comparisons are costly (long strings, records).

**Shell sort** runs insertion sort on values a gap apart (every 701st, then 301st, …, then 1). Long jumps move turtles quickly, and the last pass with gap 1 is plain insertion sort on almost sorted data. With good gaps it runs around O(n^1.3) in practice.`,
        },
      ],
    },
  ],
}
