import { prog } from '../../prog'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  times: prog`
function addThree(n) {
  return n + 3;
}

function applyTimes(f, n, x) {
  for (let i = 0; i < n; i++) x = f(x);
  return x;
}

const [n, x] = require("fs").readFileSync(0, "utf8").trim().split(" ").map(Number);
console.log(applyTimes(addThree, n, x));
`,
  big: prog`
const xs = require("fs").readFileSync(0, "utf8").trim().split(" ").map(Number);
console.log(xs.filter((k) => k > 10).length);
`,
  running: prog`
function makeTotal() {
  let sum = 0;
  return (x) => (sum += x);
}

const add = makeTotal();
for (const word of require("fs").readFileSync(0, "utf8").trim().split(" ")) {
  console.log(add(Number(word)));
}
`,
  table: prog`
const x = Number(require("fs").readFileSync(0, "utf8"));
const all = [];
for (let k = 1; k <= 3; k++) {
  all.push((n) => n * k);
}
for (const times of all) {
  console.log(times(x));
}
`,
  evens: prog`
const total = require("fs").readFileSync(0, "utf8").trim().split(" ")
  .map(Number)
  .filter((x) => x % 2 === 0)
  .map((x) => x * x)
  .reduce((a, b) => a + b, 0);
console.log(total);
`,
}
export default solutions
