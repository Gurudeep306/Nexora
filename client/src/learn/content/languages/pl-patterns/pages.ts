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
    {
      t: 'start',
      title: 'Something that repeats inside something that repeats',
      scene: 'Lay a floor: 3 rows of 4 tiles. You lay four side by side, move down, and lay four more. How would you tell somebody else to do it?',
      before: 'You could print each row by hand: four stars, four stars, four stars.',
      trouble: 'It fits this floor only. For 10 rows of 25 you would type everything again.',
      idea: 'Let one loop do the **rows**. Inside it, a second loop does the **columns** of that one row.',
      like: [
        ['steps', 'Move down one row', 'the **outer** loop, `r`'],
        ['square', 'Lay the next tile', 'the **inner** loop, `c`'],
        ['grid', 'The finished floor', 'rows times columns'],
      ],
      terms: [
        ['Row', 'What stands side by side.'],
        ['Column', 'What stands one under the other.'],
      ],
    },
    { t: 'viz', algo: 'pl-pat-rect', caption: 'Watch the two counters. Try 1 row, then 1 column.' },
    { t: 'syntax', id: 'put', title: 'Print and stay on the line' },
    {
      t: 'recipe',
      title: 'How to build it',
      steps: [
        ['Write the loop for the rows.', 'The screen is written from top to bottom, one row after another.'],
        ['Inside it, write the loop for the columns.', 'It runs from its start again in every row.'],
        ['In the inner loop, print one cell, without a line end.', 'The next cell belongs beside it.'],
        ['After the inner loop, end the line.', 'Now the row is full, and not before.'],
      ],
    },
    {
      t: 'worked',
      title: 'Two rows of three',
      goal: 'The same two loops with smaller numbers.',
      algo: 'pl-pat-rect',
      input: { rows: '2', cols: '3' },
    },
    {
      t: 'lab',
      id: 'rect',
      title: 'Which number is which?',
      ask: { q: 'What does it print?', options: ['`**`, then `**`, then `**`, then `**`', '`****`, then `****`', '`********`'], answer: 1, miss: ['Rows and columns are swapped: the outer loop makes 2 rows.', '', 'The line ends after every row.'], why: 'The outer loop makes 2 rows. For each one the inner loop prints 4 stars, and then the line ends.' },
    },
    {
      t: 'use',
      good: [
        ['Tables and calendars', 'Weeks go down, days go across.'],
        ['Pictures', 'A picture is rows of dots, and a program visits them in the same way.'],
      ],
      avoid: [
        'You need one line only, or the cells don’t depend on rows. One loop is enough.',
      ],
    },
    { t: 'breakit', id: 'newline', title: 'Two rows of three', say: 'It should print a small rectangle.' },
    {
      t: 'recap',
      mistakes: [
        ['Using the same counter for both loops.', { any: 'Inside, you can’t reach the number of the row any more.', java: 'The compiler refuses the second one.' }, 'Two loops, two names: `r` and `c`.'],
        ['Mixing up rows and columns.', '3 by 4 comes out as 4 by 3.', 'Outer loop: how many lines. Inner loop: how long each is.'],
      ],
      points: [
        'The outer loop counts rows, the inner one columns.',
        'The inner loop starts again for every row.',
        'End the line after the inner loop.',
        'Cells: rows times columns.',
      ],
    },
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
    {
      t: 'start',
      title: 'When every row is different',
      scene: 'Chairs for a photo: one in the first row, two in the second, three in the third. How many does row 20 need? You know at once.',
      before: 'You could write a loop for each row, each with its own number.',
      trouble: 'Twenty rows, twenty loops. And you know the rule, but the program doesn’t say it.',
      idea: 'Let the row number decide **how far** the inner loop goes. Row `r` gets `r` stars.',
      like: [
        ['number', '“I am row 3”', 'the counter `r`'],
        ['people', 'So three chairs here', 'the inner loop runs to `r`'],
        ['cone', 'The whole photo', 'a **triangle**'],
      ],
    },
    { t: 'viz', algo: 'pl-pat-triangle', caption: 'See how long each row gets. Try n at 1 and 5.' },
    { t: 'syntax', id: 'upto', title: 'As far as the row number' },
    {
      t: 'recipe',
      title: 'How to find the rule of a shape',
      steps: [
        ['Number the rows from 1.', 'The rule is a sentence about this number.'],
        ['Count the stars in the first three rows.', 'Three numbers show a pattern: 1, 2, 3 or 3, 2, 1.'],
        ['Write the count with `r` and `n`.', '1, 2, 3 is `r`. 3, 2, 1 is `n - r + 1`.'],
        ['Test the rule on the first and the last row.', 'If both are right, the middle nearly always is.'],
      ],
    },
    {
      t: 'worked',
      title: 'A triangle with three rows',
      goal: 'Watch how far the inner loop goes.',
      algo: 'pl-pat-triangle',
      input: { n: '3' },
    },
    {
      t: 'lab',
      id: 'down',
      title: 'What if c starts at r?',
      ask: { q: 'What does it print?', options: ['`***`, then `**`, then `*`', '`*`, then `**`, then `***`', '`***`, then `***`, then `***`'], answer: 0, miss: ['', 'That needs a row that grows. Here c starts later each time.', 'c starts at r, not at 1, so the rows differ.'], why: 'The inner loop starts at r and ends at 3. Every row starts one later, so it has one star less.' },
    },
    {
      t: 'use',
      good: [
        ['Everybody plays everybody', 'Team 2 plays 1, team 3 plays 1 and 2: each match once, and that is a triangle.'],
        ['Comparing all pairs', 'Each item is compared only with the ones before it.'],
      ],
      avoid: [
        'All rows are equally long. Then the inner loop needs its own fixed number.',
      ],
    },
    { t: 'breakit', id: 'zero', title: 'One, two, three', say: 'It should print rows of 1, 2 and 3 stars.' },
    {
      t: 'recap',
      mistakes: [
        ['Letting the inner loop run to `n`.', 'A square comes out.', 'The limit is `r`, the number of the row.'],
        ['Trying `n - r` for a triangle that gets smaller.', 'The last row is empty, and each row has one star too few.', 'Count: row 1 has n stars, so it is `n - r + 1`.'],
      ],
      points: [
        'The row number sets the limit of the inner loop.',
        'Growing: `r`. Shrinking: `n - r + 1`.',
        'Check the first row and the last.',
      ],
    },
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
    {
      t: 'start',
      title: 'How to begin in the middle',
      scene: 'You want to write a title in the middle of a page, on a typewriter. It always begins at the left. So you press the space key first.',
      before: 'You could type each row of the pyramid by hand, with the spaces you see.',
      trouble: 'It is right for 3 rows. For 7 rows every line needs another number of spaces, and you count them all again.',
      idea: 'A row has **two parts**: first the spaces that push, then the stars. Each part has its own loop and its own rule.',
      like: [
        ['keyboard', 'Pressing the space key', 'the first inner loop: `n - r` **spaces**'],
        ['star', 'Then the visible part', 'the second inner loop: the **stars**'],
        ['undo', 'Back to the left edge', 'the **end of the line**'],
      ],
    },
    { t: 'viz', algo: 'pl-pat-pyramid', caption: 'The dots are spaces. Try n at 4.' },
    { t: 'syntax', id: 'spaces', title: 'The loop for the spaces' },
    {
      t: 'recipe',
      title: 'How to place a shape',
      steps: [
        ['Write one row as “so many spaces, so many stars”.', 'Every row is then two numbers.'],
        ['Make a small table: row, spaces, stars.', 'The two rules show in its columns.'],
        ['Write a loop for the spaces, then one for the stars.', 'They come in this order on the screen.'],
        ['End the line. Print nothing after the stars.', 'You can’t see spaces there, but a judge can.'],
      ],
    },
    {
      t: 'worked',
      title: 'The smallest pyramid',
      goal: 'Two rows: one space and one star, then three stars.',
      algo: 'pl-pat-pyramid',
      input: { n: '2' },
    },
    {
      t: 'lab',
      id: 'lean',
      title: 'Which way does it lean?',
      ask: { q: 'What shape does it print?', options: ['A triangle leaning on the left edge', 'A pyramid with its top in the middle', 'A triangle leaning on the right edge', 'A square'], answer: 2, miss: ['The spaces come first and push the stars away from that edge.', 'A pyramid needs 1, 3, 5 stars. Here it is 1, 2, 3.', '', 'The rows have 1, 2 and 3 stars.'], why: 'Each row has n - r spaces and then r stars. Together they are always 3 wide, so every row ends in the same place.' },
    },
    {
      t: 'use',
      good: [
        ['Headings in the middle', 'Half of the free room goes in front, as spaces.'],
        ['Outlines', 'Each level moves in by a few more spaces, like the lines inside an if.'],
      ],
      avoid: [
        'Your language can repeat a text or fill it with spaces. For real work that is shorter; the table below shows it.',
      ],
    },
    { t: 'breakit', id: 'slope', title: 'Against the right wall', say: 'The right edge should be straight.' },
    {
      t: 'recap',
      mistakes: [
        ['Forgetting the last row, which has no spaces.', 'The whole shape stands one place too far to the right.', 'Row n has `n - n`, so 0 spaces.'],
        ['Adding one star per row to a pyramid.', 'It leans to one side.', 'It grows on both sides: 1, 3, 5, which is `2 * r - 1`.'],
      ],
      points: [
        'First the spaces, then the stars.',
        'Spaces: `n - r`. Stars: `2 * r - 1`.',
        'The spaces shrink while the stars grow.',
        'Nothing after the last star.',
      ],
    },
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
    {
      t: 'start',
      title: 'A table that writes itself',
      scene: 'A child wants the times tables on the wall, 1 to 10. That is a hundred sums, and every one is row times column.',
      before: 'You could work out all hundred and type them in.',
      trouble: 'One slip among a hundred numbers, and a child learns it wrong. And 7 and 56 don’t line up.',
      idea: 'Print the **counters** instead of stars. Row and column already know every number in the table.',
      like: [
        ['book', 'The row of the 7', '`r`'],
        ['pin', 'The column of the 8', '`c`'],
        ['calculator', 'Where they meet: 56', '`r * c`, in a fixed **width**'],
      ],
    },
    { t: 'viz', algo: 'pl-pat-numbers', caption: 'The counters write the table. Try n at 5.' },
    { t: 'syntax', id: 'width', title: 'A number in 4 places' },
    {
      t: 'recipe',
      title: 'How to fill a table',
      steps: [
        ['Write the two loops as before.', 'The table is a rectangle, like the floor of tiles.'],
        ['Ask what the cell at row r, column c should show.', 'The answer is a small sum with `r`, `c` or both.'],
        ['Print it with a fixed width.', '9 and 10 differ in length. The width keeps the columns straight.'],
        ['End the line after the inner loop.', 'The next row starts at the left again.'],
      ],
    },
    {
      t: 'worked',
      title: 'The table up to 3',
      goal: 'Nine cells, each one row times column.',
      algo: 'pl-pat-numbers',
      input: { n: '3' },
    },
    {
      t: 'lab',
      id: 'digits',
      title: 'Row or column?',
      ask: { q: 'What does it print?', options: ['`1`, then `22`, then `333`', '`1`, then `12`, then `123`', '`1`, then `23`, then `456`'], answer: 1, miss: ['That is r printed again and again. Here it prints c.', '', 'c starts at 1 again on every row.'], why: 'It prints c, the column, and c starts again at 1 on every row. Printing r would give 1, 22, 333.' },
    },
    {
      t: 'use',
      good: [
        ['Price lists', '1 to 10 copies across, paper sizes down: each cell is a small sum.'],
        ['Timetables and seat plans', 'Row and number together name one place.'],
      ],
      avoid: [
        'The numbers follow no rule, such as marks or prices from a shop. Then they come from a list or a file.',
      ],
    },
    { t: 'breakit', id: 'columns', title: 'Three times, four times', say: 'Two rows of a times table that should line up.' },
    {
      t: 'recap',
      mistakes: [
        ['Printing `r` where you mean `c`.', 'The row 222 and not 123.', '`r` stays the same along a row, `c` changes.'],
        ['Choosing the width by the first row.', 'It fits 1 to 9. With 100 the columns stick together.', 'Take the longest number, plus one place.'],
      ],
      points: [
        '`r` stays the same in a row, `c` moves on.',
        'Each cell is a sum of `r` and `c`.',
        'A fixed width keeps the columns straight.',
        'The longest number decides the width.',
      ],
    },
    { t: 'arrange', id: 'floyd', title: 'Counting on', goal: 'Print 1, then 2 3, then 4 5 6: a new row goes on counting where the last one stopped.', stdin: '3\n' },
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
    {
      t: 'start',
      title: 'Stars on the edge, nothing inside',
      scene: 'A picture frame is wood around the edge and empty in the middle. Walk over every square: is it on the edge? Wood. If not: nothing.',
      before: 'You could print the first row, the middle rows and the last row in three different ways.',
      trouble: 'Three pieces of code for one shape. And a cross or a diagonal would need new ones again.',
      idea: 'Visit **every** cell with the same two loops. An `if` decides what it gets.',
      like: [
        ['grid', 'Every square of the picture', 'the two **loops**'],
        ['question', '“On the edge?”', 'the **condition**'],
        ['box', 'Wood or empty', 'a star or a **space**'],
      ],
    },
    { t: 'viz', algo: 'pl-pat-frame', caption: 'Each cell gets one question. Try n at 5, then 2.' },
    { t: 'syntax', id: 'edges', title: 'Is this cell on an edge?' },
    {
      t: 'recipe',
      title: 'How to draw any shape',
      steps: [
        ['Walk over the whole square.', 'Every cell gets its turn, also those that stay empty.'],
        ['Say in words which cells get a star.', '“In the first row, or the last, or the first column, or the last.”'],
        ['Turn each part into a question about r and c.', '`r == 1` is the first row, `c == n` the last column.'],
        ['Print a space for a no.', 'Without it the stars behind move to the left.'],
      ],
    },
    {
      t: 'worked',
      title: 'The smallest frame with a hole',
      goal: '3 by 3: only the middle stays empty.',
      algo: 'pl-pat-frame',
      input: { n: '3' },
    },
    {
      t: 'lab',
      id: 'count',
      title: 'Count before you run',
      ask: { q: 'How many stars does it print?', options: ['16', '8', '12', '4'], answer: 2, miss: ['That is the full square. The four cells inside are spaces.', 'That is the top and bottom rows alone. The sides have stars too.', '', 'Those are the empty cells inside.'], why: 'Two full rows of 4 and two rows with 2 stars each: 8 + 4 = 12.' },
    },
    {
      t: 'use',
      good: [
        ['Game boards', 'Walls around the field: the same question for each cell.'],
        ['Chess boards', 'Dark or light? Add row and column, and look whether the sum is even.'],
      ],
      avoid: [
        'A very large square with only a thin outline. You would visit millions of cells for a few stars.',
      ],
    },
    { t: 'breakit', id: 'corners', title: 'A whole frame', say: 'It should be 4 by 4, with a hole in the middle.' },
    {
      t: 'recap',
      mistakes: [
        ['Forgetting the space on a no.', 'The right edge slides to the left.', 'Every cell prints exactly one character.'],
        ['Asking about `c` twice and never about `r`.', 'Two posts, and no top or bottom.', 'Four edges, four questions.'],
      ],
      points: [
        'Two loops visit every cell.',
        'One question decides what it gets.',
        'Each cell prints one character, a space too.',
        'Another question gives another shape.',
      ],
    },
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
