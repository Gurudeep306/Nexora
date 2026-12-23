import type { PracticeSet } from '../shape'

const set: PracticeSet = {
  topic: 'pl-patterns',
  problems: [
    {
      id: 'number-rows',
      kind: 'like',
      title: 'One, two twos, three threes',
      task: 'Read n. Print n rows. Row 1 is `1`, row 2 is `22`, row 3 is `333`, and so on.',
      tests: [
        { input: '3\n', output: '1\n22\n333\n' },
        { input: '1\n', output: '1\n' },
        { input: '5\n', output: '1\n22\n333\n4444\n55555\n' },
      ],
      hints: [
        'The outer loop makes the rows, the inner one what stands in a row.',
        'How many digits does row 4 have? How often does the inner loop run there?',
        'All digits in one row are equal. Which of the two loop variables is that?',
      ],
      slips: [
        { id: 'columns', out: ['1\n12\n123\n', '1\n', '1\n12\n123\n1234\n12345\n'], say: 'Your rows count 1, 2, 3. Print the number of the row, not of the column.' },
        { id: 'one-digit', out: ['1\n2\n3\n', '1\n', '1\n2\n3\n4\n5\n'], say: 'Each row has only one digit. The inner loop has to run as often as the row says.' },
      ],
    },
    {
      id: 'cross',
      kind: 'like',
      title: 'A big X',
      task: 'Read an odd number n. Print a square of n by n: stars on both diagonals, dots everywhere else.',
      tests: [
        { input: '3\n', output: '*.*\n.*.\n*.*\n' },
        { input: '5\n', output: '*...*\n.*.*.\n..*..\n.*.*.\n*...*\n' },
        { input: '1\n', output: '*\n' },
      ],
      hints: [
        'Go through every cell and ask one question: star or dot?',
        'On the first diagonal, row and column are equal.',
        'On the other one, look at row plus column in a square of 3: 1 and 3, 2 and 2, 3 and 1.',
      ],
      slips: [
        { id: 'half', out: ['*..\n.*.\n..*\n', '*....\n.*...\n..*..\n...*.\n....*\n', '*\n'], say: 'That is one diagonal. The other one runs from the top right to the bottom left.' },
        { id: 'beside', out: ['**.\n**.\n..*\n', '*..*.\n.**..\n.**..\n*..*.\n....*\n', '*\n'], say: 'The second line is one step off. Counting from 1, row plus column is n + 1 there.' },
      ],
    },
    {
      id: 'bars',
      kind: 'mix',
      stop: 'pl-loops',
      title: 'A chart of stars',
      task: 'The program has read how many books were sold each day. Print one line for each day: the number, a space, and that many stars: `3 ***`.',
      tests: [
        { input: '3 1 5\n', output: '3 ***\n1 *\n5 *****\n' },
        { input: '2\n', output: '2 **\n' },
        { input: '4 0 1\n', output: '4 ****\n0\n1 *\n' },
      ],
      hints: [
        'The outer loop walks through the list. The inner one draws the stars of one day.',
        'The number and the space are printed once, before the inner loop.',
        'For 0 books the inner loop runs not at all, and that is right.',
      ],
      slips: [
        { id: 'no-number', out: ['***\n*\n*****\n', '**\n', '****\n\n*\n'], say: 'The stars are right. Each line should start with the number itself.' },
        { id: 'one-more', out: ['3 ****\n1 **\n5 ******\n', '2 ***\n', '4 *****\n0 *\n1 **\n'], say: 'One star too many in every line. Look at where your inner loop starts and ends.' },
      ],
    },
    {
      id: 'calendar',
      kind: 'hard',
      title: 'A page of the calendar',
      task: 'Read the weekday of the 1st (1 is Monday, 7 is Sunday) and the number of days. Print the month: seven days in a row, each number **3** places wide, empty places before the 1st.',
      exact: true,
      tests: [
        { input: '3 31\n', output: '        1  2  3  4  5\n  6  7  8  9 10 11 12\n 13 14 15 16 17 18 19\n 20 21 22 23 24 25 26\n 27 28 29 30 31\n' },
        { input: '1 28\n', output: '  1  2  3  4  5  6  7\n  8  9 10 11 12 13 14\n 15 16 17 18 19 20 21\n 22 23 24 25 26 27 28\n' },
        { input: '7 30\n', output: '                    1\n  2  3  4  5  6  7  8\n  9 10 11 12 13 14 15\n 16 17 18 19 20 21 22\n 23 24 25 26 27 28 29\n 30\n' },
      ],
      hints: [
        'An empty place is three spaces. How many of them stand before the 1st when it is a Wednesday?',
        'Then print all days in one loop. After which days does a new line start?',
        'Count the empty places too: a row is full when empty places plus day divides by 7.',
      ],
      slips: [
        { id: 'no-blanks', out: ['  1  2  3  4  5\n  6  7  8  9 10 11 12\n 13 14 15 16 17 18 19\n 20 21 22 23 24 25 26\n 27 28 29 30 31\n', '  1  2  3  4  5  6  7\n  8  9 10 11 12 13 14\n 15 16 17 18 19 20 21\n 22 23 24 25 26 27 28\n', '  1\n  2  3  4  5  6  7  8\n  9 10 11 12 13 14 15\n 16 17 18 19 20 21 22\n 23 24 25 26 27 28 29\n 30\n'], say: 'The 1st always lands on Monday. Print the empty places first.' },
        { id: 'sevens', out: ['        1  2  3  4  5  6  7\n  8  9 10 11 12 13 14\n 15 16 17 18 19 20 21\n 22 23 24 25 26 27 28\n 29 30 31\n', '  1  2  3  4  5  6  7\n  8  9 10 11 12 13 14\n 15 16 17 18 19 20 21\n 22 23 24 25 26 27 28\n', '                    1  2  3  4  5  6  7\n  8  9 10 11 12 13 14\n 15 16 17 18 19 20 21\n 22 23 24 25 26 27 28\n 29 30\n'], say: 'Your rows end after day 7, 14 and 21. The empty places take up room in the first row too.' },
      ],
    },
  ],
}
export default set
