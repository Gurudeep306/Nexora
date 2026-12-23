import type { Question } from '../../../questions/types'

const T = 'complexity'

/** The pause-and-predict questions the format-2 lessons' animations stop on (docs/dsa/LESSON-FORMAT.md §2). */
export const questions6: Question[] = [
  {
    id: 'cx-q-ask-tests', topic: T, page: 'why-measure', kind: 'numeric', difficulty: 'easy',
    title: 'Predict: how many tests?',
    prompt: 'The loop is about to test `i < n` for the first time. The array has 6 numbers. How many times will the test run before the loop ends?',
    answer: 7,
    hint: 'The loop needs one test that fails in order to stop.',
    explain: 'It is true for i = 0, 1, …, 5 (6 times) and false once, for i = 6: n + 1 = 7 tests. Answering 6 forgets the last, failing test, which is still a step.',
  },
  {
    id: 'cx-q-ask-race-sq', topic: T, page: 'growth-classes', kind: 'numeric', difficulty: 'easy',
    title: 'Predict: n² after doubling',
    prompt: 'n doubles from 16 to 32. At n = 16, O(n²) needs 256 steps. How many steps will it need at n = 32?',
    answer: 1024,
    hint: '(2n)² = 4n².',
    explain: '32 × 32 = 1024, four times 256. Doubling n multiplies n² by 4. Answering 512 treats n² as if it grew like n.',
  },
  {
    id: 'cx-q-ask-n0', topic: T, page: 'big-o', kind: 'numeric', difficulty: 'easy',
    title: 'Predict: where the bound starts',
    prompt: '3n + 5 ≤ 4n has failed for n = 1, 2, 3 and 4. From which n on does it hold for good?',
    answer: 5,
    hint: 'Subtract 3n from both sides.',
    explain: '3n + 5 ≤ 4n is the same as 5 ≤ n, so it holds for every n ≥ 5: n₀ = 5. At n = 5 both sides are 20, and equality is allowed. After that the right side gains 1 more each step.',
  },
  {
    id: 'cx-q-ask-halvings', topic: T, page: 'loops', kind: 'numeric', difficulty: 'medium',
    title: 'Predict: count the halvings',
    prompt: 'n starts at 1000 and the loop runs `n = n / 2` (rounding down) while n > 1. How many times will it halve n?',
    answer: 9,
    hint: '2⁹ = 512 and 2¹⁰ = 1024.',
    explain: '1000 → 500 → 250 → 125 → 62 → 31 → 15 → 7 → 3 → 1: 9 halvings, which is ⌊log₂ 1000⌋. Answering 10 rounds log₂ 1000 ≈ 9.97 up; the loop stops as soon as n reaches 1.',
  },
  {
    id: 'cx-q-ask-budget-5000', topic: T, page: 'estimating-runtime', kind: 'mcq', difficulty: 'medium',
    title: 'Predict: what fits for n = 5000?',
    prompt: 'n = 5000 and the budget is about 10⁸ steps. Which is the **slowest** running time that still fits?',
    options: ['O(n³)', 'O(n²)', 'O(n log n)', 'O(n)'],
    answer: 1,
    explain: 'n² = 2.5·10⁷ fits under 10⁸, while n³ = 1.25·10¹¹ is more than a thousand times over. O(n log n) and O(n) fit too, but they are not the slowest that fits, and an O(n²) idea is usually simpler to find.',
  },
  {
    id: 'cx-q-ask-worst', topic: T, page: 'cases', kind: 'numeric', difficulty: 'easy',
    title: 'Predict: the worst case',
    prompt: 'The next target is not in the array of 10 numbers. How many comparisons will linear search make?',
    answer: 10,
    explain: 'To be sure a value is missing, the search must look at every one of the 10 numbers. That is the worst case: n comparisons. It cannot stop early, because the target could be the last value.',
  },
  {
    id: 'cx-q-ask-frames', topic: T, page: 'space', kind: 'numeric', difficulty: 'medium',
    title: 'Predict: how tall does the stack get?',
    prompt: 'sum(i) calls sum(i + 1) until i = n, which returns 0. The array has 8 numbers. How many frames are on the stack at the deepest point?',
    answer: 9,
    hint: 'Count the calls sum(0), sum(1), …, sum(8).',
    explain: 'Calls for i = 0, 1, …, 8 are all waiting at once when sum(8) hits the base case: 9 frames, that is n + 1. Answering 8 forgets the base-case call, which also has a frame.',
  },
  {
    id: 'cx-q-ask-copies', topic: T, page: 'amortized', kind: 'numeric', difficulty: 'easy',
    title: 'Predict: the expensive push',
    prompt: 'Push number 9 finds the array full at size 8 and capacity 8. How many values must be copied into the new, bigger block?',
    answer: 8,
    explain: 'All 8 values already stored move to a block of 16 slots. Then the new value is written. That push costs 9, but the next 7 pushes cost 1 each, which is why the average stays small.',
  },
  {
    id: 'cx-q-ask-merge-work', topic: T, page: 'recurrences', kind: 'numeric', difficulty: 'medium',
    title: 'Predict: total merging work',
    prompt: 'The 8 numbers are now split into 8 pieces of size 1. Merging back up takes 3 levels, and each level’s merges together touch every number once. How much merging work is done in total?',
    answer: 24,
    hint: 'Levels × work per level.',
    explain: '3 levels × 8 numbers = 24, which is n log₂ n for n = 8. Answering 8 counts only the final merge; every level touches all n numbers, not just the top one.',
  },
]
