import type { PracticeSet } from '../shape'

const set: PracticeSet = {
  topic: 'pl-recursion',
  problems: [
    {
      id: 'rounds',
      kind: 'like',
      title: 'How many rounds?',
      task: 'In a knock-out cup the players meet in pairs, and the winners go on. If one is left without a partner, they go on too. Print how many rounds it takes until **one** is left. No loop, please.',
      tests: [
        { input: '8\n', output: '3\n' },
        { input: '1\n', output: '0\n' },
        { input: '5\n', output: '3\n' },
        { input: '100\n', output: '7\n' },
      ],
      hints: [
        'When is the cup over? That is the case with no further call.',
        'One round leaves half of the players, and the odd one too. With 5 players, 3 go on.',
        'The answer is 1 for this round, plus the rounds that the rest still need.',
      ],
      slips: [
        { id: 'one-more', out: ['4\n', '1\n', '4\n', '8\n'], say: 'With one player nothing is played. That case is worth 0, not 1.' },
        { id: 'odd-one', out: ['3\n', '0\n', '2\n', '6\n'], say: 'The player without a partner was sent home. From 5 players, 3 go on, not 2.' },
      ],
    },
    {
      id: 'brackets',
      kind: 'like',
      title: 'Boxes in boxes',
      task: 'A box holds a smaller box, and that one a smaller one again. Read n. Draw n boxes inside each other, with brackets: `((()))` for 3. Use a function that calls itself.',
      tests: [
        { input: '3\n', output: '((()))\n' },
        { input: '1\n', output: '()\n' },
        { input: '6\n', output: '(((((())))))\n' },
      ],
      hints: [
        'One box is an opening bracket, all that is inside, and a closing bracket.',
        '"All that is inside" is the same drawing with one box less.',
        'With 0 boxes nothing is drawn. The call stands **between** the two prints.',
      ],
      slips: [
        { id: 'open-only', out: ['(((\n', '(\n', '((((((\n'], say: 'The boxes were never closed. What should happen when the inner call is over?' },
        { id: 'side-by-side', out: ['()()()\n', '()\n', '()()()()()()\n'], say: 'These stand next to each other. The call belongs between the two brackets, not behind them.' },
      ],
    },
    {
      id: 'mirror',
      kind: 'mix',
      stop: 'pl-text',
      title: 'The same from both ends',
      task: '`level` and `noon` read the same from both ends. Read a word and print `yes` if it does, otherwise `no`. Compare the two outer letters, and leave the inside to another call.',
      tests: [
        { input: 'level\n', output: 'yes\n' },
        { input: 'noon\n', output: 'yes\n' },
        { input: 'abca\n', output: 'no\n' },
        { input: 'a\n', output: 'yes\n' },
        { input: 'ab\n', output: 'no\n' },
      ],
      hints: [
        'If the outer two letters differ, the answer is no, and nobody has to look further.',
        'If they are equal, the answer is whatever the part between them gives.',
        'With one letter or none left there is nothing to compare: yes. Mind that both can happen.',
      ],
      slips: [
        { id: 'ends-only', out: ['yes\n', 'yes\n', 'yes\n', 'yes\n', 'no\n'], say: 'The outer letters fit, but nobody looked inside. In `abca`, b and c differ.' },
        { id: 'turned', out: ['no\n', 'no\n', 'yes\n', 'no\n', 'yes\n'], say: 'The other way round: `yes` is for words that read the same from both ends.' },
      ],
    },
    {
      id: 'exact-change',
      kind: 'hard',
      title: 'Paying to the rupee',
      task: 'Read a price and the notes in your pocket. Each note can be used **once**. Print `yes` if some of them add up to the price exactly, otherwise `no`.',
      tests: [
        { input: '35\n10 20 5 50\n', output: 'yes\n' },
        { input: '40\n10 20 5 50\n', output: 'no\n' },
        { input: '60\n50 30 30\n', output: 'yes\n' },
        { input: '30\n20 20 20\n', output: 'no\n' },
        { input: '15\n5 5 5\n', output: 'yes\n' },
        { input: '50\n30 20 10\n', output: 'yes\n' },
        { input: '40\n30 20 10\n', output: 'yes\n' },
      ],
      hints: [
        'Look at one note only. There are two choices: you pay with it, or you leave it.',
        'Each choice leaves a smaller question: the other notes, and a price that is lower or the same.',
        'Two cases need no call: the price is down to 0, or no note is left.',
      ],
      slips: [
        { id: 'rush', out: ['yes\n', 'no\n', 'no\n', 'no\n', 'yes\n', 'yes\n', 'yes\n'], say: 'You took each note that fits. With 50, 30, 30 for 60, the 50 has to stay in the pocket.' },
        { id: 'enough', out: ['yes\n', 'yes\n', 'yes\n', 'yes\n', 'yes\n', 'yes\n', 'yes\n'], say: "There is enough money, but it doesn't fit exactly. Nobody gives change here." },
        { id: 'small-first', out: ['yes\n', 'no\n', 'yes\n', 'no\n', 'yes\n', 'no\n', 'no\n'], say: 'Smallest first does not help. For 50 it takes the 10 and the 20, and the 30 no longer fits.' },
        { id: 'neighbours', out: ['yes\n', 'no\n', 'yes\n', 'no\n', 'yes\n', 'yes\n', 'no\n'], say: 'You only add notes that lie next to each other. For 40, take the 30 and the 10 and leave the 20 out.' },
      ],
    },
  ],
}
export default set
