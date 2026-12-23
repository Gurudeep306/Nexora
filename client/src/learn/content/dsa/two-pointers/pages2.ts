import type { Page } from '../../../types'

/* Two pointers, lessons 5–7: partitioning, merging, the water problems; then the cheatsheet and the chapter test. */

export const partitioning: Page = {
  id: 'partitioning',
  title: 'Partitioning and the Dutch flag',
  summary: 'Split an array into groups in place: two pointers for two groups, three pointers for three. Every swap puts at least one value in its group for good.',
  minutes: 10,
  blocks: [
    {
      t: 'md',
      md: `Split a class into two queues, passed and not passed, without a second room. Send a pointer from each end: the left one stops at someone in the wrong queue, the right one too, and they swap places. This **partition** step is the engine inside quick sort.`,
    },
    {
      t: 'viz',
      algo: 'tp-partition',
      caption: 'lo stops at an odd value on the left, hi at an even value on the right; one swap fixes both.',
    },
    {
      t: 'md',
      md: `For **three** groups (0s, 1s and 2s) use three pointers. The array is always four zones:

| zone | holds |
|---|---|
| a[0..lo − 1] | 0s |
| a[lo..mid − 1] | 1s |
| a[mid..hi] | not looked at yet |
| a[hi + 1..n − 1] | 2s |

Each step looks at a[mid] and shrinks the unknown zone by one.`,
    },
    {
      t: 'viz',
      algo: 'tp-dutch',
      caption: 'A 0 goes to lo, a 2 goes to hi, a 1 stays. Pause after the first swap with hi and decide what mid does next.',
      ask: [{ at: 'two', nth: 1, q: 'tp-q-dutch-mid' }],
    },
    {
      t: 'idea',
      md: 'Name the zones and keep them true after every step: **the code then writes itself**, and so does the proof that it ends sorted.',
      points: ['0: swap with lo, lo + 1, mid + 1', '1: mid + 1', '2: swap with hi, hi − 1 (mid stays)', 'stop when mid > hi'],
    },
    {
      t: 'code',
      title: 'Dutch national flag (sort 0s, 1s and 2s)',
      code: {
        cpp: `void dutchFlag(vector<int>& a) {
    int lo = 0, mid = 0, hi = (int)a.size() - 1;
    while (mid <= hi) {
        if (a[mid] == 0) swap(a[lo++], a[mid++]);
        else if (a[mid] == 1) mid++;
        else swap(a[mid], a[hi--]);         // mid stays: the new a[mid] is unseen
    }
}`,
        java: `static void dutchFlag(int[] a) {
    int lo = 0, mid = 0, hi = a.length - 1;
    while (mid <= hi) {
        if (a[mid] == 0) { int t = a[lo]; a[lo++] = a[mid]; a[mid++] = t; }
        else if (a[mid] == 1) mid++;
        else { int t = a[hi]; a[hi--] = a[mid]; a[mid] = t; }
    }
}`,
        python: `def dutch_flag(a):
    lo = mid = 0
    hi = len(a) - 1
    while mid <= hi:
        if a[mid] == 0:
            a[lo], a[mid] = a[mid], a[lo]
            lo += 1; mid += 1
        elif a[mid] == 1:
            mid += 1
        else:
            a[mid], a[hi] = a[hi], a[mid]
            hi -= 1`,
        js: `function dutchFlag(a) {
  let lo = 0, mid = 0, hi = a.length - 1;
  while (mid <= hi) {
    if (a[mid] === 0) { [a[lo], a[mid]] = [a[mid], a[lo]]; lo++; mid++; }
    else if (a[mid] === 1) mid++;
    else { [a[mid], a[hi]] = [a[hi], a[mid]]; hi--; }
  }
}`,
        c: `void dutch_flag(int *a, int n) {
    int lo = 0, mid = 0, hi = n - 1;
    while (mid <= hi) {
        if (a[mid] == 0) { int t = a[lo]; a[lo++] = a[mid]; a[mid++] = t; }
        else if (a[mid] == 1) mid++;
        else { int t = a[hi]; a[hi--] = a[mid]; a[mid] = t; }
    }
}`,
      },
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'Moving mid after a swap with hi',
      md: 'The value that comes back from a[hi] has never been looked at. If mid moves on, a 0 or a 2 can be left in the middle. After a swap with lo it is safe: that value was already a 1.',
    },
    { t: 'check', ids: ['tp-q-part-stable', 'tp-q-part-swaps', 'tp-q-dutch-zones', 'tp-q-dutch-trace', 'tp-q-dutch-ends', 'tp-q-dutch-counting'] },
    {
      t: 'deeper',
      title: 'Partitions in quick sort, and stability',
      blocks: [
        {
          t: 'md',
          md: `**Hoare and Lomuto.** Quick sort partitions around a pivot. Hoare's scheme is the two-ends walk from this lesson; Lomuto's is the reader/writer walk from lesson 2. Hoare does about three times fewer swaps on average (Merge, quick and counting sort chapter).

**Three-way quick sort.** With many equal keys, partition into < pivot, = pivot and > pivot with exactly the Dutch flag loop. Equal keys are then never touched again, which saves quick sort from O(n²) on arrays full of repeats.

**Stability.** Both partitions here can reorder equal-group values. A stable partition needs O(n) extra memory, or O(n log n) time in place.`,
        },
      ],
    },
  ],
}

export const merging: Page = {
  id: 'merging',
  title: 'Merging two sorted lists',
  summary: 'One pointer per list. The smaller of the two fronts is the smallest value left, so it goes next. O(n + m).',
  minutes: 9,
  blocks: [
    {
      t: 'md',
      md: `Two sorted merit lists from two exam centres must become one. You never need to look past the first unused name in each list: the better of those two is the best name left overall. That single comparison per name is **merging**, the step that makes merge sort work.`,
    },
    {
      t: 'viz',
      algo: 'tp-merge',
      caption: 'Compare the two fronts, write the smaller, advance that pointer. When one list runs out, copy the other.',
      ask: [{ at: 'take', nth: 4, q: 'tp-q-merge-next' }],
    },
    {
      t: 'md',
      md: `Each comparison writes one value, so merging n and m values costs **at most n + m − 1 comparisons** and O(n + m) time.

Taking from A when the fronts are **equal** keeps the merge stable: equal values stay in their original order, A's before B's.

Merging also answers set questions on sorted data. For the **intersection**, advance the smaller front; when the fronts are equal, record the value and advance both.`,
    },
    {
      t: 'idea',
      md: 'The smallest remaining value is always at one of the two fronts, **so a merge never looks back**.',
      points: ['compare A[i] and B[j]', 'write the smaller, advance it', 'ties: take A first (stable)', 'copy the leftover tail'],
    },
    {
      t: 'viz',
      algo: 'tp-merge-back',
      caption: 'When A has room at its end, merge from the back: the larger last value fills the last free cell, so nothing unread is overwritten.',
    },
    {
      t: 'code',
      title: 'Merge B into A from the back (A has room for both)',
      code: {
        cpp: `void mergeBack(vector<int>& A, int m, const vector<int>& B, int n) {
    int i = m - 1, j = n - 1, w = m + n - 1;
    while (j >= 0) {
        if (i >= 0 && A[i] > B[j]) A[w--] = A[i--];
        else A[w--] = B[j--];
    }                                   // A's leftovers are already in place
}`,
        java: `static void mergeBack(int[] A, int m, int[] B, int n) {
    int i = m - 1, j = n - 1, w = m + n - 1;
    while (j >= 0) {
        if (i >= 0 && A[i] > B[j]) A[w--] = A[i--];
        else A[w--] = B[j--];
    }
}`,
        python: `def merge_back(A, m, B, n):
    i, j, w = m - 1, n - 1, m + n - 1
    while j >= 0:
        if i >= 0 and A[i] > B[j]:
            A[w] = A[i]; i -= 1
        else:
            A[w] = B[j]; j -= 1
        w -= 1`,
        js: `function mergeBack(A, m, B, n) {
  let i = m - 1, j = n - 1, w = m + n - 1;
  while (j >= 0) {
    if (i >= 0 && A[i] > B[j]) A[w--] = A[i--];
    else A[w--] = B[j--];
  }
}`,
        c: `void merge_back(int *A, int m, const int *B, int n) {
    int i = m - 1, j = n - 1, w = m + n - 1;
    while (j >= 0) {
        if (i >= 0 && A[i] > B[j]) A[w--] = A[i--];
        else A[w--] = B[j--];
    }
}`,
      },
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'Forgetting the tail',
      md: 'The main loop stops when either list is empty. The rest of the other list is still unwritten; without the final copy the output is too short. (Merging from the back only needs B\'s tail: A\'s leftovers are already in place.)',
    },
    { t: 'check', ids: ['tp-q-merge-cost', 'tp-q-merge-stable', 'tp-q-merge-tail', 'tp-q-merge-back-why', 'tp-q-intersect', 'tp-q-merge-k'] },
    {
      t: 'deeper',
      title: 'Merging many lists, and sorted squares',
      blocks: [
        {
          t: 'md',
          md: `**k sorted lists.** Merging them one after another costs O(k · N) for N values in total. A min-heap holding each list's front gives O(N log k) (Heaps chapter); merging in pairs, like merge sort's levels, gives the same bound.

**Squares of a sorted array.** For −4 −1 0 3 10 the squares are not sorted, but the largest square is always at one of the two ends. Fill the output from the back with two pointers at the ends: O(n), no sort needed.

**Median of two sorted arrays.** A merge finds it in O(n + m); binary search on the cut finds it in O(log(min(n, m))) (Binary search chapter).`,
        },
      ],
    },
  ],
}

export const water: Page = {
  id: 'water',
  title: 'The water problems',
  summary: 'Two classic problems where the shorter side decides: the container with most water, and trapping rain water, each in one pass.',
  minutes: 12,
  blocks: [
    {
      t: 'md',
      md: `Walls of different heights stand in a row. Which two walls hold the most water between them? And after rain, how much water stays trapped between all the bars? Both look like O(n²) searches, and both fall to two pointers because **the shorter side decides**.`,
    },
    {
      t: 'viz',
      algo: 'tp-container',
      caption: 'Area = width × the shorter wall. Moving the shorter wall is the only move that could ever help.',
      ask: [{ at: 'area', nth: 2, q: 'tp-q-container-area' }],
    },
    {
      t: 'md',
      md: `**Container.** Start with the widest pair. If h[lo] < h[hi], every container keeping h[lo] with a closer right wall is narrower and no taller, so discard h[lo]. Each step rules out a whole row of pairs: O(n).

**Trapping rain.** Water above bar i is min(tallest left, tallest right) − h[i]. If h[lo] < h[hi], a wall at least h[hi] tall stands on the right, so **leftMax alone decides** the water at lo.`,
    },
    {
      t: 'idea',
      md: 'When an answer depends on the **minimum of two sides**, move the pointer on the smaller side: the larger side can only make things better for it.',
      points: ['container: move the shorter wall', 'rain: settle the side with the smaller max', 'each step settles one index', 'O(n) time, O(1) memory'],
    },
    {
      t: 'viz',
      algo: 'tp-trap',
      caption: 'The side whose bar is lower is settled: its water is its own side\'s maximum minus its height. Pause on the deepest bar.',
      ask: [{ at: 'left', nth: 6, q: 'tp-q-trap-cell' }],
    },
    {
      t: 'code',
      title: 'Trapping rain water',
      code: {
        cpp: `long long trap(const vector<int>& h) {
    int lo = 0, hi = (int)h.size() - 1, leftMax = 0, rightMax = 0;
    long long water = 0;
    while (lo < hi) {
        if (h[lo] < h[hi]) { leftMax = max(leftMax, h[lo]); water += leftMax - h[lo++]; }
        else { rightMax = max(rightMax, h[hi]); water += rightMax - h[hi--]; }
    }
    return water;
}`,
        java: `static long trap(int[] h) {
    int lo = 0, hi = h.length - 1, leftMax = 0, rightMax = 0;
    long water = 0;
    while (lo < hi) {
        if (h[lo] < h[hi]) { leftMax = Math.max(leftMax, h[lo]); water += leftMax - h[lo++]; }
        else { rightMax = Math.max(rightMax, h[hi]); water += rightMax - h[hi--]; }
    }
    return water;
}`,
        python: `def trap(h):
    lo, hi = 0, len(h) - 1
    left_max = right_max = water = 0
    while lo < hi:
        if h[lo] < h[hi]:
            left_max = max(left_max, h[lo])
            water += left_max - h[lo]; lo += 1
        else:
            right_max = max(right_max, h[hi])
            water += right_max - h[hi]; hi -= 1
    return water`,
        js: `function trap(h) {
  let lo = 0, hi = h.length - 1, leftMax = 0, rightMax = 0, water = 0;
  while (lo < hi) {
    if (h[lo] < h[hi]) { leftMax = Math.max(leftMax, h[lo]); water += leftMax - h[lo++]; }
    else { rightMax = Math.max(rightMax, h[hi]); water += rightMax - h[hi--]; }
  }
  return water;
}`,
        c: `long long trap(const int *h, int n) {
    int lo = 0, hi = n - 1, left_max = 0, right_max = 0;
    long long water = 0;
    while (lo < hi) {
        if (h[lo] < h[hi]) { if (h[lo] > left_max) left_max = h[lo]; water += left_max - h[lo++]; }
        else { if (h[hi] > right_max) right_max = h[hi]; water += right_max - h[hi--]; }
    }
    return water;
}`,
      },
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'Container is not rain',
      md: 'The container problem ignores the walls between the two chosen ones; trapping rain counts water above every bar. Using one formula for the other is a common interview slip.',
    },
    { t: 'check', ids: ['tp-q-container-why', 'tp-q-container-trace', 'tp-q-rain-formula', 'tp-q-rain-total', 'tp-q-rain-side', 'tp-q-water-diff'] },
    {
      t: 'deeper',
      title: 'Three ways to trap rain',
      blocks: [
        {
          t: 'md',
          md: `**Prefix maxima.** Build leftMax[i] and rightMax[i] in two passes, then sum min(leftMax[i], rightMax[i]) − h[i]. O(n) time and O(n) memory, and the easiest to prove.

**Monotonic stack.** Keep indices of falling bars; when a taller bar arrives, pop and fill the "pool" between it and the new left wall, layer by layer. O(n), and it counts water horizontally instead of per column (Stacks chapter).

**Two pointers** (this lesson) is the prefix-maxima idea with the arrays removed: whichever side has the smaller max so far already knows its true bound.

**In 2D** (a height map on a grid) the same "smaller side decides" idea becomes a priority queue that always grows from the lowest wall.`,
        },
      ],
    },
  ],
}

export const cheatsheet: Page = {
  id: 'cheatsheet',
  title: 'Cheatsheet: two pointers',
  summary: 'Every two-pointer pattern on one page: where the pointers start, when each moves, and what it costs.',
  minutes: 5,
  blocks: [
    {
      t: 'md',
      md: `| The problem says | Pointers |
|---|---|
| reverse, palindrome | **both ends**, step inwards |
| filter in place, keep order | **reader + writer**, same way |
| pair with sum, array sorted | **ends**: small → lo+1, big → hi−1 |
| triples or quadruples | **fix one**, pair search on the rest |
| split into 2 or 3 groups | **ends** or **lo, mid, hi** |
| two sorted lists | **one per list**, take the smaller |
| water, min of two sides | **move the smaller side** |`,
    },
    {
      t: 'complexity',
      title: 'Costs',
      rows: [
        { op: 'reverse, palindrome, partition', time: 'O(n)', space: 'O(1)' },
        { op: 'filter in place (dedupe, move zeroes)', time: 'O(n)', space: 'O(1)' },
        { op: 'pair sum on sorted data', time: 'O(n)', space: 'O(1)', note: 'plus O(n log n) to sort' },
        { op: '3-sum / 4-sum', time: 'O(n²) / O(n³)', space: 'O(1) extra' },
        { op: 'merge two sorted lists', time: 'O(n + m)', space: 'O(n + m) output' },
        { op: 'container, trapping rain', time: 'O(n)', space: 'O(1)' },
      ],
    },
    {
      t: 'code',
      title: 'The three skeletons',
      code: {
        cpp: `// opposite ends
for (int lo = 0, hi = n - 1; lo < hi; ) { /* use a[lo], a[hi]; move one or both */ }
// reader and writer
int w = 0; for (int r = 0; r < n; r++) if (keep(a[r])) a[w++] = a[r];
// merge
while (i < n && j < m) out.push_back(A[i] <= B[j] ? A[i++] : B[j++]);`,
        java: `for (int lo = 0, hi = n - 1; lo < hi; ) { /* use a[lo], a[hi]; move one or both */ }
int w = 0; for (int r = 0; r < n; r++) if (keep(a[r])) a[w++] = a[r];
while (i < n && j < m) out[k++] = A[i] <= B[j] ? A[i++] : B[j++];`,
        python: `lo, hi = 0, n - 1
while lo < hi: ...                    # use a[lo], a[hi]; move one or both
w = 0
for r in range(n):
    if keep(a[r]): a[w] = a[r]; w += 1
while i < n and j < m: ...            # take the smaller front`,
        js: `for (let lo = 0, hi = n - 1; lo < hi; ) { /* use a[lo], a[hi]; move one or both */ }
let w = 0; for (let r = 0; r < n; r++) if (keep(a[r])) a[w++] = a[r];
while (i < n && j < m) out.push(A[i] <= B[j] ? A[i++] : B[j++]);`,
        c: `for (int lo = 0, hi = n - 1; lo < hi; ) { /* use a[lo], a[hi]; move one or both */ }
int w = 0; for (int r = 0; r < n; r++) if (keep(a[r])) a[w++] = a[r];
while (i < n && j < m) out[k++] = A[i] <= B[j] ? A[i++] : B[j++];`,
      },
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'The five bugs',
      md: '1. Two pointers on unsorted data where the proof needs order. 2. `lo <= hi` that touches the middle twice. 3. Comparing with a[r − 1] instead of the last kept value. 4. Moving mid after a swap with hi. 5. Forgetting to skip duplicates in 3-sum.',
    },
  ],
}

export const chapterTest: Page = {
  id: 'chapter-test',
  title: 'Chapter test: two pointers',
  summary: 'Twenty questions across the whole chapter. Answer without looking back, then read every explanation.',
  minutes: 20,
  blocks: [
    { t: 'md', md: 'Twenty questions from every lesson of the chapter, mixed. Aim for 16 or more before moving on to the sliding window.' },
    {
      t: 'check',
      title: 'Chapter test',
      ids: [
        'tp-t-reverse',
        'tp-t-palindrome',
        'tp-t-pattern',
        'tp-t-dedupe',
        'tp-t-zeroes',
        'tp-t-writer-fill',
        'tp-t-pair',
        'tp-t-pair-proof',
        'tp-t-count',
        'tp-t-3sum',
        'tp-t-3sum-dup',
        'tp-t-ksum',
        'tp-t-dutch',
        'tp-t-dutch-order',
        'tp-t-merge',
        'tp-t-merge-back',
        'tp-t-container',
        'tp-t-rain',
        'tp-t-match',
        'tp-t-which',
      ],
    },
  ],
}
