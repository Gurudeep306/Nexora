import type { Page } from '../../../types'

/* Intervals, the cheatsheet and the chapter test. */

export const cheatsheet: Page = {
  id: 'cheatsheet',
  title: 'Cheatsheet: intervals and sweep line',
  summary: 'Which sort to use, the overlap formulas, and the sweep tools, on one page.',
  minutes: 5,
  blocks: [
    {
      t: 'md',
      md: `| Question | Sort by | Then |
|---|---|---|
| merge overlaps | start | stretch the block, or start a new one |
| covered intervals | start, longer first | covered if end ≤ farthest end |
| insert into a clean list | (already sorted) | before / swallow / after |
| common time of two lists | (already sorted) | [max start, min end], move the earlier end |
| most non-overlapping | end | keep if start ≥ last end |
| fewest points or arrows | end | shoot at the end of the first one missed |
`,
    },
    {
      t: 'md',
      md: `| Question | Tool | Then |
|---|---|---|
| rooms, max overlap | heap of ends, or events | ends before starts on ties if half-open |
| load at every time | difference array | +p at s, −p at e, prefix sum |
| how many contain x | starts and ends apart | (starts ≤ x) − (ends < x) |
| huge values | compression | sort, drop repeats, binary search |`,
    },
    {
      t: 'complexity',
      title: 'Costs',
      rows: [
        { op: 'merge, covered, greedy by end', time: 'O(n log n)', space: 'O(n)', note: 'the sort dominates' },
        { op: 'insert or remove in a clean list', time: 'O(n)', space: 'O(n)' },
        { op: 'intersect two clean lists', time: 'O(m + n)', space: 'O(m + n)' },
        { op: 'meeting rooms (heap or events)', time: 'O(n log n)', space: 'O(n)' },
        { op: 'difference array over times 0..T', time: 'O(n + T)', space: 'O(T)' },
        { op: 'coordinate compression', time: 'O(n log n)', space: 'O(n)' },
        { op: 'point query on sorted starts and ends', time: 'O(log n)', space: 'O(n)' },
      ],
    },
    {
      t: 'callout',
      kind: 'tip',
      title: 'Recognise it',
      md: 'Pairs of times or positions; "overlap", "busy", "free", "rooms", "at the same time", "cover"; times up to 10⁹ with n up to 10⁵. First ask: closed or half-open? Then: sort by start or by end?',
    },
    {
      t: 'callout',
      kind: 'pitfall',
      title: 'Five bugs to check before submitting',
      md: '1. block.end = e instead of max. 2. Touching intervals: ≤ or <? 3. Ties between an end and a start at the same time. 4. Closed interval in a difference array: subtract at e + 1. 5. Sum of lengths needs 64-bit integers.',
    },
    { t: 'check', ids: ['iv-q-cs-sort', 'iv-q-cs-signal', 'iv-q-cs-bug'] },
  ],
}

export const chapterTest: Page = {
  id: 'chapter-test',
  title: 'Chapter test: intervals and sweep line',
  summary: 'Twenty questions across the whole chapter. Answer without looking back, then read every explanation.',
  minutes: 20,
  blocks: [
    { t: 'md', md: 'Twenty questions from every lesson, mixed. Aim for 16 or more before moving on.' },
    {
      t: 'check',
      title: 'Chapter test',
      ids: [
        'iv-t-overlap',
        'iv-t-merge',
        'iv-t-merge-count',
        'iv-t-covered',
        'iv-t-insert',
        'iv-t-intersect',
        'iv-t-remove',
        'iv-t-erase',
        'iv-t-arrows',
        'iv-t-greedy-why',
        'iv-t-rooms',
        'iv-t-heap',
        'iv-t-tie',
        'iv-t-diff',
        'iv-t-diff-closed',
        'iv-t-stab',
        'iv-t-compress',
        'iv-t-union',
        'iv-t-free',
        'iv-t-match',
      ],
    },
  ],
}
