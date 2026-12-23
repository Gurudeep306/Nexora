import type { Question } from '../../../questions/types'

const T = 'recursion'

/* Recursion — pause-and-predict questions and the checks of lessons 1–4. */
export const questions1: Question[] = [
  /* ── 1. The call stack ── */
  {
    id: 'rec-q-ask-fact-depth', topic: T, page: 'call-stack', kind: 'numeric', difficulty: 'easy',
    title: 'Predict: the deepest stack',
    prompt: 'fact(4) is running and has called fact(3). At its deepest point, how many frames will the stack hold?',
    answer: 4,
    hint: 'One frame per call that has started and not yet returned.',
    explain: 'fact(4), fact(3), fact(2) and fact(1) are all on the stack when the base case runs: 4 frames. Each waits for the one above it to return.',
  },
  {
    id: 'rec-q-ask-up-down', topic: T, page: 'call-stack', kind: 'array', difficulty: 'medium',
    title: 'Predict: the whole output',
    prompt: 'go(3) prints n before its call and n again after it. What is the whole output?',
    answer: [3, 2, 1, 1, 2, 3],
    explain: 'The first prints happen on the way down (3, 2, 1). go(0) returns at once, and then each frame resumes newest first and prints again (1, 2, 3).',
  },
  {
    id: 'rec-q-cs-order', topic: T, page: 'call-stack', kind: 'order', difficulty: 'easy',
    title: 'The life of fact(3)',
    prompt: 'Put the events of computing fact(3) in order.',
    items: ['fact(3) starts', 'fact(2) starts', 'fact(1) returns 1', 'fact(2) returns 2', 'fact(3) returns 6'],
    explain: 'Calls start top-down and return bottom-up: the last call to start is the first to finish. That is exactly how a stack behaves.',
  },
  {
    id: 'rec-q-cs-depth', topic: T, page: 'call-stack', kind: 'numeric', difficulty: 'easy',
    title: 'How deep?',
    prompt: '`f(n)` calls `f(n − 1)` until `f(0)`, which returns at once. How many frames are on the stack when `f(0)` runs, if we started with `f(10)`?',
    answer: 11,
    explain: 'f(10), f(9), …, f(1), f(0): eleven frames. Answering 10 forgets the base-case call itself.',
  },
  {
    id: 'rec-q-cs-overflow', topic: T, page: 'call-stack', kind: 'mcq', difficulty: 'easy',
    title: 'No base case',
    prompt: 'A function calls itself with a smaller argument but never stops. What happens when it runs?',
    options: ['It loops forever without any error', 'The stack runs out of room and the program crashes (stack overflow)', 'It returns 0', 'The compiler refuses to build it'],
    answer: 1,
    explain: 'Every call adds a frame and none is ever removed. The stack has a fixed size (often about 1–8 MB, or 1000 calls in Python), so the program dies with a stack overflow or RecursionError.',
  },
  {
    id: 'rec-q-cs-frame', topic: T, page: 'call-stack', kind: 'multi', difficulty: 'medium',
    title: 'Inside a frame',
    prompt: 'What does a call’s stack frame hold? Choose all.',
    options: ['Its parameters', 'Its local variables', 'Where to continue in the caller when it returns', 'A copy of the whole program'],
    answers: [0, 1, 2],
    explain: 'A frame holds the call’s own parameters and locals, plus the return address. That is why each call of the same function has its own n.',
  },
  {
    id: 'rec-q-cs-print', topic: T, page: 'call-stack', kind: 'text', difficulty: 'medium',
    title: 'Printing after the call',
    prompt: '`go(n)`: if n = 0 return; call `go(n − 1)`; then print n. What does `go(3)` print? Write the numbers separated by spaces.',
    accept: ['1 2 3'],
    explain: 'Nothing prints on the way down. go(1) is the first to resume after its call, so it prints first: 1 2 3.',
  },

  /* ── 2. Base case and trust ── */
  {
    id: 'rec-q-ask-sum-trust', topic: T, page: 'base-case', kind: 'numeric', difficulty: 'easy',
    title: 'Predict: one returned value',
    prompt: 'The array is `3 1 4 1 5`. What will sum(2) return?',
    answer: 10,
    hint: 'sum(2) is the sum from index 2 to the end.',
    explain: 'sum(2) = a[2] + a[3] + a[4] = 4 + 1 + 5 = 10. You do not have to trace it call by call: trust that sum(i) means “the sum from i on”.',
  },
  {
    id: 'rec-q-ask-hanoi', topic: T, page: 'base-case', kind: 'numeric', difficulty: 'medium',
    title: 'Predict: moves for 3 disks',
    prompt: 'How many moves will the recursive solution make for 3 disks?',
    answer: 7,
    hint: 'M(n) = 2·M(n − 1) + 1 and M(1) = 1.',
    explain: 'M(1) = 1, M(2) = 3, M(3) = 7 = 2³ − 1: three moves to clear two disks to B, one for the largest, three to bring them back.',
  },
  {
    id: 'rec-q-bc-progress', topic: T, page: 'base-case', kind: 'mcq', difficulty: 'medium',
    title: 'Does it stop?',
    prompt: '`f(n)`: if n = 0 return 0; return f(n − 2) + 1. What does `f(5)` do?',
    options: ['Returns 3', 'Returns 2', 'Recurses forever: 5, 3, 1, −1, … never hits 0', 'Returns 0'],
    answer: 2,
    explain: 'Odd n skips over 0. A base case only works if every chain of calls is sure to reach it; here use `n ≤ 0`, or make the step reach 0.',
  },
  {
    id: 'rec-q-bc-hanoi-10', topic: T, page: 'base-case', kind: 'numeric', difficulty: 'easy',
    title: 'Ten disks',
    prompt: 'How many moves does the shortest Tower of Hanoi solution need for 10 disks?',
    answer: 1023,
    explain: '2¹⁰ − 1 = 1023. Each extra disk doubles the moves and adds one.',
  },
  {
    id: 'rec-q-bc-digits', topic: T, page: 'base-case', kind: 'numeric', difficulty: 'easy',
    title: 'What does it count?',
    prompt: '`c(n) = n < 10 ? 1 : 1 + c(n / 10)` (integer division). What is `c(12345)`?',
    answer: 5,
    explain: 'Each call drops one digit, and the base case counts the last one. c counts the digits: 12345 has 5.',
  },
  {
    id: 'rec-q-bc-fill-power', topic: T, page: 'base-case', kind: 'fill', difficulty: 'easy',
    title: 'Complete the power function',
    prompt: 'Complete xⁿ by recursion (n ≥ 0).',
    code: `
def power(x, n):
    if n == [[0]]:
        return [[1]]
    return x * power(x, n - 1)`,
    lang: 'python',
    blanks: [['0'], ['1']],
    explain: 'x⁰ = 1 is the base case; every other call does one multiplication and trusts power(x, n − 1).',
  },
  {
    id: 'rec-q-bc-trust', topic: T, page: 'base-case', kind: 'mcq', difficulty: 'easy',
    title: 'The leap of faith',
    prompt: 'While writing `sum(i) = a[i] + sum(i + 1)`, what should you assume about `sum(i + 1)`?',
    options: ['Nothing: trace every call by hand first', 'That it already returns the right answer for the smaller part', 'That it returns 0', 'That it runs in O(1)'],
    answer: 1,
    explain: 'Assume the smaller call is right, make sure your step uses it correctly, and make sure the base case is right. Induction then proves the whole function.',
  },

  /* ── 3. The recursion tree ── */
  {
    id: 'rec-q-ask-fib-calls', topic: T, page: 'recursion-tree', kind: 'numeric', difficulty: 'medium',
    title: 'Predict: calls for fib(5)',
    prompt: 'How many calls will the plain recursion make in total for fib(5), the first call included?',
    answer: 15,
    hint: 'calls(n) = 1 + calls(n − 1) + calls(n − 2), with calls(0) = calls(1) = 1.',
    explain: 'calls: 1, 1, 3, 5, 9, 15 for n = 0…5. That is 2·fib(6) − 1 = 15. The count grows like 1.618ⁿ.',
  },
  {
    id: 'rec-q-ask-subsets', topic: T, page: 'recursion-tree', kind: 'numeric', difficulty: 'easy',
    title: 'Predict: leaves of the decision tree',
    prompt: 'The tree decides take or skip for each of a, b and c. How many leaves will it have?',
    answer: 8,
    explain: 'Each letter doubles the number of branches: 2 × 2 × 2 = 8, one leaf per subset, the empty one included.',
  },
  {
    id: 'rec-q-tree-double', topic: T, page: 'recursion-tree', kind: 'numeric', difficulty: 'medium',
    title: 'Two calls each',
    prompt: '`f(0) = 1`, and `f(n) = f(n − 1) + f(n − 1)` for n ≥ 1. How many calls does `f(3)` make in total?',
    answer: 15,
    explain: 'Levels of the tree hold 1, 2, 4, 8 calls: 15 = 2⁴ − 1. Storing `f(n − 1)` once and doubling it would make only 4 calls.',
  },
  {
    id: 'rec-q-tree-perm', topic: T, page: 'recursion-tree', kind: 'numeric', difficulty: 'easy',
    title: 'Orderings of five',
    prompt: 'How many leaves does the choice tree have for the orderings of 5 different letters?',
    answer: 120,
    explain: '5 choices for the first place, 4 for the next, …: 5! = 120.',
  },
  {
    id: 'rec-q-tree-space', topic: T, page: 'recursion-tree', kind: 'mcq', difficulty: 'medium',
    title: 'Stack for plain fib',
    prompt: 'The plain recursive fib(n) makes exponentially many calls. How much stack does it need at any moment?',
    options: ['O(1)', 'O(log n)', 'O(n)', 'O(2ⁿ)'],
    answer: 2,
    explain: 'Only one root-to-leaf path is on the stack at a time, and the longest path is n calls deep. Time follows the size of the tree; space follows its height.',
  },
  {
    id: 'rec-q-tree-repeat', topic: T, page: 'recursion-tree', kind: 'numeric', difficulty: 'hard',
    title: 'Repeated work',
    prompt: 'In the recursion tree of the plain fib(5), how many times is fib(2) computed?',
    answer: 3,
    hint: 'fib(5) → fib(4) and fib(3); count fib(2) in each.',
    explain: 'fib(3) contains fib(2) once; fib(4) = fib(3) + fib(2) contains it twice; fib(5) = fib(4) + fib(3): 2 + 1 = 3. This repetition is what memoisation removes.',
  },

  /* ── 4. Recursion on arrays and strings ── */
  {
    id: 'rec-q-ask-reverse', topic: T, page: 'arrays-strings', kind: 'numeric', difficulty: 'easy',
    title: 'Predict: number of swaps',
    prompt: 'How many swaps will reversing `stressed` take?',
    answer: 4,
    explain: '8 letters, two ends per swap: ⌊8/2⌋ = 4 swaps. The result is desserts.',
  },
  {
    id: 'rec-q-ask-bsearch', topic: T, page: 'arrays-strings', kind: 'numeric', difficulty: 'medium',
    title: 'Predict: calls to find 23',
    prompt: 'Searching `2 5 8 12 16 23 38 56 72 91` for 23. How many calls will it take, the first one included?',
    answer: 3,
    hint: 'The first middle is index 4.',
    explain: 'find(0, 9) looks at a[4] = 16 and goes right; find(5, 9) looks at a[7] = 56 and goes left; find(5, 6) looks at a[5] = 23: found in the third call.',
  },
  {
    id: 'rec-q-as-copy', topic: T, page: 'arrays-strings', kind: 'mcq', difficulty: 'medium',
    title: 'Slicing in every call',
    prompt: '`rev(s) = rev(s[1:]) + s[0]` reverses a string of length n. What does it cost?',
    options: ['O(n): one call per letter', 'O(n²): every call copies the rest of the string', 'O(log n)', 'O(2ⁿ)'],
    answer: 1,
    explain: 'There are n calls, but `s[1:]` copies up to n letters and the `+` builds a new string each time: n + (n − 1) + … = O(n²). Passing indices keeps it O(n).',
  },
  {
    id: 'rec-q-as-bs-max', topic: T, page: 'arrays-strings', kind: 'numeric', difficulty: 'medium',
    title: 'Binary search on 1000',
    prompt: 'A sorted array has 1000 elements. At most how many middle elements does recursive binary search compare before it finds x or learns that x is absent?',
    answer: 10,
    explain: 'Each comparison halves the range: 1000 → 500 → 250 → … → 1 takes ⌊log₂ 1000⌋ + 1 = 10 comparisons.',
  },
  {
    id: 'rec-q-as-pal', topic: T, page: 'arrays-strings', kind: 'numeric', difficulty: 'easy',
    title: 'Comparisons for a palindrome',
    prompt: 'How many pairs of letters does the recursive check compare for `abcdcba`?',
    answer: 3,
    explain: 'a–a, b–b, c–c, then the middle d is a single letter: the base case. ⌊7/2⌋ = 3 comparisons.',
  },
  {
    id: 'rec-q-as-pi', topic: T, page: 'arrays-strings', kind: 'text', difficulty: 'easy',
    title: 'Replace pi',
    prompt: 'Replace every “pi” in `pippi` with “3.14”, reading left to right.',
    accept: ['3.14p3.14'],
    explain: 'pi → 3.14, then p (followed by p, not i) stays, then pi → 3.14: 3.14p3.14.',
  },
]
