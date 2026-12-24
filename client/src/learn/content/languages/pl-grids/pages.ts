import type { Page } from '@/learn/types'

/*
 * Grids and matrices, in the seven-beat format (../AUTHORING.md): the shared
 * words. Everything written in a language is in in/<language>.ts.
 */

const cells: Page = {
  id: 'cells',
  title: 'Rows and columns',
  summary: 'Two positions find one item.',
  blocks: [
    {
      t: 'start',
      title: 'When one number is not enough',
      scene: 'Your cinema ticket says row 2, seat 1. With the row alone, or the seat alone, you would never find your place.',
      before: 'You could keep a list for each row: `row0`, `row1`, `row2`.',
      trouble: 'Then no loop can go down the rows, and “the seat behind mine” is in another variable.',
      idea: 'Put the rows themselves into a list. The first number picks **the row**, the second **the item in it**.',
      like: [
        ['grid', 'The seats of the cinema', 'the **grid** `g`'],
        ['people', 'Row 2', '`g[2]`, a whole row'],
        ['ticket', 'Row 2, seat 1', '`g[2][1]`, one item'],
      ],
    },
    { t: 'viz', algo: 'pl-grid-cell', caption: 'The row first, then the column.' },
    { t: 'syntax', id: 'cells', title: 'A row of rows' },
    {
      t: 'recipe',
      title: 'How to work with a grid',
      steps: [
        ['Decide what a row is, and stay with it.', '`g[2][1]` and `g[1][2]` are two different seats.'],
        ['Write the row first, then the column.', 'The first bracket gives a whole row. The second looks into it.'],
        ['Get the number of rows and of columns separately.', 'They are seldom equal.'],
        ['To visit all, put the column loop into the row loop.', 'The same two loops as for printing a rectangle.'],
      ],
    },
    {
      t: 'worked',
      title: 'Another seat',
      goal: 'Find row 2, column 0.',
      algo: 'pl-grid-cell',
      input: { r: '2', c: '0' },
    },
    {
      t: 'lab',
      id: 'table',
      title: 'A small times table',
      ask: {
        q: 'Each place holds (r + 1) × (c + 1). What is in g[2][1]?',
        options: ['2', '3', '6', '12'],
        answer: 2, miss: ['That is g[0][1]: r is 2, so the first factor is 3.', 'That is g[2][0]. The column is 1.', '', 'That is g[2][3], at the end of the row.'],
        why: 'r is 2 and c is 1, so 3 × 2. It is the third row, second column.',
      },
    },
    {
      t: 'use',
      good: [
        ['Tables', 'A spreadsheet names a cell by both: column C, row 7.'],
        ['Maps in games', 'What stands on this square: a wall, a door, the player?'],
      ],
      avoid: [
        'Only a few squares of a huge board are used. Keep just those in a map, with the place as the key.',
      ],
    },
    {
      t: 'only',
      langs: ['cpp', 'java', 'python', 'js', 'go', 'rust'],
      blocks: [{ t: 'breakit', id: 'first-grid', title: 'A grid with one 7', say: 'It should make 2 rows of 3 zeros, and then change one single item to 7.' }],
    },
    { t: 'only', langs: ['c'], blocks: [{ t: 'breakit', id: 'corner', title: 'The top right corner', say: 'The grid has 2 rows of 2 zeros. It should put a 7 in the top right corner, and print the grid.' }] },
    {
      t: 'recap',
      mistakes: [
        ['Writing the column first.', 'You read another cell, or one that isn’t there.', 'Row first: `g[r][c]`.'],
        ['Taking the number of rows for the width.', 'It works for a square, and fails for any other shape.', 'Ask a row for its length.'],
      ],
      points: [
        'A grid is a list of rows.',
        'Row first, then column.',
        'Both count from 0.',
        'A loop in a loop visits every cell.',
      ],
    },
    { t: 'arrange', id: 'row-sums', title: 'A total for each row', goal: 'The rows are 1, 2, 3 and 4, 5, 6. Print each row’s total: 6, then 15.' },
    {
      t: 'make',
      id: 'col-sums',
      title: 'A total for each column',
      task: 'The program has read a grid `g` with `rows` rows and `cols` columns. Print the total of each column, one on each line.',
      tests: [
        { input: '2 3\n1 2 3\n4 5 6\n', output: '5\n7\n9\n' },
        { input: '3 2\n1 10\n2 20\n3 30\n', output: '6\n60\n' },
        { input: '1 1\n8\n', output: '8\n' },
      ],
      hints: ['One line of output for each column, so the outer loop goes over the columns.', 'For each column, start a total at 0 and go down all the rows.', 'Add `g[r][c]`, row first, although c is the outer loop.'],
      slips: [
        { id: 'rows', out: ['6\n15\n', '11\n22\n33\n', '8\n'], say: 'These are the totals of the rows. Which loop belongs on the outside?' },
        { id: 'runs-on', out: ['5\n12\n21\n', '6\n66\n', '8\n'], say: 'Each total still holds the columns before it. When should it go back to 0?' },
        { id: 'one-total', out: ['21\n', '66\n', '8\n'], say: 'One number for the whole grid. The task asks for a total of its own for each column.' },
        { id: 'every-step', out: ['1\n5\n2\n7\n3\n9\n', '1\n3\n6\n10\n30\n60\n', '8\n'], say: 'You print while you are still adding. When is a column finished?' },
      ],
    },
    {
      t: 'bridge',
      id: 'cells',
      title: 'The same grid in another language',
      rows: [
        { id: 'read', name: 'Row 1, column 2' },
        { id: 'zeros', name: '3 rows of 4 zeros' },
        { id: 'rows', name: 'How many rows' },
        { id: 'cols', name: 'How many columns' },
      ],
    },
    { t: 'check', ids: ['gr-cell-read', 'gr-cell-count', 'gr-cell-last', 'gr-cell-swap'] },
    {
      t: 'deeper',
      title: 'Rows of different lengths',
      blocks: [
        {
          t: 'lab',
          id: 'jagged',
          title: 'A staircase',
          ask: { q: 'Row r has r + 1 places. There are 4 rows. How many places in all?', options: ['4', '10', '16'], answer: 1, miss: ['That counts the rows, not the places in them.', '', 'That is a full 4 by 4 grid. These rows are shorter.'], why: '1 + 2 + 3 + 4. Half a grid, and no wasted places.' },
        },
      ],
    },
  ],
}

const memory: Page = {
  id: 'memory',
  title: 'A grid in one line',
  summary: 'Memory is one line. How does a grid fit in?',
  blocks: [
    {
      t: 'start',
      title: 'Folding a line into rows',
      scene: 'A wall calendar has weeks of 7 days, yet the days simply follow each other. In week 2, day 3, counting both from 0: how many days came before?',
      before: 'You could keep every row as a list of its own, as on the last page.',
      trouble: 'That is fine for small grids. With a million rows, the program jumps to another place in memory for each one.',
      idea: 'Lay the rows **end to end** in one long list. To find row `r`, skip `r` full rows; then go `c` further.',
      like: [
        ['calendar', 'Days in one long line', 'the **flat** list'],
        ['skip', 'Skipping two full weeks', '`r * cols`'],
        ['steps', 'Three days more', '`+ c`'],
      ],
      terms: [
        ['Flat', 'Kept in one line, without rows.'],
      ],
    },
    { t: 'viz', algo: 'pl-grid-line', caption: 'Rows and columns are your idea. Memory only knows positions.' },
    { t: 'syntax', id: 'flat', title: 'One sum: row and column to position' },
    {
      t: 'recipe',
      title: 'How to go there and back',
      steps: [
        ['Know the width: how many columns.', 'It is the only thing you need for finding a place.'],
        ['Place = row × width + column.', 'You skip the full rows, then the rest.'],
        ['Row = place divided by width, without the fraction.', 'That many full rows lie in front.'],
        ['Column = the remainder.', 'That many are left over in the last row.'],
      ],
    },
    {
      t: 'lab',
      id: 'flat',
      title: 'A grid without a grid',
      ask: {
        q: 'Twelve numbers in one list stand for 3 rows of 4. Which position is row 2, column 1?',
        options: ['3', '7', '9', '21'],
        answer: 2, miss: ['2 + 1 forgets that a row is 4 long.', '2 × 3 + 1 uses the number of rows. What counts is how long a row is.', '', 'Rows of 10 would give that. These have 4.'],
        why: 'Skip two full rows of 4, then one more: 2 × 4 + 1 = 9.',
      },
    },
    {
      t: 'worked',
      title: 'Row 2, column 1, in rows of 4',
      goal: 'The list holds 1 to 12.',
      lab: 'flat',
      rows: [
        { do: 'The width is 4, the row 2, the column 1.', now: { cols: '4', r: '2', c: '1' } },
        { do: 'Two full rows are 2 × 4 = 8 places. One more makes 9.', now: { cols: '4', r: '2', c: '1', p: '9' }, out: 'position 9' },
        { do: 'At position 9 stands the tenth number.', now: { cols: '4', r: '2', c: '1', p: '9' }, out: 'item 10' },
      ],
    },
    {
      t: 'use',
      good: [
        ['Pictures', 'An image file holds its dots row after row, in one line.'],
        ['Boards', 'Chess programs number the 64 squares from 0 to 63.'],
      ],
      avoid: [
        'The rows differ in length. Then no single width fits, and a list of rows is right.',
      ],
    },
    { t: 'breakit', id: 'wrong-width', title: 'Row 2, column 1', say: 'The numbers 1 to 12 lie in 3 rows of 4, and it looks up one of them. It should print 10.' },
    {
      t: 'recap',
      mistakes: [
        ['Multiplying by the number of rows.', 'Right in a square, wrong everywhere else.', 'Multiply by the width.'],
        ['Counting rows from 1 in the sum.', 'You land one row too far down.', 'In the sum, both begin at 0.'],
      ],
      points: [
        'place = row × width + column.',
        'row = place ÷ width, column = the remainder.',
        'The width is all you need.',
      ],
    },
    { t: 'arrange', id: 'back', title: 'And back again', goal: 'For positions 0 to 5 in rows of 3, print the row and the column.' },
    {
      t: 'make',
      id: 'reshape',
      title: 'Into rows',
      task: 'The program has read a width and a list of numbers. Print them as rows of that width, with spaces between the numbers.',
      tests: [
        { input: '3 1 2 3 4 5 6\n', output: '1 2 3\n4 5 6\n' },
        { input: '2 9 8 7 6 5 4\n', output: '9 8\n7 6\n5 4\n' },
        { input: '1 5 6\n', output: '5\n6\n' },
        { input: '4 1 2 3 4\n', output: '1 2 3 4\n' },
      ],
      hints: ['Walk the list by position, i from 0. A space at the end of a line is fine.', 'Print each number without starting a new line.', 'A row is full when `i + 1` can be divided by the width: the remainder is 0. Start a new line then.'],
      slips: [
        { id: 'breaks-early', out: ['1\n2 3 4\n5 6', '9\n8 7\n6 5\n4', '5\n6\n', '1\n2 3 4'], say: 'The first row has only one number. Position 0 passes your test already.' },
        { id: 'one-line', out: ['1 2 3 4 5 6', '9 8 7 6 5 4', '5 6', '1 2 3 4'], say: 'Everything is on one line. After which positions does a row end?' },
        { id: 'line-first', out: ['1 2\n3 4 5\n6', '9\n8 7\n6 5\n4', '\n5\n6', '1 2 3\n4'], say: 'The first row is one short. Which comes first: the number, or the new line?' },
      ],
    },
    {
      t: 'bridge',
      id: 'flat',
      title: 'How another language keeps it',
      rows: [
        { id: 'block', name: 'All in one line' },
        { id: 'apart', name: 'Each row on its own' },
        { id: 'back', name: 'Back to the row' },
      ],
    },
    { t: 'check', ids: ['gr-mem-pos', 'gr-mem-back', 'gr-mem-lies', 'gr-mem-col'] },
    {
      t: 'deeper',
      title: 'When one line is worth it',
      blocks: [
        {
          t: 'md',
          md: `Pictures, game boards and matrices are often kept in a single list with \`row × width + column\`, even in languages with nice grids. One block is made once, copied in one go, and read in order. NumPy, image files and graphics cards all work this way.

Storing row after row is called **row-major** order. C, C++, Go, Rust and NumPy use it. Fortran, MATLAB, R and Julia store column after column.`,
        },
      ],
    },
  ],
}

const walks: Page = {
  id: 'walks',
  title: 'Which way to walk?',
  summary: 'By rows or by columns: not the same speed.',
  blocks: [
    {
      t: 'start',
      title: 'Which way round the shelves?',
      scene: 'You look for prices in a shop with long shelves. Walk along one shelf, then the next? Or take one item here, run to the next shelf, and so on?',
      before: 'You could go in any order: each cell is visited once, either way.',
      trouble: 'The answer is the same, the time is not. In a large grid the running to and fro can cost more than the work.',
      idea: 'Go **row by row**. Neighbours in a row lie side by side in memory, and the computer fetches them together.',
      like: [
        ['shop', 'Along one shelf', 'the column loop **inside**'],
        ['route', 'On to the next shelf', 'the row loop **outside**'],
        ['bag', 'What you grab in one go', 'neighbours come **together**'],
      ],
    },
    { t: 'viz', algo: 'pl-grid-walk', caption: 'Watch “row changes” in the second walk.' },
    { t: 'syntax', id: 'walk', title: 'Two loops, one inside the other' },
    {
      t: 'recipe',
      title: 'How to walk over a grid',
      steps: [
        ['Put the row loop outside, the column loop inside.', 'The inner one changes faster, so you stay in the row.'],
        ['Need columns? Swap the two loops.', 'A total for each column needs all its rows together.'],
        ['Need only the diagonal? One loop is enough.', 'Row and column are the same number there.'],
        ['Take the limits from the grid.', 'Rows for one loop, columns for the other: they often differ.'],
      ],
    },
    {
      t: 'lab',
      id: 'diagonal',
      title: 'Corner to corner',
      ask: {
        q: 'The rows are 1 2 3, 4 5 6 and 7 8 9. The loop adds g[i][i]. What is the sum?',
        options: ['6', '15', '45', '12'],
        answer: 1, miss: ['That is the first row, 1 + 2 + 3.', '', 'That is all nine numbers.', 'That is the first column, 1 + 4 + 7. Here the column moves too.'],
        why: 'Row and column are the same number: 1 + 5 + 9. One loop is enough.',
      },
    },
    {
      t: 'worked',
      title: 'Corner to corner',
      goal: 'Add up the diagonal of a grid with 1 to 9.',
      lab: 'diagonal',
      rows: [
        { do: 'The first cell: row 0, column 0. That is 1.' },
        { do: 'Row 1, column 1: add 5, which makes 6.' },
        { do: 'Row 2, column 2: add 9, which makes 15.', out: '15' },
      ],
    },
    {
      t: 'use',
      good: [
        ['Totals', 'Along the rows: each student. Down the columns: each subject.'],
        ['Changing a picture', 'Every dot is visited once, row by row.'],
      ],
      avoid: [
        'You need three cells and not all of them. Go straight there with their two numbers.',
      ],
    },
    { t: 'breakit', id: 'wrong-end', title: 'Add them all', say: 'The rows are 1, 2, 3 and 4, 5, 6. It should print 21.' },
    {
      t: 'recap',
      mistakes: [
        ['Using the row limit in both loops.', 'Columns are missing, or you leave the grid.', 'Two loops, two limits.'],
        ['Setting the row total to 0 above both loops.', 'The second row begins with the total of the first.', 'Set it to 0 at the start of each row.'],
      ],
      points: [
        'Row by row is the usual way, and the fast one.',
        'Column by column: swap the loops.',
        'Diagonal: one loop, `g[i][i]`.',
        'Two loops, two limits.',
      ],
    },
    { t: 'arrange', id: 'turned', title: 'Down, then across', goal: 'The rows are 1, 2, 3 and 4, 5, 6. Print them column by column: 1, 4, 2, 5, 3, 6.' },
    {
      t: 'make',
      id: 'peak',
      title: 'The highest point',
      task: 'The program has read a grid of heights. Print the row and the column of the highest one, with a space between. If there is a tie, take the first one, row by row.',
      tests: [
        { input: '2 3\n1 2 9\n4 5 6\n', output: '0 2\n' },
        { input: '3 2\n1 2\n3 4\n8 8\n', output: '2 0\n' },
        { input: '2 2\n-5 -2\n-3 -4\n', output: '0 1\n' },
        { input: '1 1\n0\n', output: '0 0\n' },
        { input: '2 2\n1 9\n9 1\n', output: '0 1\n' },
      ],
      hints: ['Remember where the best is: a row and a column, both 0 at the start.', 'Go over every place. Compare it with the item at the best row and column.', 'Use `>` and not `>=`, so that a tie keeps the first one.'],
      slips: [
        { id: 'later-tie', out: ['0 2\n', '2 1\n', '0 1\n', '0 0\n', '1 0\n'], say: 'In the last row, 8 and 8 are equal, and you moved on to the second. When is a new one really higher?' },
        { id: 'from-zero', out: ['0 2\n', '2 0\n', '0 0\n', '0 0\n', '0 1\n'], say: 'With only negative heights, nothing ever wins. What does your best start with?' },
        { id: 'column-first', out: ['2 0\n', '0 2\n', '1 0\n', '0 0\n', '1 0\n'], say: 'The two numbers are the wrong way round. The row comes first.' },
        { id: 'from-one', out: ['1 3\n', '3 1\n', '1 2\n', '1 1\n', '1 2\n'], say: 'Both numbers are one too large. The first row and the first column are number 0.' },
        { id: 'height', out: ['9\n', '8\n', '-2\n', '0\n', '9\n'], say: 'That is how high it is. The task asks where it is.' },
        { id: 'by-columns', out: ['0 2\n', '2 0\n', '0 1\n', '0 0\n', '1 0\n'], say: 'The last grid has two 9s. Row by row, the one at 0 1 comes first. In which order do you walk?' },
      ],
    },
    {
      t: 'bridge',
      id: 'walk',
      title: 'Walking in another language',
      rows: [
        { id: 'each', name: 'Each row' },
        { id: 'item', name: 'Each item in it' },
        { id: 'down', name: 'Down column 0' },
        { id: 'diagonal', name: 'The diagonal' },
      ],
    },
    { t: 'check', ids: ['gr-walk-order', 'gr-walk-fast', 'gr-walk-diag', 'gr-walk-count'] },
    {
      t: 'deeper',
      title: 'Why the order changes the speed',
      blocks: [
        {
          t: 'md',
          md: `Memory is far away, so a processor never fetches one number. It fetches a whole neighbourhood, usually 64 bytes, and keeps it close by in its **cache**. That is sixteen 4-byte numbers.

- **Along a row**, the next fifteen numbers are already there.
- **Down a column**, each step lands in another neighbourhood, and most of what was fetched is never used.

So put the row loop outside and the column loop inside, unless the problem needs the other order. A small grid fits in the cache whole, and then you will see no difference.`,
        },
      ],
    },
    {
      t: 'deeper',
      title: 'Our sources for grids',
      blocks: [
        {
          t: 'md',
          md: `Explained in our own words, from:

- Randal Bryant and David O’Hallaron, *Computer Systems: A Programmer’s Perspective*, 3rd edition, sections 3.8, 6.2 and 6.5: how a grid lies in memory, and code that suits the cache.
- Brian Kernighan and Dennis Ritchie, *The C Programming Language*, 2nd edition, sections 5.7 and 5.9: grids, and lists of rows.
- The official pages: [Python](https://docs.python.org/3/tutorial/datastructures.html), [Java](https://docs.oracle.com/javase/tutorial/java/nutsandbolts/arrays.html), [JavaScript](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Indexed_collections), [C](https://en.cppreference.com/c/language/array), [C++](https://en.cppreference.com/cpp/language/array), [Go](https://go.dev/doc/effective_go), [Rust](https://doc.rust-lang.org/std/primitive.array.html).`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [cells, memory, walks]
