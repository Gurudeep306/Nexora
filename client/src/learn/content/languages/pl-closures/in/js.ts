import { prog } from '../../prog'
import type { LangPack } from '../../pack'

const pack: LangPack = {
  lang: 'js',
  animations: {
    'pl-fn-value': prog`
function addStep(n) {
  return n + {=step};
}
function twice(f, x) {           // @call
  const once = f(x);             // @run1
  return f(once);                // @run2
}
const y = twice(addStep, x);     // @start
console.log(y);                  // @done`,
    'pl-fn-lambda': prog`
function countIf(xs, test) {
  let count = 0;
  for (const x of xs)
    if (test(x)) count++;        // @test
  return count;
}
const odd = countIf(xs,          // @start
  (k) => k % 2 !== 0);
console.log(odd);                // @done`,
    'pl-fn-closure': prog`
function makeCounter(count) {    // @make
  return () => ++count;          // @back
}
const a = makeCounter({=start});
console.log(a());                // @call1
console.log(a());                // @call2
const b = makeCounter({=start}); // @second
console.log(b());                // @call3,done`,
    'pl-fn-binding': prog`
let n = {=n};                    // @start
const show = () => n;            // @make
n = {=m};                        // @change
console.log(show());             // @call,done`,
    'pl-fn-pipeline': prog`
const total = xs                 // @start
  .filter((x) => x % 2 === 0)    // @filter
  .map((x) => x * x)             // @map
  .reduce((a, b) => a + b, 0);   // @reduce
console.log(total);              // @done`,
  },
  syntax: {
    values: [
      'function twice(',
      ['f', 'any function can come in here'],
      ', x) {\n  return ',
      ['f(f(x))', 'brackets: now it is called'],
      ';\n}\n\ntwice(',
      ['addThree', 'no brackets: the function itself'],
      ', 4);',
    ],
    lambdas: [
      ['(k)', 'what it gets'],
      ' ',
      ['=>', 'read: becomes'],
      ' ',
      ['k % 2 !== 0', 'what it hands back'],
    ],
    capture: [
      'function makeCounter() {\n  ',
      ['let count = 0;', 'belongs to makeCounter'],
      '\n  return () => ',
      ['++count', 'uses the one outside'],
      ';\n}',
    ],
    binding: [
      'const a = () => ',
      ['n', 'looked up when a is called'],
      ';\nconst ',
      ['kept = n', 'never changes: the value of right now'],
      ';\nconst b = () => kept;',
    ],
    higher: [
      'const total = xs\n  .',
      ['filter((x) => x % 2 === 0)', 'keeps those that get a yes'],
      '\n  .',
      ['map((x) => x * x)', 'puts each one through the function'],
      '\n  .',
      ['reduce((a, b) => a + b, 0)', 'many become one, starting from 0'],
      ';',
    ],
  },
  bridge: {
    values: {
      code: prog`
function twice(f, x) {
  return f(f(x));
}

twice(addThree, 4);`,
      rows: {
        type: { none: true, instead: 'No type is written.' },
        hand: { code: 'twice(addThree, 4)', look: 'add_three' },
        run: { code: 'f(x)', look: 'f(x)' },
      },
    },
    lambdas: {
      code: prog`
countIf(xs, (k) => k % 2 !== 0);`,
      rows: {
        short: { code: '(k) => k % 2 !== 0', look: '(k) => …' },
        long: { code: '(k) => { …; return r; }', look: '(k) => { … }' },
      },
    },
    capture: {
      code: prog`
function makeCounter() {
  let count = 0;
  return () => ++count;
}`,
      rows: {
        carry: { code: '() => count', look: 'by name', note: 'Any variable around it.' },
        change: { code: '++count', look: '++count' },
      },
    },
    binding: {
      code: prog`
const show = () => n;
n = 20;
console.log(show());`,
      rows: {
        what: { code: '() => n', look: '() => n', means: 'shares', note: 'The number of the moment it is called.' },
        other: { code: 'const kept = n;', look: 'const kept = n', note: 'Use kept in the function.' },
      },
    },
    higher: {
      code: prog`
const total = xs
  .filter((x) => x % 2 === 0)
  .map((x) => x * x)
  .reduce((a, b) => a + b, 0);`,
      rows: {
        keep: { code: '.filter((x) => x % 2 === 0)', look: '.filter' },
        turn: { code: '.map((x) => x * x)', look: '.map' },
        fold: { code: '.reduce((a, b) => a + b, 0)', look: '.reduce', note: 'The start value comes last.' },
      },
    },
  },
  labs: {
    values: {
      code: prog`
function doubled(n) {
  return n * 2;
}

function squared(n) {
  return n * n;
}

for (const f of [doubled, squared]) {
  console.log(f(5));
}
`,
      out: '10\n25\n',
    },
    lambdas: {
      code: prog`
const words = ["pear", "fig", "banana"];
words.sort((a, b) => a.length - b.length);
console.log(...words);
`,
      out: 'fig pear banana\n',
    },
    capture: {
      code: prog`
function makeCounter() {
  let count = 0;
  return () => ++count;
}

const a = makeCounter();
const b = makeCounter();
console.log(a());
console.log(a());
console.log(b());
`,
      out: '1\n2\n1\n',
    },
    binding: {
      code: prog`
const shows = [];
for (let k = 0; k < 3; k++) {
  shows.push(() => k);
}
for (const show of shows) {
  console.log(show());
}
`,
      out: '0\n1\n2\n',
    },
    higher: {
      code: prog`
const total = [1, 2, 3, 4]
  .filter((x) => x % 2 === 0)
  .map((x) => x * x)
  .reduce((a, b) => a + b, 0);
console.log(total);
`,
      out: '20\n',
    },
  },
  breaks: {
    values: {
      code: prog`
function addThree(n) {
  return n + 3;
}

function twice(f, x) {
  return f(f(x));
}

console.log(twice(addThree(4), 4));
`,
      kind: 'runtime',
      line: 9,
      shows: 'TypeError: f is not a function',
      match: 'f is not a function',
      why: 'The brackets call the function on the spot. What goes over is the number 7, and a number cannot be called.',
      fix: prog`
function addThree(n) {
  return n + 3;
}

function twice(f, x) {
  return f(f(x));
}

console.log(twice(addThree, 4));
`,
      out: '10\n',
    },
    lambdas: {
      code: prog`
const twice = (k) => { k * 2; };
console.log(twice(4));
`,
      kind: 'wrong',
      line: 1,
      shows: 'undefined\n',
      why: 'Inside braces a value is only handed back with return. Without it the call gives undefined.',
      fix: prog`
const twice = (k) => { return k * 2; };
console.log(twice(4));
`,
      out: '8\n',
    },
    capture: {
      code: prog`
function makeCounter() {
  let count = 0;
  return () => ++count;
}

console.log(makeCounter()());
console.log(makeCounter()());
`,
      kind: 'wrong',
      line: [6, 7],
      shows: '1\n1\n',
      why: 'makeCounter() makes a new counter, with a new count, every time. Make one, and call that.',
      fix: prog`
function makeCounter() {
  let count = 0;
  return () => ++count;
}

const a = makeCounter();
console.log(a());
console.log(a());
`,
      out: '1\n2\n',
    },
    binding: {
      code: prog`
const shows = [];
for (var k = 0; k < 3; k++) {
  shows.push(() => k);
}
for (const show of shows) {
  console.log(show());
}
`,
      kind: 'wrong',
      line: 2,
      shows: '3\n3\n3\n',
      why: 'var makes one k for the whole loop, and at the end it is 3. let makes a new one each round.',
      fix: prog`
const shows = [];
for (let k = 0; k < 3; k++) {
  shows.push(() => k);
}
for (const show of shows) {
  console.log(show());
}
`,
      out: '0\n1\n2\n',
    },
    higher: {
      code: prog`
const words = ["ab", "cd"];
console.log(words.reduce((n, word) => n + word.length));
`,
      kind: 'wrong',
      line: 2,
      shows: 'ab2\n',
      why: 'Without a start value reduce starts with the first item, "ab", and "ab" + 2 is "ab2". Start from 0.',
      fix: prog`
const words = ["ab", "cd"];
console.log(words.reduce((n, word) => n + word.length, 0));
`,
      out: '4\n',
    },
  },
  arrange: {
    adder: {
      lines: [
        'function makeAdder(n) {',
        '  return (x) => {{x + n|n|x}};',
        '}',
        'const add5 = makeAdder(5);',
        'console.log(add5(10));',
      ],
      out: '15\n',
    },
    pipe: {
      lines: ['[1, 2, 3, 4]', '  .filter((x) => {{x % 2 !== 0|x % 2 === 0|x > 2}})', '  .map((x) => x * 10)', '  .forEach((x) => console.log(x));'],
      out: '10\n30\n',
    },
  },
  makes: {
    times: {
      starter: prog`
function addThree(n) {
  return n + 3;
}

function applyTimes(f, n, x) {
  if (n > 0) x = f(x);
  return x;
}

const [n, x] = require("fs").readFileSync(0, "utf8").trim().split(" ").map(Number);
console.log(applyTimes(addThree, n, x));
`,
      idiom: 'Most would write the small function in place: `applyTimes((n) => n + 3, 2, 4)`.',
    },
    big: {
      starter: prog`
const xs = require("fs").readFileSync(0, "utf8").trim().split(" ").map(Number);
console.log(xs.filter((k) => k > 0).length);
`,
      idiom: '`filter(…).length` is the usual way to count.',
    },
    running: {
      starter: prog`
function makeTotal() {
  let sum = 0;
  return (x) => sum + x;
}

const add = makeTotal();
for (const word of require("fs").readFileSync(0, "utf8").trim().split(" ")) {
  console.log(add(Number(word)));
}
`,
      idiom: 'Arrow functions over a `let` are everyday JavaScript. `const add` keeps the name fixed.',
    },
    table: {
      starter: prog`
const x = Number(require("fs").readFileSync(0, "utf8"));
const all = [];
let k;
for (k = 1; k <= 3; k++) {
  all.push((n) => n * k);
}
for (const times of all) {
  console.log(times(x));
}
`,
      idiom: 'Always `let` in the `for` line. `var` has no place in new code.',
    },
    evens: {
      starter: prog`
const total = require("fs").readFileSync(0, "utf8").trim().split(" ")
  .map(Number)
  .map((x) => x * x)
  .reduce((a, b) => a + b, 0);
console.log(total);
`,
      idiom: '`filter`, then `map`, then `reduce`: one step a line, so it reads like a list.',
    },
  },
  questions: {
    'cl-val-out': { code: prog`
function doubled(n) {
  return n * 2;
}

function apply(f, x) {
  return f(x) + 1;
}

console.log(apply(doubled, 6));` },
    'cl-cap-out': { code: prog`
function makeAdder(n) {
  return (x) => x + n;
}

const a = makeAdder(7);
const b = makeAdder(1);
console.log(a(10) + b(10));` },
    'cl-lam-js': { answer: 0, explain: 'Yes, as long as there are no braces. With braces you must write return.' },
    'cl-bind-js': { answer: 1 },
    'cl-hof-lazy': { answer: 1, explain: 'map on an array runs at once and builds a new array. Nobody has to ask for it.' },
    'cl-val-type': { options: ['`function apply(f(), x) {`', '`function apply(f, x) {`', '`function apply(function f, x) {`'], answer: 1, miss: ['Brackets would make a call. A parameter is only a name.', '', 'function starts a definition. Here you only need a name.'] },
    'cl-lam-syntax': { options: ['`(k) => k * 2`', '`(k) => { k * 2 }`', '`(k) -> k * 2`'], answer: 0, miss: ['', 'With braces nothing is handed back unless you write return.', 'The arrow in JavaScript is =>.'], explain: 'What it gets stands before the arrow, what it hands back after it.' },
    'cl-lam-fill': { prompt: '`xs` holds 3, 8, 5 and 10. `countIf` counts the numbers that get a yes from the small function. What comes back?', code: prog`
countIf(xs, (k) => k > 4);` },
    'cl-cap-nonlocal': { code: prog`
function makeCounter() {
  return () => {
    let count = 0;
    return ++count;
  };
}` },
    'cl-bind-py': { explain: 'let gives every round a k of its own, and its function keeps that one.', code: prog`
const fs = [];
for (let k = 0; k < 4; k++) {
  fs.push(() => k);
}
console.log(fs[0](), fs[3]());` },
    'cl-bind-cpp': { code: prog`
let n = 10;
const a = () => n;
n = 20;
const b = () => n;
console.log(a(), b());` },
  },
}
export default pack
