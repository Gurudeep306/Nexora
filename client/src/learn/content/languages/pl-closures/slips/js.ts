import type { PackSlips } from '../../pack'
import { prog } from '../../prog'
import { swap } from '../../swap'
import solutions from '../solutions/js'

/** Wrong programs with a reply of their own (pages.ts, `slips`). Only the checker reads them. */
const slips: PackSlips = {
  times: {
    once: prog`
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
    'one-more': prog`
function addThree(n) {
  return n + 3;
}

function applyTimes(f, n, x) {
  for (let i = 0; i <= n; i++) x = f(x);
  return x;
}

const [n, x] = require("fs").readFileSync(0, "utf8").trim().split(" ").map(Number);
console.log(applyTimes(addThree, n, x));
`,
    lost: swap(solutions.times, ['i < n; i++) x = f(x);', 'i < n; i++) f(x);']),
  },
  big: {
    zero: prog`
const xs = require("fs").readFileSync(0, "utf8").trim().split(" ").map(Number);
console.log(xs.filter((k) => k > 0).length);
`,
    'ten-too': prog`
const xs = require("fs").readFileSync(0, "utf8").trim().split(" ").map(Number);
console.log(xs.filter((k) => k >= 10).length);
`,
    small: swap(solutions.big, ['k > 10', 'k < 10']),
    sum: swap(solutions.big, ['.length', '.reduce((a, b) => a + b, 0)']),
  },
  running: {
    echo: prog`
function makeTotal() {
  let sum = 0;
  return (x) => sum + x;
}

const add = makeTotal();
for (const word of require("fs").readFileSync(0, "utf8").trim().split(" ")) {
  console.log(add(Number(word)));
}
`,
    behind: prog`
function makeTotal() {
  let sum = 0;
  return (x) => { const was = sum; sum += x; return was; };
}

const add = makeTotal();
for (const word of require("fs").readFileSync(0, "utf8").trim().split(" ")) {
  console.log(add(Number(word)));
}
`,
  },
  table: {
    after: prog`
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
    'from-zero': prog`
const x = Number(require("fs").readFileSync(0, "utf8"));
const all = [];
for (let k = 0; k < 3; k++) {
  all.push((n) => n * k);
}
for (const times of all) {
  console.log(times(x));
}
`,
    'two-only': swap(solutions.table, ['k <= 3', 'k < 3']),
    plus: swap(solutions.table, ['n * k', 'n + k']),
  },
  evens: {
    all: prog`
const total = require("fs").readFileSync(0, "utf8").trim().split(" ")
  .map(Number)
  .map((x) => x * x)
  .reduce((a, b) => a + b, 0);
console.log(total);
`,
    plain: prog`
const total = require("fs").readFileSync(0, "utf8").trim().split(" ")
  .map(Number)
  .filter((x) => x % 2 === 0)
  .map((x) => x)
  .reduce((a, b) => a + b, 0);
console.log(total);
`,
    odd: swap(solutions.evens, ['x % 2 === 0', 'x % 2 !== 0']),
    'how-many': swap(solutions.evens, ['(x) => x * x', '() => 1']),
  },
}
export default slips
