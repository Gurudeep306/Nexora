import type { Page } from '../../../types'
import { codeOf, fold } from './lessons1'
import { kadane as oldKadane, prefixSums, slidingWindow, twoD as oldTwoD, twoPointers } from './pages2'
import { indexAsHash as oldIndexAsHash } from './pages3'
import { prefixHashing, range2d } from './pages4'
import { kSum, waterProblems, windowCounting } from './pages5'
import { kadaneVariants, majorityVote as oldMajority, matrixTechniques } from './pages6'

/* Arrays, lesson format 2, lessons 7–10, the cheatsheet and the chapter test. */

/* ───────────────────────── 7. In-place tricks ───────────────────────── */

const firstMissingCode = codeOf(oldIndexAsHash, 'First missing positive')

export const indexAsHash: Page = {
  id: 'index-as-hash',
  title: 'In-place tricks',
  summary: 'When the values are 1 … n, the array can be its own hash table: send each value to its home index.',
  minutes: 9,
  blocks: [
    {
      t: 'md',
      md: 'Six students hold numbered cards 1 to 6, standing in a random order. Each student can walk straight to the spot their card names. No list, no extra room needed: the positions themselves do the sorting.',
    },
    {
      t: 'viz',
      algo: 'arr-cyclic-sort',
      caption: 'Each swap sends one value to its home index, where it stays for good. Count the swaps.',
      ask: [{ at: 'look', nth: 2, q: 'arr-q-ask-cyclic' }],
    },
    {
      t: 'md',
      md: 'When the values are known to lie in **1 … n**, value v has a natural home: index v − 1. **Cyclic sort** swaps each value home until every slot holds the right one, in at most n − 1 swaps. Afterwards, any slot whose value is wrong reveals a missing or repeated number. The same idea finds the **first missing positive** in O(n) time and O(1) space.',
    },
    { t: 'viz', algo: 'arr-move-zeroes', caption: 'Another in-place trick: a write pointer keeps the non-zero values packed at the front.' },
    {
      t: 'idea',
      md: '**Values in 1 … n? Use the index as a hash: value v lives at index v − 1.**',
      points: ['Swap until the slot holds its own value, then move on', 'Each swap fixes one value for good, so O(n) in total', 'A read pointer and a write pointer remove or pack values in place'],
    },
    firstMissingCode,
    { t: 'check', title: 'Check yourself', ids: ['arr-q-ih-fmp-answer', 'arr-q-ih-fmp-range', 'arr-q-ih-infinite', 'arr-q-ih-xor', 'arr-q-ih-mark', 'arr-q-2p-order'] },
    fold('The index as a hash, in full: missing, duplicate and first missing positive', oldIndexAsHash, [firstMissingCode]),
  ],
}

/* ───────────────────────── 8. Kadane ───────────────────────── */

const kadaneCode = codeOf(oldKadane, 'Kadane with the subarray bounds')

export const kadane: Page = {
  id: 'kadane',
  title: 'Kadane’s algorithm',
  summary: 'The best sum of a contiguous stretch, in one pass: extend the run, or start again here.',
  minutes: 9,
  blocks: [
    {
      t: 'md',
      md: 'A shop’s daily profit for nine days: `−2 1 −3 4 −1 2 1 −5 4`. Which run of consecutive days earned the most? Checking every run takes $n^2$ sums. One pass is enough.',
    },
    {
      t: 'viz',
      algo: 'arr-kadane',
      caption: 'cur is the best sum of a run that ends right here. At each step: extend the run, or start a new one?',
      ask: [{ at: 'loop', nth: 3, q: 'arr-q-ask-kadane' }],
    },
    {
      t: 'md',
      md: 'Keep **cur**, the best sum of a subarray that **ends at the current index**. A new element either joins the run or starts a fresh one: `cur = max(a[i], cur + a[i])`. If the run so far is negative, it only drags you down, so drop it. Keep **best**, the largest cur ever seen.',
    },
    {
      t: 'idea',
      md: '**cur = max(a[i], cur + a[i]); best = max(best, cur).** A negative run is never worth keeping.',
      points: ['Start both at a[0], so an all-negative array works', 'Record where each run starts to get the subarray itself', 'Products, circular arrays and one deletion are small changes of the same idea'],
    },
    kadaneCode,
    { t: 'check', title: 'Check yourself', ids: ['arr-q-kadane-meaning', 'arr-q-kadane-restart', 'arr-q-kadane-trace', 'arr-q-kadane-neg', 'arr-q-kv-product', 'arr-q-kv-circular'] },
    fold('Kadane in full: why it is correct', oldKadane, [kadaneCode]),
    fold('Kadane variants: products, circular arrays, one deletion, rectangles', kadaneVariants),
  ],
}

/* ───────────────────────── 9. Majority vote ───────────────────────── */

const majorityCode = codeOf(oldMajority, 'Majority (> n/2) and all elements > n/3')

export const majorityVote: Page = {
  id: 'majority-vote',
  title: 'Majority vote',
  summary: 'Boyer–Moore finds the value that fills more than half the array, in one pass and O(1) space.',
  minutes: 8,
  blocks: [
    {
      t: 'md',
      md: 'In a class vote, pair up any two students who voted differently and send both home. Repeat. If one choice had more than half the votes, who is left standing at the end?',
    },
    {
      t: 'viz',
      algo: 'arr-majority',
      caption: 'count is the candidate’s pile of votes. A different value cancels one vote; at zero, the next value takes over.',
      ask: [{ at: 'loop', q: 'arr-q-ask-majority' }],
    },
    {
      t: 'md',
      md: 'Each different value cancels one vote of the candidate. A value filling **more than half** the array has more votes than all the others together, so it cannot be cancelled out: it **survives**. But a survivor need not be a majority, so a second pass counts it. Two passes, $O(n)$ time, $O(1)$ space.',
    },
    {
      t: 'idea',
      md: '**Pair off different values and cancel them; a true majority always survives.** Then count once to confirm.',
      points: ['count = 0: the current value becomes the candidate', 'Same value: count + 1. Different: count − 1', 'More than n/3? Keep two candidates and two counts'],
    },
    majorityCode,
    { t: 'check', title: 'Check yourself', ids: ['arr-q-majority-trace', 'arr-q-majority-verify', 'arr-q-mv-proof', 'arr-q-mv-false', 'arr-q-mv-how-many'] },
    fold('Majority vote in full, and its n/k generalisation', oldMajority, [majorityCode]),
  ],
}

/* ───────────────────────── 10. 2D arrays ───────────────────────── */

const matrixCode = codeOf(oldTwoD, 'Declaring a matrix and transposing it')

export const twoD: Page = {
  id: '2d-arrays',
  title: '2D arrays and matrices',
  summary: 'Rows and columns stored as one long row; walking a matrix in rows, columns, spirals and rotations.',
  minutes: 9,
  blocks: [
    {
      t: 'md',
      md: 'A cinema hall has rows A to H and seats 1 to 20. Your ticket says “row C, seat 7”. Memory has no rows, only one long line of slots. So where is your seat in that line?',
    },
    { t: 'viz', algo: 'arr-row-major', caption: 'Row-major order: row 0 first, then row 1, and so on. Cell (r, c) sits at r × C + c.' },
    {
      t: 'viz',
      algo: 'arr-spiral',
      caption: 'Spiral order: four boundaries close in, one ring at a time.',
      ask: [{ at: 'loop', nth: 2, q: 'arr-q-ask-spiral' }],
    },
    {
      t: 'md',
      md: 'An R × C matrix is stored **row by row** in one block: cell (r, c) is at index $r \\cdot C + c$. So walking along a row reads neighbouring memory and is fast; walking down a column jumps C slots each step. For a spiral, keep four boundaries (top, bottom, left, right), print the outer ring, and pull each boundary in.',
    },
    {
      t: 'idea',
      md: '**Cell (r, c) of an R × C matrix sits at r × C + c.** Loop rows outside and columns inside.',
      points: ['Spiral: four shrinking boundaries, check before each side', 'Rotate 90° clockwise: transpose, then reverse each row', 'Python: build rows with a list comprehension, never [[0] * C] * R'],
    },
    matrixCode,
    { t: 'check', title: 'Check yourself', ids: ['arr-q-rowmajor', 'arr-q-spiral-order', 'arr-q-spiral-guard', 'arr-q-python-rows', 'arr-q-mt-rotate-trace', 'arr-q-mt-map'] },
    fold('2D arrays in full', oldTwoD, [matrixCode]),
    fold('Matrix techniques: rotation, spirals, zeroing and searching', matrixTechniques),
  ],
}

/* ───────────────────────── Cheatsheet ───────────────────────── */

export const cheatsheet: Page = {
  id: 'cheatsheet',
  title: 'Cheatsheet',
  summary: 'The chapter on one page: costs, patterns and the habits that prevent bugs.',
  minutes: 6,
  blocks: [
    { t: 'md', md: 'Everything from this chapter on one page. If a line looks unfamiliar, open its lesson again.' },
    {
      t: 'complexity',
      title: 'Costs',
      rows: [
        { op: 'Read or write a[i]', time: 'O(1)' },
        { op: 'Add or remove at the end (dynamic array)', time: 'O(1) amortised' },
        { op: 'Insert or delete at index k', time: 'O(n − k)' },
        { op: 'Search, unsorted', time: 'O(n)' },
        { op: 'Search, sorted (binary search)', time: 'O(log n)' },
        { op: 'Reverse, rotate', time: 'O(n)', space: 'O(1)' },
      ],
    },
    {
      t: 'complexity',
      title: 'If the problem says…',
      rows: [
        { op: 'total, maximum, count in one look', time: 'one pass, carry the answer' },
        { op: 'rotate or reverse without extra memory', time: 'three reversals' },
        { op: 'values are 1 … n, find missing or repeated', time: 'index as a hash, cyclic sort' },
        { op: 'remove or pack values in place', time: 'read and write pointers' },
        { op: 'best sum of a contiguous stretch', time: 'Kadane' },
        { op: 'a value appearing more than n/2 times', time: 'Boyer–Moore vote' },
        { op: 'walk a matrix in rings', time: 'four shrinking boundaries' },
      ],
    },
    {
      t: 'steps',
      title: 'Habits that prevent bugs',
      items: [
        { title: 'Half-open loops', md: '`for (i = 0; i < n; i++)`: the last index is n − 1.' },
        { title: 'Start from real values', md: 'Maximum from a[0], sum from 0, product from 1.' },
        { title: 'Use 64-bit sums', md: 'n × the largest value can overflow 32 bits.' },
        { title: 'Take k mod n', md: 'Before rotating, and guard the empty array.' },
        { title: 'Trace the tiny cases', md: 'n = 0, n = 1, all equal, all negative, already sorted.' },
      ],
    },
    {
      t: 'md',
      md: '**Pattern practice.** Prefix sums, two pointers and sliding windows each have their own chapter in Level 2: [Prefix sums](/courses/dsa/prefix-sums), [Two pointers](/courses/dsa/two-pointers) and [Sliding window](/courses/dsa/sliding-window). Learn them there. The short array versions are folded below for review, and their problems stay in this list.',
    },
    fold('Prefix sums', prefixSums),
    fold('Prefix sums with a hash map', prefixHashing),
    fold('Range sums and updates in 2D', range2d),
    fold('Two pointers', twoPointers),
    fold('Two sum, three sum and k-sum', kSum),
    fold('Trapping rain water', waterProblems),
    fold('Sliding window', slidingWindow),
    fold('Counting with a window', windowCounting),
    { t: 'check', title: 'Mixed review', ids: ['arr-q-ih-mismatch', 'arr-q-kv-rect', 'arr-q-mt-flat', 'arr-q-mv-trace', 'arr-q-ih-cyclic-trace'] },
  ],
}

/* ───────────────────────── Chapter test ───────────────────────── */

export const chapterTest: Page = {
  id: 'chapter-test',
  title: 'Chapter test',
  summary: 'Twenty mixed questions from the whole chapter. Aim for 16 or more before moving on.',
  minutes: 20,
  blocks: [
    { t: 'md', md: 'Twenty questions from every lesson of this chapter, mixed. Work each one out on paper first. If you score under 16, reopen the lessons where you slipped.' },
    {
      t: 'check',
      title: 'Chapter test',
      ids: [
        'arr-q-cache-line-ints',
        'arr-q-stack-overflow',
        'arr-q-loop-count',
        'arr-q-leaders-trace',
        'arr-q-fill-insert',
        'arr-q-sentinel',
        'arr-q-bs-rounds',
        'arr-q-am-additive',
        'arr-q-am-resize-cost',
        'arr-q-ih-sum-overflow',
        'arr-q-ih-fill-fmp',
        'arr-q-dedupe-result',
        'arr-q-fill-kadane',
        'arr-q-kv-deletion',
        'arr-q-mv-sorted',
        'arr-q-rowmajor-col',
        'arr-q-transpose-shape',
        'arr-q-mt-staircase',
        'arr-q-mt-zero-naive',
        'arr-q-mt-ccw',
      ],
    },
  ],
}
