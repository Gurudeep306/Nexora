import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  doubling: prog`
const goal = Number(require("fs").readFileSync(0, "utf8"));
let money = 1;
let days = 0;
while (money < goal) {
  money *= 2;
  days++;
}
console.log(days);
`,
  table: prog`
const n = Number(require("fs").readFileSync(0, "utf8"));
for (let i = 1; i <= 5; i++) {
  console.log(n * i);
}
`,
  above: prog`
const temps = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);
for (const t of temps) {
  if (t > 30) console.log(t);
}
`,
  'first-negative': prog`
const xs = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);
let at = -1;
for (let i = 0; i < xs.length; i++) {
  if (xs[i] < 0) {
    at = i;
    break;
  }
}
if (at >= 0) console.log(at);
else console.log("none");
`,
  streak: prog`
const days = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);
let now = 0;
let best = 0;
for (const d of days) {
  if (d === 1) now++;
  else now = 0;
  if (now > best) best = now;
}
console.log(best);
`,
}
export default solutions
