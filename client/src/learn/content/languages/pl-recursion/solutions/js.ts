import { prog } from '../../prog'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  power: prog`
function power(b, e) {
  if (e === 0) return 1;
  return b * power(b, e - 1);
}

const [b, e] = require("fs").readFileSync(0, "utf8").trim().split(" ").map(Number);
console.log(power(b, e));
`,
  digits: prog`
function digits(n) {
  if (n < 10) return 1;
  return 1 + digits(Math.floor(n / 10));
}

console.log(digits(Number(require("fs").readFileSync(0, "utf8"))));
`,
  there: prog`
function thereAndBack(n) {
  console.log(n);
  if (n === 1) return;
  thereAndBack(n - 1);
  console.log(n);
}

thereAndBack(Number(require("fs").readFileSync(0, "utf8")));
`,
  climb: prog`
function climb(n) {
  if (n <= 1) return 1;
  return climb(n - 1) + climb(n - 2);
}

console.log(climb(Number(require("fs").readFileSync(0, "utf8"))));
`,
  loop: prog`
// if n is 0: 0, else n + upTo(n - 1)
function upTo(n) {
  let total = 0;
  for (let k = 1; k <= n; k++) total += k;
  return total;
}

console.log(upTo(Number(require("fs").readFileSync(0, "utf8"))));
`,
}
export default solutions
