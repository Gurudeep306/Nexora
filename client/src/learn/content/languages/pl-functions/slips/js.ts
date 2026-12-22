import type { PackSlips } from '../../pack'
import { prog } from '../../prog'

/** Wrong programs with a reply of their own (pages.ts, `slips`). Only the checker reads them. */
const slips: PackSlips = {
  cube: {
    square: prog`
function cube(n) {
  return n * n;
}

const n = Number(require("fs").readFileSync(0, "utf8"));
console.log(cube(n));
`,
    'times-three': prog`
function cube(n) {
  return n * 3;
}

const n = Number(require("fs").readFileSync(0, "utf8"));
console.log(cube(n));
`,
  },
  order: {
    'as-given': prog`
function order(a, b) {
  // give back the smaller, then the larger
  return [a, b];
}

const [a, b] = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);
const [low, high] = order(a, b);
console.log(low, high);
`,
    'always-swaps': prog`
function order(a, b) {
  // give back the smaller, then the larger
  return [b, a];
}

const [a, b] = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);
const [low, high] = order(a, b);
console.log(low, high);
`,
  },
  four: {
    'first-two': prog`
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
    'first-three': prog`
function max2(a, b) {
  return a > b ? a : b;
}

function max4(a, b, c, d) {
  return max2(max2(a, b), c);
}

const [a, b, c, d] = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);
console.log(max4(a, b, c, d));
`,
  },
  area: {
    side: prog`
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
    around: prog`
function areaRect(w, h) {
  return w * h;
}

function areaSquare(side) {
  return 4 * side;
}

const sizes = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);
if (sizes.length === 2) console.log(areaRect(sizes[0], sizes[1]));
else console.log(areaSquare(sizes[0]));
`,
  },
  total: {
    rupees: prog`
function total(price, percent = 18) {
  return price + percent;
}

const numbers = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);
if (numbers.length === 1) console.log(total(numbers[0]));
else console.log(total(numbers[0], numbers[1]));
`,
    'tax-only': prog`
function total(price, percent = 18) {
  return Math.trunc((price * percent) / 100);
}

const numbers = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);
if (numbers.length === 1) console.log(total(numbers[0]));
else console.log(total(numbers[0], numbers[1]));
`,
    zero: prog`
function total(price, percent = 18) {
  percent = percent || 18;
  return price + Math.trunc((price * percent) / 100);
}

const numbers = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);
if (numbers.length === 1) console.log(total(numbers[0]));
else console.log(total(numbers[0], numbers[1]));
`,
  },
}
export default slips
