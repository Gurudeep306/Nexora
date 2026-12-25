import { prog } from '../../prog'
import type { LangPack } from '../../pack'

const pack: LangPack = {
  lang: 'js',
  animations: {
    'pl-err-parse': prog`
let total = 0;                   // @start
for (const word of words) {
  try {
    total += toNumber(word);     // @try,add
  } catch {
    console.log("skip", word);   // @fail
  }
}
console.log(total);              // @done`,
    'pl-err-way': prog`
function price(item) {           // @price
  if (!MENU.has(item))
    throw new Error("no price"); // @fail
  return MENU.get(item);
}
function bill(item) {            // @bill
  const p = price(item);
  return p + 5;                  // @add
}
try {                            // @start
  console.log(bill("{=item}"));  // @show
} catch {
  console.log("no bill");        // @catch
}`,
    'pl-err-refuse': prog`
function take(n) {               // @start
  if (n > balance)
    throw new Error("refused");  // @refuse
  balance -= n;                  // @take
}

console.log(balance, "left");    // @done`,
    'pl-err-hide': prog`
for (const word of words) {      // @start
  try {
    total += toNumber(word);     // @read
    count++;
  } catch { skipped++; }         // @bad
}
// hide it
average = total / words.length;
console.log(floor(average));     // @hide
// say it
average = total / count;
console.log(                     // @say
  floor(average), skipped);`,
  },
  syntax: {
    catch: [
      ['try {', 'start of what may fail'],
      '\n  ',
      ['n = toNumber(word);', 'if this throws, leave the block'],
      '\n} ',
      ['catch', 'only runs after a failure'],
      ' (',
      ['e', 'the error that was thrown'],
      ') {\n  n = 0;\n}',
    ],
    way: [
      'function bill(item) {\n  const p = ',
      ['price(item)', 'if this throws, bill ends here'],
      ';\n  ',
      ['return p + 5;', 'reached only if all went well'],
      '\n}\n\ntry {\n  console.log(',
      ['bill("cake")', 'catches errors from any depth below'],
      ');\n} catch {\n  console.log("no bill");\n}',
    ],
    refuse: [
      ['if (n > balance)', 'check before anything changes'],
      '\n  ',
      ['throw', 'stop here and report an error'],
      ' new ',
      ['Error', 'the general kind of error'],
      '(',
      ['"not enough"', 'the reason, for whoever reads it'],
      ');',
    ],
    quiet: [
      'function average(marks) {\n  if (',
      ['marks.length === 0', 'true for an empty array'],
      ') return ',
      ['null', 'says: there is no answer'],
      ';\n  return sum(marks) / marks.length;\n}\n\nconst a = average([]);\nif (a ',
      ['=== null', 'the caller has to look'],
      ') console.log("no marks");',
    ],
  },
  bridge: {
    catch: {
      code: prog`
try {
  n = toNumber(word);
} catch {
  n = 0;
}
console.log(n);`,
      rows: {
        try: { code: 'JSON.parse(text)', look: 'plain call', means: 'some throw', note: '`Number("x")` throws nothing: it hands back NaN.' },
        fail: { code: 'catch (e) {', look: 'catch', means: 'takes every kind' },
        quiet: { code: 'it stops, or NaN goes on', look: 'stops', means: 'or stays quiet' },
      },
    },
    way: {
      code: prog`
function bill(item) {
  const p = price(item);
  return p + 5;
}`,
      rows: {
        on: { code: 'write nothing', look: 'nothing', means: 'by itself' },
        see: { code: 'no', look: 'no' },
        nobody: { code: 'Uncaught Error: …', look: 'stops with the calls', note: 'In a web page only this event stops; the page lives on.' },
      },
    },
    refuse: {
      code: prog`
if (n > balance)
  throw new Error("not enough");
balance -= n;`,
      rows: {
        refuse: { code: 'throw new Error("…")', look: 'throw' },
        type: { code: 'Error, RangeError', look: 'RangeError' },
        text: { code: 'e.message', look: 'message' },
      },
    },
    quiet: {
      code: prog`
function average(marks) {
  if (marks.length === 0) return null;
  return sum(marks) / marks.length;
}`,
      rows: {
        only: { code: 'if (!(e instanceof RangeError)) throw e;', look: 'look, then throw again', note: 'A `catch` takes everything, so look inside it.' },
        none: { code: 'null', look: 'null', note: 'A missing value is often `undefined`; `a ?? 0` covers both.' },
        bug: { code: 'let it throw', look: 'let it pass' },
      },
    },
  },
  labs: {
    catch: {
      code: prog`
function toNumber(text) {
  const n = Number(text);
  if (Number.isNaN(n)) throw new Error("not a number");
  return n;
}

for (const word of ["7", "x", "5"]) {
  try {
    const n = toNumber(word);
    console.log("read", n);
  } catch (e) {
    console.log(word, "is", e.message);
  }
}
`,
      out: 'read 7\nx is not a number\nread 5\n',
    },
    way: {
      code: prog`
const MENU = new Map([["tea", 20], ["milk", 30]]);

function price(item) {
  if (!MENU.has(item)) throw new Error("not on the menu");
  return MENU.get(item);
}

function bill(item) {
  const p = price(item);
  console.log("bill ready");
  return p + 5;
}

for (const item of ["tea", "cake"]) {
  try {
    console.log(bill(item));
  } catch {
    console.log("no bill");
  }
}
`,
      out: 'bill ready\n25\nno bill\n',
    },
    refuse: {
      code: prog`
let balance = 100;

function take(n) {
  if (n > balance) {
    throw new RangeError("can't take " + n + ", only " + balance + " left");
  }
  balance -= n;
}

for (const n of [30, 90]) {
  try {
    take(n);
  } catch (e) {
    console.log(e.message);
  }
  console.log(balance, "left");
}
`,
      out: "70 left\ncan't take 90, only 70 left\n70 left\n",
    },
    quiet: {
      code: prog`
function average(marks) {
  if (marks.length === 0) return null;
  let total = 0;
  for (const m of marks) total += m;
  return total / marks.length;
}

for (const marks of [[80, 90], []]) {
  const a = average(marks);
  if (a === null) console.log("no marks");
  else console.log(a);
}
`,
      out: '85\nno marks\n',
    },
  },
  breaks: {
    catch: {
      code: prog`
let total = 0;
let count = 0;
for (const word of ["7", "x", "5"]) {
  const n = Number(word);
  total += n;
  count++;
}
console.log(total, "from", count, "numbers");
`,
      kind: 'wrong',
      line: [5, 4],
      shows: 'NaN from 3 numbers\n',
      why: '`Number("x")` is NaN, “not a number”, and no error is thrown. Whatever you add to NaN is NaN again, so one bad word spoils the total.',
      fix: prog`
let total = 0;
let count = 0;
for (const word of ["7", "x", "5"]) {
  const n = Number(word);
  if (Number.isNaN(n)) continue;   // not a number: leave it out
  total += n;
  count++;
}
console.log(total, "from", count, "numbers");
`,
      out: '12 from 2 numbers\n',
    },
    way: {
      code: prog`
const MENU = new Map([["tea", 20], ["milk", 30]]);

function bill(item) {
  if (!MENU.has(item)) throw new Error("no " + item);
  return MENU.get(item) + 5;
}

const b = bill("cake");
try {
  console.log(b);
} catch {
  console.log("no bill");
}
console.log("bye");
`,
      kind: 'runtime',
      line: [8, 9],
      shows: 'Error: no cake\n    at bill (main.js:4:30)\n    at Object.<anonymous> (main.js:8:11)',
      match: 'Error: no cake',
      why: 'The call that fails stands before the `try`. Only what is called from inside the block is caught.',
      fix: prog`
const MENU = new Map([["tea", 20], ["milk", 30]]);

function bill(item) {
  if (!MENU.has(item)) throw new Error("no " + item);
  return MENU.get(item) + 5;
}

try {
  const b = bill("cake");
  console.log(b);
} catch {
  console.log("no bill");
}
console.log("bye");
`,
      out: 'no bill\nbye\n',
    },
    refuse: {
      code: prog`
let balance = 100;

function take(n) {
  balance -= n;
  if (balance < 0) throw new Error("refused");
}

try {
  take(120);
} catch (e) {
  console.log(e.message);
}
console.log(balance, "left");
`,
      kind: 'wrong',
      line: [4, 5],
      shows: 'refused\n-20 left\n',
      why: 'It refuses, but the money is already gone. Throwing an error does not undo the lines before it.',
      fix: prog`
let balance = 100;

function take(n) {
  if (n > balance) throw new Error("refused");
  balance -= n;
}

try {
  take(120);
} catch (e) {
  console.log(e.message);
}
console.log(balance, "left");
`,
      out: 'refused\n100 left\n',
    },
    quiet: {
      code: prog`
const marks = [80, 90];
let average = 0;
try {
  const total = marks[0] + marks[1];
  average = totl / marks.length;
} catch {
  average = 0;
}
console.log(average);
`,
      kind: 'wrong',
      line: [5, 6, 7],
      shows: '0\n',
      why: 'totl is a typing mistake, and JavaScript throws a ReferenceError for it. The catch takes that too, and turns your bug into a 0.',
      fix: prog`
const marks = [80, 90];
const total = marks[0] + marks[1];
const average = total / marks.length;
console.log(average);
`,
      out: '85\n',
    },
  },
  arrange: {
    try: {
      before: prog`
function toNumber(text) {
  const n = Number(text);
  if (Number.isNaN(n)) throw new Error("not a number");
  return n;
}

for (const word of ["7", "x"]) {`,
      lines: [
        '  let n;',
        '  try {',
        '    n = {{toNumber(word)|Number(word)|word}};',
        '  } catch {',
        '    n = {{-1|1}};',
        '  }',
        '  console.log(n);',
      ],
      after: '}\n',
      out: '7\n-1\n',
    },
    take: {
      before: prog`
let balance = 100;

function take(n) {`,
      lines: [
        '  if ({{n > balance|n >= balance|balance > n}}) {',
        '    {{throw|return}} new Error("refused");',
        '  }',
        '  balance -= n;',
        '  return balance;',
      ],
      after: prog`
}

for (const n of [100, 1]) {
  try {
    console.log(take(n), "left");
  } catch (e) {
    console.log(e.message);
  }
}
`,
      out: '0 left\nrefused\n',
    },
  },
  makes: {
    sum: {
      idiom: 'For plain numbers, `Number.isNaN(n)` does it without a `try`.',
      starter: prog`
const [, line] = require("fs").readFileSync(0, "utf8").split("\n");

function toNumber(text) {
  const n = Number(text);
  if (Number.isNaN(n)) throw new Error("not a number");
  return n;
}

let total = 0;
let bad = 0;
for (const word of line.split(" ")) {
  // a number goes into total, anything else is counted in bad
  bad++;
}
console.log(total, bad);
`,
    },
    order: {
      idiom: 'Only main has a `try`. price and total stay free of it.',
      starter: prog`
const [, line] = require("fs").readFileSync(0, "utf8").split("\n");
const MENU = new Map([["tea", 20], ["milk", 30]]);

function price(item) {
  if (!MENU.has(item)) throw new Error("not on the menu");
  return MENU.get(item);
}

function total(items) {
  let result = 0;
  for (const item of items) result += price(item);
  return result;
}

const items = line.split(" ");
// what if an item is not on the menu?
console.log(total(items));
`,
    },
    withdraw: {
      idiom: 'A `RangeError` fits an amount outside what is allowed.',
      starter: prog`
const [, line] = require("fs").readFileSync(0, "utf8").split("\n");
let balance = 100;

function take(n) {
  // refuse first: throw new Error("refused")
  balance -= n;
  return balance;
}

for (const n of line.split(" ").map(Number)) {
  try {
    console.log(take(n));
  } catch (e) {
    console.log(e.message);
  }
}
`,
    },
    average: {
      idiom: '`words.map(Number).filter((n) => !Number.isNaN(n))` keeps the numbers.',
      starter: prog`
const [, line] = require("fs").readFileSync(0, "utf8").split("\n");
const words = line.split(" ");

let total = 0;
let count = 0;
let skipped = 0;
for (const word of words) {
  // which words count, and which are skipped?
  total += word.length;
}
console.log(total, skipped);
`,
    },
  },
  questions: {
    'err-says': { options: ['It throws an exception', 'It hands back an error beside the number', 'It hands back a box: either the number or an error', 'It hands back something that looks like an answer, without a word'], answer: 3, miss: ['Nothing is thrown. The program goes on.', 'There is only one value.', 'What comes back is a plain value, not a box.', ''], explain: '`Number("x")` is NaN, and every sum with it is NaN too. So test with `Number.isNaN`.' },
  },
}
export default pack
