import type { Page } from '../../../types'

/* Merge, quick and counting sort: quickselect, counting sort, radix sort, the n log n lower bound. */

export const quickselect: Page = {
  id: 'quickselect',
  title: 'Quickselect: the k-th smallest in O(n)',
  summary: 'Partition once, then keep only the side that holds position k. On average the work halves each step, so finding the k-th smallest costs O(n), not O(n log n).',
  minutes: 12,
  blocks: [
    {
      t: 'md',
      md: `A school wants the **median** of 1,000 marks, not the whole ranking. Sorting does too much work. After one partition the pivot sits at its final index p. If k is left of p, the answer is in the left part, and the right part can be thrown away.`,
    },
    {
      t: 'why',
      problem: 'From 10 lakh incomes you need only the **median**: the one in the middle. Nobody asked for the rest in order.',
      first: 'Sort everything, and read the middle position.',
      hurts: 'That is about 2 crore comparisons, and nearly all of them put values in order that you will never look at.',
      idea: 'Partition once. The pivot lands in its **final place**, so you know at once whether the median lies to its left or its right. Forget the other side.',
    },
    {
      t: 'terms',
      items: [
        { term: 'k-th smallest', md: 'The value at position k of the sorted array. This lesson counts k from 0 in code.' },
        { term: 'Discard', md: 'Leave a part alone for good, because the answer cannot be there.' },
      ],
    },
    {
      t: 'steps',
      title: 'Third smallest (index 2) of 8 3 6 1 5',
      items: [
        { title: 'Partition around 5', md: '3 1 **5** 8 6. The pivot stands at index 2.' },
        { title: 'Is that the place we want?', md: 'Yes, index 2. The answer is **5**, after one partition.' },
        { title: 'And for index 0?', md: '0 is left of 2, so keep only 3 1 and forget 5 8 6.' },
        { title: 'Partition 3 1 around 1', md: '**1** 3. The pivot is at index 0. The answer is 1.' },
      ],
    },
    {
      t: 'viz',
      algo: 'sa-quickselect',
      caption: 'Quickselect for the 4th smallest. Each partition throws one side away for good. Pause and choose the side to keep.',
      ask: [{ at: 'partition', nth: 2, q: 'sa-q-qs-side' }],
    },
    {
      t: 'idea',
      md: 'Quick sort recurses into **both** sides; quickselect into **one**. With a random pivot the parts shrink geometrically: n + n/2 + n/4 + … ≈ 2n.',
      points: ['average O(n), worst O(n²)', 'k is a 0-based index into the sorted order', 'the array is rearranged, not sorted'],
    },
    {
      t: 'code',
      title: 'Quickselect (k is 0-based)',
      code: {
        cpp: `int quickselect(vector<int>& a, int k) {
    int lo = 0, hi = a.size() - 1;
    while (true) {
        int m = partition(a, lo, hi);    // random-pivot Lomuto from quick sort
        if (m == k) return a[m];
        if (k < m) hi = m - 1; else lo = m + 1;
    }
}
// Or use the library: nth_element(a.begin(), a.begin() + k, a.end());`,
        java: `static int quickselect(int[] a, int k) {
    int lo = 0, hi = a.length - 1;
    while (true) {
        int m = partition(a, lo, hi);
        if (m == k) return a[m];
        if (k < m) hi = m - 1; else lo = m + 1;
    }
}`,
        python: `def quickselect(a, k):
    lo, hi = 0, len(a) - 1
    while True:
        m = partition(a, lo, hi)
        if m == k:
            return a[m]
        if k < m:
            hi = m - 1
        else:
            lo = m + 1
# For the k smallest: heapq.nsmallest(k, a), O(n log k)`,
        js: `function quickselect(a, k) {
  let lo = 0, hi = a.length - 1;
  for (;;) {
    const m = partition(a, lo, hi);
    if (m === k) return a[m];
    if (k < m) hi = m - 1; else lo = m + 1;
  }
}`,
        c: `int quickselect(int *a, int n, int k) {
    int lo = 0, hi = n - 1;
    for (;;) {
        int m = partition(a, lo, hi);
        if (m == k) return a[m];
        if (k < m) hi = m - 1; else lo = m + 1;
    }
}`,
      },
    },
    {
      t: 'derive',
      title: 'Why the average is linear',
      lines: [
        { tex: 'n + \\tfrac{3}{4}n + (\\tfrac{3}{4})^2 n + \\dots', why: 'a random pivot lands in the middle half with probability 1/2, keeping at most 3/4 of the values' },
        { tex: '= \\frac{n}{1 - 3/4} = 4n', why: 'a geometric series; about two tries per good pivot doubles it to 8n at worst' },
      ],
      result: 'Average O(n). Median of medians picks a pivot that guarantees O(n) even in the worst case, but it is slower in practice.',
    },
    {
      t: 'callout',
      kind: 'interview',
      title: 'Kth largest element',
      md: 'The k-th **largest** of n values is the (n − k)-th smallest, 0-based. Interviewers accept three answers: sort, O(n log n); a min-heap of size k, O(n log k); quickselect, O(n) on average. Say all three and their trade-offs.',
    },
    {
      t: 'world',
      items: [
        { place: 'Medians in statistics', md: 'The median income or the median house price, without sorting everybody.' },
        { place: 'Slow requests', md: '"99 % of requests finish within this time" is the k-th smallest for a large k.' },
        { place: 'C++ nth_element', md: 'The library function for exactly this job, built on quickselect.' },
      ],
    },
    { t: 'check', ids: ['sa-q-sel-largest', 'sa-q-sel-avg', 'sa-q-sel-worst', 'sa-q-sel-after', 'sa-q-sel-heap'] },
  ],
}

export const countingSort: Page = {
  id: 'counting-sort',
  title: 'Counting sort',
  summary: 'When values are small whole numbers, count each one, turn the counts into positions with a running sum, and place every value. O(n + k) with no comparisons, and stable.',
  minutes: 13,
  blocks: [
    {
      t: 'md',
      md: `1,00,000 students got marks from 0 to 100. To sort them, you never need to compare two marks: count how many got each mark, then write 0 that many times, 1 that many times, and so on. Small whole-number values allow sorting **without comparisons**.`,
    },
    {
      t: 'why',
      problem: '1,00,000 answer sheets with marks from 0 to 100 must be sorted.',
      first: 'Use merge sort: about 17 lakh comparisons.',
      hurts: 'That treats the marks as strangers. But there are only **101 different marks**, so thousands of sheets are equal, and comparing them with each other tells you nothing.',
      idea: 'Do what a school does. Put up 101 trays, drop each sheet into the tray with its mark, and collect the trays in order. **No sheet is ever compared with another.**',
    },
    {
      t: 'terms',
      items: [
        { term: 'Range k', md: 'The largest value. The trays are numbered 0 to k.' },
        { term: 'cnt[v]', md: 'How many times the value v appears.' },
        { term: 'Running sum', md: 'The total so far, from the Prefix sums chapter. Here it tells where each value\'s block ends.' },
        { term: 'Slot', md: 'A position in the output array.' },
      ],
    },
    {
      t: 'steps',
      title: 'Sort 2 0 2 1 0 by counting',
      items: [
        { title: 'Count', md: 'Value 0 twice, 1 once, 2 twice: cnt = 2 1 2.' },
        { title: 'Running sums', md: '2 3 5. So the 0s end before slot 2, the 1s before slot 3, and the 2s before slot 5.' },
        { title: 'Place from the right', md: 'The last 0 goes to slot 1. Then 1 goes to slot 2, and 2 to slot 4.' },
        { title: 'The remaining two', md: '0 goes to slot 0, and 2 to slot 3. Result: **0 0 1 2 2**.' },
      ],
    },
    {
      t: 'md',
      md: `To move whole records (not just numbers) and keep ties in order:

1. **Count**: cnt[v] = how many values equal v.
2. **Running sum**: cnt[v] += cnt[v − 1]. Now cnt[v] is one past the last slot for v.
3. **Place**, walking from the **right**: decrease cnt[x], then put x at out[cnt[x]].`,
    },
    {
      t: 'viz',
      algo: 'sa-counting',
      caption: 'Counting sort: count, add up, place from the right. Pause and predict where the next value lands.',
      ask: [
        { at: 'prefix', nth: 1, q: 'sa-q-cnt-prefix' },
        { at: 'place', nth: 1, q: 'sa-q-cnt-place' },
      ],
    },
    {
      t: 'idea',
      md: 'Counting sort costs **O(n + k)** for values 0 to k. It beats n log n when k is about n or smaller, and it is **stable** because the last copy of each value is placed into the last free slot for it.',
      points: ['time and memory O(n + k)', 'right-to-left placement keeps ties in order', 'useless when k is huge, like values up to 10⁹'],
    },
    {
      t: 'code',
      title: 'Sort plain numbers by counting',
      code: {
        cpp: `void countSort(vector<int>& a, int k) {     // values in 0..k
    vector<int> cnt(k + 1, 0);
    for (int x : a) cnt[x]++;
    int i = 0;
    for (int v = 0; v <= k; v++)
        while (cnt[v]--) a[i++] = v;
}`,
        java: `static void countSort(int[] a, int k) {
    int[] cnt = new int[k + 1];
    for (int x : a) cnt[x]++;
    int i = 0;
    for (int v = 0; v <= k; v++)
        while (cnt[v]-- > 0) a[i++] = v;
}`,
        python: `def count_sort(a, k):
    cnt = [0] * (k + 1)
    for x in a:
        cnt[x] += 1
    return [v for v in range(k + 1) for _ in range(cnt[v])]`,
        js: `function countSort(a, k) {
  const cnt = new Array(k + 1).fill(0);
  for (const x of a) cnt[x]++;
  let i = 0;
  for (let v = 0; v <= k; v++) while (cnt[v]-- > 0) a[i++] = v;
  return a;
}`,
        c: `void count_sort(int *a, int n, int k) {
    int *cnt = calloc(k + 1, sizeof(int));
    for (int i = 0; i < n; i++) cnt[a[i]]++;
    int i = 0;
    for (int v = 0; v <= k; v++)
        while (cnt[v]-- > 0) a[i++] = v;
    free(cnt);
}`,
      },
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Negative values',
      md: 'For values from lo to hi, count `x − lo` into an array of size hi − lo + 1, then add lo back when writing. Marks from −50 to 50 need 101 counters.',
    },
    {
      t: 'world',
      items: [
        { place: 'Exam results', md: 'Marks, ages and star ratings all have few possible values.' },
        { place: 'Images', md: 'A brightness histogram counts pixels from 0 to 255. It is the first half of this sort.' },
        { place: 'Radix sort', md: 'The next lesson uses counting sort as its engine.' },
      ],
    },
    { t: 'check', ids: ['sa-q-cnt-when', 'sa-q-cnt-cost', 'sa-q-cnt-stable', 'sa-q-cnt-neg', 'sa-q-cnt-fill'] },
  ],
}

export const radixSort: Page = {
  id: 'radix-sort',
  title: 'Radix sort',
  summary: 'Sort by the last digit, then the one before it, and so on, each time with a stable counting sort. Fixed-width numbers sort in linear time.',
  minutes: 13,
  blocks: [
    {
      t: 'md',
      md: `Counting sort fails for marks up to 10⁹: a billion counters. But each mark has only 10 digits, and each **digit** is 0 to 9. Sort by digits, one at a time, and every pass is a counting sort with just 10 counters.`,
    },
    {
      t: 'why',
      problem: 'Sort 10 lakh phone numbers of ten digits.',
      first: 'Use counting sort: one tray for each possible number.',
      hurts: 'That needs **ten billion trays** for 10 lakh numbers. Nearly all would stay empty, and no computer at home has the memory.',
      idea: 'A number is a row of digits, and one digit needs only **ten trays**. Sort by one digit at a time, and keep the order the earlier digits gave.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Ones, tens, hundreds', md: 'The last digit of a number, the one before it, and the one before that.' },
        { term: 'Pass', md: 'One complete round of counting sort, using one digit.' },
        { term: 'Base', md: 'How many different digits there are: 10 for us, often 256 in a computer.' },
      ],
    },
    {
      t: 'steps',
      title: 'Sort 53 21 23 51 with ten trays',
      items: [
        { title: 'Ones digit', md: '21 and 51 end in 1, 53 and 23 end in 3. New order: **21 51 53 23**.' },
        { title: 'Tens digit', md: 'The 2s are 21 and 23, the 5s are 51 and 53. New order: **21 23 51 53**.' },
        { title: 'Why does 21 come before 23?', md: 'Both have tens digit 2, a tie. The ones pass had put 21 first, and a **stable** pass keeps it so.' },
      ],
    },
    {
      t: 'md',
      md: `Card-sorting machines did exactly this a hundred years ago: one column per run, starting with the last one.`,
    },
    {
      t: 'viz',
      algo: 'sa-radix',
      caption: 'Radix sort, ones digit first. Pause and predict the order after the tens pass.',
      ask: [{ at: 'pass', nth: 1, q: 'sa-q-radix-tens' }],
    },
    {
      t: 'md',
      md: `Why last digit first? After the ones pass, values are ordered by their last digit. The tens pass then orders by tens, and **stability** keeps values with the same tens digit in their ones order. After the pass on digit d, the values are sorted by their last d digits. The last pass finishes the job.`,
    },
    {
      t: 'idea',
      md: 'Least-significant-digit radix sort makes **d stable passes**, one per digit. Each pass is O(n + b) for base b, so the whole sort is **O(d · (n + b))**.',
      points: ['every pass must be stable', '32-bit integers: 4 passes of base 256', 'also sorts fixed-length strings'],
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'Not always faster',
      md: 'For values up to 10⁹ in base 10, d = 10 passes: 10n steps against n log₂ n for a good comparison sort, about 17n at n = 10⁵. Radix sort wins with a large base (256 or 65,536) and many values. In interviews, the library sort is usually the right answer.',
    },
    {
      t: 'deeper',
      title: 'Negative numbers and strings',
      blocks: [
        {
          t: 'md',
          md: `Radix sort handles **negative** integers by adding a fixed offset (or flipping the sign bit) so every value becomes non-negative, sorting, then undoing it.

For strings of equal length, the "digits" are the characters, sorted from the last character to the first. **Suffix arrays**, a key string structure, are built with exactly this idea: radix sort on pairs of ranks.`,
        },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Punched cards', md: 'Office machines sorted cards column by column in this way, long before computers.' },
        { place: 'Graphics cards', md: 'Radix sort suits thousands of small processors working together, so fast GPU sorts use it.' },
        { place: 'Suffix arrays', md: 'The index behind some text searches is built with radix passes.' },
      ],
    },
    { t: 'check', ids: ['sa-q-rad-passes', 'sa-q-rad-stable', 'sa-q-rad-order', 'sa-q-rad-cost'] },
  ],
}

export const lowerBound: Page = {
  id: 'lower-bound',
  title: 'Why no comparison sort beats n log n',
  summary: 'A sort that only compares values is a binary tree of questions with n! leaves. Its height, the worst-case number of comparisons, is at least log₂(n!) ≈ n log₂ n.',
  minutes: 13,
  blocks: [
    {
      t: 'md',
      md: `Merge sort, heapsort, quick sort: none gets below n log n. Is that a failure of imagination, or a law? It is a law, for any sort that learns about the values only by **comparing** them. Counting sort escapes only because it reads the values themselves.`,
    },
    {
      t: 'why',
      problem: 'Merge sort needs n log₂ n comparisons. Should we keep searching for a sort that needs only 3n?',
      first: 'Invent new tricks and test them.',
      hurts: 'People did, for decades, and all of them ended near n log₂ n. But failing to find something **does not prove** that it is impossible.',
      idea: 'Count the information instead. Every comparison answers one yes-or-no question. **How many such questions does it take to tell all possible orders apart?**',
    },
    {
      t: 'terms',
      items: [
        { term: 'n! (n factorial)', md: 'The number of orders of n things: n × (n − 1) × … × 1. Three things have 3 × 2 × 1 = 6 orders.' },
        { term: 'Decision tree', md: 'A drawing of all questions. Each answer leads to the next question, and each end is one finished order.' },
        { term: 'Leaf', md: 'An end of the tree, where the answer is known.' },
        { term: 'Lower bound', md: 'Proof that no method of this kind can need less.' },
      ],
    },
    {
      t: 'steps',
      title: 'The guessing game behind it',
      items: [
        { title: '1 question', md: 'It separates at most **2** cases: yes and no.' },
        { title: '2 questions', md: 'At most 4 cases. 3 questions: at most 8.' },
        { title: 'Sorting 3 values', md: 'There are 6 orders. Two questions separate only 4, so some order would stay unknown. You need **3**.' },
        { title: 'Sorting 5 values', md: 'There are 120 orders. Six questions separate 64, which is too few. Seven separate 128. So at least **7**.' },
      ],
    },
    {
      t: 'viz',
      algo: 'sa-decision-tree',
      caption: 'Insertion sort on three values drawn as a tree of questions. Pause and predict how many questions this run needs.',
      ask: [{ at: 'ask', nth: 2, q: 'sa-q-dt-count' }],
    },
    {
      t: 'md',
      md: `Each comparison has two answers, so every run of the sort follows one path down a **binary tree**. Different inputs must reach different leaves when they need different orders. Three values have 3! = 6 orders, so the tree needs at least 6 leaves.`,
    },
    {
      t: 'derive',
      title: 'The bound',
      lines: [
        { tex: '2^h \\ge \\text{leaves} \\ge n!', why: 'a binary tree of height h has at most 2^h leaves' },
        { tex: 'h \\ge \\log_2 n!', why: 'take log₂ of both sides' },
        { tex: '\\log_2 n! \\ge \\log_2 (n/2)^{n/2} = \\tfrac{n}{2}\\log_2 \\tfrac{n}{2}', why: 'the largest n/2 factors of n! are each at least n/2' },
      ],
      result: 'Every comparison sort needs Ω(n log n) comparisons in the worst case. Merge sort and heapsort are optimal.',
    },
    {
      t: 'idea',
      md: 'A comparison gives **one bit** of information. Telling n! orders apart needs log₂(n!) ≈ n log₂ n bits, so at least that many comparisons.',
      points: ['3 values: at least 3 comparisons', 'the bound is for the worst case', 'counting and radix sort do not compare, so it does not apply'],
    },
    {
      t: 'callout',
      kind: 'interview',
      title: 'The same argument elsewhere',
      md: 'Binary search over n sorted values needs log₂ n comparisons for the same reason: n + 1 possible answers. If an interviewer asks for an O(n) sort, ask about the values: small ranges allow counting sort; arbitrary values compared only by < do not.',
    },
    {
      t: 'world',
      items: [
        { place: 'Twenty questions', md: 'Twenty yes-or-no answers separate about 10 lakh things, and no more. It is the same limit.' },
        { place: 'Compression', md: 'No program can shrink every file, by the same kind of counting.' },
        { place: 'Planning', md: 'Knowing the limit tells you to stop looking for a faster comparison sort, and to use the values themselves.' },
      ],
    },
    { t: 'check', ids: ['sa-q-lb-leaves', 'sa-q-lb-four', 'sa-q-lb-escape', 'sa-q-lb-bits', 'sa-q-lb-merge'] },
  ],
}
