import { prog } from '../../prog'
import type { LangPack } from '../../pack'

const pack: LangPack = {
  lang: 'js',
  animations: {
    'pl-fn-call': prog`
function square(x) {
  return x * x;                  // @run
}
const y = square(a) + square(b); // @start,call,ret,add
console.log(y);                  // @done`,
    'pl-fn-args': prog`
function divide(total, size) {   // @bind
  const r = total % size;        // @work2
  const q = (total - r) / size;  // @work1
  return [q, r];                 // @pack
}
const [q, r] = divide({=a}, {=b}); // @start,call,unpack
console.log(q, r);               // @done`,
    'pl-fn-stack': prog`
function max2(a, b) {
  return a > b ? a : b;          // @m2,ret2
}
function max3(a, b, c) {
  const first = max2(a, b);      // @m3,got1
  return max2(first, c);         // @got2
}
console.log(max3(a, b, c));      // @start,done`,
    'pl-fn-overload': prog`
function area(side) {            // @one
  return side * side;
}
function area(w, h) {            // @two
  return w * h;
}
console.log(area({=args}));        // @call,stop`,
    'pl-fn-default': prog`
function total(price,            // @bind
               percent = 18) {   // @fill
  const tax = price * percent;   // @work
  return price
    + Math.trunc(tax / 100);
}
console.log(total({=a}));        // @call1,done1
console.log(total({=a}, {=b}));  // @call2,done2`,
  },
  syntax: {
    define: [
      ['function', 'starts a definition'],
      ' ',
      ['square', 'the name you will call'],
      '(',
      ['x', 'the parameter: a name for what comes in'],
      ') ',
      ['{', 'the body starts'],
      '\n  ',
      ['return', 'ends the call and hands a value back'],
      ' ',
      ['x * x', 'the value handed back'],
      ';\n',
      ['}', 'the body ends'],
    ],
    params: [
      'const ',
      ['[q, r]', 'two names, filled from the array in order'],
      ' = ',
      ['divide', 'the function to call'],
      '(',
      ['17', 'first argument: goes to total'],
      ', ',
      ['5', 'second argument: goes to size'],
      ');',
    ],
    stack: [
      'const ',
      ['got', 'filled only after b returns'],
      ' = ',
      ['b', 'the function to run now'],
      ['()', 'the call: this function waits here'],
      ';',
    ],
    overloading: [
      'function ',
      ['areaSquare', 'one name for one job'],
      '(side) { ... }\n',
      'function ',
      ['areaCircle', 'another job, another name'],
      '(r) { ... }',
    ],
    defaults: [
      'function greet(',
      ['name', 'should be given at every call'],
      ', ',
      ['greeting', 'may be left out'],
      ' = ',
      ['"Hello"', 'used when it is left out'],
      ') { ... }',
    ],
  },
  bridge: {
    define: {
      code: prog`
function square(x) {
  return x * x;
}

function hello() {
  console.log("hello");
}`,
      rows: {
        start: { code: 'function', look: 'function', note: 'Short form: const square = (x) => x * x;' },
        param: { none: true, instead: 'There is none to write.' },
        result: { none: true, instead: 'There is none to write.' },
        give: { code: 'return x * x;', look: 'return x * x' },
        nothing: { code: 'no return', look: 'no return', means: 'empty value', note: 'The call then gives undefined.' },
      },
    },
    params: {
      code: prog`
function divide(total, size) {
  return [Math.trunc(total / size), total % size];
}

const [q, r] = divide(17, 5);`,
      rows: {
        two: { code: 'return [a, b];', look: '[a, b]', means: 'one pair' },
        apart: { code: 'const [q, r] = …', look: '[q, r]' },
        names: { none: true, instead: 'Pass one object instead: divide({ total: 17, size: 5 }).' },
      },
    },
    overloading: {
      code: prog`
function areaSquare(side) {
  return side * side;
}

function areaRect(w, h) {
  return w * h;
}`,
      rows: {
        twice: { code: 'area … area', look: 'area twice', means: 'newer wins', note: 'Allowed, but the second replaces the first.' },
        names: { code: 'areaSquare', look: 'areaSquare' },
      },
    },
    defaults: {
      code: prog`
function greet(name, greeting = "Hello") {
  console.log(greeting, name);
}

greet("Asha");`,
      rows: {
        value: { code: 'greeting = "Hello"', look: 'name = value' },
        list: { code: 'bag = []', look: 'bag = []', means: 'new each time', note: 'A new list at every call.' },
        rest: { code: '...xs', look: '...xs' },
      },
    },
  },
  labs: {
    define: {
      code: prog`
function square(x) {
  return x * x;
}

function rule(width) {          // no return: gives back undefined
  console.log("-".repeat(width));
}

console.log(square(3) + square(4));
console.log(square(square(2)));
rule(5);
`,
      out: '25\n16\n-----\n',
    },
    params: {
      code: prog`
function divide(total, size) {
  return [Math.trunc(total / size), total % size];
}

let [q, r] = divide(17, 5);
console.log(q, r);
[q, r] = divide(5, 17);         // same values, other order
console.log(q, r);
`,
      out: '3 2\n0 5\n',
    },
    stack: {
      code: prog`
function b() {
  const x = 3;
  return x * 10;
}

function a() {
  const x = 2;
  const got = b();              // a waits here
  console.log("a:", x, got);
  return x + got;
}

const x = 1;
const got = a();
console.log("main:", x, got);
`,
      out: 'a: 2 30\nmain: 1 32\n',
    },
    overloading: {
      code: prog`
function areaSquare(side) {
  return side * side;
}

function areaCircle(r) {
  return Math.PI * r * r;
}

console.log(areaSquare(4));
console.log(areaCircle(4.0).toFixed(2));
`,
      out: '16\n50.27\n',
    },
    defaults: {
      code: prog`
function greet(name, greeting = "Hello") {
  console.log(greeting, name);
}

greet("Asha");
greet("Ravi", "Namaste");
`,
      out: 'Hello Asha\nNamaste Ravi\n',
    },
  },
  breaks: {
    define: {
      code: prog`
function square(x) {
  x * x;
}

console.log(square(7));
`,
      kind: 'wrong',
      line: 2,
      shows: 'undefined\n',
      why: '49 is worked out, then thrown away. A function without return gives undefined.',
      fix: prog`
function square(x) {
  return x * x;
}

console.log(square(7));
`,
      out: '49\n',
    },
    params: {
      code: prog`
function quotient(total, size) {
  return Math.trunc(total / size);
}

console.log(quotient(17));
`,
      kind: 'wrong',
      line: 5,
      shows: 'NaN\n',
      why: 'No error: size is undefined, and 17 / undefined is NaN, "not a number".',
      fix: prog`
function quotient(total, size) {
  return Math.trunc(total / size);
}

console.log(quotient(17, 5));
`,
      out: '3\n',
    },
    overloading: {
      code: prog`
function area(side) {
  return side * side;
}

function area(w, h) {
  return w * h;
}

console.log(area(4));
`,
      kind: 'wrong',
      line: [1, 5, 9],
      shows: 'NaN\n',
      why: 'The second area replaced the first. h is undefined, so 4 * h is NaN.',
      fix: prog`
function areaSquare(side) {
  return side * side;
}

function areaRect(w, h) {
  return w * h;
}

console.log(areaSquare(4));
`,
      out: '16\n',
    },
    defaults: {
      code: prog`
function greet(name, greeting = "Hello") {
  console.log(greeting, name);
}

greet("Asha", null);
`,
      kind: 'wrong',
      line: 5,
      shows: 'null Asha\n',
      why: 'null counts as a value. Only a missing or undefined argument gets the default.',
      fix: prog`
function greet(name, greeting = "Hello") {
  console.log(greeting, name);
}

greet("Asha");
`,
      out: 'Hello Asha\n',
    },
  },
  arrange: {
    sum: {
      before: prog`
function square(x) {
  return x * x;
}
`,
      lines: [
        'function sumSquares(a, b) {',
        '  const left = square(a);',
        '  const total = left + {{square(b)|square(a)|b}};',
        '  return total;',
        '}',
        'console.log(sumSquares(3, 4));',
      ],
      out: '25\n',
    },
    minutes: {
      lines: [
        'function split(all) {',
        '  const seconds = all % 60;',
        '  const minutes = {{(all - seconds) / 60|all - seconds}};',
        '  return [{{minutes, seconds|seconds, minutes}}];',
        '}',
        'const [m, s] = split(130);',
        'console.log(m, s);',
      ],
      out: '2 10\n',
    },
  },
  makes: {
    cube: {
      starter: prog`
function cube(n) {
  // write the body here
  return 0;
}

const n = Number(require("fs").readFileSync(0, "utf8"));
console.log(cube(n));
`,
      idiom: 'JavaScript has a sign for powers: `n ** 3`.',
    },
    order: {
      starter: prog`
function order(a, b) {
  // give back the smaller, then the larger
  return [a, b];
}

const [a, b] = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);
const [low, high] = order(a, b);
console.log(low, high);
`,
      idiom: '`return [Math.min(a, b), Math.max(a, b)];` in one line.',
    },
    total: {
      starter: prog`
function total(price, percent) {
  // make percent optional: 18 when it is left out
  return price;
}

const numbers = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);
if (numbers.length === 1) console.log(total(numbers[0]));
else console.log(total(numbers[0], numbers[1]));
`,
      idiom: '`percent = 18` in the definition is all it takes.',
    },
    four: {
      starter: prog`
function max2(a, b) {
  return a > b ? a : b;
}

function max4(a, b, c, d) {
  // only call max2 in here
  return max2(a, b);
}

const [a, b, c, d] = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);
console.log(max4(a, b, c, d));
`,
      idiom: '`Math.max(a, b, c, d)` takes as many as you like.',
    },
    area: {
      starter: prog`
function areaRect(w, h) {
  return w * h;
}

function areaSquare(side) {
  return side;
}

const sizes = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);
if (sizes.length === 2) console.log(areaRect(sizes[0], sizes[1]));
else console.log(areaSquare(sizes[0]));
`,
      idiom: 'Many would write one function with a default: `function area(w, h = w)`.',
    },
  },
  questions: {
    'fn-stk-locals': { code: prog`
function f() {
  const x = 50;
  return x;
}

const x = 1;
const y = f();
console.log(x + y);` },
    'fn-def-void': { answer: 1, explain: 'A JavaScript function always hands something back. Without return it is undefined.' },
    'fn-def-c': { explain: 'A function declaration is hoisted: it is ready before the first line runs. An arrow function in a const is not.' },
    'fn-ovl-which': { answer: 1, explain: 'The name area now means the two-parameter function. h is undefined, so the answer is NaN, with no error.' },
    'fn-par-two': { options: ['`const low, high = order(9, 4);`', '`const [low, high] = order(9, 4);`', '`const (low, high) = order(9, 4);`'], answer: 1, miss: ['That makes low without a value.', '', 'Round brackets are not allowed here.'], explain: 'Square brackets on the left take the array apart: low is 4, high is 9.' },
  },
}
export default pack
