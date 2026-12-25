import type { Page } from '../../../types'

/* Backtracking, lessons 5–8, the cheatsheet and the chapter test. */

export const nQueens: Page = {
  id: 'n-queens',
  title: 'N-queens',
  summary: 'Place n queens so none attacks another: one per row, and O(1) attack checks.',
  minutes: 22,
  blocks: [
    {
      t: 'md',
      md: 'Put 4 queens on a 4 × 4 chessboard so that no two share a row, a column or a diagonal. Trying every way to place 4 queens on 16 squares means 1,820 boards. Can we look at far fewer?',
    },
    {
      t: 'why',
      problem: 'Each piece you place takes squares away from all the others. You need a full set of pieces in which nobody disturbs anybody.',
      first: 'Try every way to choose 4 squares out of 16, and check each board for clashes.',
      hurts: '1,820 boards for size 4. For the normal 8 × 8 board it is over 440 crore, and almost every one is wrong after two queens.',
      idea: 'Place **one queen at a time, one per row**, and refuse an attacked square at once. When a row has no safe square, move the queen before it.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Diagonal', md: 'A slanting line of squares. Each square lies on one "/" and one "\\" diagonal.' },
        { term: 'Attack', md: 'A queen attacks every square on her row, her column and her two diagonals.' },
        { term: 'Safe square', md: 'A square that no queen placed so far attacks.' },
      ],
    },
    { t: 'viz', algo: 'bk-queen-reach', caption: 'One queen on a 4 × 4 board. Watch how few squares she leaves for the others.' },
    {
      t: 'md',
      md: 'One queen already takes more than half of a small board. Now place them one by one, and get stuck on purpose.',
    },
    {
      t: 'steps',
      title: 'Get stuck once, by hand (4 × 4 board)',
      items: [
        { title: 'Row 0', md: 'Put a queen in the corner, column 0.' },
        { title: 'Row 1', md: 'Column 0 is attacked, and column 1 lies on her diagonal. Try column 2.' },
        { title: 'Row 2', md: 'Column 0 is taken from above. Columns 1, 2 and 3 are attacked by the second queen. No safe square.' },
        { title: 'What this tells us', md: 'No queen in rows 2 and 3 can repair this, so we need not try any. Go back to row 1 and use column 3.' },
      ],
    },
    {
      t: 'viz',
      algo: 'bk-queens',
      caption: 'One queen per row. A refused square shows the queen that attacks it.',
      ask: [{ at: 'remove', nth: 1, q: 'bk-q-queens-why-back' }],
    },
    {
      t: 'think',
      items: [
        { ask: 'Where do most of the 1,820 boards go wrong?', md: 'Two queens share a row. I could rule all of those out before I start.' },
        { ask: 'How?', md: 'Give each row exactly one queen. Now I only choose a column, 4 × 4 × 4 × 4 = 256 boards.' },
        { ask: 'Must I finish a board to see that it is bad?', md: 'No. Two queens that attack each other stay that way, whatever comes later.' },
        { ask: 'What if a row has no safe square?', md: 'Then an earlier queen is wrong. The nearest one is the first to move.' },
        { ask: 'So what is the method?', md: 'Place row by row, refuse attacked squares at once, and step back when stuck. This is backtracking for **N-queens**.' },
      ],
    },
    {
      t: 'md',
      md: 'Two queens can never share a row, so give **each row one queen** and only choose its column. A square is safe when no earlier queen is in the same column or diagonal: same diagonal means `|row − r| = |col − c|`. When a row has no safe square, the queen above it was wrong: go back and move it.',
    },
    {
      t: 'idea',
      md: 'Encode a rule into the shape of the search (one queen per row), then check the remaining rules as each queen is placed.',
      points: ['Row by row: n levels, n columns each', 'Refuse a square the moment it is attacked', 'A dead row sends you back one row'],
    },
    {
      t: 'md',
      md: 'Checking every earlier queen costs O(row). Three flag arrays make it O(1): one per **column**, one per **"/" diagonal** (`row + col` is constant on it) and one per **"\\" diagonal** (`row − col` is constant).',
    },
    {
      t: 'steps',
      title: 'Name the lines through square (2, 1)',
      items: [
        { title: 'Its column', md: 'Column 1. One flag for the whole column.' },
        { title: 'Its "/" diagonal', md: 'Row + column = 3. The squares (0, 3), (1, 2) and (3, 0) also give 3.' },
        { title: 'Its "\\" diagonal', md: 'Row − column = 1. The squares (1, 0) and (3, 2) also give 1.' },
        { title: 'Three quick looks', md: 'If any of the three flags is up, the square is attacked. No need to look at the queens themselves.' },
      ],
    },
    {
      t: 'viz',
      algo: 'bk-queens-sets',
      caption: 'Placing a queen sets three flags; removing it clears them. A refused square shows which flag said no.',
      ask: [{ at: 'clash', nth: 3, q: 'bk-q-queens-diag' }],
    },
    {
      t: 'code',
      title: 'Count the N-queens solutions',
      code: {
        cpp: `int n, cnt = 0;
vector<bool> col, d1, d2;   // sizes n, 2n − 1, 2n − 1
void place(int r) {
    if (r == n) { cnt++; return; }
    for (int c = 0; c < n; c++) {
        if (col[c] || d1[r + c] || d2[r - c + n - 1]) continue;
        col[c] = d1[r + c] = d2[r - c + n - 1] = true;
        place(r + 1);
        col[c] = d1[r + c] = d2[r - c + n - 1] = false;
    }
}`,
        java: `static int n, cnt = 0;
static boolean[] col, d1, d2;   // sizes n, 2n − 1, 2n − 1
static void place(int r) {
    if (r == n) { cnt++; return; }
    for (int c = 0; c < n; c++) {
        if (col[c] || d1[r + c] || d2[r - c + n - 1]) continue;
        col[c] = d1[r + c] = d2[r - c + n - 1] = true;
        place(r + 1);
        col[c] = d1[r + c] = d2[r - c + n - 1] = false;
    }
}`,
        python: `def count_queens(n):
    col, d1, d2 = [False] * n, [False] * (2 * n - 1), [False] * (2 * n - 1)
    def place(r):
        if r == n:
            return 1
        total = 0
        for c in range(n):
            if col[c] or d1[r + c] or d2[r - c + n - 1]:
                continue
            col[c] = d1[r + c] = d2[r - c + n - 1] = True
            total += place(r + 1)
            col[c] = d1[r + c] = d2[r - c + n - 1] = False
        return total
    return place(0)`,
        js: `function countQueens(n) {
  const col = Array(n).fill(false), d1 = Array(2 * n - 1).fill(false), d2 = Array(2 * n - 1).fill(false);
  const place = (r) => {
    if (r === n) return 1;
    let total = 0;
    for (let c = 0; c < n; c++) {
      if (col[c] || d1[r + c] || d2[r - c + n - 1]) continue;
      col[c] = d1[r + c] = d2[r - c + n - 1] = true;
      total += place(r + 1);
      col[c] = d1[r + c] = d2[r - c + n - 1] = false;
    }
    return total;
  };
  return place(0);
}`,
        c: `int n, col[16], d1[32], d2[32];
int place(int r) {
    if (r == n) return 1;
    int total = 0;
    for (int c = 0; c < n; c++) {
        if (col[c] || d1[r + c] || d2[r - c + n - 1]) continue;
        col[c] = d1[r + c] = d2[r - c + n - 1] = 1;
        total += place(r + 1);
        col[c] = d1[r + c] = d2[r - c + n - 1] = 0;
    }
    return total;
}`,
      },
    },
    {
      t: 'examples',
      items: [
        { title: 'A 3 × 3 board', ask: 'Can 3 queens stand on a 3 × 3 board without attacking each other?', work: ['First queen in a corner, column 0: row 1 allows only column 2. Then row 2 has no safe square.', 'First queen in the middle: she attacks all of row 1.', 'The other corner is the mirror image of the first.'], answer: 'no' },
        { title: 'Rooks instead', ask: 'Rooks attack only along rows and columns. In how many ways can 4 of them stand on a 4 × 4 board in peace?', work: ['One rook per row. Row 0 has 4 columns to choose from.', 'Each next row has one column fewer: 4 × 3 × 2 × 1.'], answer: '24' },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Exam timetables', md: 'Two exams with a common student cannot share a slot. Each exam placed forbids slots for others.' },
        { place: 'Radio channels', md: 'Towers close to each other must not use the same channel.' },
        { place: 'Seating plans', md: 'Placing students so that nobody sits near someone with the same question paper.' },
      ],
    },
    { t: 'check', ids: ['bk-q-queens-diag-rule', 'bk-q-queens-count4', 'bk-q-queens-flags', 'bk-q-queens-fill'] },
    {
      t: 'deeper',
      title: 'How much did the rules save?',
      blocks: [
        {
          t: 'md',
          md: 'Placing 8 queens anywhere: C(64, 8) ≈ 4.4 billion boards. One per row: 8⁸ ≈ 16.8 million. One per row and column (a permutation): 8! = 40,320. Backtracking with diagonal checks visits only 2,057 nodes (counting the empty board) and finds all 92 solutions. Each rule moved into the search removes a huge factor.\n\n**Bitmasks.** For n ≤ 32, the three flag arrays become three integers. The free columns of a row are `~(cols | d1 | d2) & ((1 << n) − 1)`; take the lowest set bit with `x & −x`. Moving to the next row shifts the diagonal masks by one: `(d1 | bit) << 1` and `(d2 | bit) >> 1`. This counts n = 14 (365,596 solutions) in well under a second.',
        },
        {
          t: 'md',
          md: '**Symmetry.** Every solution reflected left to right is also a solution. Count only boards whose first-row queen is in the left half and double, adding the middle column once for odd n. That halves the work.\n\n**Does a solution always exist?** For every n except 2 and 3, yes, and explicit constructions place them in O(n) without any search. The search is for counting all of them or for boards with extra rules.',
        },
        {
          t: 'complexity',
          rows: [
            { op: 'N-queens, scan earlier rows', time: 'O(nodes · n)', space: 'O(n)' },
            { op: 'N-queens with flags or bitmasks', time: 'O(nodes)', space: 'O(n)', note: 'nodes grow roughly like n!' },
          ],
        },
      ],
    },
  ],
}

export const sudoku: Page = {
  id: 'sudoku',
  title: 'Sudoku and constraint search',
  summary: 'Fill a grid one cell at a time, refuse digits that break a rule, and back up from dead ends.',
  minutes: 21,
  blocks: [
    {
      t: 'md',
      md: 'Each row, column and box of a sudoku must hold every digit once. A newspaper puzzle has about 50 empty cells. Trying all 9⁵⁰ fillings is hopeless. How does a program solve it in a blink?',
    },
    {
      t: 'why',
      problem: 'A grid of blanks must be filled, each blank has a few possible values, and every value you write forbids others.',
      first: 'Fill all the blanks somehow, check the whole grid, and try again if it is wrong.',
      hurts: '50 blanks with 9 digits each give a number with 48 digits. Even at a hundred crore grids a second, the universe is not old enough.',
      idea: 'Check **before** writing, not after filling. A digit that breaks a rule now can never become right later.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Constraint', md: 'A rule the answer must obey, such as "no digit twice in a row of the grid".' },
        { term: 'Candidate', md: 'A value that breaks no rule for this cell right now.' },
        { term: 'Constraint search', md: 'Filling variables one by one, using only candidates, and undoing when one has none left.' },
      ],
    },
    {
      t: 'viz',
      algo: 'bk-cross-out',
      caption: 'Watch the digits disappear. The second square does not end as nicely as the first.',
    },
    {
      t: 'md',
      md: 'Now say the same thing in words, step by step.',
    },
    {
      t: 'steps',
      title: 'One cell of a 4 × 4 sudoku, by hand',
      items: [
        { title: 'Look along the row', md: 'It already holds 2. Cross out 2.' },
        { title: 'Look down the column', md: 'It holds 4. Cross out 4.' },
        { title: 'Look in the 2 × 2 box', md: 'It holds 2 and 1. Cross out 1.' },
        { title: 'What is left', md: 'Only 3. Write it in: this is not a guess, it is forced.' },
        { title: 'When two digits are left', md: 'Write one in pencil and carry on. If some later cell has nothing left, rub out back to here and use the other.' },
      ],
    },
    {
      t: 'viz',
      algo: 'bk-sudoku',
      caption: 'A 4 × 4 sudoku: digits 1 to 4, boxes of 2 × 2. Watch a dead end send the search back.',
      ask: [{ at: 'dead', nth: 1, q: 'bk-q-sudoku-dead' }],
    },
    {
      t: 'think',
      items: [
        { ask: 'When do I find out that a filling is wrong?', md: 'If I check at the end, after 50 digits. But the mistake may be in the first one.' },
        { ask: 'Can I see it earlier?', md: 'Yes. A digit breaks a rule the moment it meets the same digit in its row, column or box.' },
        { ask: 'What if two digits are allowed?', md: 'I cannot know yet. I try one, and keep the other for later.' },
        { ask: 'How do I learn that the try was wrong?', md: 'Some later square has no digit left. Then the last try has to change.' },
        { ask: 'So what is the method?', md: 'Write only allowed digits, and go back when a square has none. This is **constraint search**.' },
      ],
    },
    {
      t: 'md',
      md: 'Take an empty cell, try each digit that does not already appear in its **row, column or box**, and move on. If some later cell has **no** digit left, the search returns false, and the cell before it tries its next digit. Refusing bad digits at once keeps the tree tiny.',
    },
    {
      t: 'idea',
      md: 'Constraint search: pick a variable, try only the values the rules still allow, and undo when a later variable runs out of values.',
      points: ['Check a digit in O(1) with row, column and box flags', 'Return true to stop at the first solution', 'Fill the most constrained cell first'],
    },
    {
      t: 'code',
      title: 'Sudoku solver with O(1) checks',
      code: {
        cpp: `int g[9][9]; bool row[9][10], col[9][10], box[9][10];
bool solve(int pos) {
    if (pos == 81) return true;
    int r = pos / 9, c = pos % 9, b = r / 3 * 3 + c / 3;
    if (g[r][c]) return solve(pos + 1);
    for (int d = 1; d <= 9; d++) {
        if (row[r][d] || col[c][d] || box[b][d]) continue;
        g[r][c] = d; row[r][d] = col[c][d] = box[b][d] = true;
        if (solve(pos + 1)) return true;
        g[r][c] = 0; row[r][d] = col[c][d] = box[b][d] = false;
    }
    return false;
}`,
        java: `static int[][] g = new int[9][9];
static boolean[][] row = new boolean[9][10], col = new boolean[9][10], box = new boolean[9][10];
static boolean solve(int pos) {
    if (pos == 81) return true;
    int r = pos / 9, c = pos % 9, b = r / 3 * 3 + c / 3;
    if (g[r][c] != 0) return solve(pos + 1);
    for (int d = 1; d <= 9; d++) {
        if (row[r][d] || col[c][d] || box[b][d]) continue;
        g[r][c] = d; row[r][d] = col[c][d] = box[b][d] = true;
        if (solve(pos + 1)) return true;
        g[r][c] = 0; row[r][d] = col[c][d] = box[b][d] = false;
    }
    return false;
}`,
        python: `def solve(pos):
    if pos == 81:
        return True
    r, c = divmod(pos, 9)
    b = r // 3 * 3 + c // 3
    if g[r][c]:
        return solve(pos + 1)
    for d in range(1, 10):
        if row[r][d] or col[c][d] or box[b][d]:
            continue
        g[r][c] = d; row[r][d] = col[c][d] = box[b][d] = True
        if solve(pos + 1):
            return True
        g[r][c] = 0; row[r][d] = col[c][d] = box[b][d] = False
    return False`,
        js: `function solve(pos) {
  if (pos === 81) return true;
  const r = Math.floor(pos / 9), c = pos % 9, b = Math.floor(r / 3) * 3 + Math.floor(c / 3);
  if (g[r][c]) return solve(pos + 1);
  for (let d = 1; d <= 9; d++) {
    if (row[r][d] || col[c][d] || box[b][d]) continue;
    g[r][c] = d; row[r][d] = col[c][d] = box[b][d] = true;
    if (solve(pos + 1)) return true;
    g[r][c] = 0; row[r][d] = col[c][d] = box[b][d] = false;
  }
  return false;
}`,
        c: `int g[9][9], row[9][10], col[9][10], box[9][10];
int solve(int pos) {
    if (pos == 81) return 1;
    int r = pos / 9, c = pos % 9, b = r / 3 * 3 + c / 3;
    if (g[r][c]) return solve(pos + 1);
    for (int d = 1; d <= 9; d++) {
        if (row[r][d] || col[c][d] || box[b][d]) continue;
        g[r][c] = d; row[r][d] = col[c][d] = box[b][d] = 1;
        if (solve(pos + 1)) return 1;
        g[r][c] = 0; row[r][d] = col[c][d] = box[b][d] = 0;
    }
    return 0;
}`,
      },
    },
    {
      t: 'callout',
      kind: 'pitfall',
      md: 'Fill the three flag tables from the **given** digits before searching. Forgetting one table, or the box index `r / 3 * 3 + c / 3`, gives a "solution" that breaks the rules.',
    },
    {
      t: 'examples',
      items: [
        { title: 'Two colours, three states', ask: 'Three states all touch each other. Can you colour them with 2 colours so that neighbours differ?', work: ['Paint the first red. The second must be blue.', 'The third touches both, so no colour is left.', 'Going back and swapping red and blue gives the same dead end.'], answer: 'no, 3 colours are needed' },
        { title: 'One square of a real sudoku', ask: 'Its row holds 1, 4 and 6. Its column holds 2, 6 and 9. Its box holds 3, 4 and 7. What can go there?', work: ['Cross out 1, 4 and 6, then 2 and 9, then 3 and 7.', 'From 1 to 9, only 5 and 8 are left.'], answer: '5 or 8' },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Timetables', md: 'Each class is a blank, each free slot a candidate, and every clash rule a constraint.' },
        { place: 'Colouring a map', md: 'Neighbouring states must get different colours: the same search with colours in place of digits.' },
        { place: 'Shift planning', md: 'Who works when, with rules about rest, skills and leave.' },
      ],
    },
    { t: 'check', ids: ['bk-q-sudoku-box', 'bk-q-sudoku-mrv', 'bk-q-sudoku-return', 'bk-q-sudoku-candidates'] },
    {
      t: 'deeper',
      title: 'Most constrained first, and other speed-ups',
      blocks: [
        {
          t: 'md',
          md: '**Minimum remaining values (MRV).** Instead of the next cell in reading order, fill the empty cell with the **fewest** allowed digits. A cell with one option is forced; a cell with zero means a dead end now, not ten levels later. Keeping a 9-bit mask of allowed digits per row, column and box makes "allowed at (r, c)" one AND of three masks, and its size one popcount. With MRV, hard 9 × 9 puzzles fall from millions of nodes to thousands.\n\n**Propagation.** After placing a digit, any cell left with one option can be filled at once (and undone together on the way back). This is constraint propagation; combined with search it solves almost every puzzle with very little branching.',
        },
        {
          t: 'md',
          md: '**Exact cover.** Sudoku, N-queens and tiling puzzles are all exact cover problems: choose rows of a 0/1 matrix so that every column has exactly one 1. Knuth\'s Algorithm X picks the column with the fewest 1s (MRV again) and uses "dancing links", a doubly linked list trick where removing and restoring a node is O(1), so undoing is free.\n\n**Worst case.** General n² × n² sudoku is NP-complete, so no method is fast on every puzzle; good ordering makes typical ones easy.',
        },
        {
          t: 'complexity',
          rows: [
            { op: 'Check a digit with flags', time: 'O(1)', space: 'O(n²) flags' },
            { op: 'Search', time: 'exponential worst case', space: 'O(cells) depth', note: 'MRV and propagation cut it hugely in practice' },
          ],
        },
      ],
    },
  ],
}

export const gridsAndStrings: Page = {
  id: 'word-search',
  title: 'Word search and string building',
  summary: 'Walk a grid without reusing cells, and build strings where counters decide each choice.',
  minutes: 21,
  blocks: [
    {
      t: 'md',
      md: 'A word puzzle hides SEE in a grid of letters. You may move up, down, left or right, and may not use a square twice. From each S, which way should you walk?',
    },
    {
      t: 'why',
      problem: 'A path has to spell something, and it may not step on its own trail. From each square you see only the four squares around it.',
      first: 'List every path of the right length in the grid, and read each one to see if it spells the word.',
      hurts: 'From one square there are about 3 new ways at each step. A word of 10 letters gives nearly 20,000 paths from **each** starting square.',
      idea: 'Read while you walk. If the next letter is wrong, stop there. Mark the squares on your trail, and un-mark them when you step back.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Neighbour', md: 'A square that touches this one: up, down, left or right.' },
        { term: 'Mark and un-mark', md: 'Writing "in use" on a square while it is on the path, and wiping it off when you leave.' },
        { term: 'DFS, depth-first search', md: 'Going as deep as possible along one way before trying another.' },
      ],
    },
    {
      t: 'viz',
      algo: 'bk-word-starts',
      caption: 'First we walk without reading. Then we read before each step.',
    },
    {
      t: 'md',
      md: 'Reading before stepping removes nearly all the work. Do it once with your finger.',
    },
    {
      t: 'steps',
      title: 'Find CAT with your finger. Row 0 is C A S, row 1 is A T O',
      items: [
        { title: 'Start on C at the top left', md: 'The next letter must be A. There is one to the right and one below.' },
        { title: 'Go right to A', md: 'Now T is needed. The neighbours are S, T below, and C, which is under your trail.' },
        { title: 'Go down to T', md: 'The word is complete.' },
        { title: 'If T had not been there', md: 'Slide back to C, un-mark that A, and try the A below. Its right neighbour is the same T.' },
      ],
    },
    {
      t: 'viz',
      algo: 'bk-word-search',
      caption: 'Path cells are marked while in use and un-marked when the search backs out.',
      ask: [{ at: 'back', nth: 1, q: 'bk-q-word-next' }],
    },
    {
      t: 'think',
      items: [
        { ask: 'Why not list all paths and read them?', md: 'A path has up to 3 ways on at every square, so long words mean far too many paths.' },
        { ask: 'When is a path hopeless?', md: 'As soon as one letter is wrong. So compare each letter before taking the next step.' },
        { ask: 'What can still go wrong?', md: 'The path could step back onto its own square and use a letter twice. So I mark the squares I stand on.' },
        { ask: 'Why remove the marks later?', md: 'Another path may need that square. The mark belongs to this path, not to the grid.' },
        { ask: 'So what is the method?', md: 'Match, mark, try the neighbours, un-mark. It is **depth-first search with an undo**.' },
      ],
    },
    {
      t: 'md',
      md: 'Start from every cell that matches the first letter. From a matching cell, try the 4 neighbours for the next letter. **Mark** a cell while it is on the path, so the path cannot loop back onto it, and **un-mark** it when you return, so other paths may use it.',
    },
    {
      t: 'idea',
      md: 'Grid backtracking is DFS with an undo: mark on the way in, un-mark on the way out.',
      points: ['Fail fast: wrong letter, off the grid, already used', 'Un-mark, unlike plain DFS on a graph', 'Return true to stop at the first find'],
    },
    {
      t: 'code',
      title: 'Word search',
      code: {
        cpp: `bool dfs(vector<string>& g, const string& w, int r, int c, int k) {
    if (k == (int)w.size()) return true;
    if (r < 0 || c < 0 || r >= (int)g.size() || c >= (int)g[0].size() || g[r][c] != w[k]) return false;
    char keep = g[r][c]; g[r][c] = '#';     // mark
    bool ok = dfs(g, w, r + 1, c, k + 1) || dfs(g, w, r - 1, c, k + 1)
           || dfs(g, w, r, c + 1, k + 1) || dfs(g, w, r, c - 1, k + 1);
    g[r][c] = keep;                         // un-mark
    return ok;
}`,
        java: `static boolean dfs(char[][] g, String w, int r, int c, int k) {
    if (k == w.length()) return true;
    if (r < 0 || c < 0 || r >= g.length || c >= g[0].length || g[r][c] != w.charAt(k)) return false;
    char keep = g[r][c]; g[r][c] = '#';     // mark
    boolean ok = dfs(g, w, r + 1, c, k + 1) || dfs(g, w, r - 1, c, k + 1)
              || dfs(g, w, r, c + 1, k + 1) || dfs(g, w, r, c - 1, k + 1);
    g[r][c] = keep;                         // un-mark
    return ok;
}`,
        python: `def dfs(g, w, r, c, k):
    if k == len(w):
        return True
    if not (0 <= r < len(g) and 0 <= c < len(g[0])) or g[r][c] != w[k]:
        return False
    keep, g[r][c] = g[r][c], '#'            # mark
    ok = (dfs(g, w, r + 1, c, k + 1) or dfs(g, w, r - 1, c, k + 1)
          or dfs(g, w, r, c + 1, k + 1) or dfs(g, w, r, c - 1, k + 1))
    g[r][c] = keep                          # un-mark
    return ok`,
        js: `function dfs(g, w, r, c, k) {
  if (k === w.length) return true;
  if (r < 0 || c < 0 || r >= g.length || c >= g[0].length || g[r][c] !== w[k]) return false;
  const keep = g[r][c]; g[r][c] = '#';      // mark
  const ok = dfs(g, w, r + 1, c, k + 1) || dfs(g, w, r - 1, c, k + 1)
          || dfs(g, w, r, c + 1, k + 1) || dfs(g, w, r, c - 1, k + 1);
  g[r][c] = keep;                           // un-mark
  return ok;
}`,
        c: `int dfs(char g[][16], int R, int C, const char *w, int r, int c, int k) {
    if (!w[k]) return 1;
    if (r < 0 || c < 0 || r >= R || c >= C || g[r][c] != w[k]) return 0;
    char keep = g[r][c]; g[r][c] = '#';     /* mark */
    int ok = dfs(g, R, C, w, r + 1, c, k + 1) || dfs(g, R, C, w, r - 1, c, k + 1)
          || dfs(g, R, C, w, r, c + 1, k + 1) || dfs(g, R, C, w, r, c - 1, k + 1);
    g[r][c] = keep;                         /* un-mark */
    return ok;
}`,
      },
    },
    {
      t: 'md',
      md: 'Strings follow the same pattern. For n pairs of brackets, two counters decide every choice: add "(" while fewer than n are open, and ")" only while one is unclosed. No bad string is ever built.',
    },
    {
      t: 'steps',
      title: 'Two pairs of brackets',
      items: [
        { title: 'The first can only be (', md: 'Nothing is open, so ) is refused.' },
        { title: 'Second: open again', md: '(( uses both openings. The rest is forced: (()).' },
        { title: 'Back to the second place: close', md: '() and nothing is open. The next must be (, then ): ()().' },
        { title: 'Count', md: '2 answers. We never wrote something like ())( and checked it later.' },
      ],
    },
    {
      t: 'viz',
      algo: 'bk-parens',
      caption: 'Faded nodes are refused by a counter. Every leaf is balanced.',
      ask: [{ at: 'leaf', nth: 1, q: 'bk-q-parens-count' }],
    },
    {
      t: 'examples',
      items: [
        { title: 'Use a square once', ask: 'The grid is a single row: T O. Can you trace the word TOT?', work: ['T, then O to its right. Now a T is needed.', 'The only neighbour is the T under your trail, and it is marked.'], answer: 'no' },
        { title: 'Old phone keys', ask: 'Key 2 has the letters A, B, C and key 3 has D, E, F. How many two-letter strings can 2 then 3 mean?', work: ['Choose a letter for the first key: 3 ways.', 'For each, choose one for the second key: 3 ways.'], answer: '9' },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Word games', md: 'Finding which dictionary words can be traced on a board of letters.' },
        { place: 'Circuit boards', md: 'A wire must reach its pin without crossing itself.' },
        { place: 'Code editors', md: 'Building only balanced brackets is the same idea: refuse a step the moment it cannot be right.' },
      ],
    },
    { t: 'check', ids: ['bk-q-word-unmark', 'bk-q-word-cost', 'bk-q-parens-rule', 'bk-q-letter-combos'] },
    {
      t: 'deeper',
      title: 'Costs, and searching for many words at once',
      blocks: [
        {
          t: 'md',
          md: '**Word search cost.** From each of the R·C starting cells, the first step has 4 directions and every later step at most 3 (it cannot step back onto the previous cell). So the search is O(R · C · 3^L) for a word of length L. Two cheap checks often end it at once: if the word has more of some letter than the grid, answer false; and if its last letter is rarer in the grid than its first, search the reversed word.\n\n**Many words.** To find which of many words appear (Word Search II), put the words in a **trie** and walk the grid once, following trie edges. A path that leaves the trie is cut immediately, and a found word is removed from the trie so it is reported once.',
        },
        {
          t: 'md',
          md: '**Balanced brackets.** The number of balanced strings with n pairs is the Catalan number Cₙ = C(2n, n) / (n + 1): 1, 2, 5, 14, 42, … Because the counters never let a bad prefix through, every node of the tree is a prefix of some answer, so the work is O(n · Cₙ).\n\n**Phone letters.** Turning digits into letter strings (2 → abc, 3 → def, …) is the same tree with up to 4 choices per level: O(4ⁿ · n).',
        },
        {
          t: 'complexity',
          rows: [
            { op: 'Word search', time: 'O(R · C · 3^L)', space: 'O(L) depth' },
            { op: 'Balanced brackets', time: 'O(n · Cₙ)', space: 'O(n)' },
            { op: 'Phone letter strings', time: 'O(4ⁿ · n)', space: 'O(n)' },
          ],
        },
      ],
    },
  ],
}

export const pruning: Page = {
  id: 'pruning',
  title: 'Pruning: cut the tree early',
  summary: 'Check partial answers, order choices well and break symmetry, so most of the tree is never built.',
  minutes: 23,
  blocks: [
    {
      t: 'md',
      md: 'Split the string "abba" into pieces that each read the same backwards. You could try all 2³ ways to cut it, then test each. Or you could refuse a piece the moment it is not a palindrome. Which builds less?',
    },
    {
      t: 'why',
      problem: 'Your search is correct, but it never finishes. With 3 options at each of 15 steps there are over 1.4 crore endings.',
      first: 'Write faster code, or run it on a faster machine.',
      hurts: 'Code that is ten times faster buys you about two more steps. The tree triples every time, so speed alone always loses.',
      idea: 'Make the **tree** smaller. Refuse a branch as soon as it cannot lead to an answer, and do it as near the top as you can.',
    },
    {
      t: 'terms',
      items: [
        { term: 'Prune', md: 'To cut a branch of the search tree, so that nothing below it is ever built.' },
        { term: 'Partial answer', md: 'The choices made so far, before the answer is complete.' },
        { term: 'Symmetry', md: 'Two branches that would give the same answers with the names swapped.' },
        { term: 'Palindrome', md: 'A word that reads the same in both directions, such as "level".' },
      ],
    },
    {
      t: 'viz',
      algo: 'bk-cut-tree',
      caption: 'One cut in three places. Compare how many nodes disappear.',
    },
    {
      t: 'md',
      md: 'The tree above has 15 nodes. In a real search the difference is far larger.',
    },
    {
      t: 'steps',
      title: 'How much one cut saves (3 options, 15 steps)',
      items: [
        { title: 'Cut after 1 choice', md: 'A third of the whole tree is gone: about 48 lakh endings.' },
        { title: 'Cut after 5 choices', md: 'About 59,000 endings are gone.' },
        { title: 'Cut after 14 choices', md: 'Only 3 endings are gone.' },
        { title: 'The lesson', md: 'The earlier you can say no, the more you save. So test as early as possible, and put the choices most likely to fail first.' },
      ],
    },
    {
      t: 'viz',
      algo: 'bk-pal-part',
      caption: 'A faded node is a first piece that is not a palindrome. Nothing below it is built.',
      ask: [{ at: 'skip', nth: 1, q: 'bk-q-pal-count' }],
    },
    {
      t: 'think',
      items: [
        { ask: 'Where does the time go?', md: 'Almost all nodes sit at the bottom of the tree. So the work is there, and I must stop before reaching it.' },
        { ask: 'What could I know earlier?', md: 'If the first piece is "ab", it is not a palindrome. No way of cutting the rest can repair that.' },
        { ask: 'Which other branches are useless?', md: 'Those where what is left cannot fit, and those that repeat a branch I have already tried.' },
        { ask: 'What if no test says no early?', md: 'Change the order. Decide first the thing with the fewest options.' },
        { ask: 'So what is the method?', md: 'Before going down, ask: can this still work, and is it new? If not, skip it. That is **pruning**.' },
      ],
    },
    {
      t: 'md',
      md: '**Pruning** means refusing a branch as soon as it cannot lead to an answer. Three common tests: the partial answer already **breaks a rule**; what is left **cannot fit** (a sum too big, too few items); or the branch is a **mirror** of one already tried.',
    },
    {
      t: 'steps',
      title: 'Share 4, 3, 2 and 1 between two bags of 5',
      items: [
        { title: '4 goes into the first bag', md: 'Both bags are empty and alike, so trying the second as well would repeat everything.' },
        { title: '3', md: '4 + 3 is too much. It goes into the second bag.' },
        { title: '2', md: '4 + 2 is too much. The second bag becomes 5: full.' },
        { title: '1', md: 'It fits the first bag: 5. Done without one step back, because the big numbers went first.' },
      ],
    },
    {
      t: 'viz',
      algo: 'bk-k-partition',
      caption: 'Numbers go into k buckets, largest first. Watch both prunes: overflow and "same as a bucket already tried".',
      ask: [{ at: 'undo', nth: 1, q: 'bk-q-kpart-why' }],
    },
    {
      t: 'idea',
      md: 'The cheapest node is one never built. Test partial answers, try the most constrained choice first, and skip choices that are copies of ones already tried.',
      points: ['Feasibility: break when sorted values get too big', 'Ordering: big items first fail early', 'Symmetry: equal buckets or equal values are tried once'],
    },
    {
      t: 'viz',
      algo: 'bk-comb-sum2',
      caption: 'Two prunes in one loop: break on a too-big number, skip a repeated value at the same level.',
      ask: [{ at: 'skip', nth: 1, q: 'bk-q-cs2-dup' }],
    },
    {
      t: 'code',
      title: 'Combination sum II: each number once, no repeated answers',
      code: {
        cpp: `void go(const vector<int>& a, int start, int left, vector<int>& cur, vector<vector<int>>& out) {
    if (left == 0) { out.push_back(cur); return; }
    for (int i = start; i < (int)a.size(); i++) {      // a is sorted
        if (a[i] > left) break;                         // too big: so is the rest
        if (i > start && a[i] == a[i - 1]) continue;    // same value at this level
        cur.push_back(a[i]);
        go(a, i + 1, left - a[i], cur, out);
        cur.pop_back();
    }
}`,
        java: `static void go(int[] a, int start, int left, List<Integer> cur, List<List<Integer>> out) {
    if (left == 0) { out.add(new ArrayList<>(cur)); return; }
    for (int i = start; i < a.length; i++) {           // a is sorted
        if (a[i] > left) break;                         // too big: so is the rest
        if (i > start && a[i] == a[i - 1]) continue;    // same value at this level
        cur.add(a[i]);
        go(a, i + 1, left - a[i], cur, out);
        cur.remove(cur.size() - 1);
    }
}`,
        python: `def go(a, start, left, cur, out):         # a is sorted
    if left == 0:
        out.append(cur[:]); return
    for i in range(start, len(a)):
        if a[i] > left:
            break                               # too big: so is the rest
        if i > start and a[i] == a[i - 1]:
            continue                            # same value at this level
        cur.append(a[i])
        go(a, i + 1, left - a[i], cur, out)
        cur.pop()`,
        js: `function go(a, start, left, cur, out) {     // a is sorted
  if (left === 0) { out.push([...cur]); return; }
  for (let i = start; i < a.length; i++) {
    if (a[i] > left) break;                     // too big: so is the rest
    if (i > start && a[i] === a[i - 1]) continue;   // same value at this level
    cur.push(a[i]);
    go(a, i + 1, left - a[i], cur, out);
    cur.pop();
  }
}`,
        c: `void go(const int *a, int n, int start, int left, int *cur, int len) {   /* a is sorted */
    if (left == 0) { print_list(cur, len); return; }
    for (int i = start; i < n; i++) {
        if (a[i] > left) break;                         /* too big: so is the rest */
        if (i > start && a[i] == a[i - 1]) continue;    /* same value at this level */
        cur[len] = a[i];
        go(a, n, i + 1, left - a[i], cur, len + 1);
    }
}`,
      },
    },
    {
      t: 'examples',
      items: [
        { title: 'Three boxes, two vans', ask: 'Boxes weigh 6, 5 and 4. Each van carries 8. Can they all go?', work: ['6 into the first van. 5 does not fit with it, so it goes into the second.', '4 fits with neither: 10 and 9 are both too much.', 'The vans are alike, so there is nothing else to try. Without pruning there are 2 × 2 × 2 = 8 loadings.'], answer: 'no' },
        { title: 'Shopping for exactly ₹10', ask: 'Prices, sorted, are 3, 4, 8 and 9. Buy each at most once. Is ₹10 possible?', work: ['Take 3: 7 is left. 4 leaves 3, and 8 is too big. Stop, since all later prices are bigger.', '3 with 8 is already too much, so the loop breaks.', 'Start with 4: 6 is left, and 8 is too big. 8 and 9 alone leave 2 and 1.'], answer: 'no' },
      ],
    },
    {
      t: 'world',
      items: [
        { place: 'Chess programs', md: 'They skip whole lines of play that a sensible opponent would never allow. The method is called alpha-beta pruning.' },
        { place: 'Packing and loading', md: 'Trying big boxes first shows quickly that a plan cannot work.' },
        { place: 'Puzzle solvers', md: 'Filling the most limited cell first is what makes hard sudokus quick.' },
      ],
    },
    { t: 'check', ids: ['bk-q-prune-kinds', 'bk-q-largest-first', 'bk-q-pal-prune', 'bk-q-when-dp'] },
    {
      t: 'deeper',
      title: 'Branch and bound, memo, and meet in the middle',
      blocks: [
        {
          t: 'md',
          md: '**Branch and bound.** When looking for the best answer (not all answers), keep the best found so far. At each node compute an optimistic bound on what this branch could still reach; if it cannot beat the best, cut it. For 0/1 knapsack, a bound is the fractional-knapsack value of the remaining items: fast to compute and never too low.\n\n**Memoisation.** If the rest of the search depends only on a small state (for k-partition: which numbers are used, as a bitmask), remember the states that failed. Now each of the 2ⁿ states is solved once: O(2ⁿ · n). This is where backtracking becomes dynamic programming.',
        },
        {
          t: 'md',
          md: '**Meet in the middle.** For subset sum with n = 40, 2⁴⁰ is too many. Split the items into halves, list the 2²⁰ subset sums of each, sort one list, and for each sum s in the other binary search for target − s. That is O(2^(n/2) · n) instead of O(2ⁿ).\n\n**When to stop backtracking.** If the question asks for a count or a best value and the state is small (an index and a remaining sum), overlapping subproblems appear: use DP. Backtracking is the tool when you must list answers, or the state is too big to tabulate.',
        },
        {
          t: 'complexity',
          rows: [
            { op: 'k equal-sum subsets, plain search', time: 'O(kⁿ) worst case', space: 'O(n)' },
            { op: 'k equal-sum subsets, bitmask memo', time: 'O(2ⁿ · n)', space: 'O(2ⁿ)' },
            { op: 'Subset sum, meet in the middle', time: 'O(2^(n/2) · n)', space: 'O(2^(n/2))' },
          ],
        },
      ],
    },
  ],
}

export const cheatsheet: Page = {
  id: 'cheatsheet',
  title: 'Backtracking cheatsheet',
  summary: 'Every search shape of the chapter on one page: the choices, the rule that cuts, and the cost.',
  minutes: 8,
  blocks: [
    {
      t: 'md',
      md: '**Lists of choices**\n\n| Problem | Each level chooses | Key rule | Cost |\n|---|---|---|---|\n| all subsets | take or skip a[i] | start index | O(2ⁿ · n) |\n| subsets, repeats | next element | skip equal at same level | O(answers · n) |\n| permutations | any unused element | used[] or swap back | O(n! · n) |\n| permutations, repeats | unused, copies in order | skip a copy before its twin | O(answers · n) |\n| k of n | next bigger number | at most n − need + 1 | O(k · C(n, k)) |',
    },
    {
      t: 'md',
      md: '**Sums, boards and strings**\n\n| Problem | Each level chooses | Key rule | Cost |\n|---|---|---|---|\n| sum, reuse allowed | candidate from i on | recurse with i; break if too big | exponential in T |\n| sum, each once | candidate after i | recurse with i + 1; skip repeats | exponential |\n| N-queens | column for this row | col, r + c, r − c flags | about n! |\n| sudoku | digit for an empty cell | row, column, box flags | exponential, tiny in practice |\n| word in a grid | one of 4 neighbours | mark, then un-mark | O(R · C · 3^L) |',
    },
    {
      t: 'md',
      md: '**Pruning**\n\n| Kind | Example |\n|---|---|\n| rule broken | two 1s together; queen attacked |\n| cannot fit | sorted value bigger than what is left |\n| too few left | fewer numbers left than places |\n| symmetry | equal values or equal buckets tried once |\n| bound | best possible here cannot beat the best so far |',
    },
    {
      t: 'code',
      title: 'The template',
      code: {
        cpp: `void bt(State& s) {
    if (done(s)) { record(s); return; }
    for (auto c : choices(s)) {
        if (!ok(s, c)) continue;     // prune
        apply(s, c); bt(s); undo(s, c);
    }
}`,
        java: `void bt(State s) {
    if (done(s)) { record(s); return; }
    for (Choice c : choices(s)) {
        if (!ok(s, c)) continue;     // prune
        apply(s, c); bt(s); undo(s, c);
    }
}`,
        python: `def bt(s):
    if done(s):
        record(s); return
    for c in choices(s):
        if not ok(s, c):
            continue                 # prune
        apply(s, c); bt(s); undo(s, c)`,
        js: `function bt(s) {
  if (done(s)) { record(s); return; }
  for (const c of choices(s)) {
    if (!ok(s, c)) continue;       // prune
    apply(s, c); bt(s); undo(s, c);
  }
}`,
        c: `void bt(State *s) {
    if (done(s)) { record(s); return; }
    for (int c = 0; c < num_choices(s); c++) {
        if (!ok(s, c)) continue;     /* prune */
        apply(s, c); bt(s); undo(s, c);
    }
}`,
      },
    },
    {
      t: 'callout',
      kind: 'tip',
      md: 'Before coding, say three things out loud: what one level decides, what makes a branch dead, and what you record at a leaf. If counting is enough and the state is small, use DP instead.',
    },
  ],
}

export const chapterTest: Page = {
  id: 'chapter-test',
  title: 'Chapter test: backtracking',
  summary: 'Twenty questions from the whole chapter, mixed kinds.',
  minutes: 25,
  blocks: [
    {
      t: 'md',
      md: 'Answer without looking back. Each explanation names the lesson to revisit.',
    },
    {
      t: 'check',
      title: 'Backtracking: chapter test',
      ids: [
        'bk-t-template', 'bk-t-subsets', 'bk-t-subsets-dup', 'bk-t-perm', 'bk-t-perm-dup', 'bk-t-comb', 'bk-t-reuse', 'bk-t-queens',
        'bk-t-queens-diag', 'bk-t-sudoku', 'bk-t-word', 'bk-t-parens', 'bk-t-pal', 'bk-t-prune-match', 'bk-t-order', 'bk-t-copy',
        'bk-t-cost', 'bk-t-dp', 'bk-t-fill', 'bk-t-kpart',
      ],
    },
  ],
}
