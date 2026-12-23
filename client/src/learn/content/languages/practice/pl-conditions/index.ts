import type { PracticeSet } from '../shape'

const set: PracticeSet = {
  topic: 'pl-conditions',
  problems: [
    {
      id: 'pool',
      kind: 'like',
      title: 'Is the pool open?',
      task: 'The pool is open from 6 to 10 and from 16 to 20. At 10 and at 20 it closes. Read the hour. Print `yes` when it is open, otherwise `no`.',
      tests: [
        { input: '6\n', output: 'yes\n' },
        { input: '10\n', output: 'no\n' },
        { input: '18\n', output: 'yes\n' },
        { input: '20\n', output: 'no\n' },
        { input: '12\n', output: 'no\n' },
        { input: '23\n', output: 'no\n' },
        { input: '16\n', output: 'yes\n' },
        { input: '3\n', output: 'no\n' },
      ],
      hints: [
        'Start with the morning alone: which two questions must both have the answer yes?',
        'The evening is built the same way. One of the two parts is enough.',
        'Test the edges by hand: 6 is open, 10 is not.',
      ],
      slips: [
        { id: 'closing', out: ['yes\n', 'yes\n', 'yes\n', 'yes\n', 'no\n', 'no\n', 'yes\n', 'no\n'], say: "At 10 and at 20 the pool closes. Those two hours don't belong to it any more." },
        { id: 'both', out: ['no\n', 'no\n', 'no\n', 'no\n', 'no\n', 'no\n', 'no\n', 'no\n'], say: 'No hour is in the morning and in the evening. One of them is enough.' },
        { id: 'opening', out: ['no\n', 'no\n', 'yes\n', 'no\n', 'no\n', 'no\n', 'no\n', 'no\n'], say: 'At 6 and at 16 the pool opens. Those two hours belong to it already.' },
        { id: 'early', out: ['yes\n', 'no\n', 'yes\n', 'no\n', 'no\n', 'no\n', 'yes\n', 'yes\n'], say: 'At 3 at night the pool is closed. The morning needs its start as well as its end.' },
      ],
    },
    {
      id: 'ride',
      kind: 'like',
      title: 'The big wheel',
      task: "Read a child's height in cm, the age, and 1 or 0 for a parent coming along. The child may ride with 120 cm or more, **or** with a parent, but never under 4 years. Print `yes` or `no`.",
      tests: [
        { input: '130 8 0\n', output: 'yes\n' },
        { input: '100 6 1\n', output: 'yes\n' },
        { input: '100 6 0\n', output: 'no\n' },
        { input: '125 3 0\n', output: 'no\n' },
        { input: '90 3 1\n', output: 'no\n' },
        { input: '120 4 0\n', output: 'yes\n' },
      ],
      hints: [
        'There are two rules here. One has an "or" in it, the other is always there.',
        'Tall enough or with a parent: put that part in brackets.',
        'And the age counts for both of them.',
      ],
      slips: [
        { id: 'loose', out: ['yes\n', 'yes\n', 'no\n', 'yes\n', 'no\n', 'yes\n'], say: 'A tall child of 3 may ride here. "And" goes before "or", so the age belongs to only one part.' },
        { id: 'edge', out: ['yes\n', 'yes\n', 'no\n', 'no\n', 'no\n', 'no\n'], say: '"120 or more" and "never under 4": children right on the edge may ride.' },
        { id: 'only-tall', out: ['yes\n', 'yes\n', 'no\n', 'no\n', 'yes\n', 'yes\n'], say: 'A child of 3 may ride here, because a parent comes along. "And" goes before "or", so the age counts only for tall children.' },
      ],
    },
    {
      id: 'sweets',
      kind: 'mix',
      stop: 'pl-numbers',
      title: 'Fair shares',
      task: 'Read a number of sweets and a number of children. Print `yes` when every child gets the same and **none is left over**, otherwise `no`. With 0 children, print `no`.',
      tests: [
        { input: '12 4\n', output: 'yes\n' },
        { input: '13 4\n', output: 'no\n' },
        { input: '5 0\n', output: 'no\n' },
        { input: '0 3\n', output: 'yes\n' },
        { input: '3 6\n', output: 'no\n' },
      ],
      hints: [
        'What is left over after sharing? The lesson on numbers has an operator for it.',
        'Dividing by 0 stops many programs. Which question must come first?',
        'Put the guard on the left of the "and". Then the division is skipped when there are no children.',
      ],
      slips: [
        { id: 'enough', out: ['yes\n', 'yes\n', 'no\n', 'no\n', 'no\n'], say: 'Enough for one each is not the question. With 13 for 4 children, one sweet is left.' },
        { id: 'turned', out: ['no\n', 'yes\n', 'no\n', 'no\n', 'yes\n'], say: 'The other way round: yes should mean that nothing is left over.' },
        { id: 'late', langs: ['python', 'java', 'go', 'rust'], out: ['yes\n', 'no\n', { stops: { python: 'ZeroDivisionError', java: 'ArithmeticException', go: 'divide by zero', rust: 'divisor of zero' } }, 'yes\n', 'no\n'], say: 'With 0 children the program stops: it still divides by 0. Which side of your condition runs first?' },
      ],
    },
    {
      id: 'meetings',
      kind: 'hard',
      title: 'Two at once',
      task: "Two meetings are given by start and end, in full hours. Print `yes` when they **overlap**, otherwise `no`. If one starts just when the other ends, they don't.",
      tests: [
        { input: '9 11 10 12\n', output: 'yes\n' },
        { input: '9 10 10 12\n', output: 'no\n' },
        { input: '14 16 9 12\n', output: 'no\n' },
        { input: '9 17 12 13\n', output: 'yes\n' },
        { input: '12 13 9 17\n', output: 'yes\n' },
        { input: '10 12 9 10\n', output: 'no\n' },
        { input: '9 11 9 12\n', output: 'yes\n' },
      ],
      hints: [
        'Draw both as bars on a line. When do they **not** overlap? There are only two ways.',
        'One is over before the other starts, or the other way round. Turn that inside out.',
        'They overlap when each one starts before the other one ends.',
      ],
      slips: [
        { id: 'touching', out: ['yes\n', 'yes\n', 'no\n', 'yes\n', 'yes\n', 'yes\n', 'yes\n'], say: 'One ends at 10, the other starts at 10. That is just in time, not an overlap.' },
        { id: 'one-way', out: ['yes\n', 'no\n', 'no\n', 'yes\n', 'no\n', 'no\n', 'yes\n'], say: 'You only asked whether the second starts during the first. The first can also start during the second.' },
        { id: 'together', out: ['yes\n', 'no\n', 'no\n', 'yes\n', 'yes\n', 'no\n', 'no\n'], say: 'When both start at 9, neither starts during the other. They still overlap.' },
      ],
    },
  ],
}
export default set
