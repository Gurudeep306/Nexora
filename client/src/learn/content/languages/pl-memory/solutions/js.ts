import { prog } from '../../prog'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  countdown: prog`
function countdown(n) {
  const xs = new Array(n).fill(0);
  for (let i = 0; i < n; i++) xs[i] = n - i;
  return xs;
}

const n = Number(require("fs").readFileSync(0, "utf8"));
console.log(countdown(n).join(" "));
`,
  raised: prog`
function raised(marks) {
  const fresh = [];
  for (const m of marks) fresh.push(m + 10);
  return fresh;
}

const lines = require("fs").readFileSync(0, "utf8").split("\n");
const marks = lines[1].split(" ").map(Number);
const fresh = raised(marks);
console.log(marks.join(" "));
console.log(fresh.join(" "));
`,
  total: prog`
function total(n) {
  let sum = 0;
  for (let i = 1; i <= n; i++) sum += i;
  return sum;
}

const n = Number(require("fs").readFileSync(0, "utf8"));
console.log(total(n));
`,
}
export default solutions
