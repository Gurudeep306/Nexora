import type { Question } from '../../../questions/types'

const T = 'stacks'

/* Questions for the first four lessons: the stack, brackets, expressions, monotonic stacks. */
export const questions1: Question[] = [
  // ── lifo
  {
    id: 'stk-q-ask-pops', topic: T, page: 'lifo', kind: 'mcq', difficulty: 'easy',
    title: 'Four pops in a row',
    prompt: 'The stack holds 4, 7, 2 (2 on top). Four pops follow. What do they print, in order?',
    options: ['2, 7, 4, EMPTY', '4, 7, 2, EMPTY', '2, 7, 4, 4', '2, 4, 7, EMPTY'],
    answer: 0,
    explain: 'A stack gives values back newest first: 2, then 7, then 4. The fourth pop finds the stack empty and prints EMPTY. Reading 4, 7, 2 is the queue order (oldest first), which is the opposite of a stack.',
  },
  {
    id: 'stk-q-lifo-cost', topic: T, page: 'lifo', kind: 'mcq', difficulty: 'easy',
    title: 'Why the end of an array?',
    prompt: 'A stack is built on a dynamic array. Which end should be the top?',
    options: ['The end (last index): push and pop are O(1)', 'The front (index 0): push and pop are O(1)', 'Either end: both are O(1)', 'Neither: a stack needs a linked list'],
    answer: 0,
    explain: 'Adding or removing at the end moves nothing else, so it is O(1) (amortised for growth). At index 0 every other value shifts one place on each push and pop, so each costs O(n). A linked list also works, with the top at the head, but an array is simpler and faster in practice.',
  },
  {
    id: 'stk-q-lifo-trace', topic: T, page: 'lifo', kind: 'array', difficulty: 'easy',
    title: 'Trace the pops',
    prompt: 'Run: push 3, push 8, pop, push 5, push 1, pop, pop, push 9, pop, pop. List the popped values in order.',
    answer: [8, 1, 5, 9, 3],
    explain: 'After push 3, push 8 the top is 8: pop gives 8. Then 5 and 1 go on: pops give 1, then 5. Push 9, pop gives 9. The last pop gives 3, the first value pushed. Notice 3 waited under everything else: last in, first out.',
  },
  {
    id: 'stk-q-two-full', topic: T, page: 'lifo', kind: 'numeric', difficulty: 'medium',
    title: 'When is it full?',
    prompt: 'Two stacks share an array of 10 cells, growing toward each other. Stack 1 holds 7 values. How many more pushes onto stack 2 succeed if stack 2 is empty now?',
    answer: 3,
    explain: 'The stacks share all 10 cells. With 7 used by stack 1, 3 are free, and stack 2 can take all of them. A split down the middle would have allowed only 5 for stack 1 in the first place; growing toward each other wastes nothing.',
  },
  {
    id: 'stk-q-validate', topic: T, page: 'lifo', kind: 'multi', difficulty: 'medium',
    title: 'Possible pop orders',
    prompt: 'The numbers 1, 2, 3 are pushed in that order, with pops allowed in between. Which pop orders are possible? Select all.',
    options: ['1 2 3', '3 2 1', '2 3 1', '3 1 2', '1 3 2'],
    answers: [0, 1, 2, 4],
    explain: '3 1 2 is impossible: to pop 3 first, 1 and 2 must both be on the stack with 2 above 1, so 2 must come out before 1. Every other order works: for example 2 3 1 is push 1, push 2, pop, push 3, pop, pop. Of the 6 orders of 3 values, exactly 5 are possible (the Catalan number C3).',
  },
  {
    id: 'stk-q-undo', topic: T, page: 'lifo', kind: 'mcq', difficulty: 'easy',
    title: 'Which tool uses a stack?',
    prompt: 'Which of these is naturally a stack?',
    options: ['Undo in a text editor', 'A printer queue', 'Customers at a ticket counter', 'Round-robin turns in a game'],
    answer: 0,
    explain: 'Undo reverses the most recent change first, which is last in, first out. A printer queue, a ticket line and round-robin turns all serve the oldest first: those are queues, the next chapter.',
  },

  // ── brackets
  {
    id: 'stk-q-ask-brackets-stop', topic: T, page: 'brackets', kind: 'numeric', difficulty: 'easy',
    title: 'When does it fail?',
    prompt: 'The first group {[()]} closed and the stack is empty. The rest is ([)]. How many more characters are read before the answer is NO?',
    answer: 3,
    explain: '( and [ are pushed. Then ) arrives, but the top is [, not (. So the third character fails it. The counts of each kind are balanced in ([)], which is exactly why counting is not enough: the order matters, and only the stack sees order.',
  },
  {
    id: 'stk-q-ask-longest', topic: T, page: 'brackets', kind: 'numeric', difficulty: 'medium',
    title: 'The last measure',
    prompt: 'The stack is [5, 6] (5 is the wall). The last character, at index 11, is ). What length does it measure?',
    answer: 6,
    explain: 'The ) pops 6, its partner. The top is now the wall 5, so the balanced run ending at 11 is 11 − 5 = 6 long: (()()) from index 6 to 11. Measuring from the partner instead (11 − 6 + 1 = 6) happens to agree here, but it gives 2 instead of 4 on ()(), because it forgets the balanced run just before.',
  },
  {
    id: 'stk-q-counts-enough', topic: T, page: 'brackets', kind: 'mcq', difficulty: 'easy',
    title: 'Is counting enough?',
    prompt: 'With three kinds of bracket, is it enough to check that each kind has as many openers as closers?',
    options: ['No: ([)] has equal counts but is not balanced', 'Yes, for any number of kinds', 'Yes, as long as the string starts with an opener', 'No, but one counter for all kinds together is enough'],
    answer: 0,
    explain: 'Counts ignore order. In ([)] each kind is balanced, yet ) arrives while [ is the innermost open bracket. One shared counter is even weaker. A stack remembers the order of the open brackets, which is the missing information.',
  },
  {
    id: 'stk-q-min-add', topic: T, page: 'brackets', kind: 'numeric', difficulty: 'medium',
    title: 'Fewest insertions',
    prompt: 'What is the smallest number of brackets to insert into ())(() to make it balanced?',
    answer: 2,
    explain: 'Scan with a counter of open brackets: ( → 1, ) → 0, ) has nothing to match: one insertion. Then ( → 1, ( → 2, ) → 1. One ( is left open: one more insertion. Total 2. The difference of the counts (3 openers, 3 closers) is 0, which shows why that shortcut is wrong.',
  },
  {
    id: 'stk-q-score', topic: T, page: 'brackets', kind: 'numeric', difficulty: 'medium',
    title: 'Score the brackets',
    prompt: 'Score (()(())) with the rules () = 1, AB = A + B, (A) = 2A.',
    answer: 6,
    explain: 'Inside the outer pair is ()(()): () = 1 and (()) = 2 × 1 = 2, so the inside is 3. The outer pair doubles it: 6. On the stack, each ( starts a new running sum and each ) turns its sum v into max(2v, 1) and adds it to the level below.',
  },
  {
    id: 'stk-q-remove-invalid', topic: T, page: 'brackets', kind: 'text', difficulty: 'medium',
    title: 'Delete the unmatched brackets',
    prompt: 'Delete every bracket that ends up unmatched in a)b(c)d( and type what is left.',
    accept: ['ab(c)d'],
    explain: 'The ) after a finds nothing open: delete it. (c) matches. The last ( is still open at the end: delete it. Letters always stay, so the answer is ab(c)d. Deleting while scanning would shift the indices; mark first, then build the result.',
  },

  // ── expressions
  {
    id: 'stk-q-ask-postfix', topic: T, page: 'expressions', kind: 'numeric', difficulty: 'easy',
    title: 'The next value',
    prompt: 'The stack is [5, 12]. The next token is +. What value is pushed?',
    answer: 17,
    explain: '+ pops 12 (the right operand) and then 5 (the left one), and pushes 5 + 12 = 17. For + the order does not matter, but for − and / it does: the top is always the right operand.',
  },
  {
    id: 'stk-q-ask-caret', topic: T, page: 'expressions', kind: 'mcq', difficulty: 'medium',
    title: '^ meets ^',
    prompt: 'A ^ is waiting on the stack and another ^ arrives. What happens?',
    options: ['The new ^ is pushed on top; the waiting one stays', 'The waiting ^ goes to the output first', 'Both go to the output', 'The new ^ goes straight to the output'],
    answer: 0,
    explain: '^ groups right to left: a^b^c means a^(b^c), so the right ^ must run first and be written first. The waiting one keeps waiting. For + − * /, which group left to right, equal strength does pop the waiting one.',
  },
  {
    id: 'stk-q-postfix-of', topic: T, page: 'expressions', kind: 'text', difficulty: 'medium',
    title: 'Write it in postfix',
    prompt: 'Convert (a+b)*(c-d) to postfix. Type it with no spaces.',
    accept: ['ab+cd-*'],
    explain: 'Each bracketed part becomes its own postfix piece, ab+ and cd-, and the * comes after both: ab+cd-*. Writing ab+*cd- puts * before its right operand exists, which postfix never does.',
  },
  {
    id: 'stk-q-eval-postfix', topic: T, page: 'expressions', kind: 'numeric', difficulty: 'easy',
    title: 'Evaluate it',
    prompt: 'Evaluate the postfix expression 8 2 5 * + 1 3 2 * + 4 - /.',
    answer: 6,
    explain: '2 5 * = 10, 8 + 10 = 18. Then 3 2 * = 6, 1 + 6 = 7, 7 − 4 = 3. Finally 18 / 3 = 6. At every operator, pop the right operand first.',
  },
  {
    id: 'stk-q-shunting-order', topic: T, page: 'expressions', kind: 'order', difficulty: 'medium',
    title: 'The operator rule',
    prompt: 'Put the steps for an incoming operator c in shunting-yard in order.',
    items: [
      'Look at the top of the operator stack',
      'While it is an operator that must run before c, move it to the output',
      'Stop at a (, at a weaker operator, or at an empty stack',
      'Push c',
    ],
    explain: 'An incoming operator first lets every stronger (or equal, left-grouping) operator out, because their right operands are complete. A ( is a floor that only a ) removes. Then c waits for its own right operand. Pushing first and popping after would make c pop itself.',
  },
  {
    id: 'stk-q-calc-trunc', topic: T, page: 'expressions', kind: 'numeric', difficulty: 'medium',
    title: 'Toward zero',
    prompt: 'With integer division that rounds toward zero, what is 2*(5-8)/4?',
    answer: -1,
    explain: '5 − 8 = −3, times 2 is −6, and −6 / 4 = −1.5, which rounds toward zero to −1. Python’s // floors to −2, a classic bug: use int(a / b) for small values or fix the sign by hand.',
  },

  // ── monotonic-stack
  {
    id: 'stk-q-ask-nge', topic: T, page: 'monotonic-stack', kind: 'numeric', difficulty: 'easy',
    title: 'How many answers?',
    prompt: 'The waiting values are 25, 7, 3 (3 on top). The next value is 8. How many waiting values does 8 answer?',
    answer: 2,
    explain: '8 beats 3 (answer it, pop), then beats 7 (answer it, pop), then meets 25, which is bigger, and stops. So 2. It never looks below 25: everything under 25 is even bigger, because the waiting values fall from bottom to top.',
  },
  {
    id: 'stk-q-nge-trace', topic: T, page: 'monotonic-stack', kind: 'array', difficulty: 'medium',
    title: 'Next greater, by hand',
    prompt: 'Write the next greater element of each value in 2 7 3 5 4 6 8 (use −1 for none).',
    answer: [7, 8, 5, 6, 6, 8, -1],
    explain: '2 → 7. 7 waits until 8. 3 → 5. 5 waits until 6. 4 → 6. 6 → 8. 8 has nothing after it: −1. Note 7’s answer is 8, not 6: 6 is smaller than 7.',
  },
  {
    id: 'stk-q-nge-cost', topic: T, page: 'monotonic-stack', kind: 'mcq', difficulty: 'medium',
    title: 'Why O(n)?',
    prompt: 'There is a while loop inside the for loop. Why is next greater element still O(n)?',
    options: ['Each index is pushed once and popped at most once, so all the pops together are at most n', 'The while loop runs at most once per step', 'The stack never holds more than log n values', 'It is O(n log n), not O(n)'],
    answer: 0,
    explain: 'One step may pop many values, but a value can only be popped once in the whole run. So the total work of every while loop together is at most n pops, plus n pushes. Per-step thinking ("up to n pops each time") wrongly gives O(n²).',
  },
  {
    id: 'stk-q-mono-direction', topic: T, page: 'monotonic-stack', kind: 'match', difficulty: 'medium',
    title: 'Which stack for which question?',
    prompt: 'Match each question with how to run the monotonic stack.',
    left: ['Next greater to the right', 'Previous smaller to the left', 'Next smaller to the right', 'Previous greater to the left'],
    right: [
      'left to right, pop while top < new; the new value answers the popped ones',
      'left to right, pop while top ≥ new; then the top is the answer',
      'left to right, pop while top > new; the new value answers the popped ones',
      'left to right, pop while top ≤ new; then the top is the answer',
    ],
    explain: 'Two shapes cover all four. "Next" questions answer the values that get popped (the new value is their answer). "Previous" questions read the answer from the top after popping. Flip < and > to switch greater and smaller, and choose strict or not by whether equal values count.',
  },
  {
    id: 'stk-q-visible', topic: T, page: 'monotonic-stack', kind: 'numeric', difficulty: 'hard',
    title: 'How many can they see?',
    prompt: 'Heights 10 6 8 5 11 9, everyone looks right. How many people can the person of height 10 see?',
    answer: 3,
    explain: '10 sees 6 (nobody between). 10 sees 8 (only 6 between, shorter than both). 10 does not see 5 (8 stands between and is taller than 5). 10 sees 11 (6, 8, 5 between, all shorter than both), and 11 blocks everyone after it. So 3.',
  },
  {
    id: 'stk-q-circular', topic: T, page: 'monotonic-stack', kind: 'mcq', difficulty: 'medium',
    title: 'Next greater in a circle',
    prompt: 'How do you find the next greater element when the array is circular?',
    options: ['Walk the indices twice (k from 0 to 2n − 1, i = k mod n), pushing only in the first lap', 'Sort the array first', 'Run the normal algorithm, then answer the leftovers with the maximum', 'Walk right to left once'],
    answer: 0,
    explain: 'The second lap lets the elements near the end see the ones at the start. Pushing only in the first lap keeps each element on the stack once. Answering leftovers with the maximum is wrong: the answer is the first greater value going around, not the largest.',
  },
]
