import { prog } from '../../prog'
import type { InLanguage } from '../draft'

export const js: InLanguage = {
  viz: {
    call: prog`
function square(x) {
  return x * x;                  // @run
}
const y = square(a) + square(b); // @start,call,ret,add
console.log(y);                  // @done`,
    args: prog`
function divide(total, size) {   // @bind
  return [Math.trunc(total / size), total % size]; // @work,pack
}
const [q, r] = divide(a, b);     // @start,call,unpack
console.log(q, r);               // @done`,
    stack: prog`
function max2(a, b) {
  return a > b ? a : b;          // @m2,ret2
}
function max3(a, b, c) {
  const first = max2(a, b);      // @m3,got1
  return max2(first, c);         // @got2,ret3
}
console.log(max3(a, b, c));      // @start,done`,
    overload: prog`
function area(side) {            // @one
  return side * side;
}
function area(w, h) {            // @two
  return w * h;
}
console.log(area(3, 5));         // @callTwo
console.log(area(4));            // @callOne,stop`,
    defaults: prog`
function total(price, percent = 18) { // @bind,fill
  return price + Math.trunc((price * percent) / 100); // @work
}
console.log(total(a));           // @call1,done1
console.log(total(a, b));        // @call2,done2`,
  },
  syntax: {
    define: [['function', 'starts a definition'], [' '], ['square', 'the name you will call'], ['('], ['x', 'the parameter: a name for what comes in'], [') '], ['{', 'the body starts'], ['\n  '], ['return', 'ends the call and hands a value back'], [' '], ['x * x', 'the value handed back'], [';\n'], ['}', 'the body ends']],
    params: [['const '], ['[q, r]', 'two names, filled from the array in order'], [' = '], ['divide', 'the function to call'], ['('], ['17', 'first argument: goes to total'], [', '], ['5', 'second argument: goes to size'], [');']],
    stack: [['const '], ['got', 'filled only after b returns'], [' = '], ['b', 'the function to run now'], ['()', 'the call: this function waits here'], [';']],
    overloading: [['function '], ['areaSquare', 'one name for one job'], ['(side) { ... }\n'], ['function '], ['areaCircle', 'another job, another name'], ['(r) { ... }']],
    defaults: [['function greet('], ['name', 'should be given at every call'], [', '], ['greeting', 'may be left out'], [' = '], ['"Hello"', 'used when it is left out'], [') { ... }']],
  },
  bridge: {
    define: {
      Start: { text: 'function', means: 'keyword starts it', note: 'Short form: const square = (x) => x * x' },
      'Parameter type': { text: null, means: 'type', note: 'JavaScript has none to write.' },
      'Result type': { text: null, means: 'type', note: 'JavaScript has none to write.' },
      Body: { text: '{ … }', means: 'body' },
      'Give a value back': { text: 'return x * x', means: 'hand back' },
      'Nothing to give back': { text: 'no return', means: 'a value that means nothing', note: 'The call gives undefined.' },
    },
    params: {
      'Two results': { text: 'return [q, r]', means: 'array' },
      'Take them apart': { text: 'const [q, r] = divide(17, 5)', means: 'names in order' },
      'Arguments by name': { text: null, means: 'by name', note: 'Pass one object: divide({ total: 17, size: 5 })' },
    },
    overloading: {
      'Two functions named area': { text: 'allowed', means: 'the second replaces the first' },
      'What to write': { text: 'areaSquare, areaRect', means: 'a name each' },
    },
    defaults: {
      'A default value': { text: 'greeting = "Hello"', means: 'default' },
      'When it is worked out': { text: 'at each call', means: 'at each call' },
      'Any number of arguments': { text: '...xs', means: 'rest' },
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
      shows: 'undefined\n',
      why: '49 is worked out, then thrown away. A function without return gives undefined.',
      fixed: prog`
function square(x) {
  return x * x;
}

console.log(square(7));
`,
      out: '49\n',
    },
    params: {
      code: prog`
function divide(total, size) {
  return [Math.trunc(total / size), total % size];
}

const [q, r] = divide(17);
console.log(q, r);
`,
      kind: 'wrong',
      shows: 'NaN NaN\n',
      why: 'No error: size is undefined, and 17 / undefined is NaN, "not a number".',
      fixed: prog`
function divide(total, size) {
  return [Math.trunc(total / size), total % size];
}

const [q, r] = divide(17, 5);
console.log(q, r);
`,
      out: '3 2\n',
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
      shows: 'NaN\n',
      why: 'The second area replaced the first. h is undefined, so 4 * h is NaN.',
      fixed: prog`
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
      shows: 'null Asha\n',
      why: 'null counts as a value. Only a missing or undefined argument gets the default.',
      fixed: prog`
function greet(name, greeting = "Hello") {
  console.log(greeting, name);
}

greet("Asha");
`,
      out: 'Hello Asha\n',
    },
  },
  arrange: {
    before: prog`
function square(x) {
  return x * x;
}

`,
    lines: ['function sumSquares(a, b) {', '  const left = square(a);', '  const total = left + square(b);', '  return total;', '}', 'console.log(sumSquares(3, 4));'],
    after: '',
    blank: { line: 2, answer: 'square(b)', others: ['square(a)', 'b'] },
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
      solution: prog`
function cube(n) {
  return n * n * n;
}

const n = Number(require("fs").readFileSync(0, "utf8"));
console.log(cube(n));
`,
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
      solution: prog`
function order(a, b) {
  return a < b ? [a, b] : [b, a];
}

const [a, b] = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);
const [low, high] = order(a, b);
console.log(low, high);
`,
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
      solution: prog`
function total(price, percent = 18) {
  return price + Math.trunc((price * percent) / 100);
}

const numbers = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);
if (numbers.length === 1) console.log(total(numbers[0]));
else console.log(total(numbers[0], numbers[1]));
`,
    },
  },
}
