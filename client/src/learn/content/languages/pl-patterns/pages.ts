import type { Page } from '@/learn/types'

/*
 * Nested loops and patterns (docs/languages/PLAN.md §5): one idea a page. What
 * an id is in the reader's language is in in/<language>.ts.
 */

const rowsColumns: Page = {
  id: 'rows-columns',
  title: 'Rows and columns',
  summary: 'A loop inside a loop: rows, then columns.',
  blocks: [
    { t: 'viz', algo: 'pl-pat-rect', caption: 'Watch the two counters. Try 1 row, then 1 column.' },
    { t: 'syntax', id: 'put', title: 'Print and stay on the line' },
    {
      t: 'lab',
      id: 'rect',
      title: 'Which number is which?',
      ask: { q: 'What does it print?', options: ['`**`, then `**`, then `**`, then `**`', '`****`, then `****`', '`********`'], answer: 1, miss: ['Rows and columns are swapped: the outer loop makes 2 rows.', '', 'The line ends after every row.'], why: 'The outer loop makes 2 rows. For each one the inner loop prints 4 stars, and then the line ends.' },
    },
    { t: 'breakit', id: 'newline', title: 'Two rows of three', say: 'It should print a small rectangle.' },
    {
      t: 'make',
      id: 'rect',
      title: 'Your rectangle',
      task: 'The input is two numbers, rows and columns. Print a rectangle of stars that size.',
      exact: true,
      tests: [
        { input: '2 5\n', output: '*****\n*****\n' },
        { input: '3 3\n', output: '***\n***\n***\n' },
        { input: '1 7\n', output: '*******\n' },
        { input: '4 1\n', output: '*\n*\n*\n*\n' },
      ],
      hints: ['The starter prints one star in each row.', 'The star line needs a loop of its own, inside the first one.', 'That inner loop counts from 1 to cols. The line ends after it.'],
      slips: [
        { id: 'swapped', out: ['**\n**\n**\n**\n**\n', '***\n***\n***\n', '*\n*\n*\n*\n*\n*\n*\n', '****\n'], say: 'Rows and columns have changed places. Which loop makes the rows?' },
        { id: 'each', out: ['*\n*\n*\n*\n*\n*\n*\n*\n*\n*\n', '*\n*\n*\n*\n*\n*\n*\n*\n*\n', '*\n*\n*\n*\n*\n*\n*\n', '*\n*\n*\n*\n'], say: 'The line ends after every star. Which loop should be over before it ends?' },
        { id: 'short', out: ['****\n', '**\n**\n', '', '\n\n\n'], say: 'One row and one star too few. Does each loop still run for its last number?' },
      ],
    },
    { t: 'bridge', id: 'nest', rows: [{ id: 'stay', name: 'Stay on the line' }, { id: 'end', name: 'End the line' }] },
    { t: 'check', ids: ['pt-rect-count', 'pt-rect-order', 'pt-rect-restart'] },
    {
      t: 'deeper',
      title: 'Why nested loops get slow',
      blocks: [
        {
          t: 'md',
          md: `The inner line runs rows × columns times. Ten by ten is 100. A thousand by a thousand is a million, and a third loop inside makes it a thousand million. Counting this is how you tell a fast program from a slow one.

Rows outside, columns inside is not a law. It is the order a screen prints in: left to right, then down.

**Sources.** King, *C Programming: A Modern Approach*, ch. 6. Liang, *Introduction to Java Programming*, "Nested Loops". The Python Tutorial, §4.2, "for Statements".`,
        },
      ],
    },
  ],
}

const triangles: Page = {
  id: 'triangles',
  title: 'Triangles',
  summary: 'The row decides how long it gets.',
  blocks: [
    { t: 'viz', algo: 'pl-pat-triangle', caption: 'See how long each row gets. Try n at 1 and 5.' },
    { t: 'syntax', id: 'upto', title: 'As far as the row number' },
    {
      t: 'lab',
      id: 'down',
      title: 'What if c starts at r?',
      ask: { q: 'What does it print?', options: ['`***`, then `**`, then `*`', '`*`, then `**`, then `***`', '`***`, then `***`, then `***`'], answer: 0, miss: ['', 'That needs a row that grows. Here c starts later each time.', 'c starts at r, not at 1, so the rows differ.'], why: 'The inner loop starts at r and ends at 3. Every row starts one later, so it has one star less.' },
    },
    { t: 'breakit', id: 'zero', title: 'One, two, three', say: 'It should print rows of 1, 2 and 3 stars.' },
    { t: 'arrange', id: 'triangle', title: 'Build the triangle', goal: 'Print a triangle with 1 star in the first row and n in the last.', stdin: '3\n' },
    {
      t: 'make',
      id: 'down',
      title: 'Upside down',
      task: 'The input is n. Print n stars in the first row, then one less in every row, down to 1.',
      exact: true,
      tests: [
        { input: '4\n', output: '****\n***\n**\n*\n' },
        { input: '1\n', output: '*\n' },
        { input: '3\n', output: '***\n**\n*\n' },
      ],
      hints: ['The starter grows. Only the end of the inner loop has to change.', 'For n = 4, rows 1, 2, 3, 4 need 4, 3, 2, 1 stars. Row plus stars is always 5.', 'So row r needs n - r + 1 stars.'],
      slips: [
        { id: 'less', out: ['***\n**\n*\n\n', '\n', '**\n*\n\n'], say: 'One star short in every row, and the last row is empty. How many stars does row 1 need?' },
        { id: 'square', out: ['****\n****\n****\n****\n', '*\n', '***\n***\n***\n'], say: 'Every row has n stars. Where the inner loop stops has to depend on the row.' },
      ],
    },
    { t: 'bridge', id: 'upto', rows: [{ id: 'last', name: 'Up to r, r included' }] },
    { t: 'check', ids: ['pt-tri-total', 'pt-tri-rule', 'pt-tri-swap'] },
    {
      t: 'deeper',
      title: 'Finding the rule for any shape',
      blocks: [
        {
          t: 'md',
          md: `Write a small table: the row number, and how many stars that row has. Then look for what links them.

- **Grows by 1 a row:** r, plus or minus something.
- **Shrinks by 1 a row:** something minus r. Check it on the first row.
- **Grows by 2 a row:** 2 × r, plus or minus something.

A triangle of n rows has n × (n + 1) / 2 stars: put a second one on it upside down, and together they make a rectangle of n by n + 1.

**Sources.** Liang, *Introduction to Java Programming*, "Nested Loops". Knuth, *The Art of Computer Programming*, vol. 1, §1.2.3, on sums. The Python documentation, "Ranges".`,
        },
      ],
    },
  ],
}

const spaces: Page = {
  id: 'pyramids',
  title: 'Spaces and pyramids',
  summary: 'Spaces first, and a shape stands anywhere.',
  blocks: [
    { t: 'viz', algo: 'pl-pat-pyramid', caption: 'The dots are spaces. Try n at 4.' },
    { t: 'syntax', id: 'spaces', title: 'The loop for the spaces' },
    {
      t: 'lab',
      id: 'lean',
      title: 'Which way does it lean?',
      ask: { q: 'What shape does it print?', options: ['A triangle leaning on the left edge', 'A pyramid with its top in the middle', 'A triangle leaning on the right edge', 'A square'], answer: 2, miss: ['The spaces come first and push the stars away from that edge.', 'A pyramid needs 1, 3, 5 stars. Here it is 1, 2, 3.', '', 'The rows have 1, 2 and 3 stars.'], why: 'Each row has n - r spaces and then r stars. Together they are always 3 wide, so every row ends in the same place.' },
    },
    { t: 'breakit', id: 'slope', title: 'Against the right wall', say: 'The right edge should be straight.' },
    {
      t: 'make',
      id: 'pyramid',
      title: 'The pyramid',
      task: 'The input is n. Print a pyramid with n rows: 1 star at the top, then 3, then 5. Print no spaces after the stars.',
      exact: true,
      tests: [
        { input: '3\n', output: '  *\n ***\n*****\n' },
        { input: '1\n', output: '*\n' },
        { input: '5\n', output: '    *\n   ***\n  *****\n *******\n*********\n' },
      ],
      hints: ['The spaces of the starter are right. Count the stars you need: 1, 3, 5.', 'They grow by 2 a row, so the rule starts with 2 * r.', 'Row 1 needs 1 star: 2 * r - 1.'],
      slips: [
        { id: 'even', out: ['  **\n ****\n******\n', '**\n', '    **\n   ****\n  ******\n ********\n**********\n'], say: 'One star too many in every row, so the top is not a single star. What does your formula give for row 1?' },
        { id: 'slope', out: [' *\n  ***\n   *****\n', ' *\n', ' *\n  ***\n   *****\n    *******\n     *********\n'], say: 'The stars are right, but the spaces grow from row to row. They have to shrink.' },
        { id: 'narrow', out: ['  *\n **\n***\n', '*\n', '    *\n   **\n  ***\n ****\n*****\n'], say: 'The rows have 1, 2, 3 stars, so only the left side slopes. How many should row 2 have?' },
      ],
    },
    { t: 'bridge', id: 'repeat', rows: [{ id: 'many', name: 'One star, r times, with no loop' }] },
    { t: 'check', ids: ['pt-pyr-parts', 'pt-pyr-last', 'pt-pyr-after'] },
    {
      t: 'deeper',
      title: 'A diamond is two pyramids',
      blocks: [
        {
          t: 'md',
          md: `Print the pyramid, then print it again upside down without its widest row: the same two inner loops, with r going from n - 1 back to 1.

Judges compare text exactly. Spaces after the last star can't be seen, and may still be marked wrong. That is why no loop prints them here.

**Sources.** Liang, *Introduction to Java Programming*, "Nested Loops". Deitel and Deitel, *C How to Program*, exercises on printing shapes. The Java API, "String.repeat".`,
        },
      ],
    },
  ],
}

const numbers: Page = {
  id: 'number-tables',
  title: 'Numbers in columns',
  summary: 'Print the counters, and line them up.',
  blocks: [
    { t: 'viz', algo: 'pl-pat-numbers', caption: 'The counters write the table. Try n at 5.' },
    { t: 'syntax', id: 'width', title: 'A number in 4 places' },
    {
      t: 'lab',
      id: 'digits',
      title: 'Row or column?',
      ask: { q: 'What does it print?', options: ['`1`, then `22`, then `333`', '`1`, then `12`, then `123`', '`1`, then `23`, then `456`'], answer: 1, miss: ['That is r printed again and again. Here it prints c.', '', 'c starts at 1 again on every row.'], why: 'It prints c, the column, and c starts again at 1 on every row. Printing r would give 1, 22, 333.' },
    },
    { t: 'breakit', id: 'columns', title: 'Three times, four times', say: 'Two rows of a times table that should line up.' },
    {
      t: 'make',
      id: 'table',
      title: 'Times table',
      task: 'The input is n. Print the table from 1 to n, each number in 4 places.',
      exact: true,
      tests: [
        { input: '3\n', output: '   1   2   3\n   2   4   6\n   3   6   9\n' },
        { input: '1\n', output: '   1\n' },
        { input: '5\n', output: '   1   2   3   4   5\n   2   4   6   8  10\n   3   6   9  12  15\n   4   8  12  16  20\n   5  10  15  20  25\n' },
      ],
      hints: ['The starter prints the same row every time. What is missing?', 'Each number depends on the row and on the column.', 'Print r * c instead of c, and keep the 4 places.'],
      slips: [
        { id: 'plus', out: ['   2   3   4\n   3   4   5\n   4   5   6\n', '   2\n', '   2   3   4   5   6\n   3   4   5   6   7\n   4   5   6   7   8\n   5   6   7   8   9\n   6   7   8   9  10\n'], say: 'These are sums. In a times table, row 2, column 3 is 6.' },
        { id: 'width', out: ['1 2 3 \n2 4 6 \n3 6 9 \n', '1 \n', '1 2 3 4 5 \n2 4 6 8 10 \n3 6 9 12 15 \n4 8 12 16 20 \n5 10 15 20 25 \n'], say: 'The numbers are right, but they do not all take 4 places.' },
        { id: 'row', out: ['   1   1   1\n   2   2   2\n   3   3   3\n', '   1\n', '   1   1   1   1   1\n   2   2   2   2   2\n   3   3   3   3   3\n   4   4   4   4   4\n   5   5   5   5   5\n'], say: 'Each row repeats its own number. Row 2, column 3 should be 6. Where does the column come in?' },
      ],
    },
    { t: 'bridge', id: 'width', rows: [{ id: 'four', name: 'At least 4 places' }] },
    { t: 'arrange', id: 'floyd', title: 'Counting on', goal: 'Print 1, then 2 3, then 4 5 6: a new row goes on counting where the last one stopped.', stdin: '3\n' },
    { t: 'check', ids: ['pt-num-cell', 'pt-num-width', 'pt-num-which'] },
    {
      t: 'deeper',
      title: 'What if the number is too long?',
      blocks: [
        {
          t: 'md',
          md: `The width is a minimum. 12345 in 4 places prints all 5 digits and pushes the rest along, because a wrong number would be worse than a crooked table.

**A number that keeps counting.** For 1, then 2 3, then 4 5 6, neither counter fits. Keep a third number outside both loops and add 1 after every print.

**Sources.** Kernighan and Ritchie, *The C Programming Language*, §7.2. King, *C Programming: A Modern Approach*, ch. 3. The Python documentation, "Format Specification Mini-Language". The Rust standard library, "std::fmt".`,
        },
      ],
    },
  ],
}

const frames: Page = {
  id: 'frames',
  title: 'Frames and hollow shapes',
  summary: 'Visit every cell; an if picks what it gets.',
  blocks: [
    { t: 'viz', algo: 'pl-pat-frame', caption: 'Each cell gets one question. Try n at 5, then 2.' },
    { t: 'syntax', id: 'edges', title: 'Is this cell on an edge?' },
    {
      t: 'lab',
      id: 'count',
      title: 'Count before you run',
      ask: { q: 'How many stars does it print?', options: ['16', '8', '12', '4'], answer: 2, miss: ['That is the full square. The four cells inside are spaces.', 'That is the top and bottom rows alone. The sides have stars too.', '', 'Those are the empty cells inside.'], why: 'Two full rows of 4 and two rows with 2 stars each: 8 + 4 = 12.' },
    },
    { t: 'breakit', id: 'corners', title: 'A whole frame', say: 'It should be 4 by 4, with a hole in the middle.' },
    {
      t: 'make',
      id: 'frame',
      title: 'Your frame',
      task: 'The input is n. Print a square of n by n: stars on the edges, spaces inside.',
      exact: true,
      tests: [
        { input: '4\n', output: '****\n*  *\n*  *\n****\n' },
        { input: '5\n', output: '*****\n*   *\n*   *\n*   *\n*****\n' },
        { input: '2\n', output: '**\n**\n' },
        { input: '1\n', output: '*\n' },
      ],
      hints: ['The starter knows two of the four edges.', 'The left edge is column 1. Which column is the right edge?', 'Join two more questions with or: c is 1, c is n.'],
      slips: [
        { id: 'corners', out: ['*  *\n    \n    \n*  *\n', '*   *\n     \n     \n     \n*   *\n', '**\n**\n', '*\n'], say: 'Only the corners are left. "And" wants two edges at once. How many should be enough?' },
        { id: 'hole', out: ['****\n**\n**\n****\n', '*****\n**\n**\n**\n*****\n', '**\n**\n', '*\n'], say: 'The side stars stand together, because nothing was printed inside. An empty place has to be printed too.' },
      ],
    },
    { t: 'bridge', id: 'edges', rows: [{ id: 'any', name: 'One of several is enough' }] },
    { t: 'check', ids: ['pt-frame-inside', 'pt-frame-diagonal', 'pt-frame-else'] },
    {
      t: 'deeper',
      title: 'One question, many shapes',
      blocks: [
        {
          t: 'md',
          md: `Keep the loops and change only the question:

- **r equals c** draws a line from the top left to the bottom right.
- **r + c equals n + 1** draws the other diagonal. Both together make an X.
- **r + c is even** draws a chessboard.

Any picture you can describe cell by cell can be printed this way. Games and images are drawn with the same two loops over rows and columns.

**Sources.** Liang, *Introduction to Java Programming*, "Nested Loops". Matthes, *Python Crash Course*, on loops and drawing grids. The Go Tour, "Exercise: Slices", which draws a picture this way.`,
        },
      ],
    },
  ],
}

export const pages: Page[] = [rowsColumns, triangles, spaces, numbers, frames]
