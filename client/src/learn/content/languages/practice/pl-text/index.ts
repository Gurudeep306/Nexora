import type { PracticeSet } from '../shape'

const set: PracticeSet = {
  topic: 'pl-text',
  problems: [
    {
      id: 'initials',
      kind: 'like',
      title: 'Two initials',
      task: 'Read a first name and a surname. Print the first letter of each, with a full stop behind it: `A. R.` for Asha Rao.',
      tests: [
        { input: 'Asha Rao\n', output: 'A. R.\n' },
        { input: 'Kabir Mehta\n', output: 'K. M.\n' },
        { input: 'Zoya Ali\n', output: 'Z. A.\n' },
      ],
      hints: [
        'You need one character of each text, not the whole text.',
        'The first character stands at position 0.',
        'Put both characters into a text with gaps. Everything else, dots and space, stays the same.',
      ],
      slips: [
        { id: 'names', out: ['Asha. Rao.\n', 'Kabir. Mehta.\n', 'Zoya. Ali.\n'], say: 'Those are the whole names. Initials are only the first letters.' },
        { id: 'second', out: ['s. a.\n', 'a. e.\n', 'o. l.\n'], say: 'That is the second letter. Positions start at 0.' },
      ],
    },
    {
      id: 'seat',
      kind: 'like',
      title: 'Your seat',
      task: 'A hall names its rows A, B, C and so on. Read the number of a row (1 is A) and of a seat. Print them as on a ticket: `C12`.',
      tests: [
        { input: '3 12\n', output: 'C12\n' },
        { input: '1 7\n', output: 'A7\n' },
        { input: '26 40\n', output: 'Z40\n' },
      ],
      hints: [
        'A letter has a number behind it, and the next letter has the next number.',
        'Start at A. How many steps is it from A to row 3?',
        'Turn the result back into a character before you print it.',
      ],
      slips: [
        { id: 'one-on', out: ['D12\n', 'B7\n', '[40\n'], say: 'One row too far. From A to row 1 it is no step at all.' },
        { id: 'number', out: ['6712\n', '657\n', '9040\n'], say: 'That is the number behind the letter. Turn it back into a character.' },
      ],
    },
    {
      id: 'check-digit',
      kind: 'mix',
      stop: 'pl-numbers',
      title: 'The check digit',
      task: 'A code has three digits, read as **text**. Add their values. The last digit of that sum is the check digit: print it. For 472 it is `3`.',
      tests: [
        { input: '472\n', output: '3\n' },
        { input: '905\n', output: '4\n' },
        { input: '100\n', output: '1\n' },
        { input: '899\n', output: '6\n' },
      ],
      hints: [
        '`4` in a text is a character. Its value is something else than its code.',
        'Turn each of the three characters into its value, then add.',
        'The last digit of any number is what is left after dividing by 10.',
      ],
      slips: [
        { id: 'codes', out: ['7\n', '8\n', '5\n', '0\n'], say: 'You added the codes of the characters. The character 0 has the code 48, not 0.' },
        { id: 'whole', out: ['13\n', '14\n', '1\n', '26\n'], say: 'That is the whole sum. Only its last digit is wanted.' },
      ],
    },
    {
      id: 'hidden',
      kind: 'hard',
      title: 'Hide the middle',
      task: 'Read a phone number or a code of any length, at least 4. Print its first two characters, three stars, and its last two: `98***10`.',
      tests: [
        { input: '9876543210\n', output: '98***10\n' },
        { input: '12345\n', output: '12***45\n' },
        { input: 'AB12CD\n', output: 'AB***CD\n' },
        { input: '7001\n', output: '70***01\n' },
      ],
      hints: [
        'The first two stand at positions 0 and 1. Where the last two stand depends on the length.',
        'Ask for the length first and keep it. Positions start at 0, so the last one is the length minus 1.',
        'The last two stand at the length minus 2 and the length minus 1, in that order.',
      ],
      slips: [
        { id: 'next', out: ['98***76\n', '12***34\n', 'AB***12\n', '70***01\n'], say: 'You printed the third and fourth character. The last two have to be counted from the end.' },
        { id: 'turned', out: ['98***01\n', '12***54\n', 'AB***DC\n', '70***10\n'], say: 'The last two are there, but the wrong way round.' },
      ],
    },
  ],
}
export default set
