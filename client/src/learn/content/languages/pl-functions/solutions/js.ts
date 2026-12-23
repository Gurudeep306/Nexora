import { prog } from '../../prog'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  cube: prog`
function cube(n) {
  return n * n * n;
}

const n = Number(require("fs").readFileSync(0, "utf8"));
console.log(cube(n));
`,
  order: prog`
function order(a, b) {
  return a < b ? [a, b] : [b, a];
}

const [a, b] = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);
const [low, high] = order(a, b);
console.log(low, high);
`,
  total: prog`
function total(price, percent = 18) {
  return price + Math.trunc((price * percent) / 100);
}

const numbers = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);
if (numbers.length === 1) console.log(total(numbers[0]));
else console.log(total(numbers[0], numbers[1]));
`,
  four: prog`
function max2(a, b) {
  return a > b ? a : b;
}

function max4(a, b, c, d) {
  return max2(max2(a, b), max2(c, d));
}

const [a, b, c, d] = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);
console.log(max4(a, b, c, d));
`,
  area: prog`
function areaRect(w, h) {
  return w * h;
}

function areaSquare(side) {
  return areaRect(side, side);
}

const sizes = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);
if (sizes.length === 2) console.log(areaRect(sizes[0], sizes[1]));
else console.log(areaSquare(sizes[0]));
`,
}
export default solutions
