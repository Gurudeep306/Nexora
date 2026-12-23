import type { PracticeSet } from '../shape'

const set: PracticeSet = {
  topic: 'pl-variables',
  problems: [
    {
      id: 'bus',
      kind: 'like',
      title: 'On and off the bus',
      task: 'A bus carries `people`. At the stop, `off` of them get off first, then `on` get on. Change `people` each time, and print it after each change.',
      tests: [
        { input: '20 5 3\n', output: '15\n18\n' },
        { input: '8 8 2\n', output: '0\n2\n' },
        { input: '31 0 9\n', output: '31\n40\n' },
      ],
      hints: [
        'Two changes and two prints, one after the other.',
        'The second change starts from what the first one left behind.',
        'The new number has to be stored in `people` again, or it is forgotten.',
      ],
      slips: [
        { id: 'forgot', out: ['15\n23\n', '0\n10\n', '31\n40\n'], say: 'The second line forgot that people got off. Was the first result stored in `people`?' },
        { id: 'turned', out: ['23\n18\n', '10\n2\n', '40\n40\n'], say: 'They got on first here. Read the task again: who moves first?' },
      ],
    },
    {
      id: 'delivery',
      kind: 'like',
      title: 'The delivery charge',
      task: 'Every order costs 40 rupees extra for delivery. Give the 40 a name that can never change. Print the price of **one** order, then of **two** separate orders.',
      tests: [
        { input: '200\n', output: '240\n480\n' },
        { input: '15\n', output: '55\n110\n' },
        { input: '0\n', output: '40\n80\n' },
      ],
      hints: [
        'Make the constant first. Everything after it uses the name, not the 40.',
        'Store the price of one order in a variable of its own.',
        'Two separate orders are delivered twice.',
      ],
      slips: [
        { id: 'once', out: ['240\n440\n', '55\n70\n', '40\n40\n'], say: 'The second order came without delivery. Two orders are two deliveries.' },
        { id: 'late', out: ['200\n240\n', '15\n55\n', '0\n40\n'], say: 'The first line is only the goods. Delivery belongs to every order, the first one too.' },
      ],
    },
    {
      id: 'six',
      kind: 'mix',
      stop: 'pl-first-program',
      title: 'And it is a six!',
      task: 'The input is runs and wickets. Print the score with a **tab** after `Before:`. Then the batter hits a six: change `runs`, and print it again after `After:`.',
      tests: [
        { input: '86 3\n', output: 'Before:\t86/3\nAfter:\t92/3\n' },
        { input: '0 0\n', output: 'Before:\t0/0\nAfter:\t6/0\n' },
        { input: '194 9\n', output: 'Before:\t194/9\nAfter:\t200/9\n' },
      ],
      hints: [
        'The print that is there shows how to put numbers into a text. You need it twice.',
        'A tab inside the quotes is written `\\t`.',
        'The six has to be added between the two prints.',
      ],
      slips: [
        { id: 'space', out: ['Before: 86/3\nAfter: 92/3\n', 'Before: 0/0\nAfter: 6/0\n', 'Before: 194/9\nAfter: 200/9\n'], say: 'There is a space after the word. The task asks for a tab, `\\t`.' },
        { id: 'same', out: ['Before:\t86/3\nAfter:\t86/3\n', 'Before:\t0/0\nAfter:\t0/0\n', 'Before:\t194/9\nAfter:\t194/9\n'], say: 'Both lines show the old score. The six has to be stored in `runs` before the second print.' },
      ],
    },
    {
      id: 'last-two',
      kind: 'hard',
      title: 'Only the last two',
      task: 'Two numbers stand on a board. Print their sum, write it on the board and wipe off the **older** number. Do this three times. Use the variables `a` and `b` for the board.',
      tests: [
        { input: '1 2\n', output: '3\n5\n8\n' },
        { input: '5 5\n', output: '10\n15\n25\n' },
        { input: '4 0\n', output: '4\n4\n8\n' },
      ],
      hints: [
        'Play it on paper first, with 1 and 2. What stands on the board after each step?',
        '`a` is the older number. After a step, the old `b` becomes `a`, and the sum becomes `b`.',
        'Keep the sum in a third variable before you change `a` or `b`.',
      ],
      slips: [
        { id: 'same', out: ['3\n3\n3\n', '10\n10\n10\n', '4\n4\n4\n'], say: 'The same sum three times: the board never changes. The sum has to take a place on it.' },
        { id: 'early', out: ['4\n8\n16\n', '10\n20\n40\n', '0\n0\n0\n'], say: 'The old number was wiped off before it was added. Keep the sum first, then change the board.' },
      ],
    },
  ],
}
export default set
