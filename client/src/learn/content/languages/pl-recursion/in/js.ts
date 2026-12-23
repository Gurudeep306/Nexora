import { prog } from '../../prog'
import type { LangPack } from '../../pack'

const pack: LangPack = {
  lang: 'js',
  animations: {
    'pl-rec-fact': prog`
function fact(n) {
  if (n <= 1) return 1;          // @base
  const rest = fact(n - 1);      // @call,ret
  return n * rest;               // @give
}
console.log(fact({=n}));         // @start,done`,
    'pl-rec-sum': prog`
function total(xs) {
  if (xs.length === 0) return 0; // @base
  const rest = total(xs.slice(1)); // @call,ret
  return xs[0] + rest;           // @give
}
console.log(total(xs));          // @start,done`,
    'pl-rec-order': prog`
function steps(n) {
  if (n === 0) return;           // @base
  console.log("down", n);        // @before
  steps(n - 1);
  console.log("up", n);          // @after
}
steps({=n});                     // @start,done`,
    'pl-rec-fib': prog`
function fib(n) {
  if (n < 2) return n;           // @base
  return fib(n - 1)              // @call
    + fib(n - 2);                // @ret
}
console.log(fib({=n}));          // @start,done`,
    'pl-rec-depth': prog`
function upTo(n) {
  if (n === 0) return 0;         // @base
  return n + upTo(n - 1);        // @call,full
}

let total = 0;                   // @loop
for (let k = 1; k <= {=n}; k++)
  total += k;                    // @add
console.log(total);              // @done`,
  },
  syntax: {
    basics: [
      'function fact(n) {\n  ',
      ['if (n <= 1) return 1;', 'the smallest problem, answered at once'],
      '\n  return ',
      ['n *', 'this call\'s own small part'],
      ' ',
      ['fact(n - 1)', 'the same question, one step smaller'],
      ';\n}',
    ],
    thinking: [
      'return ',
      ['xs[0]', 'the first number'],
      ' + total(',
      ['xs.slice(1)', 'a new array: everything but the first'],
      ');',
    ],
    order: [
      ['console.log("down", n);', 'runs on the way down'],
      '\n',
      ['steps(n - 1);', 'everything smaller happens here'],
      '\n',
      ['console.log("up", n);', 'runs on the way back up'],
    ],
    tree: [
      'if (',
      ['n < 2', 'two smallest problems: 0 and 1'],
      ') return n;\nreturn ',
      ['fib(n - 1)', 'runs to its very end first'],
      ' + ',
      ['fib(n - 2)', 'starts only after that'],
      ';',
    ],
    limits: [
      'let ',
      ['total = 0', 'one box, instead of one per call'],
      ';\nfor (let k = 1; ',
      ['k <= n', 'the end takes the base case\'s place'],
      '; k++)\n  ',
      ['total += k;', 'the waiting work, done at once'],
    ],
  },
  bridge: {
    basics: {
      code: prog`
function fact(n) {
  if (n <= 1) {
    return 1;
  }
  return n * fact(n - 1);
}`,
      rows: {
        stop: { code: 'if (n <= 1) return 1;', look: 'if (…) return' },
        call: { code: 'fact(n - 1)', look: 'fact(n - 1)' },
        types: { none: true, instead: 'Nothing to write.' },
      },
    },
    thinking: {
      code: prog`
function total(xs) {
  if (xs.length === 0) {
    return 0;
  }
  return xs[0] + total(xs.slice(1));
}`,
      rows: {
        empty: { code: 'xs.length === 0', look: 'xs.length === 0' },
        rest: { code: 'xs.slice(1)', look: 'xs.slice(1)', means: 'copies', note: 'Makes a new array every time.' },
      },
    },
    order: {
      code: prog`
function steps(n) {
  if (n === 0) return;
  process.stdout.write(n + " ");
  steps(n - 1);
  process.stdout.write(n + " ");
}`,
      rows: {
        early: { code: 'return;', look: 'return;' },
        line: { code: 'process.stdout.write(n + " ");', look: 'process.stdout.write', note: 'In Node. console.log always ends the line.' },
      },
    },
    tree: {
      code: prog`
const memo = [];

function fib(n) {
  if (n < 2) return n;
  if (memo[n]) return memo[n];
  memo[n] = fib(n - 1) + fib(n - 2);
  return memo[n];
}`,
      rows: {
        keep: { code: 'const memo = [];', look: 'list', note: 'It grows as answers come in.' },
        seen: { code: 'if (memo[n])', look: 'memo[n]' },
      },
    },
    limits: {
      code: prog`
let total = 0;
for (let k = 1; k <= n; k++) {
  total += k;
}`,
      rows: {
        full: { code: 'RangeError', look: 'RangeError', means: 'error', note: 'Can be caught. Usually after about ten thousand calls.' },
        loop: { code: 'for (let k = 1; k <= n; k++)', look: 'for (let k = 1; …)' },
      },
    },
  },
  labs: {
    basics: {
      code: prog`
function upTo(n) {
  if (n === 0) return 0;
  return n + upTo(n - 1);
}

console.log(upTo(4));
`,
      out: '10\n',
    },
    thinking: {
      code: prog`
function digitSum(n) {
  if (n < 10) return n;
  return n % 10 + digitSum(Math.floor(n / 10));
}

console.log(digitSum(508));
`,
      out: '13\n',
    },
    order: {
      code: prog`
function show(n) {
  if (n === 0) return;
  show(n - 1);
  console.log(n);
}

show(3);
`,
      out: '1\n2\n3\n',
    },
    tree: {
      code: prog`
function calls(n) {
  if (n < 2) return 1;
  return 1 + calls(n - 1) + calls(n - 2);
}

console.log(calls(5));
`,
      out: '15\n',
    },
    limits: {
      code: prog`
function halvings(n) {
  if (n <= 1) return 0;
  return 1 + halvings(Math.floor(n / 2));
}

console.log(halvings(1_000_000));
`,
      out: '19\n',
    },
  },
  breaks: {
    basics: {
      code: prog`
function fact(n) {
  if (n === 0) return 0;
  return n * fact(n - 1);
}

console.log(fact(4));
`,
      kind: 'wrong',
      line: 2,
      shows: '0\n',
      why: 'The last call answers 0, and every call above it multiplies by that. A base case must be the true answer for the smallest problem.',
      fix: prog`
function fact(n) {
  if (n === 0) return 1;
  return n * fact(n - 1);
}

console.log(fact(4));
`,
      out: '24\n',
    },
    thinking: {
      code: prog`
function digitSum(n) {
  if (n < 10) return n;
  digitSum(Math.floor(n / 10));
  return n % 10;
}

console.log(digitSum(508));
`,
      kind: 'wrong',
      line: [3, 4],
      shows: '8\n',
      why: 'The inner call did hand back an answer, and nobody took it. Its result has to be added.',
      fix: prog`
function digitSum(n) {
  if (n < 10) return n;
  return n % 10 + digitSum(Math.floor(n / 10));
}

console.log(digitSum(508));
`,
      out: '13\n',
    },
    order: {
      code: prog`
function countdown(n) {
  if (n === 0) return;
  countdown(n - 1);
  console.log(n);
}

countdown(3);
`,
      kind: 'wrong',
      line: [3, 4],
      shows: '1\n2\n3\n',
      why: 'Printing waits until the smaller countdown is over. Print first, then call.',
      fix: prog`
function countdown(n) {
  if (n === 0) return;
  console.log(n);
  countdown(n - 1);
}

countdown(3);
`,
      out: '3\n2\n1\n',
    },
    tree: {
      code: prog`
let calls = 0;

function fib(n) {
  const memo = [];
  calls++;
  if (n < 2) return n;
  if (memo[n]) return memo[n];
  memo[n] = fib(n - 1) + fib(n - 2);
  return memo[n];
}

console.log(fib(20));
console.log(calls, "calls");
`,
      kind: 'wrong',
      line: 4,
      shows: '6765\n21891 calls\n',
      why: 'Every call makes a new, empty memo. To be remembered, answers must live outside the call.',
      fix: prog`
let calls = 0;
const memo = [];

function fib(n) {
  calls++;
  if (n < 2) return n;
  if (memo[n]) return memo[n];
  memo[n] = fib(n - 1) + fib(n - 2);
  return memo[n];
}

console.log(fib(20));
console.log(calls, "calls");
`,
      out: '6765\n39 calls\n',
    },
    limits: {
      code: prog`
function pairs(n) {
  if (n === 0) return 0;
  return 1 + pairs(n - 2);
}

console.log(pairs(7));
`,
      kind: 'runtime',
      line: 2,
      shows: 'RangeError: Maximum call stack size exceeded',
      match: 'Maximum call stack size exceeded',
      why: '7, 5, 3, 1, −1 and on: it jumps over 0. A base case has to catch every way down.',
      fix: prog`
function pairs(n) {
  if (n < 2) return 0;
  return 1 + pairs(n - 2);
}

console.log(pairs(7));
`,
      out: '3\n',
    },
  },
  arrange: {
    gcd: {
      lines: [
        'function gcd(a, b) {',
        '  if (b === 0) return a;',
        '  return gcd({{b, a % b|a, a % b|a % b, a}});',
        '}',
      ],
      after: prog`
console.log(gcd(12, 18));
`,
      out: '6\n',
    },
    binary: {
      lines: [
        'function binary(n) {',
        '  if (n >= 2) binary({{Math.floor(n / 2)|n - 1|n % 2}});',
        '  process.stdout.write(String(n % 2));',
        '}',
      ],
      after: prog`
binary(6);
console.log();
`,
      out: '110\n',
    },
  },
  makes: {
    power: {
      starter: prog`
function power(b, e) {
  if (e === 0) return 1;
  return b;
}

const [b, e] = require("fs").readFileSync(0, "utf8").trim().split(" ").map(Number);
console.log(power(b, e));
`,
      idiom: '`b ** e` does it.',
    },
    digits: {
      starter: prog`
function digits(n) {
  if (n < 10) return 1;
  return digits(Math.floor(n / 10));
}

console.log(digits(Number(require("fs").readFileSync(0, "utf8"))));
`,
      idiom: '`String(n).length` is the short way.',
    },
    there: {
      starter: prog`
function thereAndBack(n) {
  console.log(n);
  if (n === 1) return;
  thereAndBack(n - 1);
}

thereAndBack(Number(require("fs").readFileSync(0, "utf8")));
`,
      idiom: 'Two loops do it as well. For lists and trees, the way back is free.',
    },
    climb: {
      starter: prog`
function climb(n) {
  if (n <= 1) return 1;
  return climb(n - 1);
}

console.log(climb(Number(require("fs").readFileSync(0, "utf8"))));
`,
      idiom: 'For n = 40 this is slow. A `Map` of known answers makes it quick.',
    },
    loop: {
      starter: prog`
// if n is 0: 0, else n + upTo(n - 1)
function upTo(n) {
  let total = 0;
  total += n;
  return total;
}

console.log(upTo(Number(require("fs").readFileSync(0, "utf8"))));
`,
      idiom: '`n * (n + 1) / 2` needs no loop at all.',
    },
  },
  questions: {
    'rc-ord-out': { code: prog`
function p(n) {
  if (n === 0) return;
  p(n - 1);
  process.stdout.write(n + " ");
}

p(4);` },
    'rc-bas-out': { code: prog`
function f(n) {
  if (n === 0) return 0;
  return 2 + f(n - 1);
}` },
    'rc-lim-python': { answer: 1, explain: 'JavaScript throws a `RangeError`: Maximum call stack size exceeded.' },
    'rc-lim-match': { code: prog`
RangeError: Maximum call stack size exceeded` },
  },
}
export default pack
