import type { Page } from '../../../types'

/* Binary search, the cheatsheet and the chapter test. */

export const cheatsheet: Page = {
  id: 'cheatsheet',
  title: 'Cheatsheet: binary search',
  summary: 'The templates, what lo and hi mean in each, and how to recognise a binary search problem.',
  minutes: 5,
  blocks: [
    {
      t: 'md',
      md: `| Goal | Range | Loop | Move |
|---|---|---|---|
| find x exactly | [0, n − 1] | lo ≤ hi | lo = mid + 1 / hi = mid − 1 |
| first a[i] ≥ x | [0, n) | lo < hi | a[mid] < x: lo = mid + 1, else hi = mid |
| first a[i] > x | [0, n) | lo < hi | a[mid] ≤ x: lo = mid + 1, else hi = mid |
| first yes | [lo, hi] | lo < hi | yes: hi = mid, no: lo = mid + 1 |
| last yes | [lo, hi] | lo < hi | mid rounds up; yes: lo = mid, no: hi = mid − 1 |
| real values | [lo, hi] | 100 times | lo = mid or hi = mid |`,
    },
    {
      t: 'complexity',
      title: 'Costs',
      rows: [
        { op: 'search a sorted array', time: 'O(log n)', space: 'O(1)' },
        { op: 'lower / upper bound, count of x', time: 'O(log n)', space: 'O(1)' },
        { op: 'rotated array: minimum or search', time: 'O(log n)', space: 'O(1)', note: 'O(n) worst with duplicates' },
        { op: 'peak element', time: 'O(log n)', space: 'O(1)' },
        { op: 'search on the answer', time: 'O(check · log range)', space: 'as check' },
        { op: 'bisection to error ε', time: 'O(log(W / ε))', space: 'O(1)' },
        { op: 'exponential search, target at p', time: 'O(log p)', space: 'O(1)' },
        { op: 'matrix, rows continue', time: 'O(log rc)', space: 'O(1)' },
        { op: 'matrix, rows and columns sorted', time: 'O(r + c)', space: 'O(1)', note: 'staircase from a corner' },
        { op: 'median of two sorted arrays', time: 'O(log min(m, n))', space: 'O(1)' },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Recognise it',
      md: 'Sorted input; "minimum maximum" or "maximum minimum"; "smallest x such that"; an answer range up to 10⁹ or 10¹⁸; n up to 10⁵ with a check in O(n). Any of these suggests binary search.',
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'Five bugs to check before submitting',
      md: '1. mid = (lo + hi) / 2 overflows: use lo + (hi − lo) / 2. 2. lo = mid with mid rounding down loops forever. 3. hi = n versus n − 1. 4. The answer range misses the real answer. 5. check(v) is not monotone.',
    },
    { t: 'check', ids: ['bs-q-cs-template', 'bs-q-cs-signal', 'bs-q-cs-bug'] },
  ],
}

export const chapterTest: Page = {
  id: 'chapter-test',
  title: 'Chapter test: binary search',
  summary: 'Twenty questions across the whole chapter. Answer without looking back, then read every explanation.',
  minutes: 20,
  blocks: [
    { t: 'md', md: 'Twenty questions from every lesson, mixed. Aim for 16 or more before moving on to intervals.' },
    {
      t: 'check',
      title: 'Chapter test',
      ids: [
        'bs-t-trace',
        'bs-t-steps',
        'bs-t-absent',
        'bs-t-lower',
        'bs-t-upper',
        'bs-t-count',
        'bs-t-first-last',
        'bs-t-template',
        'bs-t-loop',
        'bs-t-rotmin',
        'bs-t-rotsearch',
        'bs-t-peak',
        'bs-t-sqrt',
        'bs-t-ship',
        'bs-t-split',
        'bs-t-real',
        'bs-t-gallop',
        'bs-t-matrix',
        'bs-t-median',
        'bs-t-match',
      ],
    },
  ],
}
