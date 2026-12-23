import { codeQ } from '../../assemble'

const T = 'math'

export const codeQuestions5 = [
  codeQ(T, 'math-c-pigeon-guarantee', 'pigeonhole', 'How many to be sure?', 'easy', 'Spread k − 1 items in every box; one more forces k somewhere: n(k − 1) + 1.'),
  codeQ(T, 'math-c-pigeon-subarray', 'pigeonhole', 'A run divisible by n', 'medium', 'n + 1 prefix sums, n remainders: remember where each remainder first appeared.'),
]
