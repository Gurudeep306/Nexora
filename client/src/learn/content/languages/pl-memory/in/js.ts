import { prog } from '../../prog'
import type { LangPack } from '../../pack'

const pack: LangPack = {
  lang: 'js',
  animations: {
    'pl-mem-stack': prog`
function square(n) {             // @squareIn
  const s = n * n;               // @squareRun
  return s;                      // @squareOut
}
function cube(n) {               // @cubeIn
  const c = n * n * n;           // @cubeRun
  return c;                      // @cubeOut
}
const x = square(a);             // @start
const y = cube(a);
console.log(x + y);              // @done`,
    'pl-mem-heap': prog`
function squares(n) {            // @call
  const xs = [];                 // @alloc
  for (let i = 0; i < n; i++)
    xs.push(i * i);              // @fill
  return xs;                     // @ret
}
let s = squares(n);              // @start
console.log(s[n - 1]);           // @use
s = null;                        // @free`,
    'pl-mem-copy': prog`
const a = [1, 2, 3];             // @start
const b = a;                     // @copy
b[0] = x;                        // @change
console.log(a[0], b[0]);         // @read`,
    'pl-mem-free': prog`
function work(r) {
  const xs = [r, r];             // @make
}                                // @end
for (let r = 1; r <= rounds; r++) // @start
  work(r);
// the program goes on           // @done`,
    'pl-mem-depth': prog`
function sum(n) {                // @call,full
  if (n === 0) return 0;         // @base
  return n + sum(n - 1);         // @ret
}
console.log(sum(n));             // @start,done`,
  },
  syntax: {
    stack: [
      'function square(',
      ['n', 'a name in this call’s frame'],
      ') {\n  ',
      ['const s', 'another name in the same frame'],
      ' = n * n;\n  ',
      ['return s;', 'hands the value back; the frame ends'],
      '\n}',
    ],
    heap: [
      ['const xs', 'in the frame: only an arrow'],
      ' = ',
      ['new Array(n)', 'an array for n items, on the heap'],
      '.',
      ['fill(0)', 'puts a 0 in every place'],
      ';',
    ],
    objects: [
      'const b = ',
      ['a', 'the arrow is copied: same array'],
      ';\nconst c = ',
      ['[...a]', 'a new array with the same numbers'],
      ';',
    ],
    cleanup: [
      ['xs', 'the name that held the array'],
      ' = ',
      ['null', 'points nowhere now: one arrow fewer'],
      ';',
    ],
    depth: [
      'if (n === 0) ',
      ['return 0;', 'the stop: no further call'],
      '\nreturn ',
      ['n +', 'still to do, so this frame waits'],
      ' ',
      ['sum(n - 1)', 'one more frame'],
      ';',
    ],
  },
  bridge: {
    stack: {
      code: prog`
let total;
total = 0;
console.log(total);`,
      rows: {
        make: { code: 'let total;', look: 'let name' },
        read: { code: 'console.log(total)', look: 'read', means: 'undefined', note: 'undefined. No error, and sums become NaN.' },
      },
    },
    heap: {
      code: prog`
const n = 3;
const xs = new Array(n).fill(0);
xs[0] = 5;
console.log(xs[0]);`,
      rows: {
        make: { code: 'new Array(n).fill(0)', look: 'new Array' },
        fresh: { code: '0', look: 'zeros', note: 'Without fill the places are empty.' },
        back: { code: 'nothing to write', look: 'nothing' },
      },
    },
    objects: {
      code: prog`
const a = [1, 2, 3];
const b = a;
const c = [...a];
b[0] = 9;`,
      rows: {
        assign: { code: 'b = a', look: 'b = a', means: 'shares', note: 'Two names, one array.' },
        copy: { code: '[...a]', look: 'spread' },
        same: { code: 'a === b', look: '===', note: 'It never compares the numbers.' },
      },
    },
    cleanup: {
      code: prog`
function work() {
  const xs = [1, 2, 3];
  console.log(xs[0]);
}

work();`,
      rows: {
        who: { code: 'the collector', look: 'the language', means: 'collector' },
        when: { code: 'some time later', look: 'later' },
        early: { code: 'xs = null', look: 'name = nothing', note: 'Needs let, not const.' },
      },
    },
    depth: {
      code: prog`
function sum(n) {
  if (n === 0) return 0;
  return n + sum(n - 1);
}`,
      rows: {
        says: { code: 'RangeError', look: 'RangeError' },
        room: { code: 'about 10,000 calls', look: '10,000 calls' },
        catch: { code: 'catch (error)', look: 'catch' },
      },
    },
  },
  labs: {
    stack: {
      code: prog`
function half(n) {
  console.log("half in");
  const r = Math.floor(n / 2);
  console.log("half out");
  return r;
}

function quarter(n) {
  console.log("quarter in");
  const r = half(half(n));
  console.log("quarter out");
  return r;
}

console.log(quarter(12));
`,
      out: 'quarter in\nhalf in\nhalf out\nhalf in\nhalf out\nquarter out\n3\n',
    },
    heap: {
      code: prog`
function squares(n) {
  const xs = [];
  for (let i = 0; i < n; i++) xs.push(i * i);
  return xs;
}

const s = squares(4);
const t = squares(3);
s[0] = 100;
console.log(s.join(" "));
console.log(t.join(" "));
`,
      out: '100 1 4 9\n0 1 4\n',
    },
    objects: {
      code: prog`
const a = [1, 2, 3];
const b = a;
const c = [...a];
b[0] = 9;
c[1] = 7;
console.log(a.join(" "));
console.log(b.join(" "));
console.log(c.join(" "));
`,
      out: '9 2 3\n9 2 3\n1 7 3\n',
    },
    cleanup: {
      code: prog`
const kept = [];
for (let round = 1; round <= 4; round++) {
  const block = new Array(1000).fill(round);
  if (round % 2 === 0) kept.push(block); // another arrow: this one stays
}
console.log(kept.length);
`,
      out: '2\n',
    },
    depth: {
      code: prog`
function steps(n) {
  if (n === 1) return 1;
  return 1 + steps(Math.floor(n / 2));
}

console.log(steps(1000000));
`,
      out: '20\n',
    },
  },
  breaks: {
    stack: {
      code: prog`
function addUp(numbers) {
  let total;
  for (const n of numbers) total += n;
  return total;
}

console.log(addUp([1, 2, 3]));
`,
      kind: 'wrong',
      line: 2,
      shows: 'NaN\n',
      why: 'total starts as undefined. undefined + 1 is NaN, and NaN stays NaN.',
      fix: prog`
function addUp(numbers) {
  let total = 0;
  for (const n of numbers) total += n;
  return total;
}

console.log(addUp([1, 2, 3]));
`,
      out: '6\n',
    },
    heap: {
      code: prog`
let xs;
xs[0] = 5;
console.log(xs[0]);
`,
      kind: 'runtime',
      line: [1, 2],
      shows: "TypeError: Cannot set properties of undefined (setting '0')",
      match: 'Cannot set properties of undefined',
      why: 'No array was ever made, so xs is undefined. There is no place 0 in nothing.',
      fix: prog`
let xs = [];
xs[0] = 5;
console.log(xs[0]);
`,
      out: '5\n',
    },
    objects: {
      code: prog`
const grid = new Array(2).fill([0, 0]);
grid[0][0] = 1;
for (const row of grid) console.log(row.join(" "));
`,
      kind: 'wrong',
      line: 1,
      shows: '1 0\n1 0\n',
      why: 'fill puts the same arrow in every place. Both rows are one array, so both show the 1.',
      fix: prog`
const grid = [];
for (let i = 0; i < 2; i++) grid.push([0, 0]);
grid[0][0] = 1;
for (const row of grid) console.log(row.join(" "));
`,
      out: '1 0\n0 0\n',
    },
    cleanup: {
      code: prog`
const history = [];

function handle(request) {
  const page = new Array(1000).fill(request); // we only need the newest
  history.push(page);
}

for (let request = 0; request < 500; request++) handle(request);
console.log("pages held: " + history.length);
`,
      kind: 'wrong',
      line: 5,
      shows: 'pages held: 500\n',
      why: 'history still leads to every page, so none can be freed. With enough requests the memory runs out.',
      fix: prog`
let history = [];

function handle(request) {
  const page = new Array(1000).fill(request);
  history = [page]; // the older page has no arrow any more
}

for (let request = 0; request < 500; request++) handle(request);
console.log("pages held: " + history.length);
`,
      out: 'pages held: 1\n',
    },
    depth: {
      code: prog`
function countdown(n) {
  if (n === 0) return "go";
  return n + " " + countdown(n - 2);
}

console.log(countdown(5));
`,
      kind: 'runtime',
      line: [2, 3],
      shows: 'RangeError: Maximum call stack size exceeded',
      match: 'Maximum call stack size exceeded',
      why: '5, 3, 1, −1, −3: the test for 0 is jumped over, so the calls never stop.',
      fix: prog`
function countdown(n) {
  if (n <= 0) return "go";
  return n + " " + countdown(n - 2);
}

console.log(countdown(5));
`,
      out: '5 3 1 go\n',
    },
  },
  arrange: {
    own: {
      lines: [
        'const a = [1, 2, 3];',
        'const b = {{[...a]|a}};',
        'b[0] = 9;',
        'console.log(a.join(" "));',
        'console.log(b.join(" "));',
      ],
      free: [[2, 3]],
      out: '1 2 3\n9 2 3\n',
    },
    doubles: {
      before: 'function doubles(n) {',
      lines: [
        '  const xs = [];',
        '  for (let i = 1; i {{<=|<}} n; i++) {',
        '    xs.push({{i * 2|i|xs}});',
        '  }',
        '  return {{xs|n}};',
        '}',
      ],
      after: prog`

console.log(doubles(3).join(" "));
`,
      out: '2 4 6\n',
    },
  },
  makes: {
    digits: {
      idiom: '`total` with `let` inside the function: every call gets a fresh one.',
      starter: prog`
function digitSum(n) {
  // add the digits of n
  return n;
}

const [, line] = require("fs").readFileSync(0, "utf8").split("\n");
for (const word of line.split(" ")) console.log(digitSum(Number(word)));
`,
    },
    remember: {
      idiom: '`held.shift()` takes the first item out, `held.push()` adds at the end.',
      starter: prog`
const held = [];

function remember(number) {
  const page = new Array(1000).fill(number);
  held.push(page);
  // more than three? let the oldest go
}

const [, line] = require("fs").readFileSync(0, "utf8").split("\n");
for (const word of line.split(" ")) remember(Number(word));
console.log(held.map((page) => page[0]).join(" "));
`,
    },
    countdown: {
      idiom: '`Array.from({ length: n }, (_, i) => n - i)` does it in one line.',
      starter: prog`
function countdown(n) {
  const xs = new Array(n).fill(0);
  // fill xs with n, n - 1, ..., 1
  return xs;
}

const n = Number(require("fs").readFileSync(0, "utf8"));
console.log(countdown(n).join(" "));
`,
    },
    raised: {
      idiom: '`marks.map((m) => m + 10)` hands back a new array.',
      starter: prog`
function raised(marks) {
  // this changes the old array; make a new one instead
  for (let i = 0; i < marks.length; i++) marks[i] += 10;
  return marks;
}

const lines = require("fs").readFileSync(0, "utf8").split("\n");
const marks = lines[1].split(" ").map(Number);
const fresh = raised(marks);
console.log(marks.join(" "));
console.log(fresh.join(" "));
`,
    },
    fits: {
      idiom: '`/` keeps the fraction in JavaScript, so `Math.floor` cuts it off.',
      starter: prog`
const [stack, frame, calls] = require("fs").readFileSync(0, "utf8").split(" ").map(Number);
const fit = 0;  // how many frames fit?
console.log(fit);
console.log("fits");  // or too deep?
`,
    },
  },
  questions: {
    'mem-stk-local': { code: prog`
function tick() {
  let n = 10;
  n++;
  return n;
}

console.log(tick(), tick(), tick());` },
    'mem-obj-out': { code: prog`
const a = [1, 2, 3];
const b = a;
b[0] = 8;
console.log(a[0]);` },
    'mem-obj-copy': { miss: ['A second name, still one list.', '', 'That is a list with one item: the old list.'], options: ['`const b = a;`', '`const b = [...a];`', '`const b = [a];`'], answer: 1, explain: 'The three dots lay out the numbers of a inside a new array. `[a]` is an array holding the old one.' },
  },
}
export default pack
