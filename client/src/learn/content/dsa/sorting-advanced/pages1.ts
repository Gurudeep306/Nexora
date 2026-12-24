import type { Page } from '../../../types'

/* Merge, quick and counting sort: merge sort, inversions and bottom-up merge, quick sort, pivots. */

export const whyFasterSorts: Page = {
  id: 'why-faster-sorts',
  title: 'Why faster sorts exist',
  summary: 'Sorting two small piles is much cheaper than sorting one big one. From that single fact come merge sort, quick sort and almost every sort in real use.',
  minutes: 14,
  blocks: [
    {
      t: 'md',
      md: `Two teachers must sort 64 answer sheets by marks. One takes the whole pile. The other gives half to a friend, each sorts 32, and then they join the two piles. Who compares fewer sheets?`,
    },
    {
      t: 'why',
      problem: 'Insertion sort is fine for 60 roll numbers. A university has 1,00,000 results to sort before tomorrow morning.',
      first: 'Use the sort you know, on a faster computer.',
      hurts: 'Its work grows with the **square** of the size. Ten times more results cost a hundred times more work. For 1,00,000 it is up to 5 billion comparisons.',
      idea: 'Turn that against it. If twice as much costs four times as much, then **half as much costs only a quarter**. So sort small pieces, and find a cheap way to join them.',
    },
    {
      t: 'terms',
      items: [
        { term: 'O(n²)', md: 'Work that grows like n × n. Doubling the input makes it four times as much.' },
        { term: 'Divide and conquer', md: 'Split a problem into smaller ones of the same kind, solve those, and combine the results.' },
        { term: 'Merge', md: 'Join two sorted piles into one by always taking the smaller of the two top sheets.' },
        { term: 'log₂ n', md: 'How many times n can be halved until 1 is left. For 64 it is 6, and for 10 lakh about 20.' },
      ],
    },
    {
      t: 'think',
      items: [
        { ask: 'Where does the work go?', md: 'Into comparing pairs, and the number of pairs grows with the **square** of the size.' },
        { ask: 'What does half the size cost?', md: 'A quarter. So two halves cost only half as much as the whole.' },
        { ask: 'What is still missing?', md: 'The two sorted halves must become one list.' },
        { ask: 'Is that expensive?', md: 'No. Only the two fronts can be next, so each comparison places one value.' },
        { ask: 'So what is the plan?', md: 'Split, solve the parts, join them. This is **divide and conquer**, the idea behind this whole chapter.' },
      ],
    },
    {
      t: 'steps',
      title: 'Count it for 8 sheets',
      items: [
        { title: 'One pile of 8', md: 'Compare all pairs: 8 × 7 ÷ 2 = **28**.' },
        { title: 'Two piles of 4', md: 'Each costs 4 × 3 ÷ 2 = 6, so **12** for both.' },
        { title: 'Join them', md: 'Each comparison places one sheet, so at most **8**.' },
        { title: 'Together', md: '12 + 8 = **20** instead of 28. And nobody had to sort any faster.' },
        { title: 'Why stop there?', md: 'With more sheets, the smaller piles can be split again in the same way, and the saving grows.' },
      ],
    },
    {
      t: 'viz',
      algo: 'sa-split-work',
      caption: 'Each row halves the piles once more. Watch the first column fall much faster than the second one grows.',
      ask: [{ at: 'sort', nth: 2, q: 'sa-q-split-32' }],
    },
    {
      t: 'md',
      md: `## Why it does not get worse again

- Each time the piles are halved, the sorting costs about **half** as much as before.
- Joining costs one more round, and a round is only **n** comparisons.
- After log₂ n halvings each pile is a single sheet, which is sorted already. All that is left is joining: **n × log₂ n**.`,
    },
    {
      t: 'idea',
      md: '**Big sorting jobs are expensive because work grows with the square. Split them, and the square disappears.**',
      points: ['n² for 10 lakh values: about 10¹² steps', 'n log₂ n for 10 lakh values: about 2 × 10⁷ steps', 'That is the difference between days and a moment'],
    },
    {
      t: 'md',
      md: `## Two ways to split, and one way around it

1. **Merge sort** splits without looking, and works when it joins.
2. **Quick sort** works when it splits: small ones left, large ones right. Then joining costs nothing.
3. **Counting and radix sort** do not compare at all. They use the digits of the values.

After them comes a surprise: a proof that no sort that only compares can do better.`,
    },
    {
      t: 'world',
      items: [
        { place: 'Every standard library', md: 'The sort you call in Python, Java or C++ is built from the ideas of this chapter.' },
        { place: 'Databases', md: 'Tables larger than memory are sorted in pieces, and the pieces are merged from disk.' },
        { place: 'Many computers', md: 'Each machine sorts its share of the data at the same time, and the results are merged.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Split twice',
          ask: '16 sheets. All pairs cost 120. What does it cost with four piles of 4?',
          work: ['Each pile: 4 × 3 / 2 = 6 pairs, together 24.', 'Join into two piles of 8: at most 16. Join these: at most 16.', '24 + 16 + 16 = 56.'],
          answer: 'At most 56 instead of 120',
        },
        {
          title: 'Better computer or better method?',
          ask: 'One million values. A computer that is 1,000 times faster uses n² steps, the slow one n log n. Which finishes first?',
          work: ['n² is 10¹² steps. Divided by 1,000: 10⁹.', 'n log₂ n is about 2 × 10⁷.', '10⁹ / (2 × 10⁷) = 50.'],
          answer: 'The slow computer, about 50 times earlier',
        },
      ],
    },
    { t: 'check', ids: ['sa-q-split-quarter', 'sa-q-split-levels', 'sa-q-split-where', 'sa-q-split-small'] },
  ],
}

export const mergeSort: Page = {
  id: 'merge-sort',
  title: 'Merge sort',
  summary: 'Split the array in half, sort each half, then merge the two sorted halves in one pass. O(n log n) on every input, and stable.',
  minutes: 18,
  blocks: [
    {
      t: 'md',
      md: `Two teachers each hand you a sorted pile of answer sheets, and you need one sorted pile. You never search: just compare the two **top** sheets and take the smaller one. Every step places one sheet, so two piles of n and m sheets merge in n + m steps.`,
    },
    {
      t: 'why',
      problem: 'You saw that sorting halves and joining them is cheap. Now it has to become a program that sorts **any** array.',
      first: 'Split once, sort each half with insertion sort, then merge.',
      hurts: 'That only makes it about twice as fast. For 1,00,000 values each half still costs over a billion comparisons.',
      idea: 'Sort the halves **in the same way**: split them too, and their halves, until each piece has one value. One value is always sorted. Then merge back up.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Recursion', md: 'A function that calls itself on a smaller piece. The Recursion chapter explains it from the start.' },
        { term: 'Base case', md: 'The piece so small that nothing is left to do. Here, one value.' },
        { term: 'Level', md: 'All pieces of the same size. An array of 8 has levels with pieces of 4, 2 and 1.' },
        { term: 'Buffer', md: 'Extra memory in which the merged values are written.' },
      ],
    },
    { t: 'viz', algo: 'sa-desk', caption: 'A small desk and eight sheets. Joining two sorted piles needs only the two fronts.' },
    {
      t: 'think',
      items: [
        { ask: 'If one split helps, what about the halves?', md: 'They are sorting problems too, only smaller. The same trick helps again.' },
        { ask: 'When must I stop splitting?', md: 'At **one** value. It is sorted without any work.' },
        { ask: 'Where is the work done then?', md: 'Only in joining. On each level all n values are joined once.' },
        { ask: 'How many levels are there?', md: 'As often as n can be halved: log₂ n. For 1,000 values about 10.' },
        { ask: 'So what is the method?', md: 'Split down to single values, merge on the way back. This is **merge sort**.' },
      ],
    },
    {
      t: 'steps',
      title: 'Merge sort on 6 2 9 4',
      items: [
        { title: 'Split', md: '6 2 and 9 4. Split again: 6, 2, 9, 4. Each piece is sorted now.' },
        { title: 'Merge the pairs', md: '6 and 2 give **2 6**. 9 and 4 give **4 9**.' },
        { title: 'Merge the halves', md: '2 or 4? Take 2. 6 or 4? Take 4. 6 or 9? Take 6. Then copy 9.' },
        { title: 'Result', md: '**2 4 6 9**. All the comparing was done while joining.' },
      ],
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
      t: 'steps',
      title: 'One more: an odd number of values, 5 1 4 2 3',
      items: [
        { title: 'Split', md: '5 1 4 and 2 3. The halves may differ by one. That is no problem.' },
        { title: 'Left half', md: '5 and 1 give 1 5. With 4: **1 4 5**.' },
        { title: 'Right half', md: '2 and 3 give **2 3**.' },
        { title: 'Merge', md: '1 or 2? 1. Then 4 or 2? 2. Then 4 or 3? 3. Copy 4 5. Result **1 2 3 4 5**.' },
      ],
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
    {
      t: 'world',
      items: [
        { place: 'Python and Java', md: 'Their object sorts are Timsort: merge sort that first uses runs that are sorted already.' },
        { place: 'Linked lists', md: 'Merging only moves forward and changes arrows, so it suits lists better than any other sort.' },
        { place: 'External sorting', md: 'Files of hundreds of GB are sorted in pieces and merged from disk.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'How many levels?',
          ask: 'How many levels does merge sort have for 1,000 values, and how much work is it?',
          work: ['2¹⁰ = 1,024, so 10 levels.', 'Each level moves 1,000 values.'],
          answer: 'About 10,000 steps',
        },
        {
          title: 'Fewest and most',
          ask: 'Two sorted lists of 4 values each are merged. How many comparisons at least, at most?',
          work: ['At least: 1 2 3 4 with 5 6 7 8. After 4 comparisons the first list is empty.', 'At most: each comparison places one value, and the last needs none.'],
          answer: '4 at least, 7 at most',
        },
        {
          title: 'A tie',
          ask: 'Merge 2a 5 and 2b 3. Which 2 goes first?',
          work: ['On a tie, take from the left.', '2a, 2b, 3, 5.', 'So the old order of equal values is kept.'],
          answer: '2a, and the sort stays stable',
        },
      ],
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
  minutes: 17,
  blocks: [
    {
      t: 'md',
      md: `Two people rank the same 8 films. How different are their lists? Count the **inversions**: pairs that one list orders one way and the other list the other way. Checking every pair costs O(n²). A merge counts them in O(n log n).`,
    },
    {
      t: 'why',
      problem: 'You ranked 5 films, and so did a friend. An app must say with **one number** how different your tastes are.',
      first: 'For every pair of films, check whether you two disagree on which one is better.',
      hurts: '5 films have 10 pairs. A list of 1,00,000 products has about 5 billion.',
      idea: 'Write your friend\'s list using your ranks. Every disagreement is then a larger number standing **before** a smaller one. Merge sort moves exactly those past each other, so let it count.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Inversion', md: 'A pair in which the larger value stands before the smaller one.' },
        { term: 'Crossing pair', md: 'One value is in the left half and the other in the right half.' },
        { term: 'Bottom-up', md: 'Starting with the smallest pieces and joining them, with no recursion.' },
      ],
    },
    { t: 'viz', algo: 'sa-films', caption: 'My friend\'s ranking in my numbers. The marked films are the ones we disagree on.' },
    {
      t: 'think',
      items: [
        { ask: 'What is a disagreement, in numbers?', md: 'A larger number standing before a smaller one.' },
        { ask: 'Where have I seen such pairs being repaired?', md: 'In sorting. Every sort must put them right.' },
        { ask: 'Which sort repairs many at once?', md: 'Merge sort. One value from the right passes **all** that still wait on the left.' },
        { ask: 'Can I count them without looking at each?', md: 'Yes. The left part is sorted, so I know how many are waiting.' },
        { ask: 'So what is the method?', md: 'Run merge sort and add that number at each step. This is **counting inversions**.' },
      ],
    },
    {
      t: 'steps',
      title: 'Count the inversions of 5 2 4 1',
      items: [
        { title: 'Left half 5 2', md: 'One inversion. Sorted: 2 5.' },
        { title: 'Right half 4 1', md: 'One inversion. Sorted: 1 4.' },
        { title: 'Merge: take 1', md: 'Both 2 and 5 are still waiting on the left, and both are larger. Add **2** at once.' },
        { title: 'Merge: take 2, then 4', md: 'The 2 comes from the left and adds nothing. When 4 is taken, only 5 waits. Add **1**.' },
        { title: 'Total', md: '1 + 1 + 2 + 1 = **5**.' },
      ],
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
      t: 'steps',
      title: 'One more: count the inversions of 1 5 3 2 4',
      items: [
        { title: 'Left half 1 5 3', md: 'The pair (5, 3): **1**. Sorted: 1 3 5.' },
        { title: 'Right half 2 4', md: 'None. Sorted: 2 4.' },
        { title: 'Merge: take 1, then 2', md: 'When 2 is taken, 3 and 5 are waiting. Add **2**.' },
        { title: 'Take 3, then 4', md: 'When 4 is taken, only 5 waits. Add **1**.' },
        { title: 'Total', md: '1 + 2 + 1 = **4**: (5, 3), (5, 2), (5, 4), (3, 2).' },
      ],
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
    {
      t: 'world',
      items: [
        { place: 'Comparing rankings', md: 'The Kendall tau distance between two rankings is exactly this count.' },
        { place: 'Recommendations', md: 'People whose lists have few inversions between them have similar taste.' },
        { place: 'Judging a sort', md: 'The count tells how far a list is from sorted, before you decide how to sort it.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Small one',
          ask: 'How many inversions has 3 1 2?',
          work: ['(3, 1) and (3, 2).', '(1, 2) is in order.'],
          answer: '2',
        },
        {
          title: 'The most',
          ask: 'What is the largest possible number for 6 values, and for which order?',
          work: ['All 6 × 5 / 2 pairs are wrong.', 'That happens when the order is reversed.'],
          answer: '15, for 6 5 4 3 2 1',
        },
        {
          title: 'Two friends',
          ask: 'My ranking is 1 2 3 4. One friend has 2 1 4 3, another 4 1 2 3. Who is closer to me?',
          work: ['2 1 4 3: the pairs (2, 1) and (4, 3). Two.', '4 1 2 3: the pairs (4, 1), (4, 2), (4, 3). Three.'],
          answer: 'The first friend',
        },
      ],
    },
    { t: 'check', ids: ['sa-q-inv-count', 'sa-q-inv-reversed', 'sa-q-inv-swaps', 'sa-q-inv-cross', 'sa-q-bu-rounds', 'sa-q-inv-type'] },
  ],
}

export const quickSort: Page = {
  id: 'quick-sort',
  title: 'Quick sort',
  summary: 'Pick a pivot, move smaller values to its left and bigger ones to its right, then sort each side. In place and fast in practice: O(n log n) on average.',
  minutes: 19,
  blocks: [
    {
      t: 'md',
      md: `A class stands in a line, and the teacher picks one student, Asha. "Shorter than Asha, go left. Taller, go right." After one shuffle Asha stands exactly where she belongs in the sorted line. Now each group does the same, on its own. That is **quick sort**.`,
    },
    {
      t: 'why',
      problem: 'Merge sort needs a second array as large as the first. For 8 GB of data that is 8 GB more.',
      first: 'Merge inside the same array, by shifting values to make room.',
      hurts: 'Every value taken from the right half then pushes many others along, and the speed is gone.',
      idea: 'Avoid merging altogether. If **everything small is already on the left and everything large on the right**, then sorting the two sides finishes the job. So do the work before the split.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Pivot', md: 'The value chosen as the dividing line.' },
        { term: 'Partition', md: 'Move smaller values to the left of the pivot and larger ones to the right. The sides themselves are not sorted.' },
        { term: 'Final place', md: 'The position a value has in the sorted array. After a partition the pivot is there.' },
      ],
    },
    { t: 'viz', algo: 'sa-class', caption: 'Six children and one who stands still. A place that is marked as final never changes again.' },
    {
      t: 'think',
      items: [
        { ask: 'Why does merging need extra memory?', md: 'The two halves are mixed: small values lie in both.' },
        { ask: 'What if they were not mixed?', md: 'If all small values were left and all large ones right, there would be nothing to join.' },
        { ask: 'How do I decide "small" and "large"?', md: 'Compare everything with **one** chosen value.' },
        { ask: 'What do I know about that value afterwards?', md: 'Its place is final: all smaller ones are to its left.' },
        { ask: 'So what is the method?', md: 'Divide around one value, then do the same on both sides. This is **quick sort**, and the value is the **pivot**.' },
      ],
    },
    {
      t: 'steps',
      title: 'Partition 6 3 9 2 5 around the last value, 5',
      items: [
        { title: 'The front zone is empty', md: 'It will hold the values that are at most 5.' },
        { title: '6', md: 'Larger. Leave it.' },
        { title: '3', md: 'Belongs in the zone. Swap it with 6: **3** 6 9 2 5.' },
        { title: '9, then 2', md: 'Leave 9. Swap 2 into the zone: **3 2** 9 6 5.' },
        { title: 'The pivot', md: 'Swap 5 with the first value after the zone: 3 2 **5** 6 9. Two smaller values are left of it, so index 2 is its final place.' },
      ],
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
      t: 'steps',
      title: 'One more: finish the job on 3 2 5 6 9',
      items: [
        { title: 'What is final?', md: 'The **5** at index 2. Two small jobs remain: 3 2 and 6 9.' },
        { title: 'Left: 3 2 around 2', md: '3 is larger. The 2 changes places with it: **2 3**.' },
        { title: 'Right: 6 9 around 9', md: '6 belongs to its left. Nothing moves: **6 9**.' },
        { title: 'Together', md: '**2 3 5 6 9**, after 4 + 1 + 1 = 6 comparisons. Nothing had to be merged.' },
      ],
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
    {
      t: 'world',
      items: [
        { place: 'C and C++ libraries', md: 'Their general sorts were traditionally built on quick sort, with a safe way out for bad inputs.' },
        { place: 'Why it is quick', md: 'It walks over neighbouring memory cells, which processors read very fast.' },
        { place: 'At home', md: 'Sorting a big pile of clothes: first by "mine" and "not mine", then each pile alone.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Partition',
          ask: 'Partition 8 2 7 1 5 around the last value.',
          work: ['8 stays. 2 goes into the zone: 2 8 7 1 5.', '7 stays. 1 goes into the zone: 2 1 7 8 5.', 'The pivot changes places with 7.'],
          answer: '2 1 5 8 7',
        },
        {
          title: 'Who was the pivot?',
          ask: 'After one partition the array is 2 1 4 3 6 8 7. Which value was the pivot?',
          work: ['All left of it are smaller, all right of it larger.', '6: left 2 1 4 3, right 8 7. That fits.', 'For 4 the 3 on its right is wrong. No other value fits.'],
          answer: '6',
        },
        {
          title: 'Good luck',
          ask: '7 values, and each pivot lands in the middle. How many comparisons?',
          work: ['First round: 6 comparisons. Two sides of 3 remain.', 'Each side needs 2 more. Then only single values are left.'],
          answer: '6 + 2 + 2 = 10, not 21',
        },
      ],
    },
    { t: 'check', ids: ['sa-q-qs-partition', 'sa-q-qs-final', 'sa-q-qs-inplace', 'sa-q-qs-stable', 'sa-q-qs-hoare-pivot', 'sa-q-qs-compare'] },
  ],
}

export const pivots: Page = {
  id: 'pivots',
  title: 'Choosing the pivot',
  summary: 'A bad pivot makes quick sort O(n²). Random or median-of-three pivots avoid it, and a three-way partition handles many equal values.',
  minutes: 18,
  blocks: [
    {
      t: 'md',
      md: `Quick sort's speed depends on one thing: how evenly each pivot splits its part. Pick the last value of an array that is **already sorted**, and the pivot is always the largest. Every split is n − 1 against 0, and the sort crawls.`,
    },
    {
      t: 'why',
      problem: 'A list of 1,00,000 orders is sorted by date already. Somebody clicks "sort by date" once more.',
      first: 'Take the last value as the pivot, as before.',
      hurts: 'It is the largest, so nothing goes to its right. Each round removes **one** value: 5 billion comparisons, for a list that was sorted all along.',
      idea: 'A good pivot lies **near the middle** of the values. You cannot know the middle without sorting, but you can avoid being predictable: **choose at random**.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Balanced split', md: 'Both sides have about the same size, so the pieces shrink quickly.' },
        { term: 'Median', md: 'The middle value once everything is in order.' },
        { term: 'Median of three', md: 'The middle one of the first, the middle and the last value: a cheap guess at the median.' },
      ],
    },
    { t: 'viz', algo: 'sa-divider', caption: 'A pile that is already in order. Compare the bigger side for each possible divider.' },
    {
      t: 'think',
      items: [
        { ask: 'What makes quick sort slow?', md: 'A split in which one side is nearly empty. Then the problem hardly shrinks.' },
        { ask: 'Must the split be perfect?', md: 'No. Even 1 : 3 leaves only a few more rounds than 1 : 1.' },
        { ask: 'How many values are good enough as pivots?', md: 'About **half** of all: those that are neither very small nor very large.' },
        { ask: 'Why not always take the same place?', md: 'Because real data is often sorted already, and somebody could build a bad input on purpose.' },
        { ask: 'So what is the method?', md: 'Take a **random pivot**, or the median of three.' },
      ],
    },
    {
      t: 'steps',
      title: 'How many rounds for 16 values?',
      items: [
        { title: 'Pivot in the middle', md: '16 → 8 → 4 → 2 → 1. After **4** rounds only single values are left.' },
        { title: 'Pivot at the edge', md: '16 → 15 → 14 → … → 1. That is **15** rounds.' },
        { title: 'Work per round', md: 'Each round looks at every value that is still unsorted, so more rounds mean more work.' },
        { title: 'A 1 : 3 split?', md: '16 → 12 → 9 → 7 → … still shrinks quickly. The split does not have to be perfect.' },
      ],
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
      t: 'steps',
      title: 'One more: what if all values are equal, 5 5 5 5?',
      items: [
        { title: 'Two zones', md: '"At most 5" takes every value. So one side gets all, the other nothing.' },
        { title: 'Next round', md: 'Again only one value is finished. The worst case, though **nothing had to be sorted**.' },
        { title: 'Three zones', md: 'Smaller, **equal**, larger. All four values land in the middle.' },
        { title: 'Result', md: 'The middle zone is final at once. One round, and finished.' },
      ],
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
    {
      t: 'world',
      items: [
        { place: 'Safe libraries', md: 'C++ switches to heapsort when the splits stay bad, so one unlucky input cannot freeze a program.' },
        { place: 'Many equal keys', md: 'Sorting a million people by country gives long runs of ties. The three-way split handles them in one go.' },
      ],
    },
    {
      t: 'examples',
      items: [
        {
          title: 'Median of three',
          ask: 'Which pivot does "median of first, middle, last" choose in 4 9 2 7 5?',
          work: ['First 4, middle 2, last 5.', 'In order: 2 4 5.'],
          answer: '4',
        },
        {
          title: 'Price of bad luck',
          ask: '1,000 sorted values, always the last as pivot. How many comparisons?',
          work: ['999 + 998 + … + 1 = 1,000 × 999 / 2.', 'With good splits it would be about 10 × 1,000.'],
          answer: '499,500 instead of about 10,000',
        },
        {
          title: 'How likely is a good one?',
          ask: '100 different values. How likely does a random pivot leave at most 75 on each side?',
          work: ['Bad are the 24 smallest and the 24 largest: they leave 76 or more on one side.', '100 − 48 = 52 are good.'],
          answer: '52 of 100, about one in two',
        },
      ],
    },
    { t: 'check', ids: ['sa-q-pv-sorted', 'sa-q-pv-random', 'sa-q-pv-median3', 'sa-q-pv-equal', 'sa-q-pv-split', 'sa-q-pv-stack'] },
  ],
}
