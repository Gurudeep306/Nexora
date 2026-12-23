import type { Page } from '../../../types'

/* Merge, quick and counting sort, lessons 1–4: merge sort, inversions and bottom-up merge, quick sort, pivots. */

export const mergeSort: Page = {
  id: 'merge-sort',
  title: 'Merge sort',
  summary: 'Split the array in half, sort each half, then merge the two sorted halves in one pass. O(n log n) on every input, and stable.',
  minutes: 10,
  blocks: [
    {
      t: 'md',
      md: `Two teachers each hand you a sorted pile of answer sheets, and you need one sorted pile. You never search: just compare the two **top** sheets and take the smaller one. Every step places one sheet, so two piles of n and m sheets merge in n + m steps.`,
    },
    {
      t: 'viz',
      algo: 'sa-merge',
      caption: 'Merging: compare the two fronts, take the smaller. Pause and predict the next value placed.',
      ask: [{ at: 'take', nth: 3, q: 'sa-q-merge-next' }],
    },
    {
      t: 'md',
      md: `Merging is the whole trick. To sort an array:

1. Split it into two halves.
2. Sort each half the same way (a single value is already sorted).
3. Merge the two sorted halves.

That is **divide and conquer**: the hard work happens on the way back up, in the merges.`,
    },
    {
      t: 'viz',
      algo: 'sa-merge-tree',
      caption: 'The recursion as a tree: split down to single values, then merge back up level by level.',
    },
    {
      t: 'idea',
      md: 'Merge sort does **n work per level** of the tree, and halving gives **log₂ n levels**. So it costs n log n on every input, sorted or not.',
      points: ['merge two sorted lists: O(n + m)', 'log₂ n levels of merging', 'stable: on a tie, take from the left'],
    },
    {
      t: 'viz',
      algo: 'sa-merge-sort',
      caption: 'The same sort on one array, in place of the tree. Pause and predict the right half once it is sorted.',
      ask: [{ at: 'split', nth: 5, q: 'sa-q-ms-right' }],
    },
    {
      t: 'code',
      title: 'Merge sort',
      code: {
        cpp: `void mergeSort(vector<int>& a, vector<int>& tmp, int lo, int hi) {
    if (hi - lo < 1) return;                 // one value: sorted
    int mid = lo + (hi - lo) / 2;
    mergeSort(a, tmp, lo, mid);
    mergeSort(a, tmp, mid + 1, hi);
    int i = lo, j = mid + 1, k = lo;
    while (i <= mid && j <= hi)
        tmp[k++] = a[i] <= a[j] ? a[i++] : a[j++];   // <= keeps it stable
    while (i <= mid) tmp[k++] = a[i++];
    while (j <= hi) tmp[k++] = a[j++];
    for (k = lo; k <= hi; k++) a[k] = tmp[k];
}`,
        java: `static void mergeSort(int[] a, int[] tmp, int lo, int hi) {
    if (hi - lo < 1) return;
    int mid = lo + (hi - lo) / 2;
    mergeSort(a, tmp, lo, mid);
    mergeSort(a, tmp, mid + 1, hi);
    int i = lo, j = mid + 1, k = lo;
    while (i <= mid && j <= hi) tmp[k++] = a[i] <= a[j] ? a[i++] : a[j++];
    while (i <= mid) tmp[k++] = a[i++];
    while (j <= hi) tmp[k++] = a[j++];
    System.arraycopy(tmp, lo, a, lo, hi - lo + 1);
}`,
        python: `def merge_sort(a):
    if len(a) <= 1:
        return a
    mid = len(a) // 2
    left, right = merge_sort(a[:mid]), merge_sort(a[mid:])
    out, i, j = [], 0, 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:              # <= keeps it stable
            out.append(left[i]); i += 1
        else:
            out.append(right[j]); j += 1
    return out + left[i:] + right[j:]`,
        js: `function mergeSort(a) {
  if (a.length <= 1) return a;
  const mid = a.length >> 1;
  const L = mergeSort(a.slice(0, mid)), R = mergeSort(a.slice(mid));
  const out = [];
  let i = 0, j = 0;
  while (i < L.length && j < R.length) out.push(L[i] <= R[j] ? L[i++] : R[j++]);
  return out.concat(L.slice(i), R.slice(j));
}`,
        c: `void merge_sort(int *a, int *tmp, int lo, int hi) {
    if (hi - lo < 1) return;
    int mid = lo + (hi - lo) / 2;
    merge_sort(a, tmp, lo, mid);
    merge_sort(a, tmp, mid + 1, hi);
    int i = lo, j = mid + 1, k = lo;
    while (i <= mid && j <= hi) tmp[k++] = a[i] <= a[j] ? a[i++] : a[j++];
    while (i <= mid) tmp[k++] = a[i++];
    while (j <= hi) tmp[k++] = a[j++];
    for (k = lo; k <= hi; k++) a[k] = tmp[k];
}`,
      },
    },
    {
      t: 'derive',
      title: 'Why n log n',
      lines: [
        { tex: 'T(n) = 2\\,T(n/2) + n', why: 'two half-size sorts, then one merge of n values' },
        { tex: '= 4\\,T(n/4) + 2n = 8\\,T(n/8) + 3n', why: 'unfold: each level adds n in total' },
        { tex: '= n\\,T(1) + n \\log_2 n', why: 'after log₂ n levels the pieces have size 1' },
      ],
      result: 'T(n) = O(n log n) for every input. The price is O(n) extra memory for the merge buffer.',
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'Use <= in the merge, not <',
      md: 'On a tie, take from the **left** half. With `<` an equal value from the right jumps ahead and the sort stops being stable.',
    },
    { t: 'check', ids: ['sa-q-ms-levels', 'sa-q-ms-merge-cmp', 'sa-q-ms-space', 'sa-q-ms-stable', 'sa-q-ms-best', 'sa-q-ms-fill'] },
    {
      t: 'deeper',
      title: 'Merge sort in the real world',
      blocks: [
        {
          t: 'md',
          md: `Python's \`sorted\`, Java's object sort and Android's sort use **Timsort**, a merge sort that first finds runs that are already sorted and merges those. On nearly sorted data it is close to O(n).

Merge sort is also the sort for **linked lists** (merging needs no random access and no extra array) and for data too big for memory: sort chunks that fit, write them to disk, then merge the chunks. That is how databases sort tables of billions of rows.`,
        },
      ],
    },
  ],
}

export const inversions: Page = {
  id: 'inversions',
  title: 'Counting inversions and bottom-up merging',
  summary: 'A merge can count the pairs that are out of order while it works. Merge sort can also run without recursion, merging runs of width 1, 2, 4 and so on.',
  minutes: 9,
  blocks: [
    {
      t: 'md',
      md: `Two people rank the same 8 films. How different are their lists? Count the **inversions**: pairs that one list orders one way and the other list the other way. Checking every pair costs O(n²). A merge counts them in O(n log n).`,
    },
    {
      t: 'md',
      md: `During a merge, the left half L and the right half R are both sorted. When the front of R is taken while L still has values, that R value is smaller than **every** value left in L. Each of them forms an inversion with it, so add the count of values left in L at once.`,
    },
    {
      t: 'viz',
      algo: 'sa-inversions',
      caption: 'Counting the pairs that cross the middle. Pause and predict how much the next value from R adds.',
      ask: [{ at: 'left', nth: 2, q: 'sa-q-inv-next' }],
    },
    {
      t: 'idea',
      md: 'Inversions = inversions in the left half + in the right half + pairs that **cross** the middle. The merge counts the crossing ones: each value taken from R adds the number of values still waiting in L.',
      points: ['count += mid − i + 1 when R’s front is taken', 'O(n log n) instead of O(n²)', 'use 64-bit counts: up to n(n − 1)/2'],
    },
    {
      t: 'code',
      title: 'Count inversions with merge sort',
      code: {
        cpp: `long long sortCount(vector<int>& a, vector<int>& tmp, int lo, int hi) {
    if (hi <= lo) return 0;
    int mid = lo + (hi - lo) / 2;
    long long inv = sortCount(a, tmp, lo, mid) + sortCount(a, tmp, mid + 1, hi);
    int i = lo, j = mid + 1, k = lo;
    while (i <= mid && j <= hi) {
        if (a[i] <= a[j]) tmp[k++] = a[i++];
        else { inv += mid - i + 1; tmp[k++] = a[j++]; }   // a[j] beats all of L[i..mid]
    }
    while (i <= mid) tmp[k++] = a[i++];
    while (j <= hi) tmp[k++] = a[j++];
    for (k = lo; k <= hi; k++) a[k] = tmp[k];
    return inv;
}`,
        java: `static long sortCount(int[] a, int[] tmp, int lo, int hi) {
    if (hi <= lo) return 0;
    int mid = lo + (hi - lo) / 2;
    long inv = sortCount(a, tmp, lo, mid) + sortCount(a, tmp, mid + 1, hi);
    int i = lo, j = mid + 1, k = lo;
    while (i <= mid && j <= hi) {
        if (a[i] <= a[j]) tmp[k++] = a[i++];
        else { inv += mid - i + 1; tmp[k++] = a[j++]; }
    }
    while (i <= mid) tmp[k++] = a[i++];
    while (j <= hi) tmp[k++] = a[j++];
    System.arraycopy(tmp, lo, a, lo, hi - lo + 1);
    return inv;
}`,
        python: `def sort_count(a):
    if len(a) <= 1:
        return a, 0
    mid = len(a) // 2
    L, x = sort_count(a[:mid])
    R, y = sort_count(a[mid:])
    out, i, j, inv = [], 0, 0, x + y
    while i < len(L) and j < len(R):
        if L[i] <= R[j]:
            out.append(L[i]); i += 1
        else:
            inv += len(L) - i            # R[j] beats everything left in L
            out.append(R[j]); j += 1
    return out + L[i:] + R[j:], inv`,
        js: `function sortCount(a) {
  if (a.length <= 1) return [a, 0];
  const mid = a.length >> 1;
  const [L, x] = sortCount(a.slice(0, mid)), [R, y] = sortCount(a.slice(mid));
  const out = [];
  let i = 0, j = 0, inv = x + y;
  while (i < L.length && j < R.length) {
    if (L[i] <= R[j]) out.push(L[i++]);
    else { inv += L.length - i; out.push(R[j++]); }
  }
  return [out.concat(L.slice(i), R.slice(j)), inv];
}`,
        c: `long long sort_count(int *a, int *tmp, int lo, int hi) {
    if (hi <= lo) return 0;
    int mid = lo + (hi - lo) / 2;
    long long inv = sort_count(a, tmp, lo, mid) + sort_count(a, tmp, mid + 1, hi);
    int i = lo, j = mid + 1, k = lo;
    while (i <= mid && j <= hi) {
        if (a[i] <= a[j]) tmp[k++] = a[i++];
        else { inv += mid - i + 1; tmp[k++] = a[j++]; }
    }
    while (i <= mid) tmp[k++] = a[i++];
    while (j <= hi) tmp[k++] = a[j++];
    for (k = lo; k <= hi; k++) a[k] = tmp[k];
    return inv;
}`,
      },
    },
    {
      t: 'callout',
      kind: 'interview',
      title: 'Where inversions show up',
      md: 'Inversions measure how unsorted an array is. They equal the swaps bubble sort makes, the shifts insertion sort makes, and the minimum number of neighbour swaps to sort. Asked as "count pairs i < j with a[i] > a[j]" or "how many swaps to sort", the answer is this merge.',
    },
    {
      t: 'md',
      md: `Merge sort does not need recursion. Start with runs of width 1 (each value is sorted), merge neighbouring pairs into runs of width 2, then 4, then 8, until one run covers the array. This **bottom-up** version uses a simple loop and is how merge sort is written for linked lists and files.`,
    },
    {
      t: 'viz',
      algo: 'sa-bottom-up',
      caption: 'Bottom-up merge sort: the run width doubles each round, and there are log₂ n rounds.',
    },
    { t: 'check', ids: ['sa-q-inv-count', 'sa-q-inv-reversed', 'sa-q-inv-swaps', 'sa-q-inv-cross', 'sa-q-bu-rounds', 'sa-q-inv-type'] },
  ],
}

export const quickSort: Page = {
  id: 'quick-sort',
  title: 'Quick sort',
  summary: 'Pick a pivot, move smaller values to its left and bigger ones to its right, then sort each side. In place and fast in practice: O(n log n) on average.',
  minutes: 11,
  blocks: [
    {
      t: 'md',
      md: `A class stands in a line, and the teacher picks one student, Asha. "Shorter than Asha, go left. Taller, go right." After one shuffle Asha stands exactly where she belongs in the sorted line. Now each group does the same, on its own. That is **quick sort**.`,
    },
    {
      t: 'md',
      md: `The shuffle is called **partition**. Lomuto's version takes the last value as the pivot and keeps a front zone of values ≤ pivot. Scan left to right; when a value belongs in the zone, grow the zone by one and swap the value in. At the end, swap the pivot to just after the zone.`,
    },
    {
      t: 'viz',
      algo: 'sa-lomuto',
      caption: 'Lomuto partition around the last value. Pause and predict where the pivot will finish.',
      ask: [{ at: 'cmp', nth: 4, q: 'sa-q-lomuto-final' }],
    },
    {
      t: 'idea',
      md: 'After a partition the pivot is in its **final** place: everything left of it is ≤ it and everything right of it is bigger. The two sides never need to mix again.',
      points: ['partition: O(n), in place', 'recurse on each side', 'merge sort works after splitting; quick sort works before'],
    },
    {
      t: 'viz',
      algo: 'sa-quick-sort',
      caption: 'The whole sort: each partition fixes one pivot, then each side is sorted the same way.',
    },
    {
      t: 'code',
      title: 'Quick sort with a random pivot',
      code: {
        cpp: `int partition(vector<int>& a, int lo, int hi) {
    swap(a[lo + rand() % (hi - lo + 1)], a[hi]);   // random pivot to the end
    int p = a[hi], i = lo - 1;
    for (int j = lo; j < hi; j++)
        if (a[j] <= p) swap(a[++i], a[j]);
    swap(a[i + 1], a[hi]);
    return i + 1;
}
void quickSort(vector<int>& a, int lo, int hi) {
    if (lo >= hi) return;
    int m = partition(a, lo, hi);
    quickSort(a, lo, m - 1);
    quickSort(a, m + 1, hi);
}`,
        java: `static final Random RNG = new Random();
static int partition(int[] a, int lo, int hi) {
    int r = lo + RNG.nextInt(hi - lo + 1), t = a[r]; a[r] = a[hi]; a[hi] = t;
    int p = a[hi], i = lo - 1;
    for (int j = lo; j < hi; j++)
        if (a[j] <= p) { i++; t = a[i]; a[i] = a[j]; a[j] = t; }
    t = a[i + 1]; a[i + 1] = a[hi]; a[hi] = t;
    return i + 1;
}
static void quickSort(int[] a, int lo, int hi) {
    if (lo >= hi) return;
    int m = partition(a, lo, hi);
    quickSort(a, lo, m - 1);
    quickSort(a, m + 1, hi);
}`,
        python: `import random

def partition(a, lo, hi):
    r = random.randint(lo, hi)
    a[r], a[hi] = a[hi], a[r]
    p, i = a[hi], lo - 1
    for j in range(lo, hi):
        if a[j] <= p:
            i += 1
            a[i], a[j] = a[j], a[i]
    a[i + 1], a[hi] = a[hi], a[i + 1]
    return i + 1

def quick_sort(a, lo, hi):
    if lo < hi:
        m = partition(a, lo, hi)
        quick_sort(a, lo, m - 1)
        quick_sort(a, m + 1, hi)`,
        js: `function partition(a, lo, hi) {
  const r = lo + Math.floor(Math.random() * (hi - lo + 1));
  [a[r], a[hi]] = [a[hi], a[r]];
  const p = a[hi];
  let i = lo - 1;
  for (let j = lo; j < hi; j++) if (a[j] <= p) { i++; [a[i], a[j]] = [a[j], a[i]]; }
  [a[i + 1], a[hi]] = [a[hi], a[i + 1]];
  return i + 1;
}
function quickSort(a, lo = 0, hi = a.length - 1) {
  if (lo >= hi) return;
  const m = partition(a, lo, hi);
  quickSort(a, lo, m - 1);
  quickSort(a, m + 1, hi);
}`,
        c: `static void swap(int *x, int *y) { int t = *x; *x = *y; *y = t; }
int partition(int *a, int lo, int hi) {
    swap(&a[lo + rand() % (hi - lo + 1)], &a[hi]);
    int p = a[hi], i = lo - 1;
    for (int j = lo; j < hi; j++)
        if (a[j] <= p) swap(&a[++i], &a[j]);
    swap(&a[i + 1], &a[hi]);
    return i + 1;
}
void quick_sort(int *a, int lo, int hi) {
    if (lo >= hi) return;
    int m = partition(a, lo, hi);
    quick_sort(a, lo, m - 1);
    quick_sort(a, m + 1, hi);
}`,
      },
    },
    {
      t: 'md',
      md: `**Hoare's partition**, the original, is faster in practice. Two pointers start at both ends and walk inwards. i stops at a value ≥ pivot, j stops at a value ≤ pivot, and the two values swap. When the pointers cross, the left part is ≤ pivot and the right part is ≥ pivot. It does about three times fewer swaps than Lomuto.`,
    },
    {
      t: 'viz',
      algo: 'sa-hoare',
      caption: 'Hoare partition: two pointers swap the values that are on the wrong side. Pause and predict where both stop next.',
      ask: [{ at: 'swap', nth: 1, q: 'sa-q-hoare-next' }],
    },
    { t: 'check', ids: ['sa-q-qs-partition', 'sa-q-qs-final', 'sa-q-qs-inplace', 'sa-q-qs-stable', 'sa-q-qs-hoare-pivot', 'sa-q-qs-compare'] },
  ],
}

export const pivots: Page = {
  id: 'pivots',
  title: 'Choosing the pivot',
  summary: 'A bad pivot makes quick sort O(n²). Random or median-of-three pivots avoid it, and a three-way partition handles many equal values.',
  minutes: 9,
  blocks: [
    {
      t: 'md',
      md: `Quick sort's speed depends on one thing: how evenly each pivot splits its part. Pick the last value of an array that is **already sorted**, and the pivot is always the largest. Every split is n − 1 against 0, and the sort crawls.`,
    },
    {
      t: 'viz',
      algo: 'sa-quick-worst',
      caption: 'Sorted input with a last-value pivot: each partition only peels off one value. Pause and predict the total number of comparisons.',
      ask: [{ at: 'partition', nth: 2, q: 'sa-q-qw-total' }],
    },
    {
      t: 'derive',
      title: 'Worst and average cost',
      lines: [
        { tex: '(n-1) + (n-2) + \\dots + 1 = \\tfrac{n(n-1)}{2}', why: 'worst case: every split is n − 1 against 0' },
        { tex: 'T(n) = 2\\,T(n/2) + n = O(n \\log n)', why: 'best case: every pivot is the median' },
        { tex: '\\mathbb{E}[\\text{comparisons}] \\approx 2n \\ln n \\approx 1.39\\, n \\log_2 n', why: 'random pivots: most splits are reasonably balanced' },
      ],
      result: 'Even a steady 1 : 9 split gives O(n log n). Only consistently lopsided pivots cause O(n²).',
    },
    {
      t: 'md',
      md: `Two cheap fixes:

- **Random pivot**: swap a random value to the end first. No fixed input is bad any more; O(n²) becomes astronomically unlikely.
- **Median of three**: use the middle value of a[lo], a[mid] and a[hi]. Sorted and reversed inputs now split perfectly. Turn it on in the animation above to compare.`,
    },
    {
      t: 'idea',
      md: 'Quick sort is O(n log n) **on average** and O(n²) in the worst case. Random pivots make the worst case depend on luck, not on the input.',
      points: ['never take the first or last value blindly', 'median of three fixes sorted input', 'recurse on the smaller side first: O(log n) stack'],
    },
    {
      t: 'md',
      md: `One more trap: **many equal values**. With all values equal, Lomuto puts every one of them on the left, and quick sort is O(n²) again. The fix is a **three-way partition** (the Dutch national flag): a "<" zone, an "=" zone and a ">" zone. The "=" zone is final at once, and only the other two are sorted further.`,
    },
    {
      t: 'viz',
      algo: 'sa-three-way',
      caption: 'Three-way partition: lt, i and gt split the array into <, = and > in one pass. Pause and predict the size of the "=" zone.',
      ask: [{ at: 'greater', nth: 1, q: 'sa-q-3w-equal' }],
    },
    {
      t: 'callout',
      kind: 'insight',
      title: 'What the libraries do',
      md: 'C++ `std::sort` is **introsort**: quick sort with median-of-three pivots that switches to heapsort if the recursion gets too deep, and to insertion sort for small parts. So its worst case is O(n log n). Java sorts primitive arrays with a dual-pivot quick sort.',
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'Anti-quick-sort tests',
      md: 'On Codeforces, people craft inputs that make a fixed-pivot quick sort run in O(n²). Never hand-write a quick sort for a contest; use the library sort, which is protected.',
    },
    { t: 'check', ids: ['sa-q-pv-sorted', 'sa-q-pv-random', 'sa-q-pv-median3', 'sa-q-pv-equal', 'sa-q-pv-split', 'sa-q-pv-stack'] },
  ],
}
