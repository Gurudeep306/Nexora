import type { Question } from '../../../questions/types'

const T = 'recursion'
const P = 'chapter-test'

/* Recursion — the chapter test: new questions over every lesson. */
export const questions3: Question[] = [
  {
    id: 'rec-q-t-frames', topic: T, page: P, kind: 'numeric', difficulty: 'easy',
    title: 'Frames for fact(6)',
    prompt: '`fact(n)` returns 1 when n ≤ 1, else n · fact(n − 1). How many frames are on the stack at the deepest point of fact(6)?',
    answer: 6,
    explain: 'fact(6), fact(5), …, fact(1): six frames, all waiting until fact(1) returns.',
  },
  {
    id: 'rec-q-t-lifo', topic: T, page: P, kind: 'mcq', difficulty: 'easy',
    title: 'Last in, first out',
    prompt: 'Which call finishes first?',
    options: ['The first call made', 'The last call made', 'The one with the largest argument', 'They finish together'],
    answer: 1,
    explain: 'The newest frame is on top of the stack, so it returns first; the first call is the last to finish.',
  },
  {
    id: 'rec-q-t-print', topic: T, page: P, kind: 'text', difficulty: 'medium',
    title: 'Print around the call',
    prompt: '`p(n)`: if n = 0 return; print n; call `p(n − 1)`; print n. What does `p(2)` print? Write the numbers separated by spaces.',
    accept: ['2 1 1 2'],
    explain: '2 on the way down, then p(1) prints 1, p(0) returns, p(1) prints 1 again, and p(2) prints 2: 2 1 1 2.',
  },
  {
    id: 'rec-q-t-base', topic: T, page: P, kind: 'mcq', difficulty: 'easy',
    title: 'The missing piece',
    prompt: '`len(s) = 1 + len(s without its first letter)`. What base case makes it correct?',
    options: ['len of one letter is 0', 'len of the empty string is 0', 'len of the empty string is 1', 'No base case is needed'],
    answer: 1,
    explain: 'Each call removes one letter, so the chain always reaches the empty string, whose length is 0.',
  },
  {
    id: 'rec-q-t-sum-digits', topic: T, page: P, kind: 'numeric', difficulty: 'easy',
    title: 'Digit sum',
    prompt: '`ds(n) = n == 0 ? 0 : n % 10 + ds(n / 10)`. What is ds(9045)?',
    answer: 18,
    explain: '5 + 4 + 0 + 9 = 18, added as the calls return.',
  },
  {
    id: 'rec-q-t-hanoi', topic: T, page: P, kind: 'numeric', difficulty: 'easy',
    title: 'Hanoi with 6 disks',
    prompt: 'How many moves does the shortest solution need for 6 disks?',
    answer: 63,
    explain: '2⁶ − 1 = 63.',
  },
  {
    id: 'rec-q-t-tree', topic: T, page: P, kind: 'numeric', difficulty: 'medium',
    title: 'Calls of fib(6)',
    prompt: 'How many calls does the plain recursive fib(6) make in total?',
    answer: 25,
    explain: 'calls(n) = 1 + calls(n − 1) + calls(n − 2): 1, 1, 3, 5, 9, 15, 25.',
  },
  {
    id: 'rec-q-t-subsets', topic: T, page: P, kind: 'numeric', difficulty: 'easy',
    title: 'Subsets of 6',
    prompt: 'How many subsets, the empty one included, does a set of 6 items have?',
    answer: 64,
    explain: 'Take or skip each item: 2⁶ = 64.',
  },
  {
    id: 'rec-q-t-parens', topic: T, page: P, kind: 'numeric', difficulty: 'medium',
    title: 'Balanced brackets',
    prompt: 'How many balanced strings of 3 pairs of round brackets are there?',
    answer: 5,
    explain: '((())), (()()), (())(), ()(()), ()()(): the Catalan number C₃ = 5.',
  },
  {
    id: 'rec-q-t-reverse', topic: T, page: P, kind: 'text', difficulty: 'easy',
    title: 'Reverse',
    prompt: 'What does the recursive reverse turn `repaid` into?',
    accept: ['diaper'],
    explain: 'Swap the ends inward: r↔d, e↔i, p↔a: diaper.',
  },
  {
    id: 'rec-q-t-indices', topic: T, page: P, kind: 'mcq', difficulty: 'medium',
    title: 'Indices, not slices',
    prompt: 'Why do good recursive solutions on arrays pass indices (lo, hi) instead of smaller copies?',
    options: ['Copies are not allowed in recursion', 'Copying at every level adds O(n) per call and can turn O(n) into O(n²)', 'Indices use less stack for the same depth', 'Slices are always wrong'],
    answer: 1,
    explain: 'n calls that each copy up to n elements cost O(n²). Indices cost O(1) per call.',
  },
  {
    id: 'rec-q-t-dc', topic: T, page: P, kind: 'mcq', difficulty: 'medium',
    title: 'Best run, divided',
    prompt: 'Divide and conquer for the largest subarray sum splits at the middle. Where can the best run be?',
    options: ['Only in the left half', 'In the left half, in the right half, or crossing the middle', 'Only crossing the middle', 'Only in the larger half'],
    answer: 1,
    explain: 'All three cases must be checked. The crossing case is the best suffix of the left half plus the best prefix of the right half.',
  },
  {
    id: 'rec-q-t-pow', topic: T, page: P, kind: 'numeric', difficulty: 'medium',
    title: 'Calls for x¹⁰⁰',
    prompt: 'pw(x, n) calls pw(x, n / 2) once (integer division) until n = 0. How many calls in total for n = 100, pw(x, 0) included?',
    answer: 8,
    explain: '100 → 50 → 25 → 12 → 6 → 3 → 1 → 0: eight calls. 100 has 7 binary digits, plus the base case.',
  },
  {
    id: 'rec-q-t-msort', topic: T, page: P, kind: 'mcq', difficulty: 'easy',
    title: 'Merge sort’s cost',
    prompt: 'What does merge sort cost on n elements?',
    options: ['O(n) time', 'O(n log n) time, O(n) extra memory', 'O(n²) time', 'O(log n) time'],
    answer: 1,
    explain: 'log₂ n levels, each merging n elements; the merge needs a buffer of n.',
  },
  {
    id: 'rec-q-t-tail', topic: T, page: P, kind: 'mcq', difficulty: 'medium',
    title: 'Spot the tail call',
    prompt: 'Which version of the sum 1 + … + n is tail-recursive?',
    options: ['`s(n) = n == 0 ? 0 : n + s(n − 1)`', '`s(n, acc) = n == 0 ? acc : s(n − 1, acc + n)`', '`s(n) = s(n − 1) + n`', '`s(n) = n * (n + 1) / 2`'],
    answer: 1,
    explain: 'Only the accumulator version returns the call’s result unchanged. The first and third still add n after the call returns; the last is not recursive.',
  },
  {
    id: 'rec-q-t-memo', topic: T, page: P, kind: 'numeric', difficulty: 'medium',
    title: 'Memoised stairs',
    prompt: 'ways(n) = ways(n − 1) + ways(n − 2), ways(0) = ways(1) = 1, counts climbs with steps of 1 or 2. What is ways(5)?',
    answer: 8,
    explain: '1, 1, 2, 3, 5, 8: ways(5) = 8. With a memo each value is computed once.',
  },
  {
    id: 'rec-q-t-memo-states', topic: T, page: P, kind: 'numeric', difficulty: 'medium',
    title: 'Distinct subproblems',
    prompt: 'A memoised f(i, j) has 0 ≤ i < 50 and 0 ≤ j < 40, and each call does O(1) work besides its calls. At most how many values does it compute?',
    answer: 2000,
    explain: 'One per (i, j) pair: 50 × 40 = 2000. Memoised running time is (number of states) × (work per state).',
  },
  {
    id: 'rec-q-t-overflow', topic: T, page: P, kind: 'mcq', difficulty: 'easy',
    title: 'Too deep',
    prompt: 'A recursive parser works on small inputs but crashes on a list nested 200 000 levels deep. What is the fix?',
    options: ['Add a memo', 'Keep the depth in a counter or use your own stack instead of the call stack', 'Sort the input first', 'Use a faster computer'],
    answer: 1,
    explain: 'The crash is a stack overflow. The recursion only remembered the depth, so a counter (or an explicit stack in general) replaces it.',
  },
  {
    id: 'rec-q-t-fill', topic: T, page: P, kind: 'fill', difficulty: 'medium',
    title: 'Complete binary search',
    prompt: 'Complete the recursive binary search on a sorted array.',
    code: `
def find(lo, hi):
    if lo > hi:
        return -1
    mid = (lo + hi) // 2
    if a[mid] == x:
        return mid
    if x < a[mid]:
        return find(lo, [[0]])
    return find([[1]], hi)`,
    lang: 'python',
    blanks: [['mid - 1', 'mid-1'], ['mid + 1', 'mid+1']],
    explain: 'The middle has been checked, so exclude it: the left half ends at mid − 1, the right half starts at mid + 1. Using mid can loop forever on a range of size one.',
  },
  {
    id: 'rec-q-t-match', topic: T, page: P, kind: 'match', difficulty: 'medium',
    title: 'Time of each recursion',
    prompt: 'Match each recursion with its running time.',
    left: ['Binary search', 'Merge sort', 'All subsets of n items', 'All orderings of n items', 'Memoised fib(n)'],
    right: ['O(log n)', 'O(n log n)', 'O(2ⁿ)', 'O(n!)', 'O(n)'],
    explain: 'Halving once per call, halving with a linear merge, two branches per item, n then n − 1 … choices, and each value computed once.',
  },
]
