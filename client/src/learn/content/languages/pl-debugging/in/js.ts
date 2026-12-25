import { prog } from '../../prog'
import type { LangPack } from '../../pack'

const pack: LangPack = {
  lang: 'js',
  animations: {
    'pl-dbg-crash': {
      words: { none: 'nothing', msg: 'TypeError' },
      code: prog`
function report(name) {
  const s = find(students, name); // @find,back
  console.log(s.mark);           // @stop
}

report(name);                    // @call,cause`,
    },
    'pl-dbg-shrink': prog`
function largest(xs) {
  let best = xs[0];
  const last = xs.length - 1;    // @done
  for (let i = 1; i < last; i++)
    if (xs[i] > best)
      best = xs[i];
  return best;
}

console.log(largest(xs));        // @start
console.log(largest(part));      // @cut`,
    'pl-dbg-freeze': prog`
let total = 0;                   // @start
for (const m of marks) {         // @hand
  total = m;                     // @pause,done
}
console.log(total);`,
    'pl-dbg-halves': prog`
let lo = 0, hi = 8;              // @start
while (hi - lo > 1) {
  const mid = (lo + hi) / 2;
  if (rightAfter(mid))           // @look
    lo = mid;                    // @right
  else
    hi = mid;                    // @wrong
}
console.log("step", lo + 1);     // @done`,
    'pl-dbg-table': prog`
// first version                 // @start
return y % 4 === 0;              // @first

// second version
return y % 4 === 0
  && y % 100 !== 0;              // @second

// third version
return (y % 4 === 0
  && y % 100 !== 0)
  || y % 400 === 0;              // @third,done`,
  },
  syntax: {
    message: [
      '/app/main.js:6\n  console.log(s.mark);\n                ',
      ['^', 'the exact spot in the line'],
      '\n\n',
      ['TypeError', 'the kind of error'],
      ': ',
      ['Cannot read properties of undefined', 's is undefined: there is nothing there'],
      ' ',
      ["(reading 'mark')", 'the field you asked for'],
      '\n    at report (',
      ['/app/main.js:6:17', 'file, line and column where it stopped'],
      ')\n    at ',
      ['Object.<anonymous>', 'the main program, which made the call'],
      ' (/app/main.js:9:1)',
    ],
    repeat: [
      'const assert = ',
      ['require("assert")', 'comes with Node'],
      ';\n\nassert.',
      ['strictEqual', 'stops with an error if they differ'],
      '(',
      ['largest([4, 9])', 'the smallest list that fails'],
      ', ',
      ['9', 'the answer you worked out yourself'],
      ');',
    ],
    look: [
      ['console.error', 'goes to the error output, beside the answer'],
      '(',
      ['{ i, total }', 'shows each name with its value'],
      ');',
    ],
    halve: [
      'const ',
      ['mid', 'the step to look at next'],
      ' = ',
      ['Math.floor', 'drops the half'],
      '((',
      ['lo', 'up to here everything was right'],
      ' + ',
      ['hi', 'from here on it was wrong'],
      ') / 2);',
    ],
    tests: [
      'for (const ',
      ['[year, want]', 'the input and the expected answer'],
      ' of ',
      ['[[2024, true], [1900, false]]', 'one pair for each test'],
      ') {\n  const got = leap(year);\n  if (',
      ['got !== want', 'only failures speak'],
      ') console.log(',
      ['year, got, want', 'all you need to repeat it'],
      ');\n}',
    ],
  },
  bridge: {
    message: {
      code: prog`
const s = find(students, "Zoya");
console.log(s.mark);`,
      rows: {
        says: { code: 'Cannot read properties of undefined', look: 'undefined' },
        line: { code: 'at the top, main.js:7', look: 'first lines' },
        before: { code: 'no', look: 'no', note: 'TypeScript finds it before the program runs.' },
      },
    },
    repeat: {
      code: prog`
assert.strictEqual(largest([4, 9]), 9);`,
      rows: {
        claim: { code: 'assert.strictEqual(a, b)', look: 'assert' },
        fails: { code: 'AssertionError', look: 'stops with an error' },
        always: { code: 'yes', look: 'yes', note: '`console.assert` only prints and goes on.' },
      },
    },
    look: {
      code: prog`
for (const [i, m] of marks.entries()) {
  total = m;
  console.error(i, total);
}`,
      rows: {
        print: { code: 'console.error(x)', look: 'stderr' },
        pause: { code: 'debugger;', look: 'a line in the program' },
        tool: { code: 'node inspect', look: 'node inspect', note: 'In the browser: the Sources tab, F12.' },
      },
    },
    halve: {
      code: prog`
while (hi - lo > 1) {
  mid = Math.floor((lo + hi) / 2);
}`,
      rows: {
        mid: { code: 'Math.floor((lo + hi) / 2)', look: 'Math.floor', note: 'A plain / keeps the half: 3.5.' },
        loop: { code: 'while (hi - lo > 1)', look: 'while (c)' },
        early: { code: 'process.exit()', look: 'exit()' },
      },
    },
    tests: {
      code: prog`
for (const [year, want] of [[2024, true], [1900, false]]) {
  if (leap(year) !== want) console.log(year);
}`,
      rows: {
        table: { code: '[[2024, true], …]', look: 'list of pairs' },
        tool: { code: 'node:test', look: 'node:test', note: 'Vitest and Jest are common too.' },
        run: { code: 'node --test', look: 'node --test' },
      },
    },
  },
  labs: {
    message: {
      code: prog`
const students = [{ name: "Asha", mark: 82 }, { name: "Ravi", mark: 74 }];

function find(name) {
  for (const s of students) if (s.name === name) return s;
  return undefined;
}

for (const name of ["Ravi", "Zoya"]) {
  const s = find(name);
  if (s === undefined) console.log("no", name);
  else console.log(s.mark);
}
`,
      out: '74\nno Zoya\n',
    },
    repeat: {
      code: prog`
function largest(xs) {
  let best = xs[0];
  for (let i = 1; i < xs.length - 1; i++) {
    if (xs[i] > best) best = xs[i];
  }
  return best;
}

console.log(largest([9, 4]));
console.log(largest([4, 9]));
`,
      out: '9\n4\n',
    },
    look: {
      code: prog`
const marks = [70, 80, 60];
let total = 0;
for (const m of marks) {
  total = m;
  console.log("mark", m, "total", total);
}
`,
      out: 'mark 70 total 70\nmark 80 total 80\nmark 60 total 60\n',
    },
    halve: {
      code: prog`
const discount = (price) => price + price / 10;
const delivery = (price) => price + 40;
const tax = (price) => price + price / 10;

let price = 200;
for (const step of [discount, delivery, tax]) {
  price = step(price);
  console.log(price);
}
`,
      out: '220\n260\n286\n',
    },
    tests: {
      code: prog`
function leap(y) {
  return y % 4 === 0 && y % 100 !== 0;
}

for (const [year, want] of [[2023, false], [1900, false], [2000, true]]) {
  console.log(year, leap(year) === want ? "ok" : "wrong");
}
`,
      out: '2023 ok\n1900 ok\n2000 wrong\n',
    },
  },
  breaks: {
    message: {
      code: prog`
const students = [{ name: "Asha", mark: 82 }, { name: "Ravi", mark: 74 }];

function find(name) {
  for (const s of students) if (s.name === name) return s;
  return undefined;
}

for (const name of ["Asha", "Zoya", "Ravi"]) {
  const s = find(name);
  console.log(s.mark);
}
`,
      kind: 'runtime',
      line: 10,
      shows: "82\nTypeError: Cannot read properties of undefined (reading 'mark')",
      match: "Cannot read properties of undefined (reading 'mark')",
      why: 'The first report worked. For Zoya, find handed back `undefined`, which has no fields. Ravi was never reached.',
      fix: prog`
const students = [{ name: "Asha", mark: 82 }, { name: "Ravi", mark: 74 }];

function find(name) {
  for (const s of students) if (s.name === name) return s;
  return undefined;
}

for (const name of ["Asha", "Zoya", "Ravi"]) {
  const s = find(name);
  if (s === undefined) console.log("no", name);
  else console.log(s.mark);
}
`,
      out: '82\nno Zoya\n74\n',
    },
    repeat: {
      code: prog`
function evens(xs) {
  let count = 0;
  for (let i = 1; i < xs.length; i++) {
    if (xs[i] % 2 === 0) count++;
  }
  return count;
}

console.log(evens([4, 7, 8, 10]));
`,
      kind: 'wrong',
      line: 3,
      shows: '2\n',
      why: 'There are three. Make the list smaller: [4] gives 0. The loop starts at 1 and never sees number 0.',
      fix: prog`
function evens(xs) {
  let count = 0;
  for (let i = 0; i < xs.length; i++) {
    if (xs[i] % 2 === 0) count++;
  }
  return count;
}

console.log(evens([4, 7, 8, 10]));
`,
      out: '3\n',
    },
    look: {
      code: prog`
const marks = [70, 30, 90];
let passed = 0;
let i = 0;
while (i < marks.length) {
  console.log("looking at", marks[i]);
  if (marks[i] >= 40) {
    passed++;
    i++;
  }
}
console.log(passed, "passed");
`,
      kind: 'forever',
      line: [8, 6],
      shows: 'looking at 70\nlooking at 30\nlooking at 30\nlooking at 30\nlooking at 30\n',
      why: 'The printed line gives it away: i stops moving at 30. The step to the next mark sits inside the if.',
      fix: prog`
const marks = [70, 30, 90];
let passed = 0;
let i = 0;
while (i < marks.length) {
  console.log("looking at", marks[i]);
  if (marks[i] >= 40) {
    passed++;
  }
  i++;
}
console.log(passed, "passed");
`,
      out: 'looking at 70\nlooking at 30\nlooking at 90\n2 passed\n',
    },
    halve: {
      code: prog`
const total = 3725;
const hours = Math.floor(total / 3600);
const minutes = Math.floor(total / 60);
const seconds = total % 60;
console.log(hours, "h", minutes, "min", seconds, "s");
`,
      kind: 'wrong',
      line: 3,
      shows: '1 h 62 min 5 s\n',
      why: 'Hours and seconds are right, so the middle step is broken. 62 minutes still contain the full hour.',
      fix: prog`
const total = 3725;
const hours = Math.floor(total / 3600);
const minutes = Math.floor((total % 3600) / 60);
const seconds = total % 60;
console.log(hours, "h", minutes, "min", seconds, "s");
`,
      out: '1 h 2 min 5 s\n',
    },
    tests: {
      code: prog`
const area = (w, h) => w * h;

for (const [w, h, want] of [[2, 3, 6], [3, 4, 12], [5, 1, 6]]) {
  const got = area(w, h);
  if (got === want) console.log(w, h, "ok");
  else console.log(w, h, "got", got, "want", want);
}
`,
      kind: 'wrong',
      line: 3,
      shows: '2 3 ok\n3 4 ok\n5 1 got 5 want 6\n',
      why: '5 times 1 is 5, so area is right. The expected answer was wrong. Check the test too before you change the code.',
      fix: prog`
const area = (w, h) => w * h;

for (const [w, h, want] of [[2, 3, 6], [3, 4, 12], [5, 1, 5]]) {
  const got = area(w, h);
  if (got === want) console.log(w, h, "ok");
  else console.log(w, h, "got", got, "want", want);
}
`,
      out: '2 3 ok\n3 4 ok\n5 1 ok\n',
    },
  },
  arrange: {
    case: {
      before: prog`
function largest(xs) {
  let best = xs[0];
  for (let i = 1; i < xs.length - 1; i++) {
    if (xs[i] > best) best = xs[i];
  }
  return best;
}
`,
      lines: [
        'const got = largest([4, 9]);',
        'const want = {{9|4}};',
        'if (got {{===|!==}} want) {',
        '  console.log("right");',
        '} else {',
        '  console.log("got", {{got|want}}, "want", want);',
      ],
      after: '}\n',
      free: [[0, 1]],
      out: 'got 4 want 9\n',
    },
    table: {
      before: prog`
const leap = (y) => y % 4 === 0;

const tests = [[2024, true], [2023, false], [1900, false]];`,
      lines: [
        'let failed = 0;',
        'for (const [year, want] of tests) {',
        '  if (leap(year) {{!==|===}} want) {',
        '    failed += {{1|failed}};',
        '  }',
      ],
      after: prog`
}
console.log(failed, "failed");
`,
      out: '1 failed\n',
    },
  },
  makes: {
    message: {
      idiom: '`s?.mark ?? "unknown"` does both steps in one.',
      starter: prog`
const [, ...names] = require("fs").readFileSync(0, "utf8").trim().split("\n");
const students = [{ name: "Asha", mark: 82 }, { name: "Ravi", mark: 74 }, { name: "Meena", mark: 91 }];

function find(name) {
  for (const s of students) if (s.name === name) return s;
  return undefined;
}

for (const name of names) {
  const s = find(name.trim());
  console.log(s.mark);
}
`,
    },
    repeat: {
      idiom: '`Math.min(...xs)` is ready. In your own loop, start from `xs[0]`.',
      starter: prog`
const [, line] = require("fs").readFileSync(0, "utf8").split("\n");

function smallest(xs) {
  let best = 0;
  for (const x of xs) {
    if (x < best) best = x;
  }
  return best;
}

console.log(smallest(line.split(" ").map(Number)));
`,
    },
    look: {
      idiom: '`best = Math.max(best, run)` replaces the inner if.',
      starter: prog`
const [, line] = require("fs").readFileSync(0, "utf8").split("\n");

function streak(marks) {
  let run = 0;
  let best = 0;
  for (const m of marks) {
    if (m >= 40) {
      run++;
      if (run > best) best = run;
    }
  }
  return best;
}

console.log(streak(line.split(" ").map(Number)));
`,
    },
    halve: {
      idiom: 'Money in whole paise, so `0.1 + 0.2` never matters.',
      starter: prog`
const [count, price] = require("fs").readFileSync(0, "utf8").split(" ").map(Number);

function subtotal(count, price) {
  return count * price;
}

function discount(amount) {
  if (amount >= 100) return amount / 10;
  return amount;
}

function delivery(amount) {
  if (amount >= 200) return amount;
  return amount + 20;
}

console.log(delivery(discount(subtotal(count, price))));
`,
    },
    tests: {
      idiom: 'Edges first in the tests: `[[4, 0], [5, 50], …]`.',
      starter: prog`
const age = Number(require("fs").readFileSync(0, "utf8"));

function price(age) {
  if (age < 5) return 0;
  if (age < 17) return 50;
  if (age >= 17) return 100;
  return 70;
}

console.log(price(age));
`,
    },
  },
}
export default pack
