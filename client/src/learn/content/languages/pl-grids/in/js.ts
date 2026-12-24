import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Grids in JavaScript: an array of arrays. Outputs are recorded from real runs. */

/** Reads "rows cols" and the grid. */
export const read = prog`
const lines = require("fs").readFileSync(0, "utf8").trim().split("\n");
const [rows, cols] = lines[0].split(" ").map(Number);
const g = lines.slice(1).map((line) => line.split(" ").map(Number));
`

const pack: LangPack = {
  lang: 'js',
  animations: {
    'pl-grid-cell': prog`
const g = [[1, 2, 3, 4],     // @start
           [5, 6, 7, 8],
           [9, 10, 11, 12]];
console.log(g[r][c]);        // @row,item
// the next line                @after
`,
    'pl-grid-line': prog`
const g = [[7, 2, 9],        // @start,row
           [4, 8, 1]];
console.log(g[r][c]);        // @where,item
`,
    'pl-grid-walk': prog`
let sum = 0;                          // @byRowStart
for (let r = 0; r < rows; r++) {
  for (let c = 0; c < cols; c++) {
    sum += g[r][c];                   // @byRow
  }
}
sum = 0;                              // @byColStart
for (let c = 0; c < cols; c++) {
  for (let r = 0; r < rows; r++) {
    sum += g[r][c];                   // @byCol
  }
}
console.log(sum);                     // @after
`,
  },
  syntax: {
    cells: [
      'const g = [',
      ['[1, 2, 3]', 'row 0: an array of its own'],
      ',\n           ',
      ['[4, 5, 6]', 'row 1'],
      '];\nconsole.log(',
      ['g[1]', 'first the row: 4, 5, 6'],
      ['[2]', 'then the place in that row: 6'],
      ');\nconsole.log(',
      ['g.length', 'how many rows: 2'],
      ', ',
      ['g[0].length', 'how many places in row 0: 3'],
      ');',
    ],
    flat: [
      'const ',
      ['p', 'the position in the one long array'],
      ' = ',
      ['r * cols', 'skip r full rows'],
      ' + ',
      ['c', 'then c more'],
      ';\nconst row = ',
      ['Math.floor(p / cols)', 'how many full rows fit before p'],
      ';\nconst column = ',
      ['p % cols', 'what is left over'],
      ';',
    ],
    walk: [
      ['for (const row of g) {', 'outside: one row after the other'],
      '\n  let line = "";\n  ',
      ['for (const x of row) {', 'inside: every item of this row'],
      '\n    line += x + " ";\n  }\n  ',
      ['console.log(line);', 'the row is over: print it'],
      '\n}',
    ],
  },
  bridge: {
    cells: {
      code: 'const g = [[1, 2, 3], [4, 5, 6]];\nconsole.log(g[1][2]);',
      rows: {
        read: { code: 'g[1][2]', look: 'g[1][2]' },
        zeros: { code: 'Array.from({ length: 3 }, () => [0, 0, 0, 0])', look: 'Array.from', note: 'The function makes a new row each time. `fill([…])` repeats one row.' },
        rows: { code: 'g.length', look: '.length' },
        cols: { code: 'g[0].length', look: '.length' },
      },
    },
    flat: {
      code: 'const p = r * cols + c;\nconsole.log(line[p]);',
      rows: {
        block: { none: true, instead: 'Keep one array and do the sum yourself. For numbers: `Int32Array`.' },
        apart: { code: '[[7, 2, 9], [4, 8, 1]]', look: '[[' },
        back: { code: 'Math.floor(p / cols)', look: 'floor', note: 'Without `Math.floor` you get 2.25, not a row.' },
      },
    },
    walk: {
      code: 'for (const row of g) {\n  for (const x of row) {\n    console.log(x);\n  }\n}',
      rows: {
        each: { code: 'for (const row of g)', look: 'of' },
        item: { code: 'for (const x of row)', look: 'of' },
        down: { code: 'for (const row of g) … row[0]', look: 'row[0]' },
        diagonal: { code: 'g[i][i]', look: 'g[i][i]' },
      },
    },
  },
  labs: {
    table: {
      code: prog`
const g = [];
for (let r = 0; r < 3; r++) {
  g.push([]);                       // a new row
  for (let c = 0; c < 4; c++) {
    g[r].push((r + 1) * (c + 1));
  }
}
for (const row of g) console.log(row.join(" "));
console.log("g[2][1] is", g[2][1]);
`,
      out: '1 2 3 4\n2 4 6 8\n3 6 9 12\ng[2][1] is 6\n',
    },
    jagged: {
      code: prog`
const g = [];
for (let r = 0; r < 4; r++) {
  g.push(new Array(r + 1).fill("#"));
}
let places = 0;
for (const row of g) {
  console.log(row.join(""));
  places += row.length;
}
console.log(places);
`,
      out: '#\n##\n###\n####\n10\n',
    },
    flat: {
      code: prog`
const line = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const cols = 4;
const r = 2, c = 1;
const p = r * cols + c;
console.log("position", p);
console.log("item", line[p]);
`,
      out: 'position 9\nitem 10\n',
    },
    diagonal: {
      code: prog`
const g = [[1, 2, 3], [4, 5, 6], [7, 8, 9]];
let sum = 0;
for (let i = 0; i < 3; i++) {
  sum += g[i][i];
}
console.log(sum);
`,
      out: '15\n',
    },
  },
  breaks: {
    'first-grid': {
      code: prog`
const g = new Array(2).fill([0, 0, 0]);
g[0][0] = 7;
for (const row of g) console.log(row.join(" "));
`,
      line: 1,
      kind: 'wrong',
      shows: '7 0 0\n7 0 0\n',
      why: '`fill` did not make two rows. It put two arrows to **one** row, so a change shows up twice.',
      fix: prog`
const g = Array.from({ length: 2 }, () => [0, 0, 0]);
g[0][0] = 7;
for (const row of g) console.log(row.join(" "));
`,
      out: '7 0 0\n0 0 0\n',
    },
    'wrong-width': {
      code: prog`
const line = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const rows = 3, cols = 4;
const r = 2, c = 1;
console.log(line[r * rows + c]);
`,
      line: 4,
      kind: 'wrong',
      shows: '8\n',
      why: 'To skip a row you skip its **width**: the number of columns. `r * rows` skips only 3 each time.',
      fix: prog`
const line = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const rows = 3, cols = 4;
const r = 2, c = 1;
console.log(line[r * cols + c]);
`,
      out: '10\n',
    },
    'wrong-end': {
      code: prog`
const g = [[1, 2, 3], [4, 5, 6]];
let sum = 0;
for (let r = 0; r < g.length; r++) {
  for (let c = 0; c < g.length; c++) {
    sum += g[r][c];
  }
}
console.log(sum);
`,
      line: 4,
      kind: 'wrong',
      shows: '12\n',
      why: '`g.length` is the number of rows, 2. The columns need `g[r].length`, so column 2 was never seen.',
      fix: prog`
const g = [[1, 2, 3], [4, 5, 6]];
let sum = 0;
for (let r = 0; r < g.length; r++) {
  for (let c = 0; c < g[r].length; c++) {
    sum += g[r][c];
  }
}
console.log(sum);
`,
      out: '21\n',
    },
  },
  arrange: {
    'row-sums': { before: 'const g = [[1, 2, 3], [4, 5, 6]];', lines: ['for (const row of g) {', '  let total = {{0|row[0]}};', '  for (const x of {{row|g}}) {', '    total += x;', '  }', '  console.log(total);'], after: '}', out: '6\n15\n' },
    back: { before: 'const cols = 3;', lines: ['for (let p = 0; p < 6; p++) {', '  const r = {{Math.floor(p / cols)|p % cols}};', '  const c = {{p % cols|Math.floor(p / cols)}};', '  console.log(r, c);'], after: '}', free: [[1, 2]], out: '0 0\n0 1\n0 2\n1 0\n1 1\n1 2\n' },
    turned: { before: 'const g = [[1, 2, 3], [4, 5, 6]];', lines: ['for (let c = 0; c < {{3|2}}; c++) {', '  for (let r = 0; r < {{2|1}}; r++) {', '    console.log({{g[r][c]|g[0][c]}});'], after: '  }\n}', out: '1\n4\n2\n5\n3\n6\n' },
  },
  makes: {
    'col-sums': { idiom: '`g.reduce((t, row) => t + row[c], 0)` adds one column in one line.', starter: `${read}\n// your code here\n` },
    reshape: { idiom: '`xs.slice(i, i + width).join(" ")` makes a whole row at once.', starter: 'const [width, ...xs] = require("fs").readFileSync(0, "utf8").trim().split(/\\s+/).map(Number);\n\n// your code here: process.stdout.write(x + " ") stays on the line\n' },
    peak: { idiom: '`for (const [r, row] of g.entries())` gives the number and the row together.', starter: `${read}\n// your code here\n` },
  },
  questions: {
    'gr-mem-lies': { code: 'const g = [\n  [1, 2, 3],\n  [4, 5, 6],\n];' },
  },
}
export default pack
