import type { Page } from '../../../types'

/* Elementary sorts: why sort, bubble sort, selection sort, insertion sort. */

export const whySort: Page = {
  id: 'why-sort',
  title: 'Why sort?',
  summary: 'Sorted data puts equal values together, puts close values next to each other and lets you search by halving. Many problems become one pass after a sort.',
  minutes: 15,
  blocks: [
    {
      t: 'md',
      md: `Imagine a dictionary with its words in **no order at all**. Every word is still there, and not a single letter has changed. Yet the book has become nearly useless. What exactly did the order give you?`,
    },
    {
      t: 'why',
      problem: 'A register lists 60 roll numbers in the order the students arrived. Is anyone listed twice?',
      first: 'Take each number and compare it with all the others.',
      hurts: '60 numbers make **1,770 pairs**. For a university with 1,00,000 students it is about 5 billion.',
      idea: 'Put the register **in order** first. Then twins stand side by side, and 59 looks at neighbours are enough. The sorting has a price, but it is far less than testing every pair.',
    },
    {
      t: 'viz',
      algo: 'sb-dupes-pairs',
      caption: 'The slow way on seven roll numbers. Count how many comparisons one repeat costs.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Sort', md: 'Rearrange values so that each is at most the next one. Nothing is added or lost.' },
        { term: 'Algorithm', md: 'An exact list of steps that always leads to the result. A sorting algorithm does it for any list.' },
        { term: 'Comparison', md: 'One question of the form "is x smaller than y?". Sorts are measured by how many they ask.' },
        { term: 'In place', md: 'Sorting inside the same array, with only a few extra variables.' },
      ],
    },
    {
      t: 'think',
      items: [
        { ask: 'Which pairs can be twins?', md: 'Any two, as long as the numbers lie anywhere. That is why all 1,770 pairs must be tested.' },
        { ask: 'What would make most tests useless?', md: 'If I knew **where** a twin must be.' },
        { ask: 'Which order puts equal things together?', md: 'Any sorted order. Between two equal values there is no room for another one.' },
        { ask: 'Is the price fair?', md: 'Sorting n values takes about n × log n steps, far fewer than n × n.' },
        { ask: 'So what is the method?', md: 'Put things in order first, then look only at neighbours. **Sorting** is preparation: it makes the next question easy.' },
      ],
    },
    {
      t: 'steps',
      title: 'The same register, sorted first',
      items: [
        { title: 'Arrived', md: '17 42 8 35 21 60 35. The two 35s are far apart.' },
        { title: 'Sorted', md: '8 17 21 35 35 42 60.' },
        { title: 'Look at neighbours', md: '8 and 17 differ, 17 and 21, 21 and 35, then **35 and 35**. Found.' },
        { title: 'What else became easy?', md: 'The smallest is first, the largest last, and the middle one, 35, is the median.' },
      ],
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
    {
      t: 'world',
      items: [
        { place: 'Online shops', md: '"Price: low to high" is a sort by one field of each item.' },
        { place: 'Phone contacts', md: 'Names in order let you jump to S at once, without reading A to R.' },
        { place: 'Databases', md: 'An index keeps rows in sorted order, so ranges such as "last week" are one short stretch.' },
        { place: 'Libraries', md: 'Books stand in call-number order, so a missing one leaves a visible gap.' },
      ],
    },
    {
      t: 'md',
      md: `## The road through this chapter

Three simple ways to sort, as people do by hand: swap neighbours, pick the smallest, insert into place. Then two questions about every sort: what happens to **equal** items, and how do you say what "smaller" means?`,
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Closest pair',
          ask: 'Which two of 31 8 45 12 29 are closest to each other?',
          work: ['Sorted: 8 12 29 31 45.', 'Gaps between neighbours: 4, 17, 2, 14.', 'The closest two are always neighbours.'],
          answer: '29 and 31, gap 2',
        },
        {
          title: 'Same letters?',
          ask: 'Do "listen" and "silent" have the same letters?',
          work: ['Sort the letters of each word: e i l n s t and e i l n s t.', 'Equal results mean equal letters.'],
          answer: 'Yes',
        },
        {
          title: 'Is it worth it?',
          ask: '1,000 numbers. How many pairs, and how many neighbour looks after sorting?',
          work: ['Pairs: 1,000 × 999 / 2 = 499,500.', 'Neighbours: 999. Sorting takes roughly 1,000 × 10 = 10,000 comparisons.'],
          answer: '499,500 against about 11,000',
        },
      ],
    },
    { t: 'check', ids: ['sb-q-why-dictionary', 'sb-q-why-dupes', 'sb-q-why-ops', 'sb-q-why-pairs', 'sb-q-why-closest', 'sb-q-sorted-nondec', 'sb-q-why-median'] },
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
  minutes: 17,
  blocks: [
    {
      t: 'md',
      md: `Line up students by height using one rule: if two **neighbours** are in the wrong order, they swap. Walk down the line doing this and the tallest student ends up at the far end, swapped along at every step. Repeat, and the line sorts itself. That is **bubble sort**.`,
    },
    {
      t: 'why',
      problem: 'A line of students must stand from shortest to tallest. You can only see two neighbours at a time.',
      first: 'Look for students who seem wrong and move them where you think they belong.',
      hurts: 'Without a rule you go in circles. You move someone, and that disturbs another place. You also never know **when you are finished**.',
      idea: 'Use one tiny rule: **if two neighbours are the wrong way round, swap them.** If a whole walk finds nothing to swap, every neighbour pair is right, so the whole line is right.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Pass', md: 'One walk along the array from left to right.' },
        { term: 'Swap', md: 'Two neighbours exchange places.' },
        { term: 'Inversion', md: 'Any two values in the wrong order, neighbours or not. In 3 1 2 there are two: 3 before 1 and 3 before 2.' },
        { term: 'Early exit', md: 'Stopping as soon as a pass makes no swap.' },
      ],
    },
    { t: 'viz', algo: 'sb-layers', caption: 'Six layers of a drawing after a small move. Watch when the walking stops.' },
    {
      t: 'think',
      items: [
        { ask: 'How do I check that a line is in order?', md: 'Look at each pair of **neighbours**. If all are right, the whole line is right.' },
        { ask: 'What do I do with a wrong pair?', md: 'The least I can do: swap these two. No other pair in the line changes its order.' },
        { ask: 'Does it ever end?', md: 'Yes. Every swap removes one wrong pair, and there are only so many.' },
        { ask: 'What is certain after one walk?', md: 'The largest value is at the end. It won every comparison on its way.' },
        { ask: 'So what is the method?', md: 'Walk and swap wrong neighbours until a walk changes nothing. This is **bubble sort**.' },
      ],
    },
    {
      t: 'steps',
      title: 'Sort 6 2 5 1 by neighbour swaps',
      items: [
        { title: 'Pass 1', md: '6 swaps with 2, then 5, then 1: **2 5 1 6**. The largest has arrived at the end.' },
        { title: 'Pass 2', md: '2 and 5 are fine. 5 swaps with 1: **2 1 5 6**.' },
        { title: 'Pass 3', md: '2 swaps with 1: **1 2 5 6**.' },
        { title: 'Why did 6 travel so far?', md: 'Once the largest value is in a pair, it wins every comparison, so it is carried along to the end.' },
      ],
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
      t: 'steps',
      title: 'One more: a small value at the end, 2 3 4 1',
      items: [
        { title: 'Pass 1', md: 'Only 4 and 1 are wrong: **2 3 1 4**.' },
        { title: 'Pass 2', md: '3 and 1 change: **2 1 3 4**.' },
        { title: 'Pass 3', md: '2 and 1 change: **1 2 3 4**.' },
        { title: 'What is odd here?', md: 'Three of four values were right from the start, but 1 moves left by only **one place per pass**. Large values travel fast, small ones slowly.' },
      ],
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
    {
      t: 'world',
      items: [
        { place: 'Nearly sorted data', md: 'Drawing overlapping shapes by depth changes little from one frame to the next, so a few swaps repair the order.' },
        { place: 'Sorting networks', md: 'Hardware that can only compare and swap two wires is built from this very step.' },
        { place: 'Teaching', md: 'Real programs hardly ever use bubble sort. It is here because its idea is the easiest to prove.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'One pass',
          ask: 'What does 5 1 4 2 look like after one pass?',
          work: ['5 and 1 swap: 1 5 4 2.', '5 and 4 swap: 1 4 5 2. 5 and 2 swap: 1 4 2 5.'],
          answer: '1 4 2 5',
        },
        {
          title: 'How many swaps?',
          ask: 'How many swaps does bubble sort need for 3 2 1?',
          work: ['Wrong pairs: (3, 2), (3, 1), (2, 1).', 'Each swap repairs exactly one of them.'],
          answer: '3 swaps',
        },
        {
          title: 'Already sorted',
          ask: 'How many comparisons for 1 2 3 4 5 with the early stop?',
          work: ['The first pass makes 4 comparisons and no swap.', 'No swap means finished.'],
          answer: '4 comparisons',
        },
      ],
    },
    { t: 'check', ids: ['sb-q-bubble-max', 'sb-q-bubble-worst', 'sb-q-bubble-best', 'sb-q-bubble-swaps', 'sb-q-bubble-fill', 'sb-q-bubble-turtle'] },
  ],
}

export const selectionSort: Page = {
  id: 'selection-sort',
  title: 'Selection sort',
  summary: 'Find the smallest value of the unsorted part and swap it to the front. Always n(n − 1)/2 comparisons, but at most n − 1 swaps.',
  minutes: 16,
  blocks: [
    {
      t: 'md',
      md: `Picking a cricket team in batting order: scan everyone left, choose the best, send them to the next slot, repeat. **Selection sort** does exactly that. It scans the unsorted part for its smallest value and swaps it into the first unsorted cell.`,
    },
    {
      t: 'why',
      problem: 'Bubble sort may move a value many times before it rests. Suppose each move is costly, like carrying heavy boxes.',
      first: 'Keep swapping neighbours anyway, and let each box creep towards its place.',
      hurts: 'A reversed row of 100 boxes needs **4,950** swaps that way.',
      idea: 'Look first, move later. **Find the smallest box by looking only**, then carry it straight to its final place. One swap per place, so at most 99 swaps.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Minimum', md: 'The smallest value of a group.' },
        { term: 'Sorted part, unsorted part', md: 'The front of the array that is finished, and the rest.' },
        { term: 'm', md: 'The position of the smallest value seen so far in this round.' },
      ],
    },
    { t: 'viz', algo: 'sb-boxes', caption: 'The same five boxes, two workers. Compare the two counters at the end.' },
    {
      t: 'think',
      items: [
        { ask: 'What is expensive here?', md: 'Moving. Looking costs almost nothing.' },
        { ask: 'How often must a box move at least?', md: 'About once: straight to its **final** place.' },
        { ask: 'Which box can I place for good right now?', md: 'The lightest. It belongs in front, whatever the others are.' },
        { ask: 'And then?', md: 'The rest is the same problem with one box fewer.' },
        { ask: 'So what is the method?', md: 'Find the smallest of the rest, swap it to the front of the rest, repeat. This is **selection sort**.' },
      ],
    },
    {
      t: 'steps',
      title: 'Sort 7 4 9 2 by picking the smallest',
      items: [
        { title: 'Round 1', md: 'Look at all four. The smallest is 2. Swap it with 7: **2** 4 9 7.' },
        { title: 'Round 2', md: 'Look at 4 9 7. The smallest is 4, and it is already first. **2 4** 9 7.' },
        { title: 'Round 3', md: 'Look at 9 7. The smallest is 7. Swap it with 9: **2 4 7** 9.' },
        { title: 'The last one', md: 'Only 9 is left, so it must be the largest. Finished after three rounds.' },
      ],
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
      t: 'steps',
      title: 'One more: with equal values, 5a 5b 2',
      items: [
        { title: 'Round 1', md: 'The smallest is 2. Swap it with 5a: 2 5b 5a.' },
        { title: 'Round 2', md: '5b is the first of the smallest. It stays.' },
        { title: 'Result', md: '**2 5b 5a**. Sorted, but the two fives have changed their order.' },
        { title: 'Why?', md: 'The long swap carried 5a over 5b, though nobody compared these two. So selection sort is **not stable**.' },
      ],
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
    {
      t: 'world',
      items: [
        { place: 'Memory that wears out', md: 'Flash cells survive a limited number of writes, so few writes can matter more than few comparisons.' },
        { place: 'Podium', md: 'To know only the first three of a race, pick the best three times. You need not rank everyone.' },
        { place: 'Heapsort', md: 'The same plan with a faster way to find the smallest, or largest, each time.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Round by round',
          ask: 'Sort 4 1 3 2 and count the swaps.',
          work: ['The smallest is 1: swap with 4: 1 4 3 2.', 'The smallest of the rest is 2: swap with 4: 1 2 3 4.', '3 is in place.'],
          answer: '2 swaps',
        },
        {
          title: 'Does sorted input help?',
          ask: 'How many comparisons for 1 2 3 4 5?',
          work: ['Round 1 looks at 4 others, then 3, 2, 1.', 'It cannot know that the first is the smallest without looking.'],
          answer: '10, the same as for any other order',
        },
        {
          title: 'Only the best three',
          ask: '1,000 runners. How many comparisons for the podium?',
          work: ['The best of 1,000: 999. The best of the rest: 998, then 997.'],
          answer: '2,994 instead of 499,500',
        },
      ],
    },
    { t: 'check', ids: ['sb-q-sel-comparisons', 'sb-q-sel-swaps', 'sb-q-sel-sorted', 'sb-q-sel-invariant', 'sb-q-sel-k', 'sb-q-sel-fill'] },
  ],
}

export const insertionSort: Page = {
  id: 'insertion-sort',
  title: 'Insertion sort',
  summary: 'Grow a sorted prefix: lift the next value, slide every bigger value one cell right, and drop the value into the gap. The work equals n plus the number of inversions.',
  minutes: 18,
  blocks: [
    {
      t: 'md',
      md: `Sorting a hand of cards: pick up one card at a time and slide it left past every bigger card until it fits. The cards already in your hand are always sorted. That is **insertion sort**, and it is the elementary sort real libraries still use for small inputs.`,
    },
    {
      t: 'why',
      problem: 'Exam papers arrive one by one, and your pile must be sorted at every moment.',
      first: 'Put each new paper on top, and sort the whole pile again.',
      hurts: 'Selection sort would look through everything again for every new paper, though the pile was **already sorted** except for one sheet.',
      idea: 'Use the order you have. Hold the new paper, move the larger ones aside **one by one**, and put it in the gap. If it belongs near the end, that is almost no work.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Key', md: 'The value being inserted now. It is held outside the array.' },
        { term: 'Shift', md: 'Copy a value one cell to the right. That is one write, while a swap needs about three.' },
        { term: 'Adaptive', md: 'Faster when the input is already nearly sorted.' },
        { term: 'Online', md: 'Able to work while the data is still arriving.' },
      ],
    },
    { t: 'viz', algo: 'sb-scores', caption: 'A sorted table and one changed score. Count how many rows are touched.' },
    {
      t: 'think',
      items: [
        { ask: 'What do I have before the new paper comes?', md: 'A pile in order. That is worth a lot, so do not throw it away.' },
        { ask: 'Where does the new paper go?', md: 'Between the last one that is not larger and the first one that is larger.' },
        { ask: 'How do I make the gap?', md: 'Move the larger ones one place on, starting at the end. Stop at the first that is not larger.' },
        { ask: 'How does it begin?', md: 'One paper alone is always in order.' },
        { ask: 'So what is the method?', md: 'Take the next value and slide it into the sorted part. This is **insertion sort**.' },
      ],
    },
    {
      t: 'steps',
      title: 'Insert into place: 4 7 2 5',
      items: [
        { title: 'Start', md: 'One card, **4**, is a sorted hand.' },
        { title: 'Key 7', md: '7 is not smaller than 4. It stays. **4 7**' },
        { title: 'Key 2', md: '7 shifts right, 4 shifts right, and 2 goes to the front. **2 4 7**' },
        { title: 'Key 5', md: '7 shifts right. 4 is smaller than 5, so stop. **2 4 5 7**' },
      ],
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
      t: 'steps',
      title: 'One more: count the shifts for 3 1 4 2',
      items: [
        { title: 'Key 1', md: '3 shifts. **1 3** 4 2. One shift.' },
        { title: 'Key 4', md: 'Stays. No shift.' },
        { title: 'Key 2', md: '4 and 3 shift. **1 2 3 4**. Two shifts.' },
        { title: 'Look at the pairs', md: '3 shifts in all. The pairs in the wrong order at the start were (3, 1), (3, 2) and (4, 2): also **3**. Each shift repairs exactly one.' },
      ],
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
    {
      t: 'world',
      items: [
        { place: 'Library sorts', md: 'Python\'s and Java\'s Timsort, and most versions of C++\'s `std::sort`, use it on short pieces.' },
        { place: 'Live tables', md: 'One score changes on a sorted leaderboard, and that row slides to its new place.' },
        { place: 'Playing cards', md: 'Most people sort their hand exactly like this without ever learning it.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Best and worst',
          ask: 'How many shifts for 1 2 3 4, and for 4 3 2 1?',
          work: ['Sorted: no value has a larger one before it. 0 shifts.', 'Reversed: 1 + 2 + 3 = 6.'],
          answer: '0 and 6',
        },
        {
          title: 'One value out of place',
          ask: '1 2 3 9 4 5 6. How many shifts?',
          work: ['4 passes the 9: 1 shift. 5 passes it, 6 passes it.', 'All other values stay.'],
          answer: '3 shifts',
        },
        {
          title: 'How far can it be?',
          ask: 'Each value is at most 2 places from its final place, and n is 1,000. How much work at most?',
          work: ['A key passes only values that are close, so only a few shifts each.', 'A few times 1,000, not 1,000 × 1,000.'],
          answer: 'A few thousand steps',
        },
      ],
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
