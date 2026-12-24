import { prog } from '../../prog'
import type { LangPack } from '../../pack'

const pack: LangPack = {
  lang: 'js',
  animations: {
    'pl-scope-blocks': prog`
let total = 0;                   // @start
for (let i = 1; i <= {=n}; i++) { // @loop
  const square = i * i;          // @square
  total += square;               // @add
}                                // @close
console.log(total);              // @done`,
    'pl-scope-global': prog`
let till = 0;                    // @start
function sell(price) {           // @call
  till += price;                 // @add
}
sell({=a});                      // @sale1
sell({=b});                      // @sale2
console.log(till);               // @done`,
    'pl-scope-shadow': prog`
const x = {=outer};              // @outer
{
  const x = {=inner};            // @inner
  console.log(x);                // @use
}                                // @leave
console.log(x);                  // @after`,
    'pl-scope-life': prog`
let kept = 0;                    // @start
function tick() {
  let fresh = 0;                 // @call
  fresh++; kept++;               // @inc
  console.log(fresh, kept);
}                                // @ret
for (let c = 0; c < {=calls}; c++)
  tick();                        // @done`,
    'pl-scope-lookup': prog`
const x = 1, total = 7;          // @room2
function run() {
  const x = 2, w = 5;            // @room1
  {
    const y = 3;                 // @room0
    console.log({=name});        // @start,found,error
  }
}
run();`,
  },
  syntax: {
    blocks: [
      'for (',
      ['let i', 'made for the loop, gone after it'],
      ' = 1; i <= 3; i++) ',
      ['{', 'a new room opens'],
      '\n  ',
      ['const square', 'made again in every round'],
      ' = i * i;\n',
      ['}', 'the room closes: square is gone'],
    ],
    globals: [
      ['let till = 0;', 'outside every function: shared by all'],
      '\n\nfunction sell(',
      ['price', 'local: one for each call'],
      ') {\n  ',
      ['till += price;', 'changes the shared one'],
      '\n}',
    ],
    shadowing: [
      'let best = 0;\n{\n  ',
      ['let best', 'with let: a new variable'],
      ' = 9;\n}\n{\n  ',
      ['best', 'without let: the one that exists'],
      ' = 9;\n}',
    ],
    lifetime: [
      'let kept = ',
      ['0', 'outside the function: set once'],
      ';\n\nfunction tick() {\n  let fresh = ',
      ['0', 'inside: set again at every call'],
      ';\n}',
    ],
    lookup: [
      ['total', 'found in the file'],
      ' + ',
      ['w', 'found in the function'],
      ' + ',
      ['y', 'found in this block'],
    ],
  },
  bridge: {
    blocks: {
      code: prog`
let total = 0;
for (let i = 1; i <= 3; i++) {
  const square = i * i;
  total += square;
}`,
      rows: {
        end: { code: 'square', look: 'square', means: 'gone', note: 'Gone after the closing brace, with let or const.' },
        counter: { code: 'i', look: 'i', means: 'gone', note: 'Gone, when it is made with let.' },
        bare: { code: '{ … }', look: '{}' },
      },
    },
    globals: {
      code: prog`
let till = 0;

function sell(price) {
  till += price;
}`,
      rows: {
        make: { code: 'let till = 0;', look: 'let' },
        change: { code: 'till += price;', look: 'name += value' },
        fixed: { code: 'const MAX = 9;', look: 'const' },
      },
    },
    shadowing: {
      code: prog`
let x = 10;
{
  let x = 20;
}`,
      rows: {
        inner: { code: 'let x = 20;', look: 'let x', means: 'hides', note: 'Allowed. It hides the outer x.' },
        same: { code: 'let x … let x', look: 'let x twice', means: 'refused', note: 'Refused: already declared.' },
        fresh: { code: 'let', look: 'let' },
      },
    },
    lifetime: {
      code: prog`
let kept = 0;

function tick() {
  let fresh = 0;
  fresh++;
  kept++;
}`,
      rows: {
        kept: { code: 'let kept = 0;', look: 'let outside', note: 'Written outside the function.' },
        who: { code: 'whole file', look: 'whole file' },
        freed: { code: 'garbage collector', look: 'garbage collector' },
      },
    },
    lookup: {
      code: prog`
const n = 1;

function show() {
  console.log(n);
  const n = 2;
}`,
      rows: {
        last: { code: 'built-in names', look: 'built-in names' },
        early: { code: 'n', look: 'n', means: 'error', note: 'An error: the inner n owns the whole block.' },
        nobody: { code: 'ReferenceError', look: 'ReferenceError', note: 'Only when the line runs.' },
      },
    },
  },
  labs: {
    blocks: {
      code: prog`
let total = 0;
for (let i = 1; i <= 3; i++) {
  const square = i * i;
  total += square;
}
for (let i = 10; i <= 11; i++) {       // another i
  total += i;
}
console.log(total);
`,
      out: '35\n',
    },
    globals: {
      code: prog`
let till = 0;

function sell(price) {
  till += price;
}

function refund(price) {
  till -= price;
}

sell(30);
sell(50);
refund(30);
console.log(till);
`,
      out: '50\n',
    },
    shadowing: {
      code: prog`
let x = 1;
{
  x = 5;                      // no let: the outer x
  console.log(x);
}
{
  const x = 9;                // const or let: a new x
  console.log(x);
}
console.log(x);
`,
      out: '5\n9\n5\n',
    },
    lifetime: {
      code: prog`
let kept = 0;

function tick() {
  let fresh = 0;
  fresh++;
  kept++;
  console.log(fresh, kept);
}

tick();
tick();
tick();
`,
      out: '1 1\n1 2\n1 3\n',
    },
    lookup: {
      code: prog`
const x = 1;

function f() {
  return x;
}

function g() {
  const x = 2;
  console.log(f(), x);
}

g();
`,
      out: '1 2\n',
    },
  },
  breaks: {
    blocks: {
      code: prog`
for (let i = 1; i <= 3; i++) {
  const square = i * i;
  console.log(square);
}
console.log("last:", square);
`,
      kind: 'runtime',
      line: [2, 5],
      shows: '1\n4\n9\nReferenceError: square is not defined',
      match: 'square is not defined',
      why: 'square ended at the closing brace. JavaScript only notices when the last line runs.',
      fix: prog`
let square = 0;
for (let i = 1; i <= 3; i++) {
  square = i * i;
  console.log(square);
}
console.log("last:", square);
`,
      out: '1\n4\n9\nlast: 9\n',
    },
    globals: {
      code: prog`
let i;

function row() {
  let line = "";
  for (i = 0; i < 3; i++) line += "*";
  console.log(line);
}

for (i = 0; i < 3; i++) row();
`,
      kind: 'wrong',
      line: [1, 5, 9],
      shows: '***\n',
      why: 'Both loops count with the same shared i, so row leaves it at 3 and the outer loop stops.',
      fix: prog`
function row() {
  let line = "";
  for (let i = 0; i < 3; i++) line += "*";
  console.log(line);
}

for (let i = 0; i < 3; i++) row();
`,
      out: '***\n***\n***\n',
    },
    shadowing: {
      code: prog`
let best = 0;
const score = 9;
if (score > best) {
  let best = score;
  console.log("new best", best);
}
console.log("best", best);
`,
      kind: 'wrong',
      line: 4,
      shows: 'new best 9\nbest 0\n',
      why: 'The word let makes a second best. It gets the 9 and is gone at the brace.',
      fix: prog`
let best = 0;
const score = 9;
if (score > best) {
  best = score;
  console.log("new best", best);
}
console.log("best", best);
`,
      out: 'new best 9\nbest 9\n',
    },
    lifetime: {
      code: prog`
function nextTicket() {
  let last = 0;
  last++;
  return last;
}

console.log(nextTicket());
console.log(nextTicket());
`,
      kind: 'wrong',
      line: 2,
      shows: '1\n1\n',
      why: 'last is a local, so every call starts it at 0 again.',
      fix: prog`
let last = 0;

function nextTicket() {
  last++;
  return last;
}

console.log(nextTicket());
console.log(nextTicket());
`,
      out: '1\n2\n',
    },
    lookup: {
      code: prog`
const price = 40;
{
  console.log(price);
  const price = 50;
}
`,
      kind: 'runtime',
      line: 4,
      shows: "ReferenceError: Cannot access 'price' before initialization",
      match: 'before initialization',
      why: 'The block has a price of its own, one line further down. It hides the outer one from the first line on.',
      fix: prog`
const price = 40;
{
  console.log(price);
}
`,
      out: '40\n',
    },
  },
  arrange: {
    rows: {
      lines: [
        'let total = 0;',
        'for (let i = 1; i <= 2; i++) {',
        '  let row = 0;',
        '  for (let j = 1; j <= 3; j++) {',
        '    row += {{i * j|total|i}};',
        '  }',
        '  total += {{row|j|i}};',
        '}',
        'console.log(total);',
      ],
      out: '18\n',
    },
    tickets: {
      lines: [
        'let last = {{0|1}};',
        'function nextTicket() {',
        '  {{last++|last = 1}};',
        '  return last;',
        '}',
      ],
      after: prog`
for (let i = 0; i < 3; i++) console.log(nextTicket());
`,
      out: '1\n2\n3\n',
    },
  },
  makes: {
    add: {
      starter: prog`
const fs = require("fs");
const numbers = fs.readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

let total = 0;

function add(n) {
  // make the shared total grow by n
  total = n;
}

for (const n of numbers) add(n);
console.log(total);
`,
      idiom: '`numbers.reduce((sum, n) => sum + n, 0)` needs no shared name.',
    },
    best: {
      starter: prog`
const fs = require("fs");
const numbers = fs.readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

let best = 0;
for (const n of numbers) {
  let best = 0;
  if (n > best) best = n;
}
console.log(best);
`,
      idiom: '`Math.max(...numbers)` does the whole job.',
    },
    highest: {
      starter: prog`
const fs = require("fs");
const numbers = fs.readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

function highest(n) {
  // hand back the largest n of all calls so far
  return n;
}

for (const n of numbers) console.log(highest(n));
`,
      idiom: 'The next stop but two, Closures, hides `top` from the rest of the file.',
    },
    marks: {
      starter: prog`
const fs = require("fs");
const [pupils, ...marks] = fs.readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

let sum = 0;
for (let p = 0; p < pupils; p++) {
  for (let k = 0; k < 3; k++) {
    const mark = marks[p * 3 + k];
    sum += mark;
  }
  console.log(sum);
}
`,
      idiom: '`const` and `let` inside the block, never `var`.',
    },
    limit: {
      starter: prog`
const limit = 50;

function above(speed, allowed) {
  return Math.max(speed - allowed, 0);
}

const [speed, school] = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);
if (school === 1) {
  // in this room the limit is 30
  console.log(above(speed, limit));
} else {
  console.log(above(speed, limit));
}
console.log(limit);
`,
      idiom: 'ESLint has the rule `no-shadow` for this. A second name is clearer.',
    },
  },
  questions: {
    'sc-blk-after': { answer: 2, explain: 'square ended with the loop body. JavaScript finds out when the line runs: ReferenceError.' },
    'sc-sh-out': { code: prog`
let x = 1;
{
  let x = 2;
  x += 10;
}
console.log(x);` },
    'sc-sh-rust': { options: ['`best = 9;`', '`let best = 9;`', '`const best = 9;`'], answer: 0, miss: ['', 'let makes a new best, which hides the outer one.', 'const makes a new best, which hides the outer one.'], explain: 'No let in front, so it is the variable that already exists.' },
    'sc-look-start': { answer: 1, explain: 'A let owns its whole block. Using it above its line is a ReferenceError.' },
    'sc-look-lexical': { code: prog`
const x = 1;

function f() { return x; }
function g() {
  const x = 2;
  return f();
}

console.log(g());` },
    'sc-blk-error': { answer: 1, explain: 'let and const belong to the room of the if. After it the name is unknown: ReferenceError.' },
  },
}
export default pack
