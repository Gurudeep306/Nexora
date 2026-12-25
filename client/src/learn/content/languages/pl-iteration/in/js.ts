import type { LangPack } from '../../pack'
import { BT, prog } from '../../prog'

/* Iterators, array methods, iterator helpers and generators in JavaScript. Outputs and messages are recorded from real runs. */

export const READ = 'const words = require("fs").readFileSync(0, "utf8").split(/\\s+/).filter(Boolean);\n'
const FIB = prog`
function* fib() {
  let [a, b] = [0, 1];
  while (true) {
    yield a;
    [a, b] = [b, a + b];
  }
}

`
const NUMBERS = 'function* numbers() {\n  for (let n = 1; ; n++) yield n;\n}\n'

const pack: LangPack = {
  lang: 'js',
  animations: {
    'pl-it-next': prog`
const it = xs.values();  // @start
while (true) {
  const r = it.next();   // @next
  if (r.done) break;     // @done
  console.log(r.value);
}
// so does: for (const x of xs)
`,
    'pl-it-zip': prog`
const n = Math.min(a.length,
                   b.length);
const pairs = [];           // @start
for (let i = 0; i < n; i++) {
  pairs.push([a[i], b[i]]); // @pair
}
console.log(pairs.length);  // @stop
`,
    'pl-it-ride': prog`
const total = xs             // @start
  .filter((x) => x % 2 === 1) // @filter,skip
  .map((x) => x * x)         // @map
  .reduce((t, x) => t + x, 0); // @reduce
console.log(total);          // @after
`,
    'pl-it-lazy': prog`
const mode = "{=mode}";    // @start
const it = mode === "eager"
  ? nums : nums.values();
const s = it
  .filter((n) => n % 2 === 1) // @filter,skip
  .map((n) => n * n)         // @map
  .find((s) => s > limit);   // @look,find,none
console.log(s);
`,
    'pl-it-gen': prog`
function* fib() {
  let [a, b] = [0, 1];
  while (true) {
    yield a;               // @yield
    [a, b] = [b, a + b];   // @resume
  }
}
const it = fib();          // @start
for (let i = 0; i < k; i++)
  console.log(it.next().value);
// nobody asks again          @stop
`,
  },
  syntax: {
    next: [
      'const it = ',
      ['xs.values()', 'something that remembers where it is'],
      ';\nwhile (true) {\n  const { value, done } = ',
      ['it.next()', 'hand out one item and move on'],
      ';\n  if (',
      ['done', 'true: nothing is left'],
      ') break;\n  console.log(value);\n}\n\n',
      ['for (const x of xs)', 'does all of the above for you'],
      ' console.log(x);',
    ],
    pairs: [
      'for (const [i, name] of ',
      ['names.entries()', 'the position and the item'],
      ') {\n  console.log(i, name);\n}\n\nconst rows = names.map((name, ',
      ['i', 'the second parameter is the position'],
      ') => [name, ',
      ['marks[i]', 'the partner in the other list'],
      ']);',
    ],
    chain: [
      'const total = xs\n  ',
      ['.filter((x) => x % 2 === 1)', 'a new list with only these'],
      '\n  ',
      ['.map((x) => x * x)', 'a new list with each one changed'],
      '\n  ',
      ['.reduce((t, x) => t + x, 0)', 'many become one, starting at 0'],
      ';',
    ],
    lazy: [
      ['function* numbers()', 'hands out numbers one by one'],
      ' {\n  for (let n = 1; ; n++) yield n;\n}\n\nconst answer = numbers()\n  ',
      ['.filter((n) => n % 2 === 1)', 'on an iterator, this waits'],
      '\n  .map((n) => n * n)\n  ',
      ['.find((s) => s > 50)', 'now it runs, up to the first one'],
      ';',
    ],
    gen: [
      ['function*', 'the star: this function can pause'],
      ' fib() {\n  let [a, b] = [0, 1];\n  while (true) {\n    ',
      ['yield a;', 'hand out a, and pause here'],
      '\n    [a, b] = [b, a + b];\n  }\n}\n\nconst it = ',
      ['fib()', 'runs nothing yet: a paused function'],
      ';\nconsole.log(',
      ['it.next().value', 'wake it up until the next yield'],
      ');',
    ],
  },
  bridge: {
    next: {
      code: 'const it = xs.values();\nconst x = it.next().value;\nconsole.log(x);',
      rows: {
        get: { code: 'const it = xs.values();', look: 'values()' },
        next: { code: 'it.next().value', look: 'it.next()', means: 'box', note: '`next()` gives a box with `value` and `done`.' },
        none: { code: 'it.next().done', look: 'done', means: 'flag' },
        each: { code: 'for (const x of xs)', look: 'for (of)', note: '`for…in` is something else: it gives positions, as texts.' },
      },
    },
    pairs: {
      code: 'for (const [i, name] of names.entries()) {\n  console.log(name, marks[i]);\n}',
      rows: {
        index: { code: 'for (const [i, x] of xs.entries())', look: 'entries' },
        zip: { code: 'a.map((x, i) => [x, b[i]])', look: 'one position', means: 'yours', note: 'If b is shorter, you get `undefined`.' },
        sort: { code: 'xs.toSorted((a, b) => b - a)', look: 'toSorted', means: 'new', note: '`sort` changes the list itself. Without a rule both compare texts, so 10 comes before 9.' },
        back: { code: 'xs.toReversed()', look: 'toReversed', note: '`reverse()` turns the list itself round.' },
      },
    },
    chain: {
      code: 'const total = xs.filter((x) => x % 2 === 1).map((x) => x * x).reduce((t, x) => t + x, 0);\nconsole.log(total);',
      rows: {
        keep: { code: '.filter((x) => x % 2 === 1)', look: '.filter' },
        change: { code: '.map((x) => x * x)', look: '.map' },
        fold: { code: '.reduce((t, x) => t + x, 0)', look: '.reduce', note: 'Don’t forget the 0: an empty list needs it.' },
        collect: { code: 'nothing to do', look: 'already', note: '`filter` and `map` already give new lists.' },
      },
    },
    lazy: {
      code: 'numbers().take(3).forEach((n) => console.log(n));',
      rows: {
        endless: { code: 'for (let n = 1; ; n++) yield n;', look: 'for(;;) yield' },
        usual: { code: 'xs.filter(…).map(…)', look: '.filter', means: 'eager', note: 'On `xs.values()` the same words are lazy.' },
        first: { code: 'xs.find((n) => n > 5)', look: '.find', note: 'If none fits: `undefined`.' },
        take: { code: 'it.take(3)', look: '.take', note: 'For iterators. A list has `slice(0, 3)`.' },
      },
    },
    gen: {
      code: 'function* fib() {\n  let [a, b] = [0, 1];\n  while (true) {\n    yield a;\n    [a, b] = [b, a + b];\n  }\n}',
      rows: {
        write: { code: 'function* fib()', look: 'function*' },
        hand: { code: 'yield a;', look: 'yield' },
        keep: { code: 'let [a, b] = [0, 1];', look: 'local', means: 'paused' },
        end: { code: 'return;', look: 'return', note: 'Or simply reach the end of the function.' },
      },
    },
  },
  labs: {
    'by-hand': {
      code: prog`
const xs = [10, 20, 30];
const it = xs.values();
let asked = 0;
while (true) {
  asked++;
  const { value, done } = it.next();
  if (done) break;
  console.log(value);
}
console.log("asked", asked);
`,
      out: '10\n20\n30\nasked 4\n',
    },
    ranked: {
      code: prog`
const names = ["ravi", "asha", "meena"];
const marks = [78, 91, 85];
const rows = names.map((name, i) => [name, marks[i]]);
rows.sort((a, b) => b[1] - a[1]);
for (const [i, [name, mark]] of rows.entries()) {
  console.log(${BT}${'$'}{i + 1}. ${'$'}{name} ${'$'}{mark}${BT});
}
`,
      out: '1. asha 91\n2. meena 85\n3. ravi 78\n',
    },
    'odd-squares': {
      code: prog`
const xs = [1, 2, 3, 4, 5];
const squares = xs.filter((x) => x % 2 === 1).map((x) => x * x);
for (const s of squares) console.log(s);
console.log("total", squares.reduce((t, x) => t + x, 0));
`,
      out: '1\n9\n25\ntotal 35\n',
    },
    'first-over': {
      code: prog`
let looked = 0;
function* numbers() {
  for (let n = 1; ; n++) {
    looked++;
    yield n;
  }
}
const answer = numbers()
  .filter((n) => n % 2 === 1)
  .map((n) => n * n)
  .find((s) => s > 50);
console.log(answer);
console.log("looked at", looked);
`,
      out: '81\nlooked at 9\n',
    },
    fib: {
      code:
        FIB +
        prog`
console.log([...fib().take(10)].join(" "));
console.log("above 1000:", fib().find((x) => x > 1000));
`,
      out: '0 1 1 2 3 5 8 13 21 34\nabove 1000: 1597\n',
    },
  },
  breaks: {
    'while-walking': {
      code: prog`
const xs = [1, 2, 4, 5];
for (const x of xs) {
  if (x % 2 === 0) xs.splice(xs.indexOf(x), 1);
}
console.log(xs.join(" "));
`,
      line: [3, 2],
      kind: 'wrong',
      shows: '1 4 5\n',
      why: 'When 2 leaves, 4 moves into its place. The loop goes on to the next place, so it never sees the 4.',
      fix: prog`
const xs = [1, 2, 4, 5];
const odd = xs.filter((x) => x % 2 === 1);
console.log(odd.join(" "));
`,
      out: '1 5\n',
    },
    'lost-pair': {
      code: prog`
const names = ["ravi", "asha"];
const marks = [78, 91];
marks.sort((a, b) => b - a);
console.log(names[0], marks[0]);
`,
      line: 3,
      kind: 'wrong',
      shows: 'ravi 91\n',
      why: 'Only the marks moved. The names stayed, so ravi now stands beside a mark that belongs to asha.',
      fix: prog`
const names = ["ravi", "asha"];
const marks = [78, 91];
const rows = names.map((name, i) => [name, marks[i]]);
rows.sort((a, b) => b[1] - a[1]);
console.log(...rows[0]);
`,
      out: 'asha 91\n',
    },
    'wrong-order': {
      code: prog`
const xs = [1, 2, 3, 4, 5];
const total = xs
  .map((x) => x * 2)
  .filter((x) => x % 2 === 1)
  .reduce((t, x) => t + x, 0);
console.log(total);
`,
      line: [4, 3],
      kind: 'wrong',
      shows: '0\n',
      why: 'After doubling, every number is even. The filter asks its question too late.',
      fix: prog`
const xs = [1, 2, 3, 4, 5];
const total = xs
  .filter((x) => x % 2 === 1)
  .map((x) => x * 2)
  .reduce((t, x) => t + x, 0);
console.log(total);
`,
      out: '18\n',
    },
    'never-runs': {
      code: prog`
const xs = [1, 2, 3];
xs.values().map((x) => console.log(x));
console.log("done");
`,
      line: 2,
      kind: 'wrong',
      shows: 'done\n',
      why: 'On an iterator, `map` is lazy: it only makes something that could print. Nobody asks it for a value, so it never does.',
      fix: prog`
const xs = [1, 2, 3];
for (const x of xs) console.log(x);
console.log("done");
`,
      out: '1\n2\n3\ndone\n',
    },
    'ask-twice': {
      code: `${FIB}console.log(fib().next().value);\nconsole.log(fib().next().value);\n`,
      line: [10, 9],
      kind: 'wrong',
      shows: '0\n0\n',
      why: 'Each `fib()` starts a new sequence at the beginning. Start one, keep it in a variable, and ask that one twice.',
      fix: `${FIB}const it = fib();\nconsole.log(it.next().value);\nconsole.log(it.next().value);\n`,
      out: '0\n1\n',
    },
  },
  arrange: {
    'skip-first': {
      before: 'const xs = [99, 5, 8];',
      lines: ['const it = xs.values();', 'it.next();', 'for (const x of {{it|xs}}) {', '  console.log(x);'],
      after: '}',
      out: '5\n8\n',
    },
    bill: {
      before: 'const prices = [2, 5];\nconst amounts = [3, 4];',
      lines: ['let total = 0;', 'for (const [i, p] of prices.entries()) {', '  total += p * {{amounts[i]|amounts}};'],
      after: '}\nconsole.log(total);',
      out: '26\n',
    },
    letters: {
      before: 'const words = ["go", "rust", "c", "java"];\nconst total = words',
      lines: ['  .filter((w) => w.length {{> 2|< 2}})', '  .map((w) => {{w.length|w}})', '  .reduce((t, n) => t + n, 0);'],
      after: 'console.log(total);',
      out: '8\n',
    },
    sevens: {
      before: `${NUMBERS}\nnumbers()`,
      lines: ['  .filter((n) => n % 7 === 0)', '  .take({{3|21}})', '  .forEach((n) => console.log(n));'],
      out: '7\n14\n21\n',
    },
    down: {
      lines: ['function* down(n) {', '  while (n > 0) {', '    {{yield|return}} n;', '    n--;'],
      after: '  }\n}\nfor (const x of down(3)) console.log(x);',
      out: '3\n2\n1\n',
    },
  },
  makes: {
    groups: { idiom: 'A `for` loop and `next()` can share one iterator, because an iterator hands out itself.', starter: `${READ}const xs = words.map(Number);\nconst it = xs.values();\n\n// your code here: it.next().value is the next number\nconsole.log(xs.join(" "));\n` },
    winners: { idiom: '`sort` changes the list itself. `toSorted` gives a new one and leaves the old alone.', starter: `${READ}const n = Number(words[0]);\nconst names = words.slice(1, n + 1);\nconst marks = words.slice(n + 1).map(Number);\n\n// your code here\nconsole.log(names.join(" "));\n` },
    sale: { idiom: '`filter`, `map` and `reduce` in a row are everyday JavaScript, each on its own line.', starter: `${READ}const prices = words.map(Number);\n\n// your code here\nconsole.log(prices.join(" "));\n` },
    mirror: { idiom: '`filter` and `take` on iterators are new. For older browsers, write the loop.', starter: `${READ}const [n, k] = words.map(Number);\n\n// your code here: [...String(x)].reverse().join("") turns a number round\nconsole.log(n);\n` },
    turns: { idiom: '`function*` is both: a generator and something `for…of` can walk.', starter: `${READ}const [a, b] = words.map(Number);\n\n// Start one sequence at a and one at b.\nfunction* steps(x) {\n  yield x;\n}\n\n// your code here\nconsole.log(steps(a).next().value);\n` },
  },
  questions: {
    'it-pro-used': { code: 'const it = [1, 2, 3].values();\nlet a = 0, b = 0;\nfor (const x of it) a += x;\nfor (const x of it) b += x;\nconsole.log(a, b);' },
    'it-pro-over': { options: ['next() gives null', 'next() gives done: true', 'next() throws an error'], answer: 1, miss: ['next always gives a box with value and done.', '', 'You may go on asking. The answer stays the same.'], explain: 'The box says two things: the value, and whether it is over.' },
    'it-com-read': { code: 'const xs = [0, 1, 2, 3, 4]\n  .filter((x) => x % 2 === 1)\n  .map((x) => x * 10);\nconsole.log(xs.join(" "));' },
    'it-pip-first': { code: 'const line = [1, 2, 3, 4]\n  .filter((x) => x % 2 === 1)\n  .map((x) => x * x);\nconsole.log(line[0]);', answer: 1, miss: ['An array does not wait. filter goes over all of it first.', '', 'filter had to look at 2 and 4 too, to throw them out.'], explain: 'On an array, each station does the whole list first. On `[1, 2, 3, 4].values()` the same words are lazy.' },
    'it-pip-asks': { code: 'const xs = [1, 2, 3];\nconst line = xs.map((x) => {\n  console.log(x);\n  return x;\n});', answer: 0, miss: ['', 'map on an array never stops half way.', 'That would be true of a lazy line. map on an array runs at once.'], explain: 'Array methods are eager. With `[1, 2, 3].values().map(…)` nothing would be printed.' },
    'it-gen-call': { code: 'function* g() {\n  console.log("hi");\n  yield 1;\n}\n\nconst x = g();', explain: 'Calling a generator function runs none of its body. `x.next()` would print hi.' },
    'it-gen-take': { code: 'function* count() {\n  let n = 1;\n  while (true) yield n++;\n}\nconst xs = [...count().take(3)];\nconsole.log(xs.join(" "));' },
  },
}
export default pack
