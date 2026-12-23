import type { Question } from '../../../questions/types'

const T = 'stacks'

/* The cheatsheet's self-test and the chapter test. */
export const questions3: Question[] = [
  // ── cheatsheet
  {
    id: 'stk-q-cheat-match', topic: T, page: 'cheatsheet', kind: 'match', difficulty: 'medium',
    title: 'If the problem says X, think Y',
    prompt: 'Match each problem with the stack pattern that solves it.',
    left: ['"is every bracket closed in the right order?"', '"first warmer day after each day"', '"largest rectangle under the bars"', '"getMin in O(1)"', '"evaluate 3 + 4 * (2 − 1)"'],
    right: ['a stack of open brackets', 'monotonic stack, next greater', 'monotonic stack, measure on pop', 'store the minimum in every cell', 'two stacks: numbers and operators'],
    explain: 'Brackets: the innermost open bracket is the top. "First warmer" is next greater as a distance. The histogram measures each bar when a lower bar pops it. A min stack stores the answer per cell. Infix evaluation is shunting-yard with operators applied at once.',
  },
  {
    id: 'stk-q-cheat-order', topic: T, page: 'cheatsheet', kind: 'order', difficulty: 'easy',
    title: 'The monotonic stack template',
    prompt: 'Order the lines of the "next greater" loop body for index i.',
    items: [
      'While the stack is not empty and a[top] < a[i]',
      'res[top] = a[i] and pop',
      'Push i',
      'After the loop, whatever is left keeps −1',
    ],
    explain: 'Answer first, push after. Pushing i before the while loop would compare a[i] with itself and never answer anyone. The leftovers are the values nothing greater ever came for.',
  },
  {
    id: 'stk-q-cheat-fill', topic: T, page: 'cheatsheet', kind: 'fill', difficulty: 'medium',
    title: 'Write the histogram from memory',
    prompt: 'Complete the largest-rectangle loop.',
    lang: 'cpp',
    code: `
for (int i = 0; i <= n; i++) {
    int cur = i == n ? [[0]] : h[i];
    while (!st.empty() && h[st.back()] >= cur) {
        long long height = h[st.back()]; st.pop_back();
        long long width = st.empty() ? i : [[1]];
        best = max(best, height * width);
    }
    st.push_back(i);
}`,
    blanks: [
      ['0'],
      ['i - st.back() - 1', 'i-st.back()-1'],
    ],
    explain: 'The 0 at i = n flushes every bar still waiting. After the pop, the new top is the nearest lower bar on the left, so the width is i − top − 1; with an empty stack the rectangle reaches index 0 and the width is i.',
  },
  {
    id: 'stk-q-cheat-signals', topic: T, page: 'cheatsheet', kind: 'multi', difficulty: 'medium',
    title: 'Stack signals',
    prompt: 'Which phrases in a problem usually mean "use a stack"? Select all.',
    options: ['nested, brackets, matching', 'next greater / previous smaller', 'undo, back, most recent first', 'shortest path in an unweighted grid', 'process in arrival order'],
    answers: [0, 1, 2],
    explain: 'Nesting, "nearest bigger or smaller", and "most recent first" all point to a stack. Shortest paths in an unweighted grid need BFS, and arrival order is a queue: both are the next chapter.',
  },
  {
    id: 'stk-q-cheat-strict', topic: T, page: 'cheatsheet', kind: 'mcq', difficulty: 'medium',
    title: '< or ≤?',
    prompt: 'Stock span counts days with price ≤ today. Which pop condition is right?',
    options: ['pop while a[top] ≤ a[i]', 'pop while a[top] < a[i]', 'pop while a[top] ≥ a[i]', 'it does not matter'],
    answer: 0,
    explain: 'Equal prices belong to the span, so they must be popped (covered). With < an equal price stays on the stack and stops the span too early: 5 5 would give spans 1, 1 instead of 1, 2.',
  },
  {
    id: 'stk-q-cheat-amortised', topic: T, page: 'cheatsheet', kind: 'numeric', difficulty: 'easy',
    title: 'Count the pops',
    prompt: 'A monotonic stack runs over an array of 1,000 values. At most how many pops happen in total?',
    answer: 1000,
    explain: 'Each value is pushed once, so it can be popped at most once: at most 1,000 pops in the whole run, however they are spread over the steps. That is why every monotonic stack in this chapter is O(n).',
  },

  // ── chapter test
  {
    id: 'stk-q-test-lifo', topic: T, page: 'chapter-test', kind: 'array', difficulty: 'easy',
    title: 'Pops in order',
    prompt: 'push 1, push 2, push 3, pop, push 4, pop, pop, pop. List the popped values.',
    answer: [3, 4, 2, 1],
    explain: '3 is on top first, then 4 goes on and comes off, then 2 and 1. Newest first, every time.',
  },
  {
    id: 'stk-q-test-balanced', topic: T, page: 'chapter-test', kind: 'multi', difficulty: 'easy',
    title: 'Which are balanced?',
    prompt: 'Select every balanced string.',
    options: ['{[]}()', '([)]', '((())', '[{()()}]', ')('],
    answers: [0, 3],
    explain: '{[]}() and [{()()}] close every bracket in reverse order of opening. ([)] closes ( while [ is innermost; ((()) leaves one open; )( closes before anything opens.',
  },
  {
    id: 'stk-q-test-postfix', topic: T, page: 'chapter-test', kind: 'numeric', difficulty: 'easy',
    title: 'Evaluate postfix',
    prompt: 'Evaluate 6 2 3 + - 3 8 2 / + *.',
    answer: 7,
    explain: '2 + 3 = 5, 6 − 5 = 1. Then 8 / 2 = 4, 3 + 4 = 7. Finally 1 × 7 = 7.',
  },
  {
    id: 'stk-q-test-to-postfix', topic: T, page: 'chapter-test', kind: 'text', difficulty: 'medium',
    title: 'Convert',
    prompt: 'Convert a-b+c*d to postfix (no spaces).',
    accept: ['ab-cd*+'],
    explain: 'a − b groups first (equal strength, left to right), so ab−. c * d binds tighter: cd*. The + comes last: ab-cd*+. Writing abcd*+- would mean a − (b + c·d).',
  },
  {
    id: 'stk-q-test-caret', topic: T, page: 'chapter-test', kind: 'text', difficulty: 'medium',
    title: 'Right to left',
    prompt: 'Convert a^b^c to postfix (no spaces).',
    accept: ['abc^^'],
    explain: '^ groups right to left, a^(b^c), so b^c is computed first: bc^, then a with it: abc^^. ab^c^ is (a^b)^c, a different number.',
  },
  {
    id: 'stk-q-test-nge', topic: T, page: 'chapter-test', kind: 'array', difficulty: 'medium',
    title: 'Next greater',
    prompt: 'Next greater element of each value in 13 7 6 12 (−1 for none).',
    answer: [-1, 12, 12, -1],
    explain: '13 has nothing bigger after it. 7 and 6 both wait until 12. 12 is last. On the stack, 12 pops 6 and then 7 in one step.',
  },
  {
    id: 'stk-q-test-prev', topic: T, page: 'chapter-test', kind: 'array', difficulty: 'medium',
    title: 'Previous smaller',
    prompt: 'Previous smaller element of each value in 4 10 5 8 20 15 (−1 for none).',
    answer: [-1, 4, 4, 5, 8, 8],
    explain: '10 → 4. 5 pops 10 (hidden), answer 4. 8 → 5. 20 → 8. 15 pops 20, answer 8.',
  },
  {
    id: 'stk-q-test-span', topic: T, page: 'chapter-test', kind: 'array', difficulty: 'medium',
    title: 'Spans',
    prompt: 'Stock spans for prices 10 4 5 90 120 80.',
    answer: [1, 1, 2, 4, 5, 1],
    explain: '10: 1. 4: 1. 5 covers 4: 2. 90 covers everything before it: 4. 120: 5. 80 is lower than 120: 1.',
  },
  {
    id: 'stk-q-test-hist', topic: T, page: 'chapter-test', kind: 'numeric', difficulty: 'medium',
    title: 'Largest rectangle',
    prompt: 'Largest rectangle in the histogram 6 2 5 4 5 1 6.',
    answer: 12,
    explain: 'Height 4 over bars 2 to 4 (5, 4, 5): 4 × 3 = 12. Height 2 over bars 1 to 4 gives 8; 6 alone gives 6. The bar of height 4 is popped by the 1, with the 2 as its left wall.',
  },
  {
    id: 'stk-q-test-rain', topic: T, page: 'chapter-test', kind: 'numeric', difficulty: 'medium',
    title: 'Rain water',
    prompt: 'Water trapped by 0 1 0 2 1 0 1 3 2 1 2 1.',
    answer: 6,
    explain: 'Per bar: 0, 0, 1, 0, 1, 2, 1, 0, 0, 1, 0, 0 = 6. Each bar holds min(tallest left, tallest right) minus its height.',
  },
  {
    id: 'stk-q-test-minstack', topic: T, page: 'chapter-test', kind: 'array', difficulty: 'easy',
    title: 'Min after each step',
    prompt: 'push 4, push 2, push 6, pop, pop. Write min after each of the five operations.',
    answer: [4, 2, 2, 2, 4],
    explain: 'Cells: (4,4), (2,2), (6,2). min reads the top cell: 4, 2, 2. pop removes (6,2): still 2. pop removes (2,2): back to 4.',
  },
  {
    id: 'stk-q-test-removek', topic: T, page: 'chapter-test', kind: 'text', difficulty: 'medium',
    title: 'Remove k digits',
    prompt: 'Remove 2 digits from 4325043 to make the smallest number. Type it.',
    accept: ['25043'],
    explain: '3 pops 4, 2 pops 3: both deletions used, then 5 0 4 3 follow: 25043. Deleting the biggest digits (5 and 4) gives 32043, larger, because a small digit on the left matters more than anything on the right.',
  },
  {
    id: 'stk-q-test-asteroids', topic: T, page: 'chapter-test', kind: 'array', difficulty: 'medium',
    title: 'Collisions',
    prompt: 'Asteroids 5 10 -5. Which survive?',
    answer: [5, 10],
    explain: '-5 meets 10 and explodes. 5 never meets anything moving left, so 5 and 10 survive.',
  },
  {
    id: 'stk-q-test-cost', topic: T, page: 'chapter-test', kind: 'mcq', difficulty: 'medium',
    title: 'The total cost',
    prompt: 'What is the time of next greater element on n values?',
    options: ['O(n)', 'O(n log n)', 'O(n²)', 'O(n) average, O(n²) worst'],
    answer: 0,
    explain: 'n pushes and at most n pops in total, in every case. O(n²) comes from counting the worst while loop for every step, which can not all happen together.',
  },
  {
    id: 'stk-q-test-pattern', topic: T, page: 'chapter-test', kind: 'match', difficulty: 'medium',
    title: 'Name the pattern',
    prompt: 'Match each problem with its stack idea.',
    left: ['Sum of subarray minimums', 'Car fleets', 'Most frequent element first', 'Simplify a file path'],
    right: ['contribution: left × right from two monotonic passes', 'sort by position, compare arrival times', 'one stack per frequency level', 'names push, .. pops'],
    explain: 'Each value of the first problem is the minimum of left × right subarrays. Fleets compare times from the front car back. The frequency stack keeps a stack per level. A path is a walk in and out of folders.',
  },
  {
    id: 'stk-q-test-sequence', topic: T, page: 'chapter-test', kind: 'mcq', difficulty: 'medium',
    title: 'Possible?',
    prompt: '1, 2, 3, 4 are pushed in order with pops in between. Which pop order is impossible?',
    options: ['4 1 2 3', '1 2 3 4', '2 1 4 3', '3 2 4 1'],
    answer: 0,
    explain: 'To pop 4 first, 1, 2, 3 must be on the stack with 3 on top, so the next pop must be 3, not 1. The others replay fine: for 3 2 4 1, push 1 2 3, pop 3, pop 2, push 4, pop 4, pop 1.',
  },
  {
    id: 'stk-q-test-decode', topic: T, page: 'chapter-test', kind: 'text', difficulty: 'easy',
    title: 'Decode',
    prompt: 'Decode 3[a]2[bc].',
    accept: ['aaabcbc'],
    explain: '3[a] is aaa and 2[bc] is bcbc: aaabcbc.',
  },
]
