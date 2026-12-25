import type { PracticeSet } from '../shape'

const set: PracticeSet = {
  topic: 'pl-bits',
  problems: [
    {
      id: 'both-free',
      kind: 'like',
      title: 'Free on the same days',
      task: 'Two friends mark their free days as bits: Monday is worth 1, Tuesday 2, Wednesday 4, and so on. Print the number for the days when **both** are free.',
      tests: [
        { input: '13 6\n', output: '4\n' },
        { input: '127 96\n', output: '96\n' },
        { input: '5 10\n', output: '0\n' },
      ],
      hints: [
        'Write 13 and 6 as rows of bits, one under the other: 1101 and 0110.',
        'You want a 1 only where both rows have a 1.',
        'Look at the four operators of the lesson again: one of them asks for both.',
      ],
      slips: [
        { id: 'either', out: ['15\n', '127\n', '15\n'], say: 'Those are the days when at least one of them is free. Which operator wants both?' },
        { id: 'plus', out: ['19\n', '223\n', '15\n'], say: 'Adding carries into the next column. You need an operator that looks at every column alone.' },
      ],
    },
    {
      id: 'press',
      kind: 'like',
      title: 'One press of the button',
      task: 'Each lamp in a room is one bit. A press on the button changes the lamp worth **4**: on becomes off, off becomes on. Print the new number.',
      tests: [
        { input: '5\n', output: '1\n' },
        { input: '1\n', output: '5\n' },
        { input: '12\n', output: '8\n' },
        { input: '0\n', output: '4\n' },
      ],
      hints: [
        'Only one lamp changes. All the others stay as they are.',
        'One operator gives 1 where two bits differ. What does it do to a bit that meets a 1?',
        'A bit that meets a 0 stays as it is, a bit that meets a 1 turns over.',
      ],
      slips: [
        { id: 'on', out: ['5\n', '5\n', '12\n', '4\n'], say: 'The lamp goes on, but never off again. You need the operator that turns a bit over.' },
        { id: 'plus', out: ['9\n', '5\n', '16\n', '4\n'], say: '4 more is right only when the lamp was off. With 5 the lamp was already on.' },
      ],
    },
    {
      id: 'boxes',
      kind: 'mix',
      stop: 'pl-numbers',
      title: 'Boxes of 2, 4 or 8',
      task: 'Read `n` oranges and a size `k`. A box of size `k` holds 1 shifted left `k` places. Print how many boxes get full, and how many oranges are left over.',
      tests: [
        { input: '77 3\n', output: '9 5\n' },
        { input: '100 2\n', output: '25 0\n' },
        { input: '6 4\n', output: '0 6\n' },
        { input: '9 0\n', output: '9 0\n' },
      ],
      hints: [
        'First find out how many oranges one box holds. For size 3 it is 8.',
        'Full boxes and the rest: you know both from the lesson on numbers.',
        'Sliding `n` to the right `k` places does the same as the whole division.',
      ],
      slips: [
        { id: 'k-itself', out: ['25 2\n', '50 0\n', '1 2\n', '9 0\n'], say: 'You divided by `k`. A box of size 3 holds 8 oranges, not 3.' },
        { id: 'double', out: ['4 13\n', '12 4\n', '0 6\n', '4 1\n'], say: 'The box holds twice too much. Shift a 1, not a 2.' },
      ],
    },
    {
      id: 'red-blue',
      kind: 'hard',
      title: 'Red and blue change places',
      task: 'One number holds a colour: red, green and blue with **8 bits** each, red at the left end. Print the colour in which red and blue have changed places.',
      tests: [
        { input: '16746496\n', output: '35071\n' },
        { input: '255\n', output: '16711680\n' },
        { input: '1193046\n', output: '5649426\n' },
      ],
      hints: [
        'Take the three parts out first, each into a variable of its own.',
        'Slide the part you want to the right end, then cut off the rest with `& 255`.',
        'Put them together again, with blue on the left: blue moves 16 places, green 8, red none.',
      ],
      slips: [
        { id: 'green-stays', out: ['255\n', '16711680\n', '5636150\n'], say: 'Red and blue are right, but green lies on top of red. It has to move 8 places.' },
        { id: 'as-before', out: ['16746496\n', '255\n', '1193046\n'], say: 'Taken apart and put together again, but in the old order. Now blue belongs on the left.' },
      ],
    },
  ],
}
export default set
