import type { PackSlips } from '../../pack'
import { prog } from '../../prog'
import { swap } from '../../swap'
import solutions from '../solutions/js'

/** Wrong programs with a reply of their own (pages.ts, `slips`). Only the checker reads them. */
const slips: PackSlips = {
  power: {
    'one-b': prog`
function power(b, e) {
  if (e === 0) return 1;
  return b;
}

const [b, e] = require("fs").readFileSync(0, "utf8").trim().split(" ").map(Number);
console.log(power(b, e));
`,
    adds: prog`
function power(b, e) {
  if (e === 0) return 1;
  return b + power(b, e - 1);
}

const [b, e] = require("fs").readFileSync(0, "utf8").trim().split(" ").map(Number);
console.log(power(b, e));
`,
    times: swap(solutions.power, ['b * power(b, e - 1)', 'b * e']),
    zero: swap(solutions.power, ['return 1;', 'return 0;']),
    'never-smaller': swap(solutions.power, ['b, e - 1', 'b, e']),
  },
  digits: {
    ones: prog`
function digits(n) {
  if (n < 10) return 1;
  return digits(Math.floor(n / 10));
}

console.log(digits(Number(require("fs").readFileSync(0, "utf8"))));
`,
    'digit-values': prog`
function digits(n) {
  if (n < 10) return 1;
  return n % 10 + digits(Math.floor(n / 10));
}

console.log(digits(Number(require("fs").readFileSync(0, "utf8"))));
`,
    'one-short': swap(solutions.digits, ['(n < 10) return 1', '(n < 10) return 0']),
  },
  there: {
    'way-down': prog`
function thereAndBack(n) {
  console.log(n);
  if (n === 1) return;
  thereAndBack(n - 1);
}

thereAndBack(Number(require("fs").readFileSync(0, "utf8")));
`,
    'ones-twice': prog`
function thereAndBack(n) {
  if (n === 0) return;
  console.log(n);
  thereAndBack(n - 1);
  console.log(n);
}

thereAndBack(Number(require("fs").readFileSync(0, "utf8")));
`,
    'side-by-side': swap(solutions.there, ['thereAndBack(n - 1);\n  console.log(n);', 'console.log(n);\n  thereAndBack(n - 1);']),
    'one-behind': swap(solutions.there, ['thereAndBack(n - 1);\n  console.log(n);', 'thereAndBack(n - 1);\n  console.log(n - 1);']),
  },
  climb: {
    'one-way': prog`
function climb(n) {
  if (n <= 1) return 1;
  return climb(n - 1);
}

console.log(climb(Number(require("fs").readFileSync(0, "utf8"))));
`,
    'none-left': prog`
function climb(n) {
  if (n <= 1) return n;
  return climb(n - 1) + climb(n - 2);
}

console.log(climb(Number(require("fs").readFileSync(0, "utf8"))));
`,
    'plus-one': swap(solutions.climb, ['climb(n - 1) + climb(n - 2)', 'climb(n - 1) + 1']),
  },
  loop: {
    'only-n': prog`
// if n is 0: 0, else n + upTo(n - 1)
function upTo(n) {
  let total = 0;
  total += n;
  return total;
}

console.log(upTo(Number(require("fs").readFileSync(0, "utf8"))));
`,
    'before-n': prog`
// if n is 0: 0, else n + upTo(n - 1)
function upTo(n) {
  let total = 0;
  for (let k = 1; k < n; k++) total += k;
  return total;
}

console.log(upTo(Number(require("fs").readFileSync(0, "utf8"))));
`,
    'n-each-time': swap(solutions.loop, ['total += k', 'total += n']),
    'first-round': swap(solutions.loop, ['k++) total += k;', 'k++) { total += k; return total; }']),
  },
}
export default slips
