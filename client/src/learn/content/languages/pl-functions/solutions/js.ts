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
}
export default solutions
