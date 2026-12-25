import type { PracticeSet } from '../shape'

const set: PracticeSet = {
  topic: 'pl-grids',
  problems: [
    {
      id: 'edge',
      kind: 'like',
      title: 'Along the wall',
      task: 'A garden is a grid of plants, with a wall around it. The program reads how many flowers each plant has. Print how many flowers grow **along the wall**: in the first and last row, and in the first and last column.',
      tests: [
        { input: '3 3\n1 2 3\n4 5 6\n7 8 9\n', output: '40\n' },
        { input: '2 3\n1 1 1\n2 2 2\n', output: '9\n' },
        { input: '1 4\n5 1 2 7\n', output: '15\n' },
        { input: '3 1\n4\n5\n6\n', output: '15\n' },
        { input: '4 4\n1 1 1 1\n1 9 9 1\n1 9 9 1\n1 1 1 1\n', output: '12\n' },
        { input: '1 1\n8\n', output: '8\n' },
      ],
      hints: [
        'Walk through every place, and ask one question: is it along the wall?',
        'It is if the row is the first or the last, **or** if the column is the first or the last.',
        'The last row is `rows - 1`, the last column `cols - 1`. One `if` with four parts counts each plant once.',
      ],
      after: {
        idea: 'Ask each place one question, instead of walking along four walls. Then no corner can count twice.',
        use: 'Photo filters look at the neighbours of each dot. Dots at the edge have fewer, so OpenCV adds a border first.',
      },
      slips: [
        { id: 'corners', out: ['60\n', '15\n', '27\n', '25\n', '16\n', '16\n'], say: 'The corners were counted twice: once with their row, once with their column.' },
        { id: 'two-walls', out: ['30\n', '9\n', '15\n', '10\n', '8\n', '8\n'], say: 'You walked along two walls only. The plants in the first and last column are missing.' },
        { id: 'all', out: ['45\n', '9\n', '15\n', '15\n', '48\n', '8\n'], say: 'You counted the whole garden. The plants in the middle do not stand along the wall.' },
      ],
    },
    {
      id: 'snake',
      kind: 'like',
      title: 'House numbers in a snake',
      task: 'A postman numbers the houses of a block, from 1. The first row goes from left to right, the next one **back** from right to left, and so on. Read the number of rows and columns. Print the block.',
      tests: [
        { input: '3 4\n', output: '1 2 3 4\n8 7 6 5\n9 10 11 12\n' },
        { input: '1 3\n', output: '1 2 3\n' },
        { input: '2 2\n', output: '1 2\n4 3\n' },
        { input: '4 1\n', output: '1\n2\n3\n4\n' },
        { input: '4 3\n', output: '1 2 3\n6 5 4\n7 8 9\n12 11 10\n' },
      ],
      hints: [
        'How many houses come before row `r`? That many rows are already full.',
        'In a row that goes forward, column `c` adds `c + 1` to that.',
        'In a row that goes back, the last column comes first. How far is column `c` from the last one?',
      ],
      after: {
        idea: 'Work out what comes before the row. Then only the direction inside the row is left to decide.',
        use: 'Many LED panels are one long strip, laid in a snake. The program has to find each light in just this way.',
      },
      slips: [
        { id: 'straight', out: ['1 2 3 4\n5 6 7 8\n9 10 11 12\n', '1 2 3\n', '1 2\n3 4\n', '1\n2\n3\n4\n', '1 2 3\n4 5 6\n7 8 9\n10 11 12\n'], say: 'Every row starts at the left again. The postman does not walk back for that: he turns around.' },
        { id: 'turned-first', out: ['4 3 2 1\n5 6 7 8\n12 11 10 9\n', '3 2 1\n', '2 1\n3 4\n', '1\n2\n3\n4\n', '3 2 1\n4 5 6\n9 8 7\n10 11 12\n'], say: 'The wrong rows are turned around. The very first one goes from left to right.' },
      ],
    },
    {
      id: 'around',
      kind: 'mix',
      stop: 'pl-conditions',
      title: 'Who sits around you?',
      task: 'The program reads your seat, a row and a column counted from 0, and then the room: 1 is a taken seat, 0 a free one. Print how many of the up to **eight** seats around yours are taken.',
      tests: [
        { input: '1 1\n3 3\n1 0 1\n0 1 0\n1 1 0\n', output: '4\n' },
        { input: '0 0\n2 2\n1 1\n1 1\n', output: '3\n' },
        { input: '2 3\n3 4\n1 1 1 1\n1 1 0 1\n1 1 1 1\n', output: '2\n' },
        { input: '0 1\n1 3\n1 1 1\n', output: '2\n' },
        { input: '1 0\n3 2\n0 1\n1 0\n0 1\n', output: '2\n' },
        { input: '1 1\n3 3\n0 0 0\n0 1 0\n0 0 0\n', output: '0\n' },
        { input: '2 2\n5 5\n1 1 1 1 1\n1 0 0 0 1\n1 0 1 1 1\n1 0 0 0 1\n1 1 1 1 1\n', output: '1\n' },
      ],
      hints: [
        'The seats around you lie in the rows from `row - 1` to `row + 1`, and the same for the columns.',
        'At the edge some of them do not exist. Ask first whether the row and the column are in the room.',
        'One of the nine places is your own seat. It does not count.',
      ],
      after: {
        idea: 'Look at a small square of places, and leave out those that are not in the room and your own.',
        use: "In Conway's Game of Life, the number of living cells among these eight decides which cells live on.",
      },
      slips: [
        { id: 'yourself', out: ['5\n', '4\n', '3\n', '3\n', '3\n', '1\n', '2\n'], say: 'You counted yourself. Nine places are looked at, but only eight of them lie around you.' },
        { id: 'four', out: ['1\n', '2\n', '2\n', '2\n', '0\n', '0\n', '1\n'], say: 'You looked left, right, in front and behind. The four corners are neighbours too.' },
        { id: 'edges', out: ['1\n', '1\n', '2\n', '0\n', '1\n', '0\n', '1\n'], say: 'Your question about the room cuts off too much: row 0 and column 0 are in it as well.' },
      ],
    },
    {
      id: 'photo',
      kind: 'hard',
      title: 'Turn the photo',
      task: 'A photo is a grid of numbers. Turn it by a quarter to the **right**, like the hand of a clock, and print it. What was the left column is now the top row, read from the bottom up.',
      tests: [
        { input: '2 3\n1 2 3\n4 5 6\n', output: '4 1\n5 2\n6 3\n' },
        { input: '3 3\n1 2 3\n4 5 6\n7 8 9\n', output: '7 4 1\n8 5 2\n9 6 3\n' },
        { input: '1 3\n7 8 9\n', output: '7\n8\n9\n' },
        { input: '3 1\n1\n2\n3\n', output: '3 2 1\n' },
      ],
      hints: [
        'A photo with 2 rows and 3 columns has 3 rows and 2 columns afterwards. So which loop is outside?',
        'Each new row is one old column. Take them from left to right.',
        'Look at the example: the first new row is 4 1. In which direction do you walk down the old rows?',
      ],
      after: {
        idea: 'Ask where each new row comes from. Here a new row is an old column, read from the bottom up.',
        use: 'A phone can store a photo unturned, with a note on how to turn it. Programs that open it do this step.',
      },
      slips: [
        { id: 'mirrored', out: ['1 4\n2 5\n3 6\n', '1 4 7\n2 5 8\n3 6 9\n', '7\n8\n9\n', '1 2 3\n'], say: 'Rows became columns, but the photo is mirrored now. Turning puts the bottom row at the left.' },
        { id: 'left', out: ['3 6\n2 5\n1 4\n', '3 6 9\n2 5 8\n1 4 7\n', '9\n8\n7\n', '1 2 3\n'], say: 'You turned it to the left. The top row should end up on the right side.' },
      ],
    },
  ],
}
export default set
