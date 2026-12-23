import type { Question } from '../../../questions/types'

const T = 'stacks'

/* Questions for nge-variants, histogram, min-stack and stack-simulations. */
export const questions2: Question[] = [
  // ── nge-variants
  {
    id: 'stk-q-ask-span', topic: T, page: 'nge-variants', kind: 'numeric', difficulty: 'easy',
    title: 'The next span',
    prompt: 'Prices so far: 100 80 60 70 60. The next day’s price is 75. What is its span?',
    answer: 4,
    explain: '75 covers 60, 70 and 60 (all ≤ 75) and itself: 4 days. It stops at 80, the previous higher day. On the stack, 75 pops 60 and 70 (the first 60 was already popped by 70), and the top is the day of 80.',
  },
  {
    id: 'stk-q-span-trace', topic: T, page: 'nge-variants', kind: 'array', difficulty: 'medium',
    title: 'All the spans',
    prompt: 'Write the span of every day for prices 31 41 48 59 79 (the span counts consecutive days ending today with price ≤ today’s).',
    answer: [1, 2, 3, 4, 5],
    explain: 'The prices only rise, so each day covers every day before it: 1, 2, 3, 4, 5. The stack pops everything each time and holds one day. A falling series would give all 1s, with the stack keeping every day.',
  },
  {
    id: 'stk-q-temps', topic: T, page: 'nge-variants', kind: 'array', difficulty: 'easy',
    title: 'Days until warmer',
    prompt: 'Temperatures 30 38 30 36 35 40. For each day, how many days until a warmer one (0 if never)?',
    answer: [1, 4, 1, 2, 1, 0],
    explain: '30 → next day 38: 1. 38 waits until 40, four days later: 4. 30 → 36: 1. 36 → 40: 2. 35 → 40: 1. 40: never, 0. It is next greater element with the answer written as a distance.',
  },
  {
    id: 'stk-q-summin', topic: T, page: 'nge-variants', kind: 'numeric', difficulty: 'medium',
    title: 'In how many subarrays is it the minimum?',
    prompt: 'In 3 1 2 4, in how many subarrays is the 1 the minimum?',
    answer: 6,
    explain: 'Nothing smaller exists on either side of 1, so a subarray works if it starts at index 0 or 1 (2 choices) and ends at index 1, 2 or 3 (3 choices): 2 × 3 = 6. The contribution of 1 to the total is 1 × 6.',
  },
  {
    id: 'stk-q-summin-ties', topic: T, page: 'nge-variants', kind: 'mcq', difficulty: 'hard',
    title: 'Equal values',
    prompt: 'For 2 2, the contribution method counts the subarray [2, 2] twice if both sides use strict "smaller". What is the fix?',
    options: ['Strict smaller on one side, smaller-or-equal on the other', 'Strict smaller on both sides', 'Skip equal values', 'Divide the final total by 2'],
    answer: 0,
    explain: 'With "previous strictly smaller" on the left and "next smaller or equal" on the right, the left 2 stops its range just before the right 2, while the right 2 may reach back over the left one. So [2, 2] is credited to the right 2 only, and every subarray has exactly one credited minimum. Halving the total is wrong: only the subarrays with ties were counted twice.',
  },
  {
    id: 'stk-q-fleet', topic: T, page: 'nge-variants', kind: 'numeric', difficulty: 'medium',
    title: 'Count the fleets',
    prompt: 'Target 10. Cars at positions 0, 2, 4 with speeds 4, 2, 1. How many fleets arrive?',
    answer: 1,
    explain: 'Times alone: car at 4 needs 6, car at 2 needs 4, car at 0 needs 2.5. From the front: 6 starts a fleet. 4 ≤ 6, so it catches up. 2.5 ≤ 6, so it catches up too. One fleet, led by the slow car at 4.',
  },

  // ── histogram
  {
    id: 'stk-q-ask-hist', topic: T, page: 'histogram', kind: 'numeric', difficulty: 'medium',
    title: 'Measure the popped bar',
    prompt: 'Bars 2 1 5 6 2 3. The stack holds bars 1, 2, 3 (heights 1, 5, 6). Bar 4 (height 2) arrives and pops bar 3, then bar 2. What area does bar 2 (height 5) measure?',
    answer: 10,
    explain: 'Bar 2’s rectangle runs from just after bar 1 (the bar under it on the stack, height 1) to just before bar 4: bars 2 and 3, width 2. Area 5 × 2 = 10, which is the answer for the whole histogram. Using width 1 forgets that bar 3 was taller and was popped first.',
  },
  {
    id: 'stk-q-hist-walls', topic: T, page: 'histogram', kind: 'mcq', difficulty: 'medium',
    title: 'Where are the walls?',
    prompt: 'When bar j is popped by bar i, where does bar j’s rectangle end?',
    options: ['Right wall: bar i. Left wall: the bar now on top of the stack.', 'Right wall: bar i. Left wall: index 0.', 'Right wall: the end. Left wall: bar j itself.', 'Both walls are the nearest taller bars.'],
    answer: 0,
    explain: 'Bar i is the first lower (or equal) bar to the right, and the bar left on top is the nearest lower bar to the left. The rectangle of height h[j] fills everything strictly between them. The walls are the nearest LOWER bars, not taller ones: a taller bar never stops a rectangle.',
  },
  {
    id: 'stk-q-hist-sentinel', topic: T, page: 'histogram', kind: 'mcq', difficulty: 'easy',
    title: 'Why the extra 0?',
    prompt: 'Why does the loop run to i = n with a height of 0?',
    options: ['A 0 bar pops every bar still waiting, so each is measured', 'To avoid an index error', 'To handle bars of height 0', 'It is not needed'],
    answer: 0,
    explain: 'Bars still on the stack at the end have no lower bar to their right, so they would never be popped and measured. A 0 is lower than every bar, so it flushes them all, each with the end as its right wall. Leaving it out misses 1 2 3 4 5 entirely (answer 9).',
  },
  {
    id: 'stk-q-rain', topic: T, page: 'histogram', kind: 'numeric', difficulty: 'medium',
    title: 'How much water?',
    prompt: 'How many units of water are trapped by heights 4 2 0 3 2 5?',
    answer: 9,
    explain: 'Above each bar: 2 (under min(4, 5) = 4, bar 2), 4 (bar 0), 1 (bar 3), 2 (bar 2), and 0 at the ends: 2 + 4 + 1 + 2 = 9. The stack finds the same 9 as four layers, one per pop: 2 + 2 + 1 + 4.',
  },
  {
    id: 'stk-q-maxrect', topic: T, page: 'histogram', kind: 'array', difficulty: 'medium',
    title: 'The row heights',
    prompt: 'Rows 10100, 10111, 11111. Write the histogram h after the third row.',
    answer: [3, 1, 3, 2, 2],
    explain: 'Each column counts the 1s standing in a row ending at row 3: column 0 has 1, 1, 1 → 3; column 1 has 0, 0, 1 → 1; column 2 has 1, 1, 1 → 3; columns 3 and 4 have 0, 1, 1 → 2. A 0 resets the count, so column 1 is 1, not 2.',
  },
  {
    id: 'stk-q-rain-ways', topic: T, page: 'histogram', kind: 'multi', difficulty: 'medium',
    title: 'Ways to trap rain',
    prompt: 'Which methods compute trapped rain water in O(n) time? Select all.',
    options: ['Prefix and suffix maxima', 'Two pointers from both ends', 'A monotonic stack, filling layers', 'For each bar, scan left and right for the tallest wall'],
    answers: [0, 1, 2],
    explain: 'All three of the first methods are O(n): two precomputed maxima arrays, two pointers that move the side with the lower maximum, or the stack that fills one layer per pop. Scanning both sides from every bar is O(n²).',
  },

  // ── min-stack
  {
    id: 'stk-q-ask-min', topic: T, page: 'min-stack', kind: 'numeric', difficulty: 'easy',
    title: 'After the pop',
    prompt: 'The cells are (5, 5) and (3, 3), with (3, 3) on top. Next: pop, then min. What does min print?',
    answer: 5,
    explain: 'The pop removes (3, 3). The new top is (5, 5), and its stored minimum is 5. Nothing is searched: the cell below already knew the minimum of everything under it.',
  },
  {
    id: 'stk-q-min-single', topic: T, page: 'min-stack', kind: 'mcq', difficulty: 'easy',
    title: 'One variable is not enough',
    prompt: 'Why can’t a min stack keep just one variable "current minimum"?',
    options: ['After popping the minimum, the next minimum is unknown without searching', 'It uses too much memory', 'It cannot handle negative numbers', 'It works fine'],
    answer: 0,
    explain: 'Push 5, push 3, pop: the variable still says 3, and the only way to find 5 again is to scan the stack, O(n). Storing the minimum in every cell (or on a second stack) keeps the old answers ready.',
  },
  {
    id: 'stk-q-min-fill', topic: T, page: 'min-stack', kind: 'fill', difficulty: 'easy',
    title: 'Write push',
    prompt: 'Complete push for a min stack that stores pairs (value, minimum so far).',
    lang: 'python',
    code: `
def push(x):
    m = x if not st else [[0]]
    st.append(([[1]], m))`,
    blanks: [
      ['min(x, st[-1][1])', 'min(st[-1][1], x)'],
      ['x'],
    ],
    explain: 'The new cell’s minimum is the smaller of x and the minimum stored in the cell below, st[-1][1]. The pair is (x, m). Using st[-1][0] (the value below, not its minimum) breaks after a larger value is pushed over a small one.',
  },
  {
    id: 'stk-q-freq', topic: T, page: 'min-stack', kind: 'array', difficulty: 'medium',
    title: 'Most frequent first',
    prompt: 'Push 5, 7, 5, 7, 4, 5, then pop four times. What do the pops return?',
    answer: [5, 7, 5, 4],
    explain: '5 has 3 copies: pop 5. Now 5 and 7 both have 2; 7 was pushed more recently at that level: pop 7. Then 5 (2 copies, the only one at level 2). Then everyone has 1, and 4 is the most recent: pop 4.',
  },
  {
    id: 'stk-q-maxstack', topic: T, page: 'min-stack', kind: 'mcq', difficulty: 'hard',
    title: 'popMax in O(log n)',
    prompt: 'A max stack must also support popMax (remove the largest, nearest the top if tied). Which design gives O(log n) per operation?',
    options: ['A stack and a heap of ids; removing from one marks the id dead, and the other skips dead ids when they reach its top', 'One stack, scanning for the max', 'A sorted array', 'Two stacks, like the min stack'],
    answer: 0,
    explain: 'This is lazy deletion. The heap finds the max in O(log n), the stack keeps the order, and a dead id is thrown away the next time it reaches the top of either. Two stacks give the max in O(1) but cannot remove it from the middle; a scan is O(n).',
  },
  {
    id: 'stk-q-minstack-cost', topic: T, page: 'min-stack', kind: 'multi', difficulty: 'easy',
    title: 'What is O(1)?',
    prompt: 'In the pair-based min stack, which operations are O(1)? Select all.',
    options: ['push', 'pop', 'top', 'min'],
    answers: [0, 1, 2, 3],
    explain: 'All four. push computes one min with the cell below, pop removes a cell, and top and min each read one field of the top cell. The price is memory: one extra number per cell.',
  },

  // ── stack-simulations
  {
    id: 'stk-q-ask-removek', topic: T, page: 'stack-simulations', kind: 'numeric', difficulty: 'medium',
    title: 'The final number',
    prompt: 'Kept so far: 1 2 2, with one deletion left. The remaining digits are 1 and 9. What is the final number?',
    answer: 1219,
    explain: '1 is smaller than the top 2, so the last deletion pops it: kept 1 2, then push 1, then push 9: 1219. Keeping 1229 would waste the deletion on nothing better; a smaller digit should move as far left as the deletions allow.',
  },
  {
    id: 'stk-q-asteroids', topic: T, page: 'stack-simulations', kind: 'array', difficulty: 'medium',
    title: 'Who survives?',
    prompt: 'Asteroids 10 2 -5 -12 (positive moves right). Which survive, in order?',
    answer: [-12],
    explain: '-5 meets 2 (2 explodes), then meets 10 (-5 explodes). -12 meets 10: 10 explodes, and nothing is left to hit, so -12 flies away. Only -12 survives.',
  },
  {
    id: 'stk-q-decode', topic: T, page: 'stack-simulations', kind: 'text', difficulty: 'easy',
    title: 'Decode it',
    prompt: 'Decode 2[a3[b]]c.',
    accept: ['abbbabbbc'],
    explain: '3[b] is bbb, so a3[b] is abbb, repeated twice: abbbabbb, then c. The stack puts the outer text aside at every [ and glues the repeated inner text back at ].',
  },
  {
    id: 'stk-q-path', topic: T, page: 'stack-simulations', kind: 'text', difficulty: 'easy',
    title: 'Simplify the path',
    prompt: 'Simplify /a/./b/../../c/.',
    accept: ['/c'],
    explain: 'a goes in, . stays, b goes in, .. leaves b, .. leaves a, c goes in: /c. Each folder name is a push and each .. a pop.',
  },
  {
    id: 'stk-q-132', topic: T, page: 'stack-simulations', kind: 'mcq', difficulty: 'hard',
    title: 'The best “2”',
    prompt: 'In the 1-3-2 search from the right, why keep the LARGEST popped value as "third"?',
    options: ['A larger "2" gives the "1" more room: any value below it completes the pattern', 'It is the only value that can be a "3"', 'It keeps the stack sorted', 'Any popped value works equally well'],
    answer: 0,
    explain: 'Every popped value v has a bigger value to its left (the one that popped it), so it is a valid "2". The test for a "1" is a[i] < third, and a larger third makes that easier to pass. Keeping a smaller one could miss patterns.',
  },
  {
    id: 'stk-q-exclusive', topic: T, page: 'stack-simulations', kind: 'array', difficulty: 'medium',
    title: 'Exclusive time',
    prompt: 'Logs: 0 start 0, 1 start 2, 1 end 5, 0 end 6. Write the exclusive time of functions 0 and 1.',
    answer: [3, 4],
    explain: 'Function 0 runs units 0 and 1 (2 units), is paused while 1 runs units 2 to 5 (4 units, since an end is at the END of its unit), then runs unit 6: 2 + 1 = 3. Forgetting the +1 on an end gives 3 and 2.',
  },
]
