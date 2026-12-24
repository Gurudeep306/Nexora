import { prog } from '../../prog'
import type { LangPack } from '../../pack'

const pack: LangPack = {
  lang: 'js',
  animations: {
    'pl-pass-copy': prog`
function grow(n) {
  n += {=add};                   // @change
  return n;                      // @give
}
let x = {=x};                    // @start
grow(x);                         // @call1,ret1
x = grow(x);                     // @call2,ret2
console.log(x);                  // @done`,
    'pl-pass-swap': prog`
function swapped(p, q) {         // @call
  return [q, p];                 // @give
}
[a, b] = swapped(a, b);          // @start,first,second
console.log(a, b);               // @done`,
    'pl-pass-share': prog`
function change(xs) {            // @call
  xs[0] = 9;                     // @put
  xs = [0];                      // @point
}
change(nums);                    // @start
console.log(...nums);            // @done`,
    'pl-pass-lend': prog`
function total(xs) {             // @call
  let sum = 0;
  for (const x of xs) sum += x;  // @add
  return sum;                    // @give
}
console.log(total(nums));        // @start,done`,
    'pl-pass-string': prog`
function shout(s) {              // @call
  s = s + "!";                   // @add
}
shout(word);                     // @start
console.log(word);               // @done`,
  },
  syntax: {
    values: [
      ['x', 'the caller\'s box: gets the new value'],
      ' = ',
      ['grow', 'works on its own copy'],
      '(',
      ['x', 'read here, and copied in'],
      ');',
    ],
    references: [
      ['[a, b]', 'takes the array apart, in order'],
      ' = ',
      ['swapped(a, b)', 'hands two values back'],
      ';\n\nfunction swapped(p, q) {\n  return ',
      ['[q, p]', 'an array, the other way round'],
      ';\n}',
    ],
    sharing: [
      'function change(xs) {\n  ',
      ['xs[0] = 9;', 'writes into the caller\'s array'],
      '\n  ',
      ['xs = [0];', 'moves only this name'],
      '\n}',
    ],
    readonly: [
      'const own = ',
      ['[...xs]', 'a copy to do with as you like'],
      ';\n',
      ['own.sort(', 'sorts the array it is called on'],
      ['(a, b) => a - b', 'by size; without it, as text'],
      ');',
    ],
    strings: [
      'function shout(s) {\n  return ',
      ['s + "!"', 'builds a new text'],
      ';\n}\n\n',
      ['word', 'now holds the new text'],
      ' = shout(word);',
    ],
  },
  bridge: {
    values: {
      code: prog`
function grow(n) {
  n += 10;
  return n;
}

x = grow(x);`,
      rows: {
        call: { code: 'grow(x)', look: 'grow(x)', note: 'x is copied.' },
        change: { code: 'n += 10', look: 'n += 10' },
        back: { code: 'x = grow(x)', look: 'x = grow(x)' },
      },
    },
    references: {
      code: prog`
function swapped(p, q) {
  return [q, p];
}

[a, b] = swapped(a, b);`,
      rows: {
        takes: { none: true, instead: 'Take plain values and hand the new ones back.' },
        call: { code: '[a, b] = swapped(a, b)', look: '[a, b] =' },
        touch: { none: true, instead: 'The caller stores what comes back.' },
      },
    },
    sharing: {
      code: prog`
function change(xs) {
  xs[0] = 9;
}

change(nums);`,
      rows: {
        what: { code: 'change(nums)', look: 'change(nums)', means: 'shares', note: 'Both names lead to one array.' },
        item: { code: 'xs[0] = 9', look: 'xs[0] = 9', means: 'seen', note: 'The caller sees it.' },
        copy: { code: '[...nums]', look: '[...nums]' },
      },
    },
    readonly: {
      code: prog`
function total(xs) {
  let sum = 0;
  for (const x of xs) {
    sum += x;
  }
  return sum;
}`,
      rows: {
        promise: { none: true, instead: 'Freeze the array first, or trust the function.' },
        fixed: { code: 'Object.freeze([1, 2])', look: 'freeze', note: 'const alone does not protect the items.' },
      },
    },
    strings: {
      code: prog`
function shout(s) {
  return s + "!";
}

word = shout(word);`,
      rows: {
        inplace: { none: true, instead: 'Build a new text: "H" + s.slice(1)' },
        join: { code: 's + "!"', look: 's + "!"' },
      },
    },
  },
  labs: {
    values: {
      code: prog`
function grow(n) {
  n += 10;
  return n;
}

let x = 5;
grow(x);
console.log(x);
x = grow(x);
console.log(x);
`,
      out: '5\n15\n',
    },
    references: {
      code: prog`
function added(total, n) {
  return total + n;
}

let total = 5;
total = added(total, 3);
total = added(total, 4);
console.log(total);
`,
      out: '12\n',
      ask: { why: 'Each result is stored in total before the next call: 5, 8, 12.' },
    },
    sharing: {
      code: prog`
function change(xs) {
  xs[0] = 9;
  xs = [0];
  console.log("inside:", ...xs);
}

const nums = [1, 2, 3];
change(nums);
console.log(...nums);
`,
      out: 'inside: 0\n9 2 3\n',
    },
    readonly: {
      code: prog`
function smallest(xs) {
  const own = [...xs];                 // a copy to sort
  own.sort((a, b) => a - b);
  return own[0];
}

const nums = [3, 1, 2];
console.log("smallest", smallest(nums));
console.log(...nums);
`,
      out: 'smallest 1\n3 1 2\n',
    },
    strings: {
      code: prog`
function shout(s) {
  s = s + "!";
  console.log(s);
}

const word = "hi";
shout(word);
console.log(word);
`,
      out: 'hi!\nhi\n',
    },
  },
  breaks: {
    values: {
      code: prog`
function halfOff(price) {
  price = price / 2;
  console.log("sale:", price);
}

let price = 80;
halfOff(price);
console.log("to pay:", price);
`,
      kind: 'wrong',
      line: [2, 7],
      shows: 'sale: 40\nto pay: 80\n',
      why: 'halfOff changed its own price. The two only share a name.',
      fix: prog`
function halfOff(price) {
  return price / 2;
}

let price = 80;
price = halfOff(price);
console.log("to pay:", price);
`,
      out: 'to pay: 40\n',
    },
    references: {
      code: prog`
function swap(a, b) {
  [a, b] = [b, a];
  console.log("inside:", a, b);
}

let a = 1, b = 2;
swap(a, b);
console.log("outside:", a, b);
`,
      kind: 'wrong',
      line: [1, 7],
      shows: 'inside: 2 1\noutside: 1 2\n',
      why: 'swap got two copies and swapped those.',
      fix: prog`
function swapped(a, b) {
  return [b, a];
}

let a = 1, b = 2;
[a, b] = swapped(a, b);
console.log("outside:", a, b);
`,
      out: 'outside: 2 1\n',
    },
    queue: {
      code: prog`
function smallest(xs) {
  xs.sort((a, b) => a - b);
  return xs[0];
}

const queue = [30, 10, 20];
console.log("smallest:", smallest(queue));
console.log("first in line:", queue[0]);
`,
      kind: 'wrong',
      line: 2,
      shows: 'smallest: 10\nfirst in line: 10\n',
      why: 'sort works on the shared array. Finding the smallest also shuffled the caller\'s queue.',
      fix: prog`
function smallest(xs) {
  return Math.min(...xs);
}

const queue = [30, 10, 20];
console.log("smallest:", smallest(queue));
console.log("first in line:", queue[0]);
`,
      out: 'smallest: 10\nfirst in line: 30\n',
    },
    readonly: {
      code: prog`
"use strict";

function first(xs) {
  xs[0] = 0;
  return xs[0];
}

const nums = Object.freeze([3, 1, 2]);
console.log(first(nums));
`,
      kind: 'runtime',
      line: 4,
      shows: "TypeError: Cannot assign to read only property '0' of object '[object Array]'",
      match: 'Cannot assign to read only property',
      why: 'The array is frozen. It guards the caller, but only when the line runs.',
      fix: prog`
"use strict";

function first(xs) {
  return xs[0];
}

const nums = Object.freeze([3, 1, 2]);
console.log(first(nums));
`,
      out: '3\n',
    },
    upper: {
      code: prog`
let word = "hi";
word.toUpperCase();
console.log(word);
`,
      kind: 'wrong',
      line: 2,
      shows: 'hi\n',
      why: 'toUpperCase makes a new text and hands it back. Nobody stored it.',
      fix: prog`
let word = "hi";
word = word.toUpperCase();
console.log(word);
`,
      out: 'HI\n',
    },
  },
  arrange: {
    twice: {
      before: prog`
let word = "hi";
`,
      lines: [
        'function shout(s) {',
        '  return {{s + "!"|s|"!"}};',
        '}',
        'word = shout(word);',
        'word = shout(word);',
        'console.log(word);',
      ],
      out: 'hi!!\n',
    },
    swap: {
      lines: [
        'function swapped(p, q) {',
        '  return {{[q, p]|[p, q]|q, p}};',
        '}',
        'let a = 1, b = 2;',
        '[a, b] = swapped(a, b);',
        'console.log(a, b);',
      ],
      out: '2 1\n',
    },
  },
  makes: {
    thrice: {
      starter: prog`
function grow(n) {
  return n + 10;
}

let x = Number(require("fs").readFileSync(0, "utf8"));
grow(x);
grow(x);
grow(x);
console.log(x);
`,
      idiom: '`x = grow(grow(grow(x)));` works too, but three lines read better.',
    },
    swap: {
      starter: prog`
function swapped(p, q) {
  p = q;
  q = p;
  return [p, q];
}

let [a, b] = require("fs").readFileSync(0, "utf8").trim().split(" ").map(Number);
[a, b] = swapped(a, b);
console.log(a, b);
`,
      idiom: '`[a, b] = [b, a]` needs no function at all.',
    },
    raise: {
      starter: prog`
function raiseAll(xs, k) {
  for (let x of xs) x += k;
}

const [first, second] = require("fs").readFileSync(0, "utf8").split("\n");
const xs = second.trim().split(" ").map(Number);
raiseAll(xs, Number(first));
console.log(...xs);
`,
      idiom: 'Many would build a new array instead: `xs.map((x) => x + k)`.',
    },
    middle: {
      starter: prog`
function middle(xs) {
  xs.sort((a, b) => a - b);
  return xs[(xs.length - 1) / 2];
}

const xs = require("fs").readFileSync(0, "utf8").trim().split(" ").map(Number);
console.log(middle(xs));
console.log(...xs);
`,
      idiom: '`xs.toSorted((a, b) => a - b)` makes a sorted copy.',
    },
    cheer: {
      starter: prog`
function shout(s) {
  return s + "!";
}

let [word, n] = require("fs").readFileSync(0, "utf8").trim().split(" ");
for (let i = 0; i < Number(n); i++) shout(word);
console.log(word);
`,
      idiom: '`word + "!".repeat(n)` adds them all at once.',
    },
  },
  questions: {
    'pa-val-out': { code: prog`
function twice(n) {
  n = n * 2;
}

let x = 7;
twice(x);
console.log(x);` },
    'pa-sh-after': { code: prog`
function change(xs) {
  xs[0] = 9;
}

const nums = [1, 2, 3];
change(nums);
console.log(nums[0]);` },
    'pa-sh-rebind': { code: prog`
function change(xs) {
  xs = [...xs];
  xs[0] = 9;
}

const nums = [1, 2, 3];
change(nums);
console.log(nums[0]);` },
    'pa-str-out': { code: prog`
function loud(s) {
  s = s + "!";
}

const word = "ok";
loud(word);
console.log(word);` },
  },
}
export default pack
