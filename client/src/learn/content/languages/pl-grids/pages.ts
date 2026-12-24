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
      scene: 'A times table hangs on the wall. For 3 times 2, you go to the row of 3, and then along to the 2. There stands 6.',
      before: 'Without a grid, every row is a list with its own name: `row0`, `row1`, `row2`.',
      trouble: 'A loop can’t walk from one name to the next. And one more row means changing the program.',
      idea: 'Make **a row of rows**. The first number picks a whole row. The second picks one place in it.',
      like: [
        ['table', 'The table on the wall', 'the **grid** `g`'],
        ['list', 'The row of 3', '`g[2]`, the third row'],
        ['target', 'The 6, where row and column meet', '`g[2][1]`'],
      ],
      but: 'The wall begins at 1, the program at 0. So 3 times 2 is at `g[2][1]`.',
      terms: [
        ['Row', 'A line from left to right.'],
        ['Column', 'A line from top to bottom.'],
      ],
    },
    { t: 'viz', algo: 'pl-grid-story-wall', caption: 'Then try 2 times 5. What happens when you turn it round?' },
    {
      t: 'reason',
      steps: [
        ['How do I say where the 6 stands?', '“Row of 3, and along to 2.” One number is not enough: every row has a second place.'],
        ['Do both numbers do the same thing?', 'No. The first one picks a whole row. The second picks a place inside that row.'],
        ['And what is a row, by itself?', 'Four values side by side. I know that already: it is a list.'],
        ['So what is the whole table?', 'Three rows, one under the other. A list again, but each of its items is itself a list.'],
        ['How do I visit every place once?', 'For each row, go through all its places. That is a loop in a loop.'],
        ['What do I call it?', 'A list whose items are rows: a **grid**, or a two-dimensional array. I read it with two numbers, the row first.'],
      ],
    },
    { t: 'viz', algo: 'pl-grid-cell', caption: 'The row first, then the column.' },
    { t: 'syntax', id: 'cells', title: 'A row of rows' },
    {
      t: 'recipe',
      title: 'How to build and read a grid, and why',
      steps: [
        ['Decide how many rows there are, and how many columns.', 'Mix them up, and you read the wrong place or leave the grid.'],
        [
          { any: 'Make every row on its own.', c: 'Write both sizes down: `int g[3][4]`.', rust: 'Give every row the same number of places.' },
          { any: 'A change in one row must not show up in another.', c: 'C needs the number of columns to know where a row begins.', rust: 'In an array of arrays, all rows have the same type, and so the same length.' },
        ],
        ['Read with the row first: `g[r][c]`.', '`g[r]` is a whole row. Then `[c]` picks from that row.'],
        ['For every place, put a loop in a loop: rows outside, columns inside.', 'The inner loop finishes one row before the outer loop takes the next.'],
      ],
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
      t: 'worked',
      title: 'The times table, row by row',
      goal: 'Fill 3 rows of 4 with (r + 1) × (c + 1). Then read row 2, column 1.',
      lab: 'table',
      rows: [
        { do: 'In row 0, r + 1 is 1. So the row holds 1 times 1, 2, 3 and 4.', now: { 'g[0]': '1 2 3 4' }, out: { any: '1 2 3 4', go: '[1 2 3 4]', rust: '[1, 2, 3, 4]' } },
        { do: 'In row 1, everything is multiplied by 2.', now: { 'g[1]': '2 4 6 8' }, out: { any: '2 4 6 8', go: '[2 4 6 8]', rust: '[2, 4, 6, 8]' } },
        { do: 'In row 2, by 3.', now: { 'g[2]': '3 6 9 12' }, out: { any: '3 6 9 12', go: '[3 6 9 12]', rust: '[3, 6, 9, 12]' } },
        { do: 'First pick row 2: 3, 6, 9, 12. Then place 1 in it: the 6.', now: { 'g[2][1]': '6' }, out: 'g[2][1] is 6' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A seat in the cinema',
          ask: 'You sit in the third row, fifth seat. Your friend sits right behind you. Which place is that, counted from 0?',
          work: ['Third row, fifth seat: skip 2 rows and 4 seats, so row 2, seat 4.', 'Behind you is one row further. The seat number stays.', 'So row 3, seat 4.'],
          answer: '`g[3][4]`. Down changes the first number, sideways the second.',
        },
        {
          title: 'The four neighbours',
          ask: 'You stand on row 1, column 2 of a board. Which are the places above, below, left and right?',
          work: ['Above and below: the row changes by one. (0, 2) and (2, 2).', 'Left and right: the column changes by one. (1, 1) and (1, 3).', 'At the edge, one of them may not exist: check it first.'],
          answer: '(0, 2), (2, 2), (1, 1) and (1, 3).',
        },
        {
          title: 'The last corner',
          ask: 'A grid has 3 rows of 4. Which two numbers lead to its very last item?',
          algo: 'pl-grid-cell',
          input: { r: '2', c: '3' },
          answer: '2 and 3: each is one less than how many there are.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Photos', 'A picture is rows and columns of coloured dots. The library OpenCV asks for a dot by its row and column.'],
        ['Board games', 'A chess program can keep its board as 8 rows of 8 squares.'],
        ['Timetables', 'One row for each hour, one column for each day.'],
      ],
      avoid: ['Nearly all places are empty, such as three pieces on a huge board. A map from place to piece is smaller.', 'You have only one line of values. A plain list is enough.'],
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
        [
          { any: 'Writing `g[r, c]`, as in mathematics.' },
          {
            any: 'The compiler refuses.',
            python: 'A TypeError: a list wants one number, not a pair.',
            js: 'You get the whole row c. The comma throws r away.',
            c: 'You get the whole row c. The comma throws r away.',
            cpp: 'You get the whole row c: the comma throws r away. Some newer compilers refuse.',
          },
          'Two pairs of brackets: `g[r][c]`.',
        ],
        ['Taking x for the first number, because x comes before y.', 'The picture lies on its side.', 'y says how far down, so it is the row: `g[y][x]`.'],
      ],
      points: [
        'The row first, then the column.',
        'Both start at 0. The last corner is `g[rows - 1][cols - 1]`.',
        '`g[r]` alone is a whole row.',
        'Every place once: a loop over the rows, and inside it one over the columns.',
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
      title: 'How a grid fits into one long line',
      scene: 'A sheet has 12 stamps, 3 rows of 4. You cut it into rows and lay them end to end. Where is the second stamp of the third row now?',
      before: 'You could keep every row by itself: first find the row, then the place in it.',
      trouble: 'Rows made one by one may lie far apart. For a picture with thousands of rows, that costs time and room.',
      idea: 'Lay the rows **end to end in one list**. Skip the full rows before yours, then a few more places.',
      like: [
        ['scissors', 'The rows, laid end to end', 'the one long list `line`'],
        ['skip', 'Skip two rows of 4', '`r * cols`'],
        ['plus', 'Then one stamp more', '`+ c`'],
      ],
      terms: [['Width', 'How long one row is: the number of columns.']],
    },
    { t: 'viz', algo: 'pl-grid-story-stamps', caption: 'Watch how many you skip. Then take the first stamp of row 1.' },
    {
      t: 'reason',
      steps: [
        ['Memory has no rows. How do I put a table in it?', 'It is one long line of places. So the rows must go in one behind the other.'],
        ['Is it still clear where a row begins?', 'Yes, if all the rows are equally long. After 4 places the second one begins, after 8 the third.'],
        ['I want row 2, column 1. What lies before it?', 'Two whole rows, and one item of its own row.'],
        ['Can I count that without walking?', 'Two rows of 4 are 8 places. One more makes 9. A multiplication and an addition, however large the table is.'],
        ['And from 9 back to row and column?', 'How many full fours fit into 9? Two, and 1 is left over. So row 2, column 1.'],
        ['What is this way of storing called?', 'Row after row in one line, found with row × width + column: **row-major order**.'],
      ],
    },
    { t: 'viz', algo: 'pl-grid-line', caption: 'Rows and columns are your idea. Memory only knows positions.' },
    { t: 'syntax', id: 'flat', title: 'One sum: row and column to position' },
    {
      t: 'recipe',
      title: 'From row and column to position, and back',
      steps: [
        ['Find the width: how many items one row has.', 'It is the distance from one row to the next.'],
        ['Multiply the row by the width.', 'That skips all the full rows that come before.'],
        ['Add the column.', 'Now you stand on the right item of your row.'],
        ['Back again: divide the position by the width.', 'The whole part counts the full rows, so it is the row. The remainder is the column.'],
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
      title: 'The second stamp of the third row',
      goal: 'The numbers 1 to 12 stand for 3 rows of 4. Find row 2, column 1.',
      lab: 'flat',
      rows: [
        { do: 'One row holds 4 numbers. Counting from 0, we want row 2 and column 1.', now: { cols: '4', r: '2', c: '1' } },
        { do: 'Skip two rows of 4, which is 8 places. Then 1 more: 2 × 4 + 1.', now: { p: '9' } },
        { do: 'Print the position.', out: 'position 9' },
        { do: 'Read the list at 9. The first number is at 0, so this is the tenth.', out: 'item 10' },
      ],
    },
    {
      t: 'tries',
      items: [
        {
          title: 'A calendar page',
          ask: 'A page shows weeks of 7 days, counted from 0. Which place in the line is week 3, day 2?',
          work: ['The width is 7.', 'Three full weeks come before it: 3 × 7 = 21.', 'Then 2 more: 23.'],
          answer: '23.',
        },
        {
          title: 'Back to the board',
          ask: 'A chess program calls the squares 0 to 63, eight in a row. Where is square 27?',
          work: ['27 divided by 8 is 3, because 3 × 8 = 24.', '3 is left over.', 'So row 3, column 3.'],
          answer: 'Row 3, column 3, counted from 0.',
        },
        {
          title: 'The first of a row',
          ask: 'Two rows of three. Where is the first item of the second row?',
          algo: 'pl-grid-line',
          input: { r: '1', c: '0' },
          answer: { any: 'At position 3: a whole row comes before it, and nothing of its own row.', python: 'In a line: position 3. Python’s list of rows works differently: first to the row, then to place 0 in it.', java: 'In a line: position 3. Java’s array of rows works differently: first to the row, then to place 0 in it.', js: 'In a line: position 3. JavaScript’s array of rows works differently: first to the row, then to place 0 in it.' },
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Pictures in a web page', 'A canvas hands you all its dots as one long row, with four numbers for each dot.'],
        ['Tables of numbers', 'NumPy keeps a new table in one block, row after row, and works out the place with such a sum.'],
        ['Seats and squares', 'Chess programs often number the squares 0 to 63. Square 9 is row 1, column 1.'],
      ],
      avoid: ['The rows have different lengths. Then no single width fits: keep the rows apart.', 'The grid is small, and reading the code matters more: `g[r][c]` is clearer.'],
    },
    { t: 'breakit', id: 'wrong-width', title: 'Row 2, column 1', say: 'The numbers 1 to 12 lie in 3 rows of 4, and it looks up one of them. It should print 10.' },
    {
      t: 'recap',
      mistakes: [
        ['Asking for column 4 when a row has 4 places.', 'No error: you get the first item of the next row.', 'The columns are 0 to 3. Check the column yourself.'],
        ['Putting in row and column as people count them, from 1.', 'You land one row and one place too far.', 'Take 1 off both numbers first.'],
      ],
      points: [
        'Position = row × width + column.',
        'Row = position divided by the width, without the rest. Column = the rest.',
        'The number of rows is never part of the sum.',
        'All the rows must have the same length.',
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
      title: 'Why the order of two loops matters',
      scene: 'You count the books on two long shelves. Do you finish one shelf and then take the other, or run between them for every book?',
      before: 'Both ways visit each place once and give the same total. So you could pick either one.',
      trouble: 'In a very large grid, running from row to row can be several times slower. The answer never shows it.',
      idea: 'The **outer** loop changes slowly, the **inner** one quickly. With the rows outside, you finish a row before you leave it.',
      like: [
        ['library', 'Finish one shelf, then the next', '**rows** outside, columns inside'],
        ['swap', 'Run between the shelves', '**columns** outside, rows inside'],
        ['number', 'The number of books', 'the total: the same both ways'],
      ],
      terms: [
        ['Outer loop, inner loop', 'The inner one runs completely in every pass of the outer one.'],
        ['Diagonal', 'The places from corner to corner, where row and column are equal.'],
      ],
    },
    { t: 'viz', algo: 'pl-grid-story-shelves', caption: 'Count how often you run. Then finish a shelf first.' },
    {
      t: 'reason',
      steps: [
        ['Does it matter in which order I count?', 'Not for the total. Every book is counted once, whichever way I go.'],
        ['Then what is different?', 'The way between two books. The next one is right beside me, or it is on the other shelf.'],
        ['What is “right beside” in memory?', 'The next item of the same row. The one below it is a whole row away.'],
        ['Why does the computer care?', 'It fetches a whole piece of memory at a time. The neighbours are then already here, and the others must be fetched again.'],
        ['So which loop goes outside?', 'The one that should change rarely. Rows outside: I change the row only when it is finished.'],
        ['And if I need a total for each column?', 'Then the question decides. Going row by row is **row-major** walking, going down the columns is **column-major**.'],
      ],
    },
    { t: 'viz', algo: 'pl-grid-walk', caption: 'Watch “row changes” in the second walk.' },
    { t: 'syntax', id: 'walk', title: 'Two loops, one inside the other' },
    {
      t: 'recipe',
      title: 'How to choose the order, and why',
      steps: [
        ['Ask what one line of your answer is about: a row, or a column?', 'That one gets the outer loop, because it is finished one at a time.'],
        ['Does it make no difference? Take the rows outside.', 'The items of a row lie side by side in memory, so the next one is near.'],
        ['Set a total for each row or column to 0 inside the outer loop.', 'Above both loops, it would never start again.'],
        ['Write `g[r][c]` in both orders.', 'Only the loops change places. The row is still the first number.'],
      ],
    },
    {
      t: 'worked',
      title: 'Two rows of two, walked both ways',
      goal: 'The same four numbers. Count how often each walk changes rows.',
      algo: 'pl-grid-walk',
      input: { cols: '2' },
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
      t: 'tries',
      items: [
        {
          title: 'Rain',
          ask: 'Rows are days, columns are towns: 1 2 3 and 4 5 6. How much rain fell in each town?',
          work: ['One answer for each **town**, so the columns belong outside.', 'Column 0: 1 + 4 = 5.', 'Column 1: 2 + 5 = 7.', 'Column 2: 3 + 6 = 9.'],
          answer: '5, 7 and 9. The total starts at 0 again for each town.',
        },
        {
          title: 'The other diagonal',
          ask: 'In a 3 by 3 board, one diagonal is (0,0), (1,1), (2,2). Which places are on the other one?',
          work: ['It begins at the top right: row 0, column 2.', 'One row down, one column left: (1, 1), then (2, 0).', 'Row and column always add up to 2.'],
          answer: '(0,2), (1,1), (2,0). The column is n − 1 − row.',
        },
        {
          title: 'Only one row',
          ask: 'A grid has 1 row and 5 columns. How often do the two walks change rows?',
          work: ['Rows outside: one row, so never.', 'Columns outside: after each item the next column begins, but still in the same row.', 'There is no other row to go to.'],
          answer: 'Never, both ways. The order only matters when there are several rows and columns.',
        },
      ],
    },
    {
      t: 'use',
      good: [
        ['Working on a picture', 'Every dot is visited. Go’s own example for pictures says to loop over the rows outside, for this very reason.'],
        ['A total for each shop', 'One row for each day, one column for each shop: here the shops belong outside.'],
        ['Noughts and crosses', 'Three rows, three columns and two diagonals: eight short walks find a winner.'],
      ],
      avoid: ['You need one single place. Read `g[r][c]` directly, without a loop.', 'The grid is small. Choose the order that is easiest to read.'],
    },
    { t: 'breakit', id: 'wrong-end', title: 'Add them all', say: 'The rows are 1, 2, 3 and 4, 5, 6. It should print 21.' },
    {
      t: 'recap',
      mistakes: [
        ['Turning the numbers round together with the loops: `g[c][r]`.', 'You read the grid on its side. If it isn’t square, you leave it.', 'Turn only the loops. It stays `g[r][c]`.'],
        ['Starting a new line inside the inner loop.', 'Every item stands on a line of its own.', 'The new line comes after the inner loop, once for each row.'],
      ],
      points: [
        'The inner loop finishes before the outer one takes a step.',
        'Rows outside: few row changes.',
        'One answer for each column: columns outside.',
        'The diagonal needs only one loop: `g[i][i]`.',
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
