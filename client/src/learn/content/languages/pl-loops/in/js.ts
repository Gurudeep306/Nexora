import type { LangPack } from '../../pack'
import { BT, prog } from '../../prog'

/* Loops in JavaScript. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'js',
  animations: {
    'pl-loop-ring': {
      code: prog`
let n = {=n};            // @start
while (n > 0) {       // @test,stop
  console.log(n);     // @body
  n--;                // @step
}
console.log("go!");   // @after
`,
      words: { before: 'let n = {n};', test: 'n > 0', body: 'console.log(n)', step: 'n--;', after: 'log("go!")' },
    },
    'pl-loop-do': {
      code: prog`
let count = 0;              // @start
do {
  count++;                  // @body
  n = Math.trunc(n / 10);   // @step
} while (n > 0);            // @test
console.log(count);         // @after
`,
      words: { before: 'let count = 0;', body: 'count++;', step: 'n = trunc(n / 10)', test: 'n > 0', after: 'console.log(count)' },
    },
    'pl-loop-for': {
      code: prog`
for (let i = 0;     // @start
     i < n;         // @test,exit
     i++) {         // @step
  console.log(i);   // @body
}
// the next line   @after
`,
      words: { before: 'let i = 0', test: 'i < {n}', body: 'console.log(i)', step: 'i++', after: 'the next line' },
    },
    'pl-loop-each': prog`
let total = 0;             // @start
for (const m of marks) {   // @next
  total += m;              // @add
}
console.log(total);        // @after
`,
    'pl-loop-jump': {
      code: prog`
let total = 0;              // @start
for (const v of values) {   // @next
  if (v === 0) continue;    // @look,skip
  if (v < 0) break;         // @stop
  total += v;               // @add
}
console.log(total);         // @after
`,
      words: { before: 'let total = 0;', next: 'const v of values', look: 'if (v …)', add: 'total += v;', after: 'console.log(total)' },
    },
    'pl-loop-grid': prog`
for (let r = 0; r < 3; r++) {     // @start,row
  for (let c = 0; c < 3; c++) {   // @look
    if (grid[r][c] === x) {
      console.log(r);             // @hit
      break;
    }
  }
}                                 // @after
`,
    'pl-loop-max': prog`
let best = a[0];       // @start
for (const x of a) {
  if (x > best) {      // @cmp,hold
    best = x;          // @new
  }
}
console.log(best);     // @done
`,
  },
  syntax: {
    while: [
      ['while', 'go round again as long as the test is true'],
      ' (',
      ['n > 0', 'the test: asked before every pass'],
      ') ',
      ['{', 'the body starts'],
      '\n  ',
      ['console.log(n);', 'the body: what repeats'],
      '\n  ',
      ['n--;', 'the update: one less'],
      '\n',
      ['}', 'the body ends: back to the test'],
    ],
    for: [
      ['for', 'three parts, with a semicolon between them'],
      ' (',
      ['let i = 0', 'the start: runs once, before everything'],
      '; ',
      ['i < 5', 'the test: asked before every pass'],
      '; ',
      ['i++', 'the step: runs after every pass'],
      ') {\n  ',
      ['console.log(i);', 'the body: runs five times, for 0 to 4'],
      '\n}',
    ],
    list: [
      ['const marks = [72, 35, 90];', 'three numbers in a row, under one name'],
      '\n',
      ['marks[0]', 'the first one, 72: places count from 0'],
      '\n',
      ['marks[1]', 'the second one, 35'],
      '\n',
      ['marks.length', 'how many there are: 3'],
    ],
    each: [
      ['for', 'once for every item'],
      ' (',
      ['const m', 'the item of this pass, new each time'],
      ' ',
      ['of', 'gives items; `in` would give positions'],
      ' ',
      ['marks', 'the array to walk'],
      ') {\n  ',
      ['total += m;', 'the body uses the item, no position needed'],
      '\n}',
    ],
    jumps: [
      'for (const v of values) {\n  if (v === 0) ',
      ['continue;', 'skip the rest of this pass; take the next item'],
      '\n  if (v < 0) ',
      ['break;', 'leave the loop now'],
      '\n  ',
      ['total += v;', 'reached only when neither happened'],
      '\n}',
    ],
    largest: [
      ['let best = a[0];', 'true at the start: one item, and it is the largest'],
      '\n',
      ['for (const x of a) {', 'look at one more item each pass'],
      '\n  ',
      ['if (x > best) {', 'would the sentence be false now?'],
      '\n    ',
      ['best = x;', 'make it true again'],
      '\n  }\n',
      ['}', 'every item was looked at, so it is the answer'],
    ],
  },
  bridge: {
    while: {
      code: 'while (n > 0) {\n  console.log(n);\n  n--;\n}',
      rows: {
        test: { code: 'while (n > 0)', look: 'while()' },
        block: { code: '{ … }', look: 'braces' },
        step: { code: 'n--', look: '--' },
        tenth: { code: 'n / 10', look: '/', means: 'fraction', note: '4721 / 10 is 472.1. For the whole part, write `Math.trunc(n / 10)`.' },
        forever: { code: 'while (true)', look: 'while(true)' },
      },
    },
    for: {
      code: 'for (let i = 0; i < 5; i++) {\n  console.log(i);\n}',
      rows: {
        up: { code: 'let i = 0; i < 5; i++', look: ';let' },
        both: { code: 'let i = 1; i <= 5; i++', look: ';let' },
        down: { code: 'let i = 5; i > 0; i--', look: ';let' },
        twos: { code: 'let i = 0; i < 10; i += 2', look: ';let' },
        inside: { code: 'i += 2', look: '+=', means: 'jumps', note: 'It works, and it jumps ahead. It also hides how the loop counts.' },
      },
    },
    each: {
      code: 'for (const m of marks) {\n  total += m;\n}',
      rows: {
        item: { code: 'for (const m of marks)', look: 'of', note: '`of`, not `in`: `in` gives the positions, and as text.' },
        index: { code: 'for (const [i, m] of marks.entries())', look: 'entries' },
        letters: { code: 'for (const ch of word)', look: 'of' },
        change: { code: 'm = 0', look: 'assign', means: 'copy', note: 'With `let m` it changes only m, and with `const m` it is refused. Write `marks[i] = 0`.' },
      },
    },
    jumps: {
      code: 'for (const v of values) {\n  if (v === 0) continue;\n  if (v < 0) break;\n  total += v;\n}',
      rows: {
        break: { code: 'break;', look: 'break' },
        continue: { code: 'continue;', look: 'continue' },
        label: { code: 'break rows;', look: 'label', note: 'Name the outer loop first: `rows: for (…)`.' },
        else: { none: true, instead: 'Set a flag before `break` and test it after the loop.' },
        value: { none: true, instead: 'Keep the value in a variable, then `break`.' },
      },
    },
    largest: {
      code: 'let best = a[0];\nfor (const x of a) {\n  if (x > best) best = x;\n}',
      rows: {
        built: { code: 'Math.max(...a)', look: 'Math.max' },
        lowest: { code: '-Infinity', look: 'inf' },
      },
    },
  },
  labs: {
    digits: {
      code: prog`
let n = Number(require("fs").readFileSync(0, "utf8"));
let digits = 0;
while (n > 0) {
  digits++;
  n = Math.trunc(n / 10);
}
console.log("digits:", digits);
`,
      out: 'digits: 4\n',
    },
    'digits-zero': {
      code: prog`
let n = Number(require("fs").readFileSync(0, "utf8"));
let digits = 0;
do {
  digits++;
  n = Math.trunc(n / 10);
} while (n > 0);
console.log("digits:", digits);
`,
      out: 'digits: 1\n',
    },
    evens: {
      code: prog`
for (let i = 0; i < 10; i += 2) {
  console.log(i);
}
`,
      out: '0\n2\n4\n6\n8\n',
    },
    passed: {
      code: prog`
const marks = [72, 35, 90, 58];
let passed = 0;
for (const m of marks) {
  if (m >= 40) passed++;
}
console.log("passed", passed, "of", marks.length);
`,
      out: 'passed 3 of 4\n',
    },
    'skip-stop': {
      code: prog`
const values = [4, 0, 7, -2, 5];
let sum = 0;
for (const v of values) {
  if (v === 0) continue;
  if (v < 0) break;
  sum += v;
}
console.log("sum", sum);
`,
      out: 'sum 11\n',
    },
    grid: {
      code: prog`
const grid = [[1, 2, 3], [4, 8, 6], [7, 8, 9]];
rows:                          // a name for the outer loop
for (let r = 0; r < 3; r++) {
  for (let c = 0; c < 3; c++) {
    if (grid[r][c] === 8) {
      console.log(${BT}row ${'$'}{r}, column ${'$'}{c}${BT});
      break rows;              // leaves both loops
    }
  }
}
`,
      out: 'row 1, column 1\n',
    },
    tie: {
      code: prog`
const a = [5, 9, 2, 9];
let first = 0, last = 0;
for (let i = 1; i < a.length; i++) {
  if (a[i] > a[first]) first = i;
  if (a[i] >= a[last]) last = i;
}
console.log("first", first);
console.log("last", last);
`,
      out: 'first 1\nlast 3\n',
    },
    collatz: {
      code: prog`
let n = Number(require("fs").readFileSync(0, "utf8"));
let passes = 0;
while (n !== 1) {
  if (n % 2 === 0) n = n / 2;
  else n = 3 * n + 1;
  passes++;
}
console.log("passes:", passes);
`,
      out: 'passes: 8\n',
    },
  },
  breaks: {
    'no-update': {
      code: prog`
let n = 3;
while (n > 0) {
  console.log(n);
}
console.log("go!");
`,
      line: 3,
      missing: true,
      kind: 'forever',
      shows: '3\n3\n3\n3\n3\n3\n3\n3\n',
      why: 'n is 3 for ever, so the test is always true. Something in the body has to change n.',
      fix: prog`
let n = 3;
while (n > 0) {
  console.log(n);
  n--;
}
console.log("go!");
`,
      out: '3\n2\n1\ngo!\n',
    },
    'off-by-one': {
      code: prog`
let total = 0;
for (let i = 1; i < 5; i++) {
  total += i;
}
console.log(total);
`,
      line: 2,
      kind: 'wrong',
      shows: '10\n',
      why: 'i < 5 is false when i is 5, so the 5 was never added.',
      fix: prog`
let total = 0;
for (let i = 1; i <= 5; i++) {
  total += i;
}
console.log(total);
`,
      out: '15\n',
    },
    position: {
      code: prog`
const marks = [72, 35, 90];
for (const m of marks) {
  console.log(marks[m]);
}
`,
      line: 3,
      kind: 'wrong',
      shows: 'undefined\nundefined\nundefined\n',
      why: 'm is already the item, 72. `marks[72]` asks for a place that does not exist, and JavaScript answers `undefined`.',
      fix: prog`
const marks = [72, 35, 90];
for (const m of marks) {
  console.log(m);
}
`,
      out: '72\n35\n90\n',
    },
    'skipped-update': {
      code: prog`
let i = 0;
while (i < 5) {
  if (i === 2) continue;
  console.log(i);
  i++;
}
`,
      line: [3, 5],
      kind: 'forever',
      shows: '0\n1\n',
      why: 'At 2, `continue` jumps over `i++` too. i stays 2, and the loop goes round in silence.',
      fix: prog`
for (let i = 0; i < 5; i++) {
  if (i === 2) continue;
  console.log(i);
}
`,
      out: '0\n1\n3\n4\n',
    },
    'from-zero': {
      code: prog`
const a = [-8, -3, -5];
let best = 0;
for (const x of a) {
  if (x > best) best = x;
}
console.log(best);
`,
      line: 2,
      kind: 'wrong',
      shows: '0\n',
      why: '0 is not in the list. "best is the largest so far" was false from the start, and nothing ever beat it.',
      fix: prog`
const a = [-8, -3, -5];
let best = a[0];
for (const x of a) {
  if (x > best) best = x;
}
console.log(best);
`,
      out: '-3\n',
    },
  },
  arrange: {
    halves: {
      lines: ['let n = 100;', 'while ({{n > 0|n < 0}}) {', '  console.log(n);', '  n = {{Math.trunc(n / 2)|n - 2}};', '}'],
      out: '100\n50\n25\n12\n6\n3\n1\n',
    },
    countdown: {
      lines: ['for (let i = {{5|1}}; {{i > 0|i > 1}}; i--) {', '  console.log(i);', '}', 'console.log("go!");'],
      out: '5\n4\n3\n2\n1\ngo!\n',
    },
    total: {
      before: 'const marks = [72, 35, 90, 58];',
      lines: ['let total = {{0|1}};', 'for (const m of marks) {', '  total {{+=|=}} m;', '}', 'console.log(total);'],
      out: '255\n',
    },
    search: {
      before: 'const a = [3, 8, 5, 9];',
      lines: ['for (const v of a) {', '  if (v {{>|<}} 5) {', '    console.log(v);', '    {{break|continue}};', '  }'],
      after: '}',
      out: '8\n',
    },
    smallest: {
      before: 'const a = [31, 12, 74, 55];',
      lines: ['let best = {{a[0]|0}};', 'for (const x of a) {', '  if (x {{<|>}} best) best = x;', '}', 'console.log(best);'],
      out: '12\n',
    },
  },
  makes: {
    doubling: { starter: 'const goal = Number(require("fs").readFileSync(0, "utf8"));\n\n// your code here\n', idiom: '`let` for what changes, `const` for `goal`, which never does.' },
    table: { starter: 'const n = Number(require("fs").readFileSync(0, "utf8"));\n\n// your code here\n', idiom: '`let i` in the loop’s head: `i` is gone when the loop ends.' },
    above: { starter: 'const temps = require("fs").readFileSync(0, "utf8").trim().split(/\\s+/).map(Number);\n\n// your code here\n', idiom: '`for (const t of temps)`: `const`, because every pass makes a new `t`.' },
    'first-negative': { starter: 'const xs = require("fs").readFileSync(0, "utf8").trim().split(/\\s+/).map(Number);\n\n// your code here\n', idiom: '`xs.findIndex(x => x < 0)` does this search, and answers −1 when nothing fits.' },
    streak: { starter: 'const days = require("fs").readFileSync(0, "utf8").trim().split(/\\s+/).map(Number);\n\n// your code here\n', idiom: '`best = Math.max(best, now);` says it in one line.' },
  },
  questions: {
    'lp-while-count': { code: 'let n = 50;\nwhile (n > 1) {\n  n = Math.trunc(n / 2);\n}' },
    'lp-while-forever': { code: 'let i = 1;\nwhile (i !== 10) {\n  i += 2;\n}' },
    'lp-for-range': { code: 'for (let i = 2; i < 10; i += 3) {\n  console.log(i);\n}' },
    'lp-each-index': { options: ['for (const [i, m] of marks.entries())', 'for (const m of marks)', 'for (const i of marks)'], miss: ['', 'This gives the items and never says where they are.', 'Naming it i does not help: `of` still gives the item.'], explain: 'entries() gives a pair, the position and the item, on every pass.' },
    'lp-each-js': { code: 'for (const x in [10, 20]) {\n  console.log(x);\n}', accept: ['0'], explain: '`in` gives the positions, 0 and 1, and as text. `of` would give 10 and 20.' },
    'lp-brk-trace': { code: 'let s = 0;\nfor (const v of [3, -1, 4, 0, 6, 2]) {\n  if (v < 0) continue;\n  if (v === 0) break;\n  s += v;\n}\nconsole.log(s);' },
    'lp-brk-inner': { code: 'for (let r = 0; r < 3; r++) {\n  for (let c = 0; c < 3; c++) {\n    if (c === 1) break;\n    console.log(r, c);\n  }\n}' },
  },
}
export default pack
